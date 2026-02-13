import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const block = searchParams.get('block')
        const department = searchParams.get('department')

        const where: any = {}
        if (block && block !== 'all') where.block = block
        if (department && department !== 'all') where.department = department

        const classrooms = await prisma.classroom.findMany({
            where,
            orderBy: { id: 'asc' },
        })

        return NextResponse.json(classrooms)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch classrooms' }, { status: 500 })
    }
}

// Optional: Endpoint to update status if needed
export async function PUT(request: Request) {
    try {
        const body = await request.json()
        const { id, status, currentClass } = body

        const updated = await prisma.classroom.update({
            where: { id },
            data: { status, currentClass },
        })

        return NextResponse.json(updated)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update classroom' }, { status: 500 })
    }
}
