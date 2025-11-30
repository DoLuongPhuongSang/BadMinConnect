// API Configuration
const getApiUrl = () => {
  // Kiểm tra environment variable trước
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // Fallback to local development
  return "http://10.0.121.115:3000";
};

export const API_BASE_URL = getApiUrl();
export const SOCKET_URL = API_BASE_URL;
export const COURT_URL = `${API_BASE_URL}/api/courts`;

console.log("🔗 API Config:", {
  API_BASE_URL,
  SOCKET_URL,
});

export default {
  API_BASE_URL,
  SOCKET_URL,
};
