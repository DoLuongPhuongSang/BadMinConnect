// src/contexts/NotificationContext.js
import { createContext, useContext, useEffect } from "react";
import { notificationService } from "../services/notificationService";
import Toast from "react-native-toast-message";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  useEffect(() => {
    const unsubscribe = notificationService.setupNotificationListener(
      (notification) => {
        Toast.show({
          type: "info",
          text1: notification.title || "Thông báo mới",
          text2: notification.body,
        });
      }
    );

    return unsubscribe;
  }, []);

  return (
    <NotificationContext.Provider value={{}}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
