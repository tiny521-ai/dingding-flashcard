import { fetchDictionaryWord } from "cambridge-dictionary-api";

interface WordData {
  english: string;
  phoneticIpa: string | null;
  audioUrl: string | null;
  definition: string | null;
  cefrLevel: string | null;
}

/** Strip leading/trailing slashes from IPA text */
function cleanIpa(ipa: string | undefined | null): string | null {
  if (!ipa) return null;
  let cleaned = ipa.trim();
  if (cleaned.startsWith("/")) cleaned = cleaned.slice(1);
  if (cleaned.endsWith("/")) cleaned = cleaned.slice(0, -1);
  return cleaned || null;
}

/**
 * Look up Chinese translation from ECDICT (770k professional entries).
 * Uses dynamic import so build does not hard-fail if ecdict path resolution differs by environment.
 */
async function lookupEcdict(english: string): Promise<string | null> {
  try {
    const mod = await import("ecdict");
    const result: unknown = mod.searchWord(english, { caseInsensitive: true });
    const translation =
      typeof result === "object" && result !== null && "translation" in result
        ? (result as { translation?: string }).translation
        : undefined;

    if (!translation || typeof translation !== "string") return null;
    return translation.replace(/\\n/g, "\n").trim() || null;
  } catch {
    return null;
  }
}

/**
 * Look up IPA + UK audio from Cambridge Dictionary (professional British pronunciation).
 * Falls back to Free Dictionary API if Cambridge doesn't have the word.
 */
async function lookupCambridge(
  english: string
): Promise<{ ipa: string | null; audio: string | null }> {
  try {
    const result = await fetchDictionaryWord(english);
    const ukAudio = (result as { dialects?: { uk?: { audio?: string } } })?.dialects?.uk?.audio;
    const ukPhonetic = (result as { dialects?: { uk?: { phonetic?: string } } })?.dialects?.uk?.phonetic;

    if (ukAudio) {
      return { ipa: cleanIpa(ukPhonetic), audio: ukAudio };
    }
  } catch {
    // Cambridge lookup failed, fall through to FreeDict
  }
  return { ipa: null, audio: null };
}

/**
 * Fallback: Free Dictionary API for IPA + audio.
 */
async function lookupFreeDict(
  english: string
): Promise<{ ipa: string | null; audio: string | null }> {
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(english)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return { ipa: null, audio: null };
    const data = (await res.json()) as Array<{
      phonetics?: Array<{ text?: string; audio?: string }>;
      meanings?: Array<{ definitions?: Array<{ definition?: string }> }>;
    }>;
    if (!data.length) return { ipa: null, audio: null };

    const phonetics = data[0].phonetics ?? [];
    const hasAudio = (p: { audio?: string }) => !!(p.audio && p.audio.length > 0);
    const best =
      phonetics.find((p) => hasAudio(p) && p.audio!.includes("-uk")) ??
      phonetics.find((p) => hasAudio(p));

    return {
      ipa: cleanIpa(best?.text ?? phonetics.find((p) => p.text)?.text),
      audio: best?.audio ?? phonetics.find((p) => hasAudio(p))?.audio ?? null,
    };
  } catch {
    return { ipa: null, audio: null };
  }
}

/**
 * Minimal definition fallback when ECDICT is unavailable.
 */
async function lookupFreeDictDefinition(english: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(english)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{
      meanings?: Array<{ definitions?: Array<{ definition?: string }> }>;
    }>;
    const definition = data?.[0]?.meanings?.[0]?.definitions?.[0]?.definition;
    return typeof definition === "string" ? definition.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Look up a word:
 *   Definition = ECDICT (professional Chinese) -> FreeDict definition fallback
 *   IPA+Audio  = Cambridge Dictionary -> FreeDict (fallback)
 */
export async function lookupWord(english: string): Promise<WordData | null> {
  const [ecdictDefinition, cambridge] = await Promise.all([
    lookupEcdict(english),
    lookupCambridge(english),
  ]);

  let ipa = cambridge.ipa;
  let audio = cambridge.audio;

  if (!audio) {
    const fd = await lookupFreeDict(english);
    ipa = ipa ?? fd.ipa;
    audio = fd.audio;
  }

  const definition = ecdictDefinition ?? (await lookupFreeDictDefinition(english));

  if (!definition && !ipa) return null;

  return { english, phoneticIpa: ipa, audioUrl: audio, definition, cefrLevel: null };
}

/**
 * Batch lookup words - runs in parallel with concurrency limit.
 */
export async function batchLookupWords(
  words: string[],
  concurrency = 3
): Promise<Map<string, WordData | null>> {
  const results = new Map<string, WordData | null>();
  for (let i = 0; i < words.length; i += concurrency) {
    const batch = words.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map(async (word) => {
        const data = await lookupWord(word);
        return [word, data] as const;
      })
    );
    for (const [word, data] of batchResults) {
      results.set(word, data);
    }
  }
  return results;
}
