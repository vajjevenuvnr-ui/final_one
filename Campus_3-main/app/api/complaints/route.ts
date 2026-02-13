import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status')
        const type = searchParams.get('type')

        const where: { status?: string; issueType?: string } = {}
        if (status && status !== 'all') where.status = status
        if (type && type !== 'all') where.issueType = type

        let complaints = await prisma.complaint.findMany({
            where,
            orderBy: { createdAt: 'desc' },
        })

        // Simple time-based escalation and automatic status adjustments.
        // This runs whenever complaints are fetched so the system "keeps up"
        // without needing background jobs – useful for a hackathon demo.
        const now = new Date()
        const responseSlaMinutes: Record<string, number> = {
            High: 30,
            Medium: 120,
            Low: 360,
        }
        const resolveSlaMinutes: Record<string, number> = {
            High: 120,
            Medium: 1440,
            Low: 4320,
        }

        const updates: Promise<unknown>[] = []

        complaints.forEach((c) => {
            const createdAt = c.createdAt instanceof Date ? c.createdAt : new Date(c.createdAt as unknown as string)
            const minutesOpen = (now.getTime() - createdAt.getTime()) / (1000 * 60)
            const priority = (c.priority ?? 'Low') as keyof typeof responseSlaMinutes

            // Escalate from Pending to In Progress when response SLA is breached
            if (c.status === 'Pending' && minutesOpen > (responseSlaMinutes[priority] ?? 120)) {
                updates.push(
                    prisma.complaint.update({
                        where: { id: c.id },
                        data: { status: 'In Progress' },
                    })
                )
            }

            // Bump priority and keep In Progress when resolution SLA is breached and not yet resolved
            if (c.status !== 'Resolved' && minutesOpen > (resolveSlaMinutes[priority] ?? 1440)) {
                let newPriority = c.priority
                if (c.priority === 'Low') newPriority = 'Medium'
                else if (c.priority === 'Medium') newPriority = 'High'

                updates.push(
                    prisma.complaint.update({
                        where: { id: c.id },
                        data: { priority: newPriority },
                    })
                )
            }
        })

        if (updates.length > 0) {
            await Promise.all(updates)
            // Re-fetch to return the latest state after automatic adjustments
            complaints = await prisma.complaint.findMany({
                where,
                orderBy: { createdAt: 'desc' },
            })
        }

        return NextResponse.json(complaints)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch complaints' }, { status: 500 })
    }
}

export async function PATCH(request: Request) {
    try {
        const body = await request.json()
        const { id, status } = body

        if (!id) {
            return NextResponse.json({ error: 'Complaint ID required' }, { status: 400 })
        }

        // Fetch existing complaint so we can drive cross-module behavior
        const existing = await prisma.complaint.findUnique({
            where: { id },
        })

        if (!existing) {
            return NextResponse.json({ error: 'Complaint not found' }, { status: 404 })
        }

        const complaint = await prisma.complaint.update({
            where: { id },
            data: { status },
        })

        // When a complaint is resolved, create a small informational alert
        // and try to restore impacted classrooms back to Available.
        if (status === 'Resolved') {
            try {
                // Heuristic: infer impacted block from description text.
                const desc = existing.description || ''
                let block: string | null = null
                if (desc.includes('Block A')) block = 'Block A'
                else if (desc.includes('Block B')) block = 'Block B'
                else if (desc.includes('Block C')) block = 'Block C'
                else if (desc.includes('Block D')) block = 'Block D'

                // Create a lightweight "resolved" alert for visibility
                await prisma.alert.create({
                    data: {
                        title: `Issue resolved - ${existing.issueType}`,
                        description: existing.description,
                        urgency: 'Info',
                        type: existing.issueType,
                        location: block ?? 'Multiple Locations',
                        postedBy: 'System',
                        expiresAt: 'Resolved',
                    },
                })

                if (block) {
                    await prisma.classroom.updateMany({
                        where: { block },
                        data: { status: 'Available' },
                    })
                }
            } catch {
                // Cross-module automation should never break the main flow.
            }
        }

        return NextResponse.json(complaint)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update complaint' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { studentName, issueType, description, priority } = body

        // Rule-based auto-priority suggestion
        let finalPriority: 'High' | 'Medium' | 'Low' = 'Low'
        switch (issueType) {
            case 'Electricity':
            case 'Water':
                finalPriority = 'High'
                break
            case 'Network':
            case 'AC/Ventilation':
                finalPriority = 'Medium'
                break
            default:
                finalPriority = 'Low'
        }

        // If the user explicitly chose a priority, respect it;
        // otherwise fall back to the suggested one.
        const chosenPriority =
            priority === 'High' || priority === 'Medium' || priority === 'Low'
                ? priority
                : finalPriority

        // Generate a human-readable complaint ID like CMP008,
        // based on the highest existing CMP number to avoid reusing IDs.
        const existingIds = await prisma.complaint.findMany({
            select: { id: true },
        })
        const maxNumber = existingIds.reduce((max, c) => {
            const match = /^CMP(\d{3})$/.exec(c.id)
            if (!match) return max
            const num = parseInt(match[1], 10)
            return num > max ? num : max
        }, 0)
        const humanId = `CMP${String(maxNumber + 1).padStart(3, '0')}`

        const complaint = await prisma.complaint.create({
            data: {
                id: humanId,
                studentName,
                issueType,
                description,
                priority: chosenPriority,
                status: 'Pending',
            },
        })

        // Cross-module automation:
        // 1) Auto-create alerts for high-impact issues.
        // 2) Mark classrooms in affected blocks as Under Maintenance.
        try {
            const isInfraIssue = ['Electricity', 'Water', 'Network', 'AC/Ventilation'].includes(
                issueType
            )
            const isHighImpact = chosenPriority === 'High' || chosenPriority === 'Medium'

            if (isInfraIssue && isHighImpact) {
                const urgency = chosenPriority === 'High' ? 'Critical' : 'Warning'

                // Very simple inference of location/block from description text.
                const desc = description || ''
                let block: string | null = null
                if (desc.includes('Block A')) block = 'Block A'
                else if (desc.includes('Block B')) block = 'Block B'
                else if (desc.includes('Block C')) block = 'Block C'
                else if (desc.includes('Block D')) block = 'Block D'

                await prisma.alert.create({
                    data: {
                        title: `${issueType} issue reported`,
                        description: desc || `New ${issueType.toLowerCase()} issue from complaint ${complaint.id}`,
                        urgency,
                        type: issueType,
                        location: block ?? 'Campus Wide',
                        postedBy: 'System',
                        expiresAt: 'Until issue is resolved',
                    },
                })

                if (block) {
                    await prisma.classroom.updateMany({
                        where: { block },
                        data: { status: 'Under Maintenance' },
                    })
                }
            }
        } catch {
            // Swallow cross-module automation errors to keep complaint creation robust.
        }

        return NextResponse.json(complaint, { status: 201 })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create complaint' }, { status: 500 })
    }
}
