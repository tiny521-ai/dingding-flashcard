"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { getWords, setWords } from "@/lib/idb";

interface WordData {
  id: string;
  english: string;
  phoneticIpa?: string | null;
  definition?: string | null;
  cefrLevel?: string | null;
  audioUrl?: string | null;
}

export function useWordListSync(wordListId: string) {
  const [words, setWordsState] = useState<WordData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const fetchingRef = useRef(false);

  const syncWords = useCallback(async (signal: AbortSignal) => {
    if (!wordListId) return;

    try {
      // Step 1: Try IndexedDB first
      const cached = await getWords(wordListId);
      if (signal.aborted) return;

      if (cached) {
        setWordsState(cached.words);
        setLoading(false);
        setIsFromCache(true);
      }

      // Step 2: Background version check
      setIsSyncing(true);
      const verRes = await fetch(`/api/wordlists/${wordListId}/version`, { signal });
      if (!verRes.ok) throw new Error("Version check failed");
      const { version } = await verRes.json();
      if (signal.aborted) return;

      if (cached && cached.version === version) {
        setIsSyncing(false);
        return;
      }

      // Step 3: Full fetch
      const wordsRes = await fetch(`/api/words?wordListId=${wordListId}`, { signal });
      if (!wordsRes.ok) throw new Error("Words fetch failed");
      const freshWords: WordData[] = await wordsRes.json();
      if (signal.aborted) return;

      setWordsState(freshWords);
      setLoading(false);
      setIsFromCache(false);
      setWords(wordListId, version, freshWords).catch((e) => {
        console.warn("IndexedDB word cache write failed:", e);
      });
      setIsSyncing(false);
    } catch (err) {
      if (signal.aborted) return;
      setLoading(false);
      setIsSyncing(false);
      if (!words.length) {
        setError(err instanceof Error ? err.message : "加载失败");
      }
    }
  }, [wordListId]);

  useEffect(() => {
    const abort = new AbortController();
    let cancelled = false;

    setLoading(true);
    fetchingRef.current = true;

    const run = async () => {
      // Read cache first
      try {
        const cached = await getWords(wordListId);
        if (!cancelled && cached) {
          setWordsState(cached.words);
          setLoading(false);
          setIsFromCache(true);
        }
      } catch {}

      if (cancelled) return;

      try {
        setIsSyncing(true);
        const verRes = await fetch(`/api/wordlists/${wordListId}/version`, { signal: abort.signal });
        if (!verRes.ok || cancelled) { setIsSyncing(false); return; }
        const { version } = await verRes.json();
        if (cancelled) return;

        // Check if version matches cached
        let cachedVersion = -1;
        try {
          const c = await getWords(wordListId);
          cachedVersion = c?.version ?? -1;
        } catch {}
        if (cancelled) return;

        if (cachedVersion === version && cachedVersion >= 0) {
          setIsSyncing(false);
          return;
        }

        const wordsRes = await fetch(`/api/words?wordListId=${wordListId}`, { signal: abort.signal });
        if (!wordsRes.ok || cancelled) { setIsSyncing(false); return; }
        const freshWords: WordData[] = await wordsRes.json();
        if (cancelled) return;

        setWordsState(freshWords);
        setLoading(false);
        setIsFromCache(false);
        setWords(wordListId, version, freshWords).catch((e) => {
          console.warn("IndexedDB word cache write failed:", e);
        });
        setIsSyncing(false);
      } catch (err) {
        if (cancelled || abort.signal.aborted) return;
        setLoading(false);
        setIsSyncing(false);
        if (!words.length) {
          setError(err instanceof Error ? err.message : "加载失败");
        }
      } finally {
        fetchingRef.current = false;
      }
    };

    run();

    return () => {
      cancelled = true;
      abort.abort();
    };
  }, [wordListId]);

  return { words, loading, error, isFromCache, isSyncing };
}
