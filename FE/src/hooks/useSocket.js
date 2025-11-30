import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import socketService from "../services/socketService";

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  useEffect(() => {
    const initSocket = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) {
          console.log("No token found, skipping socket connection");
          return;
        }
        await socketService.connect();
        setIsConnected(true);
      } catch (error) {
        console.error("Socket connection failed:", error);
        setIsConnected(false);
      }
    };

    initSocket();

    return () => {
      socketService.disconnect();
      setIsConnected(false);
    };
  }, []);

  return { isConnected, socket: socketService };
};

export const useSocketEvent = (event, callback) => {
  useEffect(() => {
    if (callback) {
      socketService.on(event, callback);
    }

    return () => {
      if (callback) {
        socketService.off(event, callback);
      }
    };
  }, [event, callback]);
};
