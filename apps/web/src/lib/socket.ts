// lib/socket.ts
import { io } from "socket.io-client";
import { useAuthStore } from "@/store/authStore";
const SOCKET_URL = import.meta.env.VITE_SOCKET_SERVER || "http://localhost:8530";

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
});