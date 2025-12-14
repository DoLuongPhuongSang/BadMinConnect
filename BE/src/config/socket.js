const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const chatHandlers = require("../socket/chatHandlers");
const groupChatHandlers = require("../socket/groupChatHandlers");

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        console.log("Socket auth failed: No token provided");
        return next(new Error("Authentication error: No token"));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!decoded || !decoded.id) {
        console.log("Socket auth failed: Invalid token structure");
        return next(new Error("Authentication error: Invalid token"));
      }
      socket.userId = decoded.id;
      socket.user = decoded;
      next();
    } catch (error) {
      console.log("Socket auth error:", error.message);
      return next(new Error("Authentication error: " + error.message));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.userId}`);
    if (!socket.userId) {
      console.log("Socket userId is undefined, disconnecting");
      socket.disconnect();
      return;
    }
    socket.join(socket.userId.toString());
    chatHandlers(io, socket);
    groupChatHandlers(io, socket);
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.userId}`);
    });
  });
  return io;
};

module.exports = { initializeSocket };
