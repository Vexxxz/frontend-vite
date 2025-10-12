import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./useAuth";

let socket = null;

export const useSocket = () => {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (user && !socket) {
      socket = io("http://localhost:5000", {
        transports: ["websocket"],
        reconnection: true,
      });

      socket.on("connect", () => {
        console.log("Socket connected:", socket.id);
        socket.emit("register", user.id);
        setConnected(true);
      });

      socket.on("disconnect", () => {
        console.log("Socket disconnected");
        setConnected(false);
      });
    }

    return () => {
      if (socket && !user) {
        socket.disconnect();
        socket = null;
      }
    };
  }, [user]);

  return { socket, connected };
};
