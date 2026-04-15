const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")

const authRoutes = require("./routes/auth.routes")
const doctorRoutes = require("./routes/doctor.routes")
// const bookingRoutes = require("./routes/booking.routes")

const app = express()
dotenv.config()

app.use(cors())
app.use(express.json())

app.use("/auth", authRoutes)
app.use("/doctor", doctorRoutes)
// app.use("/booking", bookingRoutes)

app.listen(3000, () => {
    console.log("Server listening on port 3000")
}) 