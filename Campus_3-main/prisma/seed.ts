import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Seed default admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@campus.edu' },
    update: {},
    create: {
      email: 'admin@campus.edu',
      password: adminPassword,
      name: 'Admin User',
      role: 'Admin',
    },
  })

  // Seed student user (CSE Second year)
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@campus.edu' },
    update: {},
    create: {
      email: 'student@campus.edu',
      password: adminPassword,
      name: 'Student User',
      role: 'Student',
      year: 'Second',
      branch: 'CSE',
      enrollmentNumber: 'ENR2024001',
    },
  })

  // Seed teacher user
  await prisma.user.upsert({
    where: { email: 'teacher@campus.edu' },
    update: {},
    create: {
      email: 'teacher@campus.edu',
      password: adminPassword,
      name: 'Professor Smith',
      role: 'Teacher',
      department: 'Computer Science',
    },
  })

  // Seed dummy timetable for CSE Second year (Mon-Fri, typical 9am-4pm schedule)
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
  const timetableEntries = [
    { subject: 'Data Structures', faculty: 'Prof. Smith', room: 'CR101', block: 'Block A', startTime: '09:00', endTime: '10:00', period: '1' },
    { subject: 'Discrete Mathematics', faculty: 'Prof. Johnson', room: 'CR102', block: 'Block A', startTime: '10:00', endTime: '11:00', period: '2' },
    { subject: 'Digital Circuits', faculty: 'Prof. Davis', room: 'CR201', block: 'Block B', startTime: '11:15', endTime: '12:15', period: '3' },
    { subject: 'OOP with Java', faculty: 'Prof. Smith', room: 'CR101', block: 'Block A', startTime: '14:00', endTime: '15:00', period: '4' },
    { subject: 'Engineering Physics', faculty: 'Prof. Wilson', room: 'CR202', block: 'Block B', startTime: '15:00', endTime: '16:00', period: '5' },
    { subject: 'Communication Skills', faculty: 'Prof. Brown', room: 'CR103', block: 'Block A', startTime: '16:00', endTime: '17:00', period: '6' },
  ]
  const daySubjects: Record<string, { subject: string; faculty: string; room: string; block: string; startTime: string; endTime: string; period: string }[]> = {
    monday: [timetableEntries[0], timetableEntries[1], timetableEntries[2], timetableEntries[3], timetableEntries[4]],
    tuesday: [timetableEntries[1], timetableEntries[0], timetableEntries[4], timetableEntries[2], timetableEntries[5]],
    wednesday: [timetableEntries[2], timetableEntries[3], timetableEntries[0], timetableEntries[5], timetableEntries[1]],
    thursday: [timetableEntries[3], timetableEntries[4], timetableEntries[5], timetableEntries[0], timetableEntries[2]],
    friday: [timetableEntries[4], timetableEntries[5], timetableEntries[1], timetableEntries[3], timetableEntries[0]],
  }
  await prisma.timetable.deleteMany({ where: { branch: 'CSE', year: 'Second' } })
  for (const day of days) {
    let periodIdx = 0
    for (const entry of daySubjects[day]) {
      periodIdx++
      const timeStr = `${entry.startTime}-${entry.endTime}`
      await prisma.timetable.create({
        data: {
          userId: null,
          branch: 'CSE',
          year: 'Second',
          semester: 'I',
          day,
          period: entry.period,
          subject: entry.subject,
          faculty: entry.faculty,
          room: entry.room,
          block: entry.block,
          time: timeStr,
          startTime: entry.startTime,
          endTime: entry.endTime,
        },
      })
    }
  }

  // Seed Complaints
  const complaints = [
    {
      id: "CMP001",
      studentName: "John Smith",
      issueType: "Electricity",
      description: "Power outage in Room 205",
      priority: "High",
      status: "Pending",
      createdAt: new Date("2024-01-15"),
    },
    {
      id: "CMP002",
      studentName: "Sarah Johnson",
      issueType: "Network",
      description: "WiFi not working in Library",
      priority: "Medium",
      status: "In Progress",
      createdAt: new Date("2024-01-15"),
    },
    {
      id: "CMP003",
      studentName: "Mike Brown",
      issueType: "Water",
      description: "Water leakage in Hostel Block C",
      priority: "High",
      status: "Pending",
      createdAt: new Date("2024-01-14"),
    },
    {
      id: "CMP004",
      studentName: "Emily Davis",
      issueType: "AC/Ventilation",
      description: "AC not cooling in Computer Lab 2",
      priority: "Low",
      status: "Resolved",
      createdAt: new Date("2024-01-14"),
    },
    {
      id: "CMP005",
      studentName: "James Wilson",
      issueType: "Furniture",
      description: "Broken chairs in Lecture Hall 3",
      priority: "Medium",
      status: "In Progress",
      createdAt: new Date("2024-01-13"),
    },
    {
      id: "CMP006",
      studentName: "Lisa Anderson",
      issueType: "Electricity",
      description: "Flickering lights in Cafeteria",
      priority: "Low",
      status: "Pending",
      createdAt: new Date("2024-01-13"),
    },
    {
      id: "CMP007",
      studentName: "David Martinez",
      issueType: "Network",
      description: "Ethernet port not working in Dorm 401",
      priority: "Medium",
      status: "Resolved",
      createdAt: new Date("2024-01-12"),
    },
  ]

  for (const complaint of complaints) {
    await prisma.complaint.upsert({
      where: { id: complaint.id },
      update: {},
      create: complaint,
    })
  }

  // Seed Classrooms
  const classrooms = [
    {
      id: "CR101",
      name: "Lecture Hall 1",
      block: "Block A",
      department: "Computer Science",
      capacity: 120,
      status: "Available",
      currentClass: null,
    },
    {
      id: "CR102",
      name: "Computer Lab 1",
      block: "Block A",
      department: "Computer Science",
      capacity: 60,
      status: "Occupied",
      currentClass: "Data Structures - Prof. Smith",
    },
    {
      id: "CR103",
      name: "Seminar Hall",
      block: "Block A",
      department: "General",
      capacity: 200,
      status: "Available",
      currentClass: null,
    },
    {
      id: "CR201",
      name: "Physics Lab",
      block: "Block B",
      department: "Physics",
      capacity: 40,
      status: "Under Maintenance",
      currentClass: null,
    },
    {
      id: "CR202",
      name: "Lecture Hall 2",
      block: "Block B",
      department: "Physics",
      capacity: 80,
      status: "Occupied",
      currentClass: "Quantum Mechanics - Prof. Johnson",
    },
    {
      id: "CR203",
      name: "Tutorial Room 1",
      block: "Block B",
      department: "General",
      capacity: 30,
      status: "Available",
      currentClass: null,
    },
    {
      id: "CR301",
      name: "Chemistry Lab",
      block: "Block C",
      department: "Chemistry",
      capacity: 50,
      status: "Occupied",
      currentClass: "Organic Chemistry - Prof. Davis",
    },
    {
      id: "CR302",
      name: "Lecture Hall 3",
      block: "Block C",
      department: "Chemistry",
      capacity: 100,
      status: "Available",
      currentClass: null,
    },
    {
      id: "CR303",
      name: "Conference Room",
      block: "Block C",
      department: "General",
      capacity: 25,
      status: "Under Maintenance",
      currentClass: null,
    },
    {
      id: "CR401",
      name: "Computer Lab 2",
      block: "Block D",
      department: "Computer Science",
      capacity: 45,
      status: "Available",
      currentClass: null,
    },
    {
      id: "CR402",
      name: "Electronics Lab",
      block: "Block D",
      department: "Electronics",
      capacity: 35,
      status: "Occupied",
      currentClass: "Digital Circuits - Prof. Martinez",
    },
    {
      id: "CR403",
      name: "Workshop",
      block: "Block D",
      department: "Mechanical",
      capacity: 40,
      status: "Available",
      currentClass: null,
    },
  ]

  for (const classroom of classrooms) {
    await prisma.classroom.upsert({
      where: { id: classroom.id },
      update: {},
      create: classroom,
    })
  }

  // Seed Alerts
  const alerts = [
    {
      title: "Power Outage in Block B",
      description: "Scheduled maintenance will cause power outage in Block B from 2:00 PM to 5:00 PM today. Please save your work and prepare accordingly.",
      urgency: "Critical",
      type: "Power",
      location: "Block B",
      postedBy: "Admin",
      postedAt: new Date(), // assuming '2 hours ago' is relative to now
      expiresAt: "Today, 5:00 PM",
    },
    {
      title: "Water Shutdown Notice",
      description: "Water supply will be temporarily suspended in Hostel Wing C for pipe repair work from 10:00 AM to 12:00 PM tomorrow.",
      urgency: "Warning",
      type: "Water",
      location: "Hostel Wing C",
      postedBy: "Maintenance Team",
      postedAt: new Date(), // assuming '5 hours ago'
      expiresAt: "Tomorrow, 12:00 PM",
    },
    {
      title: "Network Maintenance Scheduled",
      description: "Campus WiFi network will undergo scheduled maintenance this Saturday from 6:00 AM to 8:00 AM. Expect intermittent connectivity.",
      urgency: "Info",
      type: "Network",
      location: "Entire Campus",
      postedBy: "IT Department",
      postedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      expiresAt: "Saturday, 8:00 AM",
    },
    {
      title: "Fire Drill Announcement",
      description: "A fire drill will be conducted on Friday at 11:00 AM. All students and staff must evacuate buildings and assemble at designated points.",
      urgency: "Warning",
      type: "Safety",
      location: "Entire Campus",
      postedBy: "Safety Officer",
      postedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      expiresAt: "Friday, 12:00 PM",
    },
    {
      title: "Library Extended Hours",
      description: "The main library will have extended hours during exam week. Open from 7:00 AM to 12:00 AM from Monday to Friday.",
      urgency: "Info",
      type: "Announcement",
      location: "Main Library",
      postedBy: "Library Admin",
      postedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      expiresAt: "Next Friday",
    },
    {
      title: "Parking Lot Closure",
      description: "Parking Lot C will be closed for resurfacing work from Monday to Wednesday. Please use alternative parking areas.",
      urgency: "Info",
      type: "Facility",
      location: "Parking Lot C",
      postedBy: "Facilities Manager",
      postedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      expiresAt: "Next Wednesday",
    },
  ]

  for (const alert of alerts) {
    await prisma.alert.create({
      data: alert,
    })
  }

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
