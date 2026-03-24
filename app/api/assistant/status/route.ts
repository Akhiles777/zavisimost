import { NextResponse } from "next/server";
import { DEFAULT_OPENROUTER_MODEL } from "@/lib/assistant";
import { loadKnowledgeBase } from "@/lib/knowledge";

export async function GET() {
  const knowledge = await loadKnowledgeBase();

  return NextResponse.json({
    model: DEFAULT_OPENROUTER_MODEL,
    hasApiKey: Boolean(process.env.OPENROUTER_API_KEY),
    knowledge: {
      exists: knowledge.exists,
      isEmpty: knowledge.isEmpty,
      size: knowledge.size,
      sources: knowledge.sources,
    },
  });
}
