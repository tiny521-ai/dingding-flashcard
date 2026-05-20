"use client";
import Link from "next/link";

import { useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import ScrambleLetters from "@/components/spelling/ScrambleLetters";
import AppIcon from "@/components/ui/AppIcon";
import { useWordListSync } from "@/hooks/useWordListSync";

export default function SpellStudyPage() {
  const { wordListId } = useParams<{ wordListId: string }>();
  const router = useRouter();
  const { words, loading, error, isFromCache } = useWordListSync(wordListId);
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  const handleCorrect = useCallback(() => {
    setCorrectCount((c) => c + 1);
    if (index < words.length - 1) {
      setTimeout(() => setIndex((i) => i + 1), 600);
    } else {
      setTimeout(() => setDone(true), 600);
    }
  }, [index, words.length]);

  const handleIncorrect = useCallback(() => {}, []);

  if (loading) {
    return (
      <main className="flex items-center justify-center min-h-screen bg-[#f6ffdd]">
        <p className="text-gray-400">加载中...</p>
      </main>
    );
  }

  if (error && !words.length) {
    return (
      <main className="flex flex-col items-center justify-center gap-4 min-h-screen px-6 bg-[#f6ffdd]">
        <p className="text-gray-400">加载失败，请检查网络后重试</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 rounded-xl bg-[#84cc16] text-white font-bold"
        >
          重试
        </button>
      </main>
    );
  }

  if (done || !words.length) {
    const accuracy = words.length ? Math.round((correctCount / words.length) * 100) : 0;
    return (
      <main className="flex flex-col items-center justify-center gap-6 min-h-screen px-6 bg-[#f6ffdd]">
        <AppIcon name={accuracy >= 80 ? "spark" : "muscle"} size="xl" />
        <h1 className="text-2xl font-bold text-[#365314]">
          {accuracy >= 80 ? "太厉害了！" : "继续加油！"}
        </h1>
        <p className="text-gray-400">
          正确率：{correctCount}/{words.length}（{accuracy}%）
        </p>
        <Link href="/student/home"
          className="flex items-center justify-center gap-2 w-full max-w-xs py-4 rounded-2xl bg-[#84cc16] text-white font-bold text-lg hover:opacity-95 transition-opacity shadow-[0_4px_0_#65a30d] active:shadow-none active:translate-y-1">
          <AppIcon name="student" size="sm" bare /> ← 返回首页
        </Link>
      </main>
    );
  }

  const word = words[index];

  return (
    <main className="flex flex-col flex-1 px-4 py-8 max-w-md mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-[#365314]">拼写测试</h1>
          <span className="text-sm text-gray-400 font-mono">
            {index + 1}/{words.length}
          </span>
        </div>
        <div className="flex gap-3 mt-2 text-xs text-gray-400">
          <span className="inline-flex items-center gap-1"><AppIcon name="check" size="xs" bare /> {correctCount}</span>
          <span className="inline-flex items-center gap-1"><AppIcon name="book" size="xs" bare /> {words.length}</span>
          {isFromCache && (
            <span className="text-[#fbbf24]">离线数据</span>
          )}
        </div>
      </div>

      <ScrambleLetters
        key={word.id}
        word={word.english}
        hint={word.definition ?? word.english}
        audioUrl={word.audioUrl}
        onCorrect={handleCorrect}
        onIncorrect={handleIncorrect}
      />

      <div className="mt-auto pt-6">
        <Link href="/student/home"
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#84cc16] text-white font-bold text-lg hover:opacity-95 transition-opacity shadow-[0_4px_0_#65a30d] active:shadow-none active:translate-y-1">
          <AppIcon name="student" size="sm" bare /> ← 返回首页
        </Link>
      </div>
    </main>
  );
}
