"use client";

import { useEffect } from "react";
import {
  REMINDER_SENT_PREFIX,
  REMINDERS_STORAGE_KEY,
  parseStoredReminders,
} from "@/lib/client-storage";

export function ReminderRuntime() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    if (!("Notification" in window)) {
      return;
    }

    async function showBrowserNotification(
      title: string,
      body: string,
      tag: string,
    ) {
      if (Notification.permission !== "granted") {
        return;
      }

      const registration = await navigator.serviceWorker
        .getRegistration()
        .catch(() => undefined);

      if (registration) {
        await registration.showNotification(title, {
          body,
          tag,
          icon: "/favicon.ico",
          badge: "/favicon.ico",
        });
        return;
      }

      new Notification(title, { body, tag });
    }

    const checkReminders = async () => {
      if (Notification.permission !== "granted") {
        return;
      }

      const reminders = parseStoredReminders(
        localStorage.getItem(REMINDERS_STORAGE_KEY),
      );

      if (!reminders.enabled) {
        return;
      }

      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5);
      const dayKey = now.toISOString().slice(0, 10);

      const reminderQueue = [
        {
          id: "morning",
          time: reminders.morningTime,
          title: "Утренний старт",
          body: "Пора выстроить день: намаз, фокус, границы и полезное дело.",
        },
        {
          id: "evening",
          time: reminders.eveningTime,
          title: "Вечерний контроль",
          body: "Сделай короткий разбор дня и подготовь безопасный вечер без триггеров.",
        },
      ];

      for (const reminder of reminderQueue) {
        const sentKey = `${REMINDER_SENT_PREFIX}:${reminder.id}:${dayKey}`;

        if (
          reminder.time === currentTime &&
          localStorage.getItem(sentKey) !== "1"
        ) {
          localStorage.setItem(sentKey, "1");
          await showBrowserNotification(reminder.title, reminder.body, reminder.id);
        }
      }
    };

    const timer = window.setInterval(() => {
      void checkReminders();
    }, 30000);

    void checkReminders();

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  return null;
}
