import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import socketService from "../services/socketService";
const SocketContext = createContext({
  isConnected: false,
  connect: async () => {},
  disconnect: () => {},
});

export const useSocketContext = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);

  const connect = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        console.log("No token available for socket connection");
        return;
      }

      await socketService.connect();
      setIsConnected(true);
      console.log("Socket connected successfully");
    } catch (error) {
      console.error("Failed to connect socket:", error);

      setIsConnected(false);
    }
  };

  const disconnect = () => {
    socketService.disconnect();
    setIsConnected(false);
    console.log("Socket disconnected");
  };

  useEffect(() => {
    const checkAndConnect = async () => {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        await connect();
      }
    };

    checkAndConnect();

    return () => {
      disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ isConnected, connect, disconnect }}>
      {children}
    </SocketContext.Provider>
  );
};
