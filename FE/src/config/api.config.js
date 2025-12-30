// API Configuration - Production
export const API_BASE_URL = "https://badminconnect-api.onrender.com";
export const SOCKET_URL = API_BASE_URL;
export const COURT_URL = `${API_BASE_URL}/api/courts`;

// Log để debug
console.log("API Config (Production):", {
  API_BASE_URL,
  SOCKET_URL,
  COURT_URL,
});

export default {
  API_BASE_URL,
  SOCKET_URL,
};
