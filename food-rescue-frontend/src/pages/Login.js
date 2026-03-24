import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Username and password are required");
      return;
    }

    const res = await api.login({ username, password });

    if (res.error) {
      setError(res.error);
    } else {
      localStorage.setItem("user", JSON.stringify(res.user));
      if (res.user.role === "restaurant") {
        navigate("/restaurant-dashboard");
      } else {
        navigate("/home-dashboard");
      }
    }
  };

  return (
    <div style={styles.container}>
      <h2>Food Donation & Rescue System</h2>
      <h3>Login</h3>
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
          placeholder="Enter password"
          style={styles.input}
        />

        <button id="login-btn" type="submit" style={styles.button}>
          Login
        </button>
      </form>

      {error && <p id="error-msg" style={styles.error}>{error}</p>}

      <p style={{ marginTop: 15 }}>
        Don't have an account? <Link to="/register">Register here</Link>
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
    backgroundColor: "#2196F3",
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
};

export default Login;
