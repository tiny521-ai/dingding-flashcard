import { prisma } from "./prisma";

/**
 * Get CEFR level for a word from the cached database.
 * Returns null if word not found or DB not available.
 */
export async function getCEFRLevel(english: string): Promise<string | null> {
  try {
    const word = english.toLowerCase().trim();
    const record = await prisma.cefrWord.findFirst({
      where: { english: word },
      select: { cefrLevel: true },
    });
    return record?.cefrLevel ?? null;
  } catch {
    return null;
  }
}

/**
 * Filter a definition list to child-friendly CEFR levels (A1-B1).
 */
export function isChildFriendlyLevel(level: string | null): boolean {
  if (!level) return true; // show all if level unknown
  return ["A1", "A2", "B1"].includes(level);
}

/**
 * Map CEFR level to Chinese label.
 */
export function cefrLabel(level: string | null): string {
  const map: Record<string, string> = {
    A1: "入门",
    A2: "基础",
    B1: "中级",
    B2: "中高级",
    C1: "高级",
    C2: "精通",
  };
  return level ? map[level] ?? level : "未知";
}
