require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { initializeSocket } = require("./src/config/socket");
const connectDB = require("./src/config/database");
const NotificationController = require("./src/controllers/notification.controller");
const authRoutes = require("./src/routes/authRoutes");
const chatRoutes = require("./src/routes/chatRoutes");
const userRoutes = require("./src/routes/userRoutes");
const groupRoutes = require("./src/routes/groupRoutes");
const jwt = require("jsonwebtoken");
const notificationRoutes = require("./src/routes/notificationRoutes");
const paymentRoutes = require("./src/routes/paymentRoutes");
const bookingRoutes = require("./src/routes/bookingRoutes");
const courtRoutes = require("./src/routes/courtRoutes");
const slotRoutes = require("./src/routes/slotRoutes");
const groupMessageRoutes = require("./src/routes/groupMessageRoutes");

// Hàm giải mã token để lấy userId
function getUserIdFromToken(token) {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // phải có JWT_SECRET trong .env
    return decoded.id; // assuming payload có field `id`
  } catch (err) {
    console.error("Invalid token:", err.message);
    return null;
  }
}

const app = express();
const server = http.createServer(app);

// Kết nối cơ sở dữ liệu
connectDB();

// Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log requests in development mode
if (process.env.NODE_ENV === "development") {
  app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.path}`);
    next();
  });
}

const io = initializeSocket(server);
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Socket connection
io.on("connection", (socket) => {
  const token = socket.handshake.auth.token;
  const userId = getUserIdFromToken(token); // decode JWT
  if (userId) socket.join(userId);

  socket.on("disconnect", () => console.log("Disconnected"));
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courts", courtRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/group-messages", groupMessageRoutes);

// Legacy notification route (keep for backward compatibility)
app.post("/notify", NotificationController.sendNotification);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running!",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Local: http://localhost:${PORT}`);
  console.log("Socket.io initialized");
});
