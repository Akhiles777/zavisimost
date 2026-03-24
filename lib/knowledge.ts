import { readFile } from "node:fs/promises";
import path from "node:path";

const KNOWLEDGE_PATH = path.join(process.cwd(), "zav.txt");

export async function loadKnowledgeBase() {
  try {
    const raw = await readFile(KNOWLEDGE_PATH, "utf8");
    const trimmed = raw.trim();

    return {
      text: trimmed,
      exists: true,
      isEmpty: trimmed.length === 0,
      size: raw.length,
    };
  } catch {
    return {
      text: "",
      exists: false,
      isEmpty: true,
      size: 0,
    };
  }
}
