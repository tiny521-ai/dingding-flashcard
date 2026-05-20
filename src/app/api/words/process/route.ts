import { NextRequest, NextResponse } from "next/server";
import { lookupWord } from "@/lib/dictionary";
import { getCEFRLevel } from "@/lib/cefr";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }

    const rawWords = text
      .split("\n")
      .map((w: string) => w.trim())
      .filter(Boolean)
      .slice(0, 100); // max 100 words

    const unique = [...new Set(rawWords)];

    // Process in batches (concurrency 5)
    const results = [];
    for (let i = 0; i < unique.length; i += 5) {
      const batch = unique.slice(i, i + 5);
      const batchResults = await Promise.all(
        batch.map(async (word) => {
          const dict = await lookupWord(word);
          const cefr = await getCEFRLevel(word);
          return {
            english: word,
            phoneticIpa: dict?.phoneticIpa ?? null,
            definition: dict?.definition ?? null,
            cefrLevel: cefr,
            audioUrl: dict?.audioUrl ?? null,
          };
        })
      );
      results.push(...batchResults);
    }

    return NextResponse.json({ words: results });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
