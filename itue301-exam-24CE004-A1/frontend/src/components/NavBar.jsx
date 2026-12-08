
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">MediSlot</Link>

      <div className="nav-links">
        {user ? (
          <>
            {user.role === "patient" && (
              <>
                <Link to="/book">Book Appointment</Link>
                <Link to="/appointments">My Appointments</Link>
              </>
            )}

            {user.role === "doctor" && (
              <Link to="/doctor">Doctor Panel</Link>
            )}

            <span className="nav-user">{user.name}</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
