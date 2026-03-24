import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("restaurant");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!username || !password || !location) {
      setError("All fields are required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    const res = await api.register({ username, password, email, role, location });

    if (res.error) {
      setError(res.error);
    } else {
      setMessage("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    }
  };

  return (
    <div style={styles.container}>
      <h2>Food Donation & Rescue System</h2>
      <h3>Register</h3>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username"
          style={styles.input}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password (min 6 chars)"
          style={styles.input}
        />

        <label htmlFor="email">Email (for notifications)</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email address"
          style={styles.input}
        />

        <label htmlFor="role">Role</label>
        <select
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={styles.input}
        >
          <option value="restaurant">Restaurant</option>
          <option value="home">Orphanage / Senior Citizen Home</option>
        </select>

        <label htmlFor="location">Location</label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter city/area"
          style={styles.input}
        />

        <button id="register-btn" type="submit" style={styles.button}>
          Register
        </button>
      </form>

      {error && <p id="error-msg" style={styles.error}>{error}</p>}
      {message && <p id="success-msg" style={styles.success}>{message}</p>}

      <p style={{ marginTop: 15 }}>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 400,
    margin: "40px auto",
    padding: 20,
    fontFamily: "Arial, sans-serif",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  input: {
    padding: 10,
    fontSize: 14,
    border: "1px solid #ccc",
    borderRadius: 4,
  },
  button: {
    padding: 12,
    fontSize: 16,
    backgroundColor: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    marginTop: 10,
  },
  error: {
    color: "red",
    marginTop: 10,
    fontWeight: "bold",
  },
  success: {
    color: "green",
    marginTop: 10,
    fontWeight: "bold",
  },
};

export default Register;
