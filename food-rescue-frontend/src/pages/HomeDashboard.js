import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function HomeDashboard() {
  const [foods, setFoods] = useState([]);
  const [message, setMessage] = useState("");
  const [otpInfo, setOtpInfo] = useState(null);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const loadFoods = useCallback(async () => {
    if (!user) return;
    const res = await api.getAvailableFood(user.location);
    if (res.foods) {
      setFoods(res.foods);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.location]);

  useEffect(() => {
    if (!user || user.role !== "home") {
      navigate("/login");
      return;
    }
    loadFoods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAccept = async (foodId) => {
    setMessage("");
    setOtpInfo(null);
    const res = await api.acceptFood(foodId, user.id);
    if (res.error) {
      setMessage(res.error);
    } else {
      const otp = res.otp;
      const fname = res.food.food_name;
      setOtpInfo({ otp: otp, foodName: fname });
      setMessage("Food accepted successfully! Note your OTP below.");
      alert("Your Handover OTP is: " + otp + "\n\nShow this OTP to the restaurant during food pickup.");
      loadFoods();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Home Dashboard</h2>
      </div>
      <p>
        Welcome, <strong>{user?.username}</strong> | Location:{" "}
        <strong>{user?.location}</strong>
      </p>

      <hr />

      <h3>Available Food Nearby</h3>

      {message && <p id="status-msg" style={styles.success}>{message}</p>}

      {otpInfo && (
        <div id="otp-display" style={styles.otpBox}>
          <h4>Handover OTP</h4>
          <p>Food: <strong>{otpInfo.foodName}</strong></p>
          <p style={styles.otpCode}>OTP: <span id="otp-code">{otpInfo.otp}</span></p>
          <p style={{ fontSize: 13, color: "#666" }}>
            Show this OTP to the restaurant during food pickup for verification.
          </p>
        </div>
      )}

      {foods.length === 0 ? (
        <p id="no-food-msg">No food available at your location right now.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>#</th>
              <th style={styles.th}>Food Name</th>
              <th style={styles.th}>Quantity</th>
              <th style={styles.th}>Restaurant</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {foods.map((food, index) => (
              <tr key={food.id}>
                <td style={styles.td}>{index + 1}</td>
                <td style={styles.td}>{food.food_name}</td>
                <td style={styles.td}>{food.quantity}</td>
                <td style={styles.td}>{food.restaurant}</td>
                <td style={styles.td}>
                  <button
                    id={`accept-btn-${food.id}`}
                    className="accept-btn"
                    onClick={() => handleAccept(food.id)}
                    style={styles.acceptBtn}
                  >
                    Accept
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 700,
    margin: "30px auto",
    padding: 20,
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  success: {
    color: "green",
    fontWeight: "bold",
  },
  otpBox: {
    backgroundColor: "#e8f5e9",
    border: "2px solid #4CAF50",
    borderRadius: 8,
    padding: 16,
    marginBottom: 15,
    textAlign: "center",
  },
  otpCode: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2e7d32",
    letterSpacing: 6,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: 10,
  },
  th: {
    border: "1px solid #ddd",
    padding: 10,
    backgroundColor: "#f2f2f2",
    textAlign: "left",
  },
  td: {
    border: "1px solid #ddd",
    padding: 10,
  },
  acceptBtn: {
    padding: "8px 16px",
    fontSize: 14,
    backgroundColor: "#FF9800",
    color: "white",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
  },
};

export default HomeDashboard;
