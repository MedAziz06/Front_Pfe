import { useEffect, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL, apiPath } from "../services/api";

const SOCKET_URL = API_BASE_URL;

// Singleton socket partagé entre tous les hooks de l'app
let globalSocket = null;

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connected, setConnected] = useState(false);

  // ── Charger l'historique des notifications via REST ────────────────────────
  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch(apiPath('/notifications?limit=30'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch (_) {}
  }, []);

  // ── Connexion Socket.io ────────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetchNotifications();

    // Réutiliser le socket global si déjà connecté
    if (!globalSocket || !globalSocket.connected) {
      globalSocket = io(SOCKET_URL, {
        auth: { token },
        transports: ["websocket"],
      });
    }

    const socket = globalSocket;

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onNotification = (notif) => {
      setNotifications((prev) => [notif, ...prev].slice(0, 50));
      setUnreadCount((c) => c + 1);

      // Notification navigateur (si permission accordée)
      if (Notification.permission === "granted" && notif.type === "new_message") {
        new Notification(`💬 ${notif.senderName} — ${notif.courseTitle}`, {
          body: notif.preview,
          icon: notif.senderAvatar || "/favicon.ico",
          tag: `msg_${notif.messageId}`,
        });
      }
    };

    const onAccountBlocked = ({ message }) => {
      setNotifications((prev) => [
        { _id: Date.now(), type: "user_blocked", preview: message, read: false, createdAt: new Date() },
        ...prev,
      ]);
      setUnreadCount((c) => c + 1);
    };

    const onAccountUnblocked = ({ message }) => {
      setNotifications((prev) => [
        { _id: Date.now(), type: "user_unblocked", preview: message, read: false, createdAt: new Date() },
        ...prev,
      ]);
      setUnreadCount((c) => c + 1);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("notification", onNotification);
    socket.on("accountBlocked", onAccountBlocked);
    socket.on("accountUnblocked", onAccountUnblocked);

    // Demander la permission navigateur au premier montage
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("notification", onNotification);
      socket.off("accountBlocked", onAccountBlocked);
      socket.off("accountUnblocked", onAccountUnblocked);
    };
  }, [fetchNotifications]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const markAllRead = useCallback(async () => {
    const token = localStorage.getItem("token");
    try {
      await fetch(apiPath('/notifications/read'), {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (_) {}
  }, []);

  const markOneRead = useCallback(async (id) => {
    const token = localStorage.getItem("token");
    try {
      await fetch(apiPath(`/notifications/${id}/read`), {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (_) {}
  }, []);

  const clearRead = useCallback(async () => {
    const token = localStorage.getItem("token");
    try {
      await fetch(apiPath('/notifications'), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.filter((n) => !n.read));
    } catch (_) {}
  }, []);

  return {
    notifications,
    unreadCount,
    connected,
    markAllRead,
    markOneRead,
    clearRead,
    refresh: fetchNotifications,
  };
};
