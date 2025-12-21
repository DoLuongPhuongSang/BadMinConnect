// API Configuration
const getApiUrl = () => {
  // Kiểm tra environment variable trước
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  console.log("process.env.EXPO_PUBLIC_USE_PRODUCTION", process.env.EXPO_PUBLIC_USE_PRODUCTION);
  if (process.env.EXPO_PUBLIC_USE_PRODUCTION === 'true') {
    return "https://badminconnect-api.onrender.com";
  }

  const USE_LOCAL = true;

  if (USE_LOCAL) {
    return "http://10.9.33.25:3000"; // Your local IP
  } else {
    return "https://badminconnect-api.onrender.com"; // Production
  }
};

export const API_BASE_URL = getApiUrl();
export const SOCKET_URL = API_BASE_URL;
export const COURT_URL = `${API_BASE_URL}/api/courts`;

console.log("API Config:", {
  API_BASE_URL,
  SOCKET_URL,
});

export default {
  API_BASE_URL,
  SOCKET_URL,
};
