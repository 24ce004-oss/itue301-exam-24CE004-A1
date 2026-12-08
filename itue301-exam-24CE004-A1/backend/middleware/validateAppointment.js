
const mongoose = require("mongoose");

const allowedSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30"
];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Valid doctor ID is required"
    });
  }

  if (!date || isNaN(Date.parse(date))) {
    return res.status(400).json({
      success: false,
      message: "Valid appointment date is required"
    });
  }

  const appointmentDate = new Date(date);
  const today = new Date();

  today.setUTCHours(0, 0, 0, 0);
  appointmentDate.setUTCHours(0, 0, 0, 0);

  if (appointmentDate < today) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past"
    });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid appointment time slot"
    });
  }

  if (visitType && !["in-person", "video"].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visit type"
    });
  }

  next();
};

module.exports = validateAppointment;
