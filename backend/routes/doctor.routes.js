const express = require("express")
const {search, getAvailability, setAvailability} = require("../controllers/doctor.controller")
const authMiddleware = require("../middleware/auth")

const router = express.Router()

router.get("/search", search)
router.get("/:doctorId/availability", getAvailability)
router.post("/availability", authMiddleware, setAvailability)

module.exports = router