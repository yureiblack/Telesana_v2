const prisma = require("../config/prisma")

async function searchDoctors({city, specialization}){
    city = city?.trim()
    specialization = specialization?.trim()

    return prisma.doctor.findMany({
        where: {
            ...(city && {
                city: {equals: city, mode: "insensitive"}
            }),
            ...(specialization && {
                specialization: {equals: specialization, mode: "insensitive"}
            })
        }, 
        include: {
            user: {select: {email: true}}
        }
    })
}

async function getDoctorAvailability(doctorId) {
    return prisma.availability.findMany({
        where: {
            doctorId,
            isBooked: false,
            startTime: { gte: new Date() }
        },
        orderBy: { startTime: "asc" }
    });
}

async function setDoctorAvailability(userId, slots){
    if(!Array.isArray(slots) || slots.length === 0){
        throw new Error("Slots must be a non-empty array")
    }

    const doctor = await prisma.doctor.findUnique({where: {userId}})
    if (!doctor){
        throw new Error("Doctor not found")
    } 

    const parsedSlots = slots.map(slot => {
        const date = new Date(slot)
        if (isNaN(date)) {
            throw new Error("Invalid date format in slots")
        }
        return {
            doctorId: doctor.id,
            startTime: date
        }
    })

    await prisma.availability.createMany({
        data: parsedSlots,
        skipDuplicates: true
    })

    return {message: "Availability set successfully"}
}

module.exports = {searchDoctors, setDoctorAvailability, getDoctorAvailability}