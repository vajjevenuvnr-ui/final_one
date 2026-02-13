import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const urgency = searchParams.get('urgency')

        const where: Record<string, unknown> = {}
        if (urgency && urgency !== 'all') where.urgency = urgency

        const alerts = await prisma.alert.findMany({
            where,
            orderBy: { postedAt: 'desc' },
        })

        // Format dates or return raw? Client expects relative string mostly, but we store Date.
        // For simplicity, we return as is and let client handle or format here.
        // Ideally we should format 'postedAt' to '2 hours ago' etc on client side.
        return NextResponse.json(alerts)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 })
    }
}

export async function PATCH(request: Request) {
    try {
        const body = await request.json()
        const { id, ...data } = body

        if (!id) {
            return NextResponse.json({ error: 'Alert ID required' }, { status: 400 })
        }

        const alert = await prisma.alert.update({
            where: { id },
            data,
        })

        return NextResponse.json(alert)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update alert' }, { status: 500 })
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'Alert ID required' }, { status: 400 })
        }

        await prisma.alert.delete({
            where: { id: parseInt(id) },
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete alert' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { title, description, urgency, type, location, expiresAt } = body

        const alert = await prisma.alert.create({
            data: {
                title,
                description,
                urgency,
                type,
                location,
                postedBy: "Admin", // Hardcoded for now
                expiresAt, // String as per schema to match UI input for now
            },
        })

        return NextResponse.json(alert, { status: 201 })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 })
    }
}
