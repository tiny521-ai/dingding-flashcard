"use client";

import { useState, useCallback } from "react";
import Flashcard from "./Flashcard";
import AppIcon from "@/components/ui/AppIcon";

interface FlashcardData {
  english: string;
  phoneticIpa: string | null;
  definition: string | null;
  cefrLevel: string | null;
  audioUrl: string | null;
}

interface Props {
  cards: FlashcardData[];
  onComplete?: () => void;
}

export default function FlashcardDeck({ cards, onComplete }: Props) {
  const [index, setIndex] = useState(0);

  const goNext = useCallback(() => {
    if (index < cards.length - 1) {
      setIndex((i) => i + 1);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, cards.length, onComplete]);

  const goPrev = useCallback(() => {
    if (index > 0) setIndex((i) => i - 1);
  }, [index]);

  if (!cards.length) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        暂无单词
      </div>
    );
  }

  const card = cards[index];
  const progress = ((index + 1) / cards.length) * 100;

  return (
    <div className="flex flex-col gap-6 max-w-sm mx-auto w-full">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#84cc16] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-sm text-gray-400 font-mono tabular-nums min-w-[3rem] text-right">
          {index + 1}/{cards.length}
        </span>
      </div>

      <Flashcard key={`${card.english}-${index}`} card={card} />

      <div className="flex items-center justify-between gap-2">
        <button
          onClick={goPrev}
          disabled={index === 0}
          className="flex-1 rounded-xl border-2 border-[#84cc16]/30 bg-white px-3 py-3 text-sm font-semibold text-[#365314] transition-colors hover:bg-[#f7fee7] disabled:opacity-40 disabled:hover:bg-white"
        >
          上一页
        </button>
        <button
          onClick={goNext}
          className="flex-1 rounded-xl bg-[#84cc16] px-3 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          {index === cards.length - 1 ? "完成" : "下一页"}
        </button>
      </div>

      <p className="text-center text-xs text-gray-300 inline-flex items-center justify-center gap-1">
        <AppIcon name="pen" size="xs" bare />
        点击卡片翻面
      </p>
    </div>
  );
}
