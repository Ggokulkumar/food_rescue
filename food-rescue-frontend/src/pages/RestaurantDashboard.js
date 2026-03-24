import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function RestaurantDashboard() {
  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [foods, setFoods] = useState([]);
  const [otpInputs, setOtpInputs] = useState({});
  const [otpMessage, setOtpMessage] = useState("");
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const loadFoods = useCallback(async () => {
    if (!user) return;
    const res = await api.getMyFood(user.id);
    if (res.foods) {
      setFoods(res.foods);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (!user || user.role !== "restaurant") {
      navigate("/login");
      return;
    }
    loadFoods();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddFood = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!quantity.trim()) {
      setError("Quantity is required");
      return;
    }

    const res = await api.addFood({
      restaurant_id: user.id,
      food_name: foodName,
      quantity: quantity,
    });

    if (res.error) {
      setError(res.error);
    } else {
      setMessage("Food added successfully!");
      setFoodName("");
      setQuantity("");
      loadFoods();
    }
  };

  const handleVerifyOtp = async (foodId) => {
    setOtpMessage("");
    const otp = otpInputs[foodId] || "";
    if (!otp.trim()) {
      setOtpMessage("Please enter the OTP");
      return;
    }
    const res = await api.verifyOtp(foodId, otp);
    if (res.error) {
      setOtpMessage(res.error);
    } else {
      setOtpMessage("OTP verified! Food handed over successfully.");
      setOtpInputs((prev) => ({ ...prev, [foodId]: "" }));
      loadFoods();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Restaurant Dashboard</h2>
      </div>
      <p>Welcome, <strong>{user?.username}</strong> | Location: <strong>{user?.location}</strong></p>

      <hr />

      <h3>Add Leftover Food</h3>
      <form onSubmit={handleAddFood} style={styles.form}>
        <label htmlFor="food-name">Food Name (optional)</label>
        <input
          id="food-name"
          type="text"
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
          placeholder="Leave empty for 'Mixed Food'"
          style={styles.input}
        />

        <label htmlFor="quantity">Quantity (required)</label>
        <input
          id="quantity"
          type="text"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="e.g., 5 kg, 10 plates"
          style={styles.input}
        />

        <button id="add-food-btn" type="submit" style={styles.addBtn}>
          Add Food
        </button>
      </form>

      {error && <p id="error-msg" style={styles.error}>{error}</p>}
      {message && <p id="success-msg" style={styles.success}>{message}</p>}

      <hr />

      <h3>My Posted Food</h3>
      {otpMessage && <p id="otp-msg" style={{ color: otpMessage.includes("verified") ? "green" : "red", fontWeight: "bold" }}>{otpMessage}</p>}
      {foods.length === 0 ? (
        <p id="no-food-msg">No food posted yet.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>#</th>
              <th style={styles.th}>Food Name</th>
              <th style={styles.th}>Quantity</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Handover</th>
            </tr>
          </thead>
          <tbody>
            {foods.map((food, index) => (
              <tr key={food.id}>
                <td style={styles.td}>{index + 1}</td>
                <td style={styles.td}>{food.food_name}</td>
                <td style={styles.td}>{food.quantity}</td>
                <td
                  style={{
                    ...styles.td,
                    color: food.status === "Available" ? "green" : food.status === "Accepted" ? "orange" : "#2196F3",
                    fontWeight: "bold",
                  }}
                >
                  {food.status}
                </td>
                <td style={styles.td}>
                  {food.status === "Accepted" ? (
                    <div style={{ display: "flex", gap: 5, alignItems: "center", flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, color: "#666" }}>By: {food.accepted_by}</span>
                      <input
                        id={`otp-input-${food.id}`}
                        type="text"
                        placeholder="Enter OTP"
                        value={otpInputs[food.id] || ""}
                        onChange={(e) => setOtpInputs((prev) => ({ ...prev, [food.id]: e.target.value }))}
                        style={{ padding: 6, width: 90, fontSize: 13, border: "1px solid #ccc", borderRadius: 4 }}
                      />
                      <button
                        id={`verify-otp-btn-${food.id}`}
                        className="verify-otp-btn"
                        onClick={() => handleVerifyOtp(food.id)}
                        style={styles.verifyBtn}
                      >
                        Verify
                      </button>
                    </div>
                  ) : food.status === "Handed Over" ? (
                    <span style={{ color: "#2196F3", fontWeight: "bold" }}>Completed</span>
                  ) : (
                    <span style={{ color: "#999" }}>—</span>
                  )}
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
    maxWidth: 750,
    margin: "30px auto",
    padding: 20,
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    marginBottom: 10,
  },
  input: {
    padding: 10,
    fontSize: 14,
    border: "1px solid #ccc",
    borderRadius: 4,
  },
  addBtn: {
    padding: 12,
    fontSize: 16,
    backgroundColor: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    marginTop: 5,
  },
  error: {
    color: "red",
    fontWeight: "bold",
  },
  success: {
    color: "green",
    fontWeight: "bold",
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
  verifyBtn: {
    padding: "6px 12px",
    fontSize: 13,
    backgroundColor: "#2196F3",
    color: "white",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
  },
};

export default RestaurantDashboard;
