import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>Food Donation & Rescue</div>
      <div style={styles.links}>
        {!user && (
          <>
            <Link id="nav-login" to="/login" style={styles.link}>Login</Link>
            <Link id="nav-register" to="/register" style={styles.link}>Register</Link>
          </>
        )}
        {user && user.role === "restaurant" && (
          <Link id="nav-dashboard" to="/restaurant-dashboard" style={styles.link}>Dashboard</Link>
        )}
        {user && user.role === "home" && (
          <Link id="nav-dashboard" to="/home-dashboard" style={styles.link}>Dashboard</Link>
        )}
        {user && (
          <>
            <span style={styles.userInfo}>Hi, {user.username}</span>
            <button id="nav-logout-btn" onClick={handleLogout} style={styles.logoutBtn}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#333",
    padding: "12px 24px",
    color: "white",
  },
  brand: {
    fontSize: 18,
    fontWeight: "bold",
  },
  links: {
    display: "flex",
    alignItems: "center",
    gap: 20,
  },
  link: {
    color: "white",
    textDecoration: "none",
    fontSize: 15,
    padding: "6px 12px",
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  userInfo: {
    fontSize: 14,
    color: "#ccc",
  },
  logoutBtn: {
    padding: "6px 14px",
    fontSize: 14,
    backgroundColor: "#f44336",
    color: "white",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
  },
};

export default Navbar;
