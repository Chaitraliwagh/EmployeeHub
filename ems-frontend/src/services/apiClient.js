import axios from "axios";

const STORAGE_KEY = "ems_auth";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the JWT (if we have one) to every outgoing request.
apiClient.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const { token } = JSON.parse(raw);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // corrupted storage — ignore, request just goes out unauthenticated
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      "Something went wrong talking to the server.";

    error.friendlyMessage = typeof message === "string" ? message : "Something went wrong.";

    if (status === 401) {
      // Token missing/expired/invalid — clear the stale session and
      // send the user back to login. Full reload keeps this simple
      // and guarantees no stale in-memory state lingers.
      const wasLoggedIn = !!localStorage.getItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
      if (wasLoggedIn && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;