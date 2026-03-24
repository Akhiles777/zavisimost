"use client";

import { type ChangeEvent, useEffect, useState } from "react";
import { PROFILE_MEMORY_STORAGE_KEY, parseStoredProfileMemory } from "@/lib/client-storage";

const profilePrompts = [
  "Кто ты сейчас и в каком состоянии находишься",
  "Твои слабые часы, триггеры и места риска",
  "Как с тобой лучше разговаривать: жестче, мягче, кратко или подробно",
  "Твой режим дня, учеба, работа, сон, намаз",
  "Что реально помогает тебе быстро вернуться в контроль",
];

export function ProfilePage() {
  const [profileMemory, setProfileMemory] = useState("");
  const [savedProfileMemory, setSavedProfileMemory] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const stored = parseStoredProfileMemory(
      localStorage.getItem(PROFILE_MEMORY_STORAGE_KEY),
    );
    setProfileMemory(stored);
    setSavedProfileMemory(stored);
  }, []);

  async function handleMemoryUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      setProfileMemory(text.trim());
      setError("");
      setNotice("Файл загружен в форму. Теперь нажми Сохранить.");
    } catch {
      setError("Не удалось прочитать файл с характеристикой.");
    } finally {
      event.target.value = "";
    }
  }

  function handleSave() {
    localStorage.setItem(PROFILE_MEMORY_STORAGE_KEY, profileMemory.trim());
    setSavedProfileMemory(profileMemory.trim());
    setError("");
    setNotice("Профиль сохранён. Ассистент будет использовать эти данные в новых ответах.");
  }

  function handleClear() {
    setProfileMemory("");
    setSavedProfileMemory("");
    localStorage.removeItem(PROFILE_MEMORY_STORAGE_KEY);
    setError("");
    setNotice("Память очищена.");
  }

  const hasUnsavedChanges = profileMemory.trim() !== savedProfileMemory.trim();

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="rounded-[28px] border border-white/12 bg-[linear-gradient(135deg,rgba(9,10,15,0.94),rgba(19,20,26,0.82))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.42)] md:p-7">
        <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-400">
          Профиль
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-heading)] text-3xl text-zinc-50 md:text-5xl">
          Личная память ассистента
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-300 md:text-base">
          Здесь ты задаешь личный контекст. Чем точнее профиль, тем умнее и
          полезнее ответы ассистента в чате.
        </p>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-400/25 bg-red-500/10 p-4 text-sm text-red-100">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            {notice}
          </div>
        )}

        <label className="mt-6 block text-sm text-zinc-300">
          Характеристика
          <textarea
            className="mt-2 min-h-[420px] w-full rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-4 text-sm leading-7 text-zinc-100 outline-none placeholder:text-zinc-500"
            placeholder="Опиши себя для ассистента: режим, цели, слабые точки, типичные срывы, как тебя лучше вести, что тебе помогает."
            value={profileMemory}
            onChange={(event) => setProfileMemory(event.target.value)}
          />
        </label>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-200 transition hover:border-[#d2b884]/40">
            Загрузить txt с характеристикой
            <input
              className="mt-2 block w-full text-xs text-zinc-400 file:mr-3 file:rounded-full file:border-0 file:bg-[#d2b884] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#17130a]"
              type="file"
              accept=".txt,text/plain"
              onChange={handleMemoryUpload}
            />
          </label>

          <button
            className="rounded-2xl bg-[#d2b884] px-5 py-3 text-sm font-semibold text-[#17130a] transition hover:bg-[#dfc897] disabled:cursor-not-allowed disabled:opacity-60"
            onClick={handleSave}
            disabled={!hasUnsavedChanges}
            type="button"
          >
            Сохранить
          </button>

          <button
            className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-200 transition hover:border-red-400/30 hover:bg-red-500/8 hover:text-red-100"
            onClick={handleClear}
            type="button"
          >
            Очистить память
          </button>
        </div>
      </section>

      <aside className="space-y-6">
        <section className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,11,16,0.94),rgba(8,9,13,0.9))] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)]">
          <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
            Что сюда писать
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-300">
            {profilePrompts.map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,11,16,0.94),rgba(8,9,13,0.9))] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.26)]">
          <h2 className="font-[family-name:var(--font-heading)] text-xl text-zinc-50">
            Состояние памяти
          </h2>
          <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300">
            {savedProfileMemory.trim()
              ? `Сохранено символов: ${savedProfileMemory.trim().length}`
              : "Память пока пустая"}
          </div>
          <div className="mt-3 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300">
            {hasUnsavedChanges
              ? "Есть несохранённые изменения"
              : "Все изменения сохранены"}
          </div>
        </section>
      </aside>
    </div>
  );
}
