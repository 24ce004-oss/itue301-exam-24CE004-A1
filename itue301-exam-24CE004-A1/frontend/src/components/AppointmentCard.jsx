
const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) => {
  const formattedDate = new Date(date).toLocaleDateString("en-GB");

  const statusClass = status.toLowerCase().replaceAll("-", "");

  return (
    <div className="appointment-card">
      <div className="appointment-header">
        <h3>{doctorName || "Doctor"}</h3>
        <span className={`status-badge ${statusClass}`}>
          {status}
        </span>
      </div>

      <p><strong>Appointment No:</strong> {appointmentNo}</p>
      <p><strong>Date:</strong> {formattedDate}</p>
      <p><strong>Time:</strong> {timeSlot}</p>
      <p>
        <strong>Visit Type:</strong>{" "}
        {visitType === "video" && <span className="video-tag">VIDEO</span>}
        {visitType === "in-person" ? "In-person" : "Video"}
      </p>
      <p><strong>Fee:</strong> ₹{fee}</p>

      {status === "booked" && (
        <button
          className="cancel-btn"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel Appointment
        </button>
      )}
    </div>
  );
};

export default AppointmentCard;
