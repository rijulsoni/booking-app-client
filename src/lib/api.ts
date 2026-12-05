import axios from "axios";
import { API_URL } from "./config";
import { markSignedOut } from "./auth";

const api = axios.create({
  baseURL: API_URL,
  // Send the httpOnly session cookie with every request.
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    // The API refuses data changes without this header (protection against forged cross-site requests).
    "X-Requested-With": "XMLHttpRequest",
  },
});

// The session expired or was revoked: stop treating this browser as signed in.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) markSignedOut();
    return Promise.reject(error);
  }
);

export default api;
