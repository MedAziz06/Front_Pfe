import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../services/api";

const SOCKET_URL = API_BASE_URL;

export const useCourseChat = (courseId) => {
  const socketRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const typingTimeoutRef = useRef(null);

  // ── Connexion Socket ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!courseId) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Non authentifié");
      return;
    }

    // Charger l'historique via REST avant d'ouvrir le socket
    const loadHistory = async () => {
      try {
        const res = await fetch(
          `${SOCKET_URL}/api/chat/${courseId}/messages?limit=50`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.ok) {
          const data = await res.json();
          setMessages(data);
        }
      } catch (_) {}
    };

    loadHistory();

    // Initialiser Socket.io (polling en premier pour éviter les fermetures prématurées)
    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["polling", "websocket"],
      upgrade: true,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      setError(null);
      socket.emit("joinCourse", { courseId });
    });

    socket.on("disconnect", () => setConnected(false));

    socket.on("error", ({ message }) => setError(message));

    socket.on("newMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("userTyping", ({ userId, name }) => {
      setTypingUsers((prev) =>
        prev.find((u) => u.userId === userId) ? prev : [...prev, { userId, name }]
      );
    });

    socket.on("userStoppedTyping", ({ userId }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    });

    return () => {
      socket.emit("leaveCourse", { courseId });
      socket.disconnect();
    };
  }, [courseId]);

  // ── Envoyer un message ──────────────────────────────────────────────────────
  const sendMessage = useCallback(
    (content) => {
      if (!socketRef.current || !content.trim()) return;
      socketRef.current.emit("sendMessage", { courseId, content: content.trim() });
    },
    [courseId]
  );

  // ── Indicateur de frappe ────────────────────────────────────────────────────
  const handleTyping = useCallback(() => {
    if (!socketRef.current) return;
    socketRef.current.emit("typing", { courseId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit("stopTyping", { courseId });
    }, 2000);
  }, [courseId]);

  return { messages, connected, error, typingUsers, sendMessage, handleTyping };
};
