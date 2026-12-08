
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [visitFilter, setVisitFilter] = useState("all");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await fetch(`${API}/api/v1/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.status === 401) {
          logout();
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your appointments. Please try again.");
        }

        setAppointments(data.appointments || []);
      } catch {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const appointment = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );

    if (!appointment) return;

    try {
      const response = await fetch(
        `${API}/api/v1/appointments/${appointment._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel appointment");
      }

      setAppointments((previous) =>
        previous.map((item) =>
          item._id === appointment._id
            ? { ...item, ...data.appointment }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const statusMatches =
      statusFilter === "all" || appointment.status === statusFilter;

    const visitMatches =
      visitFilter === "all" || appointment.visitType === visitFilter;

    return statusMatches && visitMatches;
  });

  return (
    <div className="page-container">
      <div className="page-heading">
        <h1>My Appointments</h1>
        <p>View and manage your clinic appointments.</p>
      </div>

      <div className="filters">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="booked">Booked</option>
          <option value="checked-in">Checked-in</option>
          <option value="in-consultation">In Consultation</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={visitFilter}
          onChange={(e) => setVisitFilter(e.target.value)}
        >
          <option value="all">All Visit Types</option>
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>
      </div>

      {loading && <p>Loading appointments...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <p className="empty-message">No appointments found.</p>
      )}

      <div className="appointment-grid">
        {filteredAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorId?.name}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
};

export default MyAppointmentsPage;
