"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState, useTransition } from "react";
import {
  CHAT_STORAGE_KEY,
  PROFILE_MEMORY_STORAGE_KEY,
  parseStoredProfileMemory,
} from "@/lib/client-storage";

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
    sources: Array<{
      fileName: string;
      label: string;
      exists: boolean;
      isEmpty: boolean;
      size: number;
    }>;
  };
} | null;

const quickActions = [
  {
    label: "SOS при тяге",
    prompt:
      "У меня сейчас сильная тяга. Сразу переведи меня в экстренный режим: что делать в ближайшие 10 минут по шагам.",
  },
  {
    label: "План на день",
    prompt:
      "Собери мне четкий и короткий план на сегодня: вера, учеба или работа, тело, защита от триггеров, вечер.",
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
      "Я твой личный ассистент. Могу собрать план на день, перевести в SOS-режим при тяге, помочь после срыва и держать тебя в системе ежедневно.",
  },
];

const sosSteps = [
  "Стоп. Это волна, а не приказ",
  "90 секунд дыхания без телефона",
  "Встать и выйти из точки риска",
  "Холодная вода и короткая физическая нагрузка",
  "Дуа, аят и план на ближайший час",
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

export function AssistantDashboard() {
  const [messages, setMessages] = useState<ChatMessage[]>(defaultMessages);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<AssistantStatus>(null);
  const [profileMemory, setProfileMemory] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(parseStoredMessages(localStorage.getItem(CHAT_STORAGE_KEY)));
    setProfileMemory(
      parseStoredProfileMemory(localStorage.getItem(PROFILE_MEMORY_STORAGE_KEY)),
    );
  }, []);

  useEffect(() => {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-20)));
  }, [messages]);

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

  const memoryReady = profileMemory.trim().length > 0;
  const activeSources =
    status?.knowledge.sources.filter((source) => source.exists && !source.isEmpty).length || 0;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <section className="flex min-h-[78vh] min-w-0 flex-col rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(11,12,17,0.96),rgba(7,8,12,0.88))] shadow-[0_28px_70px_rgba(0,0,0,0.38)]">
        <div className="border-b border-white/8 px-5 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Чат
              </div>
              <h1 className="mt-2 font-[family-name:var(--font-heading)] text-2xl text-zinc-50 md:text-3xl">
                Быстрый диалог с ассистентом
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-zinc-200 transition hover:border-[#d2b884]/40 hover:text-white"
                href="/profile"
              >
                Профиль
              </Link>
              <Link
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-zinc-200 transition hover:border-[#d2b884]/40 hover:text-white"
                href="/settings"
              >
                Настройки
              </Link>
              <button
                className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-2 text-sm text-zinc-300 transition hover:border-red-400/25 hover:bg-red-500/8 hover:text-red-100"
                onClick={() => setMessages(defaultMessages)}
                disabled={isPending}
                type="button"
              >
                Очистить чат
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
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

          {error && (
            <div className="mt-4 rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-sm text-red-100">
              {error}
            </div>
          )}
        </div>

        <div className="min-h-[420px] flex-1 overflow-y-auto px-5 py-5">
          <div className="space-y-4">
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
        </div>

        <form
          className="border-t border-white/8 bg-[linear-gradient(180deg,rgba(10,12,17,0.96),rgba(9,10,14,0.98))] px-5 py-4"
          onSubmit={handleSubmit}
        >
          <label className="sr-only" htmlFor="assistant-input">
            Сообщение ассистенту
          </label>
          <div className="flex flex-col gap-3 md:flex-row">
            <textarea
              id="assistant-input"
              className="min-h-24 flex-1 rounded-[22px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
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

      <aside className="space-y-4">
        <section className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,11,16,0.94),rgba(8,9,13,0.9))] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)]">
          <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
            Короткий статус
          </h2>
          <div className="mt-4 space-y-3 text-sm text-zinc-300">
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
              Модель: {status?.model || "загрузка..."}
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
              Память: {memoryReady ? "подключена" : "не заполнена"}
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
              Источники: {activeSources > 0 ? `${activeSources} активных` : "нет данных"}
            </div>
          </div>
        </section>

        <section className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,11,16,0.94),rgba(8,9,13,0.9))] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)]">
          <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
            SOS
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
        </section>
      </aside>
    </div>
  );
}
