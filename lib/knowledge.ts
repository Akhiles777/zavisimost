import { readFile } from "node:fs/promises";
import path from "node:path";

const KNOWLEDGE_FILES = [
  { fileName: "zav.txt", label: "Личная система пользователя" },
  { fileName: "base.txt", label: "Религиозная база" },
  { fileName: "book.txt", label: "Книга по зависимостям" },
  { fileName: "quran.txt", label: "Коран и связанные материалы" },
  { fileName: "effect.txt", label: "Эффекты и последствия" },
] as const;

const RELIGIOUS_HINTS = new Set([
  "аллах",
  "коран",
  "аят",
  "аяты",
  "дуа",
  "хадис",
  "намаз",
  "тауба",
  "грех",
  "рай",
  "ад",
  "шайтан",
  "азкар",
  "иман",
  "сабр",
  "молитва",
]);

const STOP_WORDS = new Set([
  "это",
  "как",
  "что",
  "для",
  "его",
  "она",
  "они",
  "или",
  "при",
  "без",
  "если",
  "потому",
  "только",
  "когда",
  "теперь",
  "тогда",
  "просто",
  "меня",
  "тебя",
  "себя",
  "сейчас",
  "после",
  "перед",
  "надо",
  "нужно",
  "чтобы",
  "есть",
  "было",
  "будет",
  "уже",
  "мне",
  "твой",
  "моей",
  "моего",
  "тоже",
  "еще",
  "the",
  "and",
  "for",
  "with",
]);

export type KnowledgeSourceStatus = {
  fileName: string;
  label: string;
  exists: boolean;
  isEmpty: boolean;
  size: number;
};

type LoadedKnowledgeSource = KnowledgeSourceStatus & {
  text: string;
};

type KnowledgeChunk = {
  fileName: string;
  label: string;
  index: number;
  content: string;
  tokens: string[];
};

let knowledgeSourcesPromise: Promise<LoadedKnowledgeSource[]> | null = null;
let knowledgeChunksPromise: Promise<KnowledgeChunk[]> | null = null;

function normalizeText(text: string) {
  return text.replace(/\r/g, "").replace(/\t/g, " ").replace(/\u0000/g, "").trim();
}

function tokenize(text: string) {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .split(/[^a-zа-яё0-9]+/iu)
        .map((token) => token.trim())
        .filter((token) => token.length > 2 && !STOP_WORDS.has(token)),
    ),
  );
}

function isReligiousQuery(tokens: string[]) {
  return tokens.some((token) => RELIGIOUS_HINTS.has(token));
}

function chunkText(source: LoadedKnowledgeSource) {
  const paragraphs = normalizeText(source.text)
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const chunks: KnowledgeChunk[] = [];
  let current = "";
  let index = 0;

  for (const paragraph of paragraphs) {
    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;

    if (candidate.length > 2200 && current) {
      chunks.push({
        fileName: source.fileName,
        label: source.label,
        index,
        content: current,
        tokens: tokenize(current),
      });
      current = paragraph;
      index += 1;
      continue;
    }

    current = candidate;
  }

  if (current) {
    chunks.push({
      fileName: source.fileName,
      label: source.label,
      index,
      content: current,
      tokens: tokenize(current),
    });
  }

  return chunks;
}

async function readKnowledgeSource(fileName: string, label: string) {
  const filePath = path.join(process.cwd(), fileName);

  try {
    const raw = await readFile(filePath, "utf8");
    const text = normalizeText(raw);

    return {
      fileName,
      label,
      text,
      exists: true,
      isEmpty: text.length === 0,
      size: raw.length,
    } satisfies LoadedKnowledgeSource;
  } catch {
    return {
      fileName,
      label,
      text: "",
      exists: false,
      isEmpty: true,
      size: 0,
    } satisfies LoadedKnowledgeSource;
  }
}

async function loadSources() {
  if (!knowledgeSourcesPromise) {
    knowledgeSourcesPromise = Promise.all(
      KNOWLEDGE_FILES.map((source) =>
        readKnowledgeSource(source.fileName, source.label),
      ),
    );
  }

  return knowledgeSourcesPromise;
}

async function loadChunks() {
  if (!knowledgeChunksPromise) {
    knowledgeChunksPromise = loadSources().then((sources) =>
      sources
        .filter(
          (source) =>
            source.exists &&
            !source.isEmpty &&
            (source.fileName === "base.txt" ||
              source.fileName === "book.txt" ||
              source.fileName === "quran.txt" ||
              source.fileName === "effect.txt"),
        )
        .flatMap(chunkText),
    );
  }

  return knowledgeChunksPromise;
}

function scoreChunk(chunk: KnowledgeChunk, queryTokens: string[], religious: boolean) {
  if (queryTokens.length === 0) {
    return chunk.fileName === "book.txt" && chunk.index === 0 ? 1 : 0;
  }

  let score = 0;

  for (const token of queryTokens) {
    if (chunk.tokens.includes(token)) {
      score += 4;
    } else if (chunk.content.toLowerCase().includes(token)) {
      score += 1;
    }
  }

  if (religious && chunk.fileName === "base.txt") {
    score += 2;
  }

  if (religious && chunk.fileName === "quran.txt") {
    score += 4;
  }

  if (!religious && chunk.fileName === "book.txt") {
    score += 1;
  }

  if (!religious && chunk.fileName === "effect.txt") {
    score += 2;
  }

  return score;
}

export async function loadKnowledgeBase() {
  const sources = await loadSources();
  const existingSources = sources.filter((source) => source.exists);

  return {
    text: existingSources.map((source) => source.text).join("\n\n"),
    exists: existingSources.length > 0,
    isEmpty: existingSources.every((source) => source.isEmpty),
    size: existingSources.reduce((sum, source) => sum + source.size, 0),
    sources: sources.map(({ fileName, label, exists, isEmpty, size }) => ({
      fileName,
      label,
      exists,
      isEmpty,
      size,
    })),
  };
}

export async function buildKnowledgeContext(query: string) {
  const sources = await loadSources();
  const chunks = await loadChunks();
  const queryTokens = tokenize(query);
  const religious = isReligiousQuery(queryTokens);
  const sections: string[] = [];
  let usedCharacters = 0;

  const primarySource = sources.find((source) => source.fileName === "zav.txt");

  if (primarySource?.exists && !primarySource.isEmpty) {
    sections.push(
      `Источник: ${primarySource.fileName} (${primarySource.label})\n${primarySource.text}`,
    );
    usedCharacters += primarySource.text.length;
  }

  const rankedChunks = chunks
    .map((chunk) => ({
      chunk,
      score: scoreChunk(chunk, queryTokens, religious),
    }))
    .filter(({ score, chunk }) =>
      queryTokens.length === 0 ? chunk.fileName === "book.txt" && chunk.index === 0 : score > 0,
    )
    .sort((left, right) => right.score - left.score || left.chunk.index - right.chunk.index);

  const seen = new Set<string>();

  for (const { chunk } of rankedChunks) {
    const key = `${chunk.fileName}:${chunk.index}`;

    if (seen.has(key)) {
      continue;
    }

    const addition = `Источник: ${chunk.fileName} (${chunk.label})\n${chunk.content}`;

    if (usedCharacters + addition.length > 16000) {
      break;
    }

    sections.push(addition);
    usedCharacters += addition.length;
    seen.add(key);

    if (seen.size >= 4) {
      break;
    }
  }

  return {
    text:
      sections.join("\n\n") ||
      "Дополнительные базы знаний пока не дали подходящих фрагментов. Опирайся на базовые правила ассистента и не выдумывай содержание файлов.",
    sources: sources.map(({ fileName, label, exists, isEmpty, size }) => ({
      fileName,
      label,
      exists,
      isEmpty,
      size,
    })),
  };
}
