const API_BASE = "http://127.0.0.1:8000/api";

const api = {
  register: async (data) => {
    const res = await fetch(`${API_BASE}/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  login: async (data) => {
    const res = await fetch(`${API_BASE}/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  addFood: async (data) => {
    const res = await fetch(`${API_BASE}/add-food/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getMyFood: async (restaurantId) => {
    const res = await fetch(`${API_BASE}/my-food/?restaurant_id=${restaurantId}`);
    return res.json();
  },

  getAvailableFood: async (location) => {
    const res = await fetch(
      `${API_BASE}/available-food/?location=${encodeURIComponent(location)}`
    );
    return res.json();
  },

  acceptFood: async (foodId, acceptedById) => {
    const res = await fetch(`${API_BASE}/accept-food/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ food_id: foodId, accepted_by_id: acceptedById }),
    });
    return res.json();
  },

  verifyOtp: async (foodId, otp) => {
    const res = await fetch(`${API_BASE}/verify-otp/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ food_id: foodId, otp: otp }),
    });
    return res.json();
  },
};

export default api;
