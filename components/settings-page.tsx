"use client";

import { useEffect, useState } from "react";
import { REMINDERS_STORAGE_KEY, type ReminderSettings, parseStoredReminders } from "@/lib/client-storage";

type AssistantStatus = {
  model: string;
  hasApiKey: boolean;
  knowledge: {
    exists: boolean;
    isEmpty: boolean;
    size: number;
    sources: Array<{
      fileName: string;
      label: string;
      exists: boolean;
      isEmpty: boolean;
      size: number;
    }>;
  };
} | null;

export function SettingsPage() {
  const [status, setStatus] = useState<AssistantStatus>(null);
  const [error, setError] = useState("");
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >(() => {
    if (typeof window === "undefined") {
      return "default";
    }

    if (!("Notification" in window)) {
      return "unsupported";
    }

    return Notification.permission;
  });
  const [reminders, setReminders] = useState<ReminderSettings>(() => {
    if (typeof window === "undefined") {
      return {
        enabled: true,
        morningTime: "08:30",
        eveningTime: "21:30",
      };
    }

    return parseStoredReminders(localStorage.getItem(REMINDERS_STORAGE_KEY));
  });

  useEffect(() => {
    fetch("/api/assistant/status")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Не удалось получить статус ассистента.");
        }

        return (await response.json()) as AssistantStatus;
      })
      .then(setStatus)
      .catch((reason: unknown) => {
        setError(
          reason instanceof Error
            ? reason.message
            : "Не удалось загрузить настройки ассистента.",
        );
      });
  }, []);

  useEffect(() => {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
  }, [reminders]);

  async function requestNotifications() {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  }

  const activeSources =
    status?.knowledge.sources.filter((source) => source.exists && !source.isEmpty) || [];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-6">
        <header className="rounded-[28px] border border-white/12 bg-[linear-gradient(135deg,rgba(9,10,15,0.94),rgba(19,20,26,0.82))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.42)] md:p-7">
          <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-400">
            Настройки
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-heading)] text-3xl text-zinc-50 md:text-5xl">
            Уведомления и системные параметры
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-300 md:text-base">
            Здесь собраны только технические и ежедневные настройки. Сам чат и
            личная память теперь живут отдельно.
          </p>

          {error && (
            <div className="mt-5 rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-sm text-red-100">
              {error}
            </div>
          )}
        </header>

        <section className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,11,16,0.94),rgba(8,9,13,0.9))] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)]">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl text-zinc-50">
            Напоминания
          </h2>

          <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-200">
            <span>Режим напоминаний</span>
            <button
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                reminders.enabled ? "bg-[#d2b884] text-[#17130a]" : "bg-white/10 text-zinc-300"
              }`}
              onClick={() =>
                setReminders((current) => ({
                  ...current,
                  enabled: !current.enabled,
                }))
              }
              type="button"
            >
              {reminders.enabled ? "включен" : "выключен"}
            </button>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="text-sm text-zinc-200">
              Утреннее время
              <input
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-100 outline-none"
                type="time"
                value={reminders.morningTime}
                onChange={(event) =>
                  setReminders((current) => ({
                    ...current,
                    morningTime: event.target.value,
                  }))
                }
              />
            </label>
            <label className="text-sm text-zinc-200">
              Вечернее время
              <input
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-100 outline-none"
                type="time"
                value={reminders.eveningTime}
                onChange={(event) =>
                  setReminders((current) => ({
                    ...current,
                    eveningTime: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <button
            className="mt-4 rounded-2xl border border-[#d2b884]/40 bg-[#d2b884]/12 px-4 py-3 text-sm font-semibold text-[#f4e8bf] transition hover:bg-[#d2b884]/18"
            onClick={requestNotifications}
            type="button"
          >
            {notificationPermission === "granted"
              ? "Разрешение уже выдано"
              : "Разрешить уведомления"}
          </button>

          <p className="mt-3 text-xs leading-5 text-zinc-500">
            Сейчас это локальные браузерные уведомления. Для полностью автономных
            пушей при закрытом браузере позже можно добавить отдельный backend
            или Telegram-бота.
          </p>
        </section>

        <section className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,11,16,0.94),rgba(8,9,13,0.9))] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)]">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl text-zinc-50">
            База знаний
          </h2>
          <div className="mt-4 grid gap-3">
            {activeSources.map((source) => (
              <div
                key={source.fileName}
                className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300"
              >
                <div className="text-zinc-100">{source.fileName}</div>
                <div className="mt-1 text-xs leading-5 text-zinc-500">
                  {source.label} · {Math.round(source.size / 1024)} KB
                </div>
              </div>
            ))}
          </div>
        </section>
      </section>

      <aside className="space-y-6">
        <section className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,11,16,0.94),rgba(8,9,13,0.9))] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)]">
          <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
            Статус
          </h2>
          <div className="mt-4 space-y-3 text-sm text-zinc-300">
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
              Модель: {status?.model || "загрузка..."}
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
              API: {status?.hasApiKey ? "подключен" : "не найден"}
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
              Уведомления: {notificationPermission}
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}
