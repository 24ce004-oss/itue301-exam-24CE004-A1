
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id
    })
      .populate("doctorId", "name specialization")
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Doctor is unavailable or does not exist"
      });
    }

    const appointmentDate = new Date(date);
    appointmentDate.setUTCHours(0, 0, 0, 0);

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: "cancelled" }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This doctor is already booked for this time slot"
      });
    }

    const selectedVisitType = visitType || "in-person";

    const fee =
      selectedVisitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointmentNo =
      "MS" + Date.now() + Math.floor(1000 + Math.random() * 9000);

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: appointmentDate,
      timeSlot,
      visitType: selectedVisitType,
      fee
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment
    });

    const { appointmentEvents } = require("../events/appointmentEvents");

    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot
    });
  } catch (error) {
    next(error);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel another patient's appointment"
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled"
      });
    }

    appointment.status = "cancelled";

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment
    });
  } catch (error) {
    next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const statusFlow = {
      booked: "checked-in",
      "checked-in": "in-consultation",
      "in-consultation": "completed"
    };

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    if (statusFlow[appointment.status] !== status) {
      return res.status(400).json({
        success: false,
        message: "Invalid status progression"
      });
    }

    appointment.status = status;

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment status updated",
      appointment
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyAppointments,
  bookAppointment,
  cancelAppointment,
  updateAppointmentStatus
};
