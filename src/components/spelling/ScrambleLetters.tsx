"use client";

import { useState, useCallback } from "react";
import AppIcon from "@/components/ui/AppIcon";
import { playKeypress, playCorrect, playIncorrect } from "@/lib/sounds";

interface Props {
  word: string;
  hint: string;
  audioUrl?: string | null;
  onCorrect?: () => void;
  onIncorrect?: () => void;
}

function shuffle(str: string): string[] {
  const arr = str.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.join("") === str && arr.length > 1) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function letterTokenClass(letter: string): string {
  const palette = [
    "bg-[#bef264] text-[#365314]",
    "bg-[#bae6fd] text-[#0369a1]",
    "bg-[#fecaca] text-[#be123c]",
    "bg-[#bbf7d0] text-[#047857]",
    "bg-[#fde68a] text-[#a16207]",
    "bg-[#ddd6fe] text-[#6d28d9]",
  ];
  const seed = letter.toLowerCase().charCodeAt(0) || 0;
  return palette[seed % palette.length];
}

export default function ScrambleLetters({
  word,
  hint,
  audioUrl,
  onCorrect,
  onIncorrect,
}: Props) {
  const [scrambled, setScrambled] = useState<string[]>(() => shuffle(word));
  const [slots, setSlots] = useState<(string | null)[]>(() => new Array(word.length).fill(null));
  const [shaking, setShaking] = useState(false);
  const [correct, setCorrect] = useState(false);

  const addLetter = useCallback(
    async (letter: string, chipIdx: number) => {
      if (correct) return;
      await playKeypress();

      const emptyIdx = slots.findIndex((s) => s === null);
      if (emptyIdx === -1) return;

      const nextSlots = [...slots];
      nextSlots[emptyIdx] = letter;
      setSlots(nextSlots);

      const nextScrambled = [...scrambled];
      nextScrambled.splice(chipIdx, 1);
      setScrambled(nextScrambled);

      const built = nextSlots.join("");
      if (built.length === word.length) {
        if (built === word) {
          setCorrect(true);
          await playCorrect();
          onCorrect?.();
        } else {
          setShaking(true);
          await playIncorrect();
          onIncorrect?.();
          setTimeout(() => {
            setShaking(false);
            setSlots(new Array(word.length).fill(null));
            setScrambled(shuffle(word));
          }, 820);
        }
      }
    },
    [slots, scrambled, correct, word, onCorrect, onIncorrect]
  );

  const removeLetter = useCallback(
    async (slotIdx: number) => {
      if (correct || slots[slotIdx] === null) return;
      await playKeypress();

      const letter = slots[slotIdx];
      const nextSlots = [...slots];
      nextSlots[slotIdx] = null;
      setSlots(nextSlots);
      setScrambled((prev) => [...prev, letter!]);
    },
    [slots, correct]
  );

  function playAudio() {
    if (audioUrl) {
      new Audio(audioUrl).play().catch(() => {});
    }
  }

  return (
    <div className={`flex flex-col items-center gap-6 ${shaking ? "animate-shake" : ""}`}>
      <div className="flex flex-col items-center gap-2">
        <span className="text-2xl font-medium text-[#365314]">{hint}</span>
        {audioUrl && (
          <button
            onClick={playAudio}
            className="flex items-center gap-1 text-sm text-[#84cc16] hover:underline"
          >
            <AppIcon name="sound" size="xs" bare /> 听发音
          </button>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
        {slots.map((letter, i) => (
          <button
            key={`slot-${i}`}
            onClick={() => removeLetter(i)}
            className={`h-16 w-14 rounded-xl border-2 border-dashed flex items-center justify-center font-mono text-3xl font-black transition-all ${
              correct
                ? "border-green-400 bg-green-50 text-green-600"
                : letter
                ? "border-[#84cc16] bg-white text-[#365314] cursor-pointer hover:bg-[#ecfccb]"
                : "border-[#bef264] bg-transparent"
            }`}
          >
            {letter ?? ""}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
        {scrambled.map((letter, i) => (
          <button
            key={`chip-${i}-${letter}`}
            onClick={() => addLetter(letter, i)}
            disabled={correct}
            className={`font-en h-16 w-14 rounded-xl text-3xl font-black shadow-[inset_0_1px_0_rgba(255,255,255,.8),0_8px_18px_rgba(101,163,13,.14)] transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed ${letterTokenClass(letter)}`}
          >
            <span>{letter}</span>
          </button>
        ))}
      </div>

      {correct && (
        <span className="text-green-500 font-semibold animate-bounce inline-flex items-center gap-1">太棒了！<AppIcon name="check" size="xs" bare className="text-green-500" /></span>
      )}
    </div>
  );
}
