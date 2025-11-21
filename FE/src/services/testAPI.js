import api from "./api";

/**
 * Test API connection
 * Gọi function này để kiểm tra xem frontend có kết nối được backend không
 */
export const testConnection = async () => {
  try {
    console.log("🔄 Testing API connection...");

    // Test với endpoint health check hoặc bất kỳ endpoint public nào
    const response = await api.get("/api/health");

    console.log("✅ API connection successful!");
    console.log("Response:", response.data);

    return { success: true, data: response.data };
  } catch (error) {
    console.error("❌ API connection failed!");

    if (error.message.includes("Network Error")) {
      console.error("📡 Cannot connect to server. Check:");
      console.error("  1. Backend server is running");
      console.error("  2. IP address in api.js is correct");
      console.error("  3. Phone and computer on same WiFi");
      console.error("  4. Firewall not blocking port 3000");
    }

    return { success: false, error: error.message };
  }
};

/**
 * Test Login API
 */
export const testLogin = async () => {
  try {
    console.log("🔄 Testing login API...");

    const response = await api.post("/auth/login", {
      email: "test@example.com",
      password: "Test123456",
    });

    console.log("✅ Login test successful!");
    console.log("Response:", response.data);

    return { success: true, data: response.data };
  } catch (error) {
    console.error("❌ Login test failed!");
    console.error("Error:", error.response?.data || error.message);

    return { success: false, error: error.message };
  }
};

/**
 * Test Register API
 */
export const testRegister = async () => {
  try {
    console.log("🔄 Testing register API...");

    const testData = {
      username: "testuser",
      email: "test@example.com",
      password: "Test123456",
      phone: "0123456789",
      dateOfBirth: "2000-01-01",
      gender: "Nam",
    };

    const response = await api.post("/auth/register", testData);

    console.log("✅ Register test successful!");
    console.log("Response:", response.data);

    return { success: true, data: response.data };
  } catch (error) {
    console.error("❌ Register test failed!");
    console.error("Error:", error.response?.data || error.message);

    return { success: false, error: error.message };
  }
};

// Export all test functions
export default {
  testConnection,
  testLogin,
  testRegister,
};
