"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";

type ChatRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

type AssistantStatus = {
  model: string;
  hasApiKey: boolean;
  knowledge: {
    exists: boolean;
    isEmpty: boolean;
    size: number;
  };
} | null;

type ReminderSettings = {
  enabled: boolean;
  morningTime: string;
  eveningTime: string;
};

const CHAT_STORAGE_KEY = "sabr-chat-history";
const REMINDERS_STORAGE_KEY = "sabr-reminders";
const PROFILE_MEMORY_STORAGE_KEY = "sabr-profile-memory";
const REMINDER_SENT_PREFIX = "sabr-reminder-sent";

const quickActions = [
  {
    label: "SOS при тяге",
    prompt:
      "У меня сейчас сильная тяга. Сразу переведи меня в экстренный режим: что делать в ближайшие 10 минут по шагам.",
  },
  {
    label: "План на день",
    prompt:
      "Собери мне четкий и короткий план на сегодня: вера, учеба/работа, тело, защита от триггеров, вечер.",
  },
  {
    label: "После срыва",
    prompt:
      "У меня был срыв. Помоги мне без паники: тауба, анализ, усиление границ на 72 часа, возврат в систему сегодня.",
  },
  {
    label: "Вечерний разбор",
    prompt:
      "Проведи со мной вечерний разбор дня: что получилось, где были риски, что исправить завтра.",
  },
];

const defaultMessages: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Я твой личный ассистент по дисциплине и восстановлению. Могу собрать план на день, перевести в SOS-режим при тяге, провести вечерний разбор и помочь вернуться в систему после срыва.",
  },
];

const ritualItems = [
  "Намаз вовремя и короткое дуа после молитвы.",
  "Коран ежедневно, даже немного.",
  "Проверка HALT днем и вечером.",
  "Физическая нагрузка и сон без телефона ночью.",
  "Не оставаться в точке риска без цели.",
];

const sosSteps = [
  "Стоп. Это волна, не приказ.",
  "90 секунд дыхания без телефона.",
  "Встать и выйти из точки риска.",
  "Холодная вода и короткая физическая нагрузка.",
  "Дуа, аят, возврат к плану на ближайший час.",
];

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function trimHistory(messages: ChatMessage[]) {
  return messages.slice(-12).map(({ role, content }) => ({ role, content }));
}

function parseStoredMessages(raw: string | null) {
  if (!raw) {
    return defaultMessages;
  }

  try {
    const parsed = JSON.parse(raw) as ChatMessage[];

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return defaultMessages;
    }

    return parsed.filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string",
    );
  } catch {
    return defaultMessages;
  }
}

function parseStoredReminders(raw: string | null): ReminderSettings {
  if (!raw) {
    return {
      enabled: true,
      morningTime: "08:30",
      eveningTime: "21:30",
    };
  }

  try {
    const parsed = JSON.parse(raw) as ReminderSettings;

    return {
      enabled: Boolean(parsed.enabled),
      morningTime: parsed.morningTime || "08:30",
      eveningTime: parsed.eveningTime || "21:30",
    };
  } catch {
    return {
      enabled: true,
      morningTime: "08:30",
      eveningTime: "21:30",
    };
  }
}

function parseStoredProfileMemory(raw: string | null) {
  return raw?.trim() || "";
}

function buildCheckInPrompt({
  urge,
  stress,
  energy,
  focus,
  notes,
}: {
  urge: number;
  stress: number;
  energy: number;
  focus: number;
  notes: string;
}) {
  return [
    "Собери мне персональный план на сегодня на основе check-in.",
    `Тяга: ${urge}/5`,
    `Стресс: ${stress}/5`,
    `Энергия: ${energy}/5`,
    `Фокус: ${focus}/5`,
    `Заметки: ${notes.trim() || "без дополнительных заметок"}`,
    "Дай короткий реалистичный план на день и отдельный блок, что делать при риске срыва.",
  ].join("\n");
}

export function AssistantDashboard() {
  const [messages, setMessages] = useState<ChatMessage[]>(defaultMessages);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<AssistantStatus>(null);
  const [error, setError] = useState("");
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");
  const [reminders, setReminders] = useState<ReminderSettings>({
    enabled: true,
    morningTime: "08:30",
    eveningTime: "21:30",
  });
  const [profileMemory, setProfileMemory] = useState("");
  const [urge, setUrge] = useState(1);
  const [stress, setStress] = useState(2);
  const [energy, setEnergy] = useState(3);
  const [focus, setFocus] = useState(3);
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(parseStoredMessages(localStorage.getItem(CHAT_STORAGE_KEY)));
    setReminders(
      parseStoredReminders(localStorage.getItem(REMINDERS_STORAGE_KEY)),
    );
    setProfileMemory(
      parseStoredProfileMemory(localStorage.getItem(PROFILE_MEMORY_STORAGE_KEY)),
    );

    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
    } else {
      setNotificationPermission(Notification.permission);
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-20)));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem(PROFILE_MEMORY_STORAGE_KEY, profileMemory);
  }, [profileMemory]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPending]);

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
            : "Не удалось загрузить статус ассистента.",
        );
      });
  }, []);

  useEffect(() => {
    if (
      !reminders.enabled ||
      notificationPermission !== "granted" ||
      typeof window === "undefined"
    ) {
      return;
    }

    const checkReminders = async () => {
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
  }, [notificationPermission, reminders]);

  async function showBrowserNotification(
    title: string,
    body: string,
    tag: string,
  ) {
    if (!("Notification" in window) || Notification.permission !== "granted") {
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

  async function requestNotifications() {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
  }

  async function handleMemoryUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      setProfileMemory(text.trim());
      setError("");
    } catch {
      setError("Не удалось прочитать файл с характеристикой.");
    } finally {
      event.target.value = "";
    }
  }

  function pushAssistantMessage(content: string) {
    setMessages((current) => [
      ...current,
      {
        id: createId(),
        role: "assistant",
        content,
      },
    ]);
  }

  function sendPrompt(prompt: string) {
    const trimmed = prompt.trim();

    if (!trimmed || isPending) {
      return;
    }

    setError("");
    const userMessage = {
      id: createId(),
      role: "user" as const,
      content: trimmed,
    };

    const optimisticMessages = [...messages, userMessage];
    setMessages(optimisticMessages);
    setInput("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/assistant", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: trimHistory(optimisticMessages),
            profileMemory,
          }),
        });

        const payload = (await response.json()) as {
          content?: string;
          error?: string;
        };

        if (!response.ok || !payload.content) {
          throw new Error(payload.error || "Ассистент не смог ответить.");
        }

        pushAssistantMessage(payload.content);
      } catch (reason: unknown) {
        const message =
          reason instanceof Error
            ? reason.message
            : "Ошибка при обращении к ассистенту.";

        setError(message);
        pushAssistantMessage(
          `Сейчас не удалось получить ответ от модели. Причина: ${message}`,
        );
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendPrompt(input);
  }

  function handleCheckIn() {
    sendPrompt(buildCheckInPrompt({ urge, stress, energy, focus, notes }));
  }

  const knowledgeReady =
    status?.knowledge.exists && !status.knowledge.isEmpty && status.knowledge.size > 0;
  const memoryReady = profileMemory.trim().length > 0;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-5 md:px-8 md:py-8">
      <header className="rounded-[28px] border border-white/12 bg-[linear-gradient(135deg,rgba(9,10,15,0.94),rgba(19,20,26,0.82))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.42)] md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-400">
              Сабр · Личный AI-ассистент
            </p>
            <h1 className="mt-3 font-[family-name:var(--font-heading)] text-3xl leading-tight text-zinc-50 md:text-5xl">
              Ежедневный центр дисциплины, восстановления и поддержки
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-300 md:text-base">
              Ассистент работает через OpenRouter, опирается на локальную базу
              знаний из `zav.txt`, помогает при тяге, после срыва и в обычном
              режиме дня.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[420px]">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                Модель
              </div>
              <div className="mt-2 text-sm text-zinc-100">
                {status?.model || "загрузка..."}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                API
              </div>
              <div className="mt-2 text-sm text-zinc-100">
                {status?.hasApiKey ? "подключен" : "не найден"}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                База знаний
              </div>
              <div className="mt-2 text-sm text-zinc-100">
                {knowledgeReady ? "загружена" : "пока пусто"}
              </div>
            </div>
          </div>
        </div>

        {!knowledgeReady && (
          <div className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-400/8 p-4 text-sm leading-6 text-amber-100">
            `zav.txt` был пустым, поэтому я уже задал стартовую базу знаний.
            Ты можешь дальше дополнять этот файл, а ассистент начнет учитывать
            новые материалы автоматически.
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-sm text-red-100">
            {error}
          </div>
        )}
      </header>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_1.5fr_0.95fr]">
        <aside className="flex flex-col gap-6">
          <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
            <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
              Check-in на сегодня
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              За 30 секунд даем ассистенту твое текущее состояние и получаем
              план на день.
            </p>

            <div className="mt-5 space-y-4">
              <label className="block text-sm text-zinc-300">
                Тяга: {urge}/5
                <input
                  className="mt-2 w-full accent-[#d2b884]"
                  type="range"
                  min="0"
                  max="5"
                  value={urge}
                  onChange={(event) => setUrge(Number(event.target.value))}
                />
              </label>
              <label className="block text-sm text-zinc-300">
                Стресс: {stress}/5
                <input
                  className="mt-2 w-full accent-[#d2b884]"
                  type="range"
                  min="0"
                  max="5"
                  value={stress}
                  onChange={(event) => setStress(Number(event.target.value))}
                />
              </label>
              <label className="block text-sm text-zinc-300">
                Энергия: {energy}/5
                <input
                  className="mt-2 w-full accent-[#d2b884]"
                  type="range"
                  min="0"
                  max="5"
                  value={energy}
                  onChange={(event) => setEnergy(Number(event.target.value))}
                />
              </label>
              <label className="block text-sm text-zinc-300">
                Фокус: {focus}/5
                <input
                  className="mt-2 w-full accent-[#d2b884]"
                  type="range"
                  min="0"
                  max="5"
                  value={focus}
                  onChange={(event) => setFocus(Number(event.target.value))}
                />
              </label>
              <label className="block text-sm text-zinc-300">
                Что сейчас происходит
                <textarea
                  className="mt-2 min-h-24 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                  placeholder="Например: устал, был стресс, тянет вечером, хочу не сорваться"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </label>
            </div>

            <button
              className="mt-5 w-full rounded-2xl bg-[#d2b884] px-4 py-3 text-sm font-semibold text-[#17130a] transition hover:bg-[#dfc897]"
              onClick={handleCheckIn}
              disabled={isPending}
              type="button"
            >
              Собрать план на сегодня
            </button>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
            <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
              SOS-протокол
            </h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-zinc-300">
              {sosSteps.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-3 rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#d2b884]/35 text-xs text-[#d2b884]">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <section className="flex min-h-[720px] flex-col rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(11,12,17,0.96),rgba(7,8,12,0.88))] shadow-[0_28px_70px_rgba(0,0,0,0.38)]">
          <div className="border-b border-white/8 px-5 py-4">
            <div className="flex flex-wrap gap-2">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-2 text-sm text-zinc-200 transition hover:border-[#d2b884]/50 hover:text-white"
                  onClick={() => sendPrompt(action.prompt)}
                  disabled={isPending}
                  type="button"
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.map((message) => (
              <article
                key={message.id}
                className={`max-w-[92%] rounded-[24px] px-4 py-3 text-sm leading-7 shadow-[0_14px_38px_rgba(0,0,0,0.18)] ${
                  message.role === "assistant"
                    ? "border border-white/10 bg-white/[0.05] text-zinc-100"
                    : "ml-auto border border-[#d2b884]/20 bg-[#d2b884]/10 text-[#f3ead6]"
                }`}
              >
                <div className="mb-2 text-[11px] uppercase tracking-[0.22em] text-zinc-500">
                  {message.role === "assistant" ? "Ассистент" : "Ты"}
                </div>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </article>
            ))}

            {isPending && (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-zinc-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#d2b884]" />
                Ассистент думает над ответом...
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            className="border-t border-white/8 px-5 py-4"
            onSubmit={handleSubmit}
          >
            <label className="sr-only" htmlFor="assistant-input">
              Сообщение ассистенту
            </label>
            <div className="flex flex-col gap-3 md:flex-row">
              <textarea
                id="assistant-input"
                className="min-h-28 flex-1 rounded-[22px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                placeholder="Например: собери мне план на сегодня, помоги после срыва, переведи в SOS-режим..."
                value={input}
                onChange={(event) => setInput(event.target.value)}
              />
              <button
                className="rounded-[22px] bg-[#d2b884] px-5 py-3 text-sm font-semibold text-[#17130a] transition hover:bg-[#dfc897] md:self-end"
                disabled={isPending || !input.trim()}
                type="submit"
              >
                Отправить
              </button>
            </div>
          </form>
        </section>

        <aside className="flex flex-col gap-6">
          <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
            <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
              Память о человеке
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Здесь хранится личная характеристика. Ассистент будет учитывать
              ее в каждом ответе.
            </p>

            <label className="mt-4 block text-sm text-zinc-300">
              Характеристика
              <textarea
                className="mt-2 min-h-52 w-full rounded-[22px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
                placeholder="Например: возраст, режим дня, триггеры, слабые часы, цели, как лучше со мной разговаривать, что меня поддерживает, где я чаще срываюсь"
                value={profileMemory}
                onChange={(event) => setProfileMemory(event.target.value)}
              />
            </label>

            <div className="mt-4 flex flex-col gap-3">
              <label className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-200 transition hover:border-[#d2b884]/40">
                Загрузить txt с характеристикой
                <input
                  className="mt-2 block w-full text-xs text-zinc-400 file:mr-3 file:rounded-full file:border-0 file:bg-[#d2b884] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#17130a]"
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleMemoryUpload}
                />
              </label>

              <button
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-200 transition hover:border-red-400/30 hover:bg-red-500/8 hover:text-red-100"
                onClick={() => setProfileMemory("")}
                type="button"
              >
                Очистить память
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300">
              Состояние памяти: {memoryReady ? "заполнена" : "пока пусто"}
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-[linear-gradient(160deg,rgba(37,52,40,0.74),rgba(12,19,17,0.92))] p-5">
            <h2 className="font-[family-name:var(--font-heading)] text-xl text-[#f4e8bf]">
              Ежедневные уведомления
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#d9e5cf]">
              Встроены локальные браузерные напоминания для утреннего старта и
              вечернего контроля.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-200">
              <span>Режим напоминаний</span>
              <button
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  reminders.enabled
                    ? "bg-[#d2b884] text-[#17130a]"
                    : "bg-white/10 text-zinc-300"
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

            <div className="mt-4 grid gap-3">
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
              className="mt-4 w-full rounded-2xl border border-[#d2b884]/40 bg-[#d2b884]/12 px-4 py-3 text-sm font-semibold text-[#f4e8bf] transition hover:bg-[#d2b884]/18"
              onClick={requestNotifications}
              type="button"
            >
              {notificationPermission === "granted"
                ? "Разрешение уже выдано"
                : "Разрешить уведомления"}
            </button>

            <p className="mt-3 text-xs leading-5 text-[#d9e5cf]/85">
              Сейчас это локальные браузерные уведомления. Для полностью
              гарантированных пушей при закрытом браузере понадобится отдельный
              push backend или Telegram/мобильное приложение.
            </p>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
            <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
              Ежедневная база
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-300">
              {ritualItems.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
}
