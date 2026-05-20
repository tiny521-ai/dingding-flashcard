"use client";

import { useState, useRef } from "react";
import { cefrLabel } from "@/lib/cefr";
import AppIcon from "@/components/ui/AppIcon";

interface FlashcardData {
  english: string;
  phoneticIpa: string | null;
  definition: string | null;
  cefrLevel: string | null;
  audioUrl: string | null;
}

interface Props {
  card: FlashcardData;
  onFlip?: (flipped: boolean) => void;
}

function speakIpa(word: string): string {
  // Convert IPA to display format: add slashes
  if (!word) return "";
  const cleaned = word.replace(/^\/+|\/+$/g, "");
  return cleaned ? `/${cleaned}/` : "";
}

export default function Flashcard({ card, onFlip }: Props) {
  const [flipped, setFlipped] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function handleFlip() {
    const next = !flipped;
    setFlipped(next);
    onFlip?.(next);
  }

  function playWithSpeechSynthesis() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(card.english);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function playAudio(e: React.MouseEvent) {
    e.stopPropagation();
    if (!card.audioUrl) {
      playWithSpeechSynthesis();
      return;
    }

    // Reuse existing audio element or create new one for replay
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(playWithSpeechSynthesis);
    } else {
      const audio = new Audio(card.audioUrl);
      audioRef.current = audio;
      audio.play().catch(playWithSpeechSynthesis);
      audio.onerror = playWithSpeechSynthesis;
      audio.onended = () => { audioRef.current = null; };
    }
  }

  return (
    <div
      onClick={handleFlip}
      className="card w-full max-w-sm mx-auto aspect-[4/3] cursor-pointer select-none"
      style={{ perspective: "1000px" }}
    >
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front: English + IPA */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 rounded-xl bg-white"
          style={{ backfaceVisibility: "hidden" }}
        >
          <span className="font-mono text-[34px] font-bold text-[#365314] tracking-wide">
            {card.english}
          </span>
          {card.phoneticIpa && (
            <span className="text-lg text-gray-500 font-mono">
              BrE {speakIpa(card.phoneticIpa)}
            </span>
          )}
          {card.audioUrl && (
            <button
              onClick={playAudio}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#84cc16] text-white text-sm font-medium hover:opacity-85 active:scale-95 transition-all shadow-sm"
              aria-label="朗读单词"
            >
              <AppIcon name="sound" size="xs" bare className="text-white" /> 朗读
            </button>
          )}
          {!card.audioUrl && (
            <span className="text-xs text-gray-300 mt-1">暂无发音</span>
          )}
          <span className="text-xs text-gray-300 mt-1">点击翻转</span>
        </div>

        {/* Back: Chinese + CEFR */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 rounded-xl bg-white"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <span className="text-[26px] font-semibold text-[#365314] text-center leading-relaxed px-2">
            {card.definition ?? "释义加载中..."}
          </span>
          {card.cefrLevel && (
            <span className="px-3 py-1 rounded-full bg-[#ecfccb] text-[#65a30d] text-xs font-semibold">
              {card.cefrLevel} · {cefrLabel(card.cefrLevel)}
            </span>
          )}
          {/* Audio on back too */}
          {card.audioUrl && (
            <button
              onClick={playAudio}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#84cc16]/10 hover:bg-[#84cc16]/25 active:scale-95 transition-all text-xs text-[#65a30d] font-medium"
            >
              <AppIcon name="sound" size="xs" bare /> 朗读
            </button>
          )}
          <span className="text-xs text-gray-300 mt-1">翻回看英文</span>
        </div>
      </div>
    </div>
  );
}
