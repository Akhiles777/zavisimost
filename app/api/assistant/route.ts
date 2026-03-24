import { NextResponse } from "next/server";
import {
  buildAssistantSystemPrompt,
  DEFAULT_OPENROUTER_MODEL,
  normalizeAssistantOutput,
} from "@/lib/assistant";

type IncomingMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENROUTER_API_KEY is not configured." },
      { status: 500 },
    );
  }

  const body = (await request.json()) as {
    messages?: IncomingMessage[];
    profileMemory?: string;
  };

  const messages = Array.isArray(body.messages)
    ? body.messages.filter(
        (message) =>
          message &&
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string" &&
          message.content.trim().length > 0,
      )
    : [];

  if (messages.length === 0) {
    return NextResponse.json(
      { error: "At least one message is required." },
      { status: 400 },
    );
  }

  const latestUserMessage =
    [...messages].reverse().find((message) => message.role === "user")?.content || "";
  const systemPrompt = await buildAssistantSystemPrompt(
    body.profileMemory,
    latestUserMessage,
  );

  const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Zavisimost Assistant",
    },
    body: JSON.stringify({
      model: DEFAULT_OPENROUTER_MODEL,
      temperature: 0.7,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((message) => ({
          role: message.role,
          content: message.content.trim(),
        })),
      ],
    }),
  });

  const payload = (await upstream.json().catch(() => null)) as
    | {
        error?: { message?: string };
        choices?: Array<{
          message?: {
            content?: string;
          };
        }>;
      }
    | null;

  if (!upstream.ok) {
    return NextResponse.json(
      {
        error:
          payload?.error?.message ||
          "OpenRouter request failed. Check the key, model, or quota.",
      },
      { status: upstream.status },
    );
  }

  const content = payload?.choices?.[0]?.message?.content?.trim();

  if (!content) {
    return NextResponse.json(
      { error: "Assistant returned an empty response." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    content: normalizeAssistantOutput(content),
    model: DEFAULT_OPENROUTER_MODEL,
  });
}
