export type ReminderSettings = {
  enabled: boolean;
  morningTime: string;
  eveningTime: string;
};

export const CHAT_STORAGE_KEY = "sabr-chat-history";
export const REMINDERS_STORAGE_KEY = "sabr-reminders";
export const PROFILE_MEMORY_STORAGE_KEY = "sabr-profile-memory";
export const REMINDER_SENT_PREFIX = "sabr-reminder-sent";

export function parseStoredReminders(raw: string | null): ReminderSettings {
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

export function parseStoredProfileMemory(raw: string | null) {
  return raw?.trim() || "";
}
