
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

const BookAppointmentPage = () => {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch(`${API}/api/v1/doctors`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load doctors");
        }

        setDoctors(data.doctors || []);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchDoctors();
  }, []);

  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === doctorId
  );

  const fee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleBooking = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/v1/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setMessage(
        `Appointment booked successfully! Appointment No: ${data.appointment.appointmentNo}`
      );

      setDate("");
      setDoctorId("");
      setTimeSlot("09:00");
      setVisitType("in-person");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <h1>Book an Appointment</h1>
        <p>Choose your doctor and preferred appointment slot.</p>
      </div>

      <form className="booking-form" onSubmit={handleBooking}>
        <label>Select Doctor</label>
        <select
          value={doctorId}
          onChange={(e) => setDoctorId(e.target.value)}
          required
        >
          <option value="">Choose a doctor</option>
          {doctors.filter((doctor) => doctor.isAvailable).map((doctor) => (
            <option key={doctor._id} value={doctor._id}>
              {doctor.name} - {doctor.specialization}
            </option>
          ))}
        </select>

        <label>Appointment Date</label>
        <input
          type="date"
          value={date}
          min={new Date().toISOString().split("T")[0]}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Time Slot</label>
        <select
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          required
        >
          {[
            "09:00", "09:30", "10:00", "10:30",
            "11:00", "11:30", "12:00", "12:30"
          ].map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>

        <label>Visit Type</label>
        <select
          value={visitType}
          onChange={(e) => setVisitType(e.target.value)}
        >
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>

        <div className="fee-display">
          <span>Consultation Fee</span>
          <strong>₹{fee}</strong>
        </div>

        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}

        <button type="submit" disabled={loading || doctors.length === 0}>
          {loading ? "Booking..." : "Confirm Appointment"}
        </button>
      </form>
    </div>
  );
};

export default BookAppointmentPage;
