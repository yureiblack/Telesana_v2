const express = require("express")
const cors = require("cors")

const authRoutes = require("./routes/auth")
const doctorRoutes = require("./routes/doctor")
const bookingRoutes = require("./routes/booking")

const app = express()

app.use(cors())
app.use(express.json())

app.use("/auth", authRoutes)
app.use("/doctor", doctorRoutes)
app.use("/booking", bookingRoutes)

app.listen(3000, () => {
    console.log("Server listening on port 3000")
}) 