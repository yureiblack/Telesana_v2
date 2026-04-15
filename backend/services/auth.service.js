const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const prisma = require("../config/prisma")

async function registerUser({name, email, password, role, specialization, city}){
    if (!email || !password || !role){
        throw new Error("Missing required fields")
    }

    if (!["PATIENT", "DOCTOR"].includes(role)){
        throw new Error("Invalid role")
    }

    if (role === "PATIENT" && !name){
        throw new Error("Patient name required")
    }

    if (role === "DOCTOR" && (!name || !specialization || !city)){
        throw new Error("Doctor details required")
    }

    if (!process.env.JWT_SECRET){
        throw new Error("JWT_SECRET not defined")
    }

    email = email.trim().toLowerCase()
    const existing = await prisma.user.findUnique({where: {email}})

    if (existing){
        throw new Error("Email already in use")
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            role,
            ...(role === "PATIENT" && {
                patient: {create: {name}}
            }),
            ...(role === "DOCTOR" && {
                doctor: {create: {name, specialization, city}}
            })
        },
        include: {patient: true, doctor: true}
    })

    const token = jwt.sign(
        {userId: user.id, role: user.role},
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
    )

    return {
        token, 
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
            profile: user.role === "PATIENT" 
                ? { id: user.patient.id, name: user.patient.name }
                : { id: user.doctor.id, name: user.doctor.name, specialization: user.doctor.specialization, city: user.doctor.city }
        }
    }
}

async function loginUser({email, password}){
    if (!email || !password){
        throw new Error("Email and password are required")
    }

    if (!process.env.JWT_SECRET){
        throw new Error("JWT_SECRET not defined")
    }

    email = email.trim().toLowerCase()

    const user = await prisma.user.findUnique({
        where: {email},
        include: {patient: true, doctor: true}
    })

    if (!user){
        throw new Error("Invalid email or password")
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch){
        throw new Error("Invalid email or password")
    }

    const token = jwt.sign(
        {userId: user.id, role: user.role},
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
    )

    return {
        token, 
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
            profile: user.role === "PATIENT" 
                ? { id: user.patient.id, name: user.patient.name }
                : { id: user.doctor.id, name: user.doctor.name, specialization: user.doctor.specialization, city: user.doctor.city }
        }
    }
}

module.exports = {registerUser, loginUser}