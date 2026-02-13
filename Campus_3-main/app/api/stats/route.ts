import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const [complaints, classrooms, alerts] = await prisma.$transaction([
            prisma.complaint.findMany(),
            prisma.classroom.findMany(),
            prisma.alert.findMany(),
        ])

        const complaintsCount = complaints.length
        const activeMaintenanceCount = complaints.filter((c) => c.status === 'In Progress').length
        const availableClassrooms = classrooms.filter((c) => c.status === 'Available').length
        const criticalAlerts = alerts.filter((a) => a.urgency === 'Critical').length

        // Operational Impact Score (0–100), higher is healthier.
        let penalty = 0

        // Penalty from complaints by priority
        complaints.forEach((c) => {
            if (c.priority === 'High') penalty += 5
            else if (c.priority === 'Medium') penalty += 2
            else if (c.priority === 'Low') penalty += 1

            if (c.status !== 'Resolved') {
                // Extra penalty for unresolved high-priority complaints
                if (c.priority === 'High') penalty += 2
            }
        })

        // Penalty from classroom status
        classrooms.forEach((room) => {
            if (room.status === 'Under Maintenance') penalty += 1
        })

        // Penalty from alerts
        alerts.forEach((a) => {
            if (a.urgency === 'Critical') penalty += 8
            else if (a.urgency === 'Warning') penalty += 4
        })

        // Convert penalty into a score, clamp between 0 and 100.
        const rawScore = 100 - penalty
        const operationalImpactScore = Math.max(0, Math.min(100, rawScore))

        return NextResponse.json({
            complaints: complaintsCount,
            activeMaintenance: activeMaintenanceCount,
            availableClassrooms,
            criticalAlerts,
            operationalImpactScore,
        })
    } catch (error) {
        console.error("Stats API Error:", error)
        // Log to file for debugging
        const fs = require('fs')
        try {
            fs.appendFileSync('api_error.log', `${new Date().toISOString()} - ${error}\n${JSON.stringify(error, null, 2)}\n\n`)
        } catch (e) {
            console.error("Failed to write log", e)
        }
        return NextResponse.json({ error: 'Failed to fetch stats', details: String(error) }, { status: 500 })
    }
}
