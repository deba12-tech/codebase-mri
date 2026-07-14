"use client";

import { useState, useEffect, useCallback } from "react";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: "info" | "success" | "warning" | "error";
}

const EVENT_NAME = "mri-notifications-updated";

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("mri-notifications");
    if (stored) {
      try {
        setNotifications(JSON.parse(stored));
      } catch {
        setNotifications([]);
      }
    } else {
      // Default initial notifications
      const defaults: NotificationItem[] = [
        {
          id: "sys-init",
          title: "System Health Optimal",
          message: "Codebase MRI analyzer successfully initialized.",
          timestamp: Date.now() - 10 * 60 * 1000, // 10m ago
          read: false,
          type: "info",
        },
        {
          id: "db-connect",
          title: "Supabase Connected",
          message: "Authentication and database tables resolved successfully.",
          timestamp: Date.now() - 60 * 60 * 1000, // 1h ago
          read: true,
          type: "success",
        },
      ];
      window.localStorage.setItem("mri-notifications", JSON.stringify(defaults));
      setNotifications(defaults);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    const handleUpdate = () => {
      loadNotifications();
    };

    window.addEventListener(EVENT_NAME, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener(EVENT_NAME, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [loadNotifications]);

  const saveNotifications = (items: NotificationItem[]) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("mri-notifications", JSON.stringify(items));
    setNotifications(items);
    window.dispatchEvent(new Event(EVENT_NAME));
  };

  const addNotification = useCallback((title: string, message: string, type: NotificationItem["type"] = "info") => {
    const newItem: NotificationItem = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      message,
      timestamp: Date.now(),
      read: false,
      type,
    };
    const current = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("mri-notifications") || "[]") : [];
    saveNotifications([newItem, ...current]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveNotifications(updated);
  }, [notifications]);

  const markAllAsRead = useCallback(() => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    saveNotifications(updated);
  }, [notifications]);

  const clearAll = useCallback(() => {
    saveNotifications([]);
  }, []);

  const deleteNotification = useCallback((id: string) => {
    const updated = notifications.filter((n) => n.id !== id);
    saveNotifications(updated);
  }, [notifications]);

  return {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    deleteNotification,
  };
}

// Global helper to add notifications from outside React components if needed
export function pushNotification(title: string, message: string, type: NotificationItem["type"] = "info") {
  if (typeof window === "undefined") return;
  const current = JSON.parse(window.localStorage.getItem("mri-notifications") || "[]");
  const newItem: NotificationItem = {
    id: Math.random().toString(36).substring(2, 9),
    title,
    message,
    timestamp: Date.now(),
    read: false,
    type,
  };
  window.localStorage.setItem("mri-notifications", JSON.stringify([newItem, ...current]));
  window.dispatchEvent(new Event(EVENT_NAME));
}
