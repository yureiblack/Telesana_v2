const {searchDoctors, getDoctorAvailability, setDoctorAvailability} = require("../services/doctor.service")
async function search(req, res){
    try{
        const doctors = await searchDoctors(req.query)
        res.json(doctors)
    } catch(err){
        res.status(500).json({error: err.message})
    }
}

async function getAvailability(req, res){
    try{
        const slots = await getDoctorAvailability(req.params.doctorId)
        res.json(slots)
    } catch(err){
        res.status(500).json({error: err.message})
    }
}

async function setAvailability(req, res){
    try{
        if (req.user.role !== "DOCTOR"){
            return res.status(403).json({error: "Only doctors can set availability"})
        }

        if (!Array.isArray(req.body.slots) || req.body.slots.length === 0) {
            return res.status(400).json({ error: "Slots must be a non-empty array" });
        }

        const result = await setDoctorAvailability(req.user.userId, req.body.slots)
        res.json(result)
    } catch(err){
        res.status(500).json({error: err.message})
    }
}

module.exports = {search, getAvailability, setAvailability}