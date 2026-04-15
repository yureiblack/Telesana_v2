const {PrismaClient} = require("@prisma/client")
const prisma = new PrismaClient()

async function main(){
    await prisma.booking.deleteMany();
    await prisma.availability.deleteMany();
    await prisma.doctor.deleteMany();
    await prisma.patient.deleteMany();
    await prisma.user.deleteMany(); 
    const doctorsData = [
        {
            name: "Dr. Rajesh Sharma",
            email: "rajesh@example.com",
            specialization: "Cardiologist",
            city: "Mumbai",
        },
        {
            name: "Dr. Priya Mehta",
            email: "priya@example.com",
            specialization: "Dermatologist",
            city: "Pune",
        },
        {
            name: "Dr. Amit Verma",
            email: "amit@example.com",
            specialization: "Orthopedic",
            city: "Delhi",
        },
        {
            name: "Dr. Sneha Iyer",
            email: "sneha@example.com",
            specialization: "Gynecologist",
            city: "Bangalore",
        },
        {
            name: "Dr. Arjun Nair",
            email: "arjun@example.com",
            specialization: "Neurologist",
            city: "Chennai",
        },
    ];

    for (const doc of doctorsData){
        const user = await prisma.user.create({
            data: {
                email: doc.email,
                password: "hashedpassword",
                role: "DOCTOR",
                doctor: {
                    create: {
                        name: doc.name,
                        specialization: doc.specialization,
                        city: doc.city
                    }
                }
            }, 
            include: {
                doctor: true
            }
        })

        const doctorId = user.doctor.id
        const slots = []

        for (let day = 0; day < 3; day++){
            for (let hour = 10; hour <= 14; hour += 2){
                const date = new Date()
                date.setDate(date.getDate() + day)
                date.setHours(hour, 0, 0, 0)

                slots.push({
                    doctorId,
                    startTime: date
                })
            }
        }

        await prisma.availability.createMany({
            data: slots
        })
    }

    console.log("Doctors and availability seeded");
}

main()
    .catch((e) => {
        console.error(e)
    })
    .finally(async() => {
        await prisma.$disconnect()
    })