"use client";
import { useState, useCallback, useEffect, useRef } from "react";
import { enqueue, dequeueAll } from "@/lib/idb";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

export function useLearningSync() {
  const [queueLength, setQueueLength] = useState(0);
  const [isFlushing, setIsFlushing] = useState(false);
  const online = useOnlineStatus();
  const flushingRef = useRef(false);

  const enqueueCheckin = useCallback(async () => {
    if (online) {
      const res = await fetch("/api/checkin", { method: "POST" });
      if (!res.ok) throw new Error("Checkin failed");
      return;
    }
    await enqueue({ type: "checkin", payload: {} });
    setQueueLength((n) => n + 1);
  }, [online]);

  const enqueueTestResult = useCallback(async (wordId: string, correct: boolean) => {
    const payload = { wordId, correct };
    if (online) {
      return;
    }
    await enqueue({ type: "testResult", payload });
    setQueueLength((n) => n + 1);
  }, [online]);

  const flush = useCallback(async () => {
    if (flushingRef.current) return;
    flushingRef.current = true;
    setIsFlushing(true);

    try {
      const items = await dequeueAll();
      if (items.length === 0) {
        setQueueLength(0);
        return;
      }

      for (const item of items) {
        try {
          if (item.type === "checkin") {
            await fetch("/api/checkin", { method: "POST" });
          }
        } catch {
          await enqueue({ type: item.type, payload: item.payload });
        }
      }

      setQueueLength(0);
    } finally {
      flushingRef.current = false;
      setIsFlushing(false);
    }
  }, []);

  useEffect(() => {
    if (online && queueLength > 0) {
      flush();
    }
  }, [online, queueLength, flush]);

  return { enqueueCheckin, enqueueTestResult, queueLength, isFlushing };
}
