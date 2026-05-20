"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppIcon from "@/components/ui/AppIcon";

interface PreviewWord {
  english: string;
  phoneticIpa: string | null;
  definition: string | null;
  cefrLevel: string | null;
  audioUrl: string | null;
}

function formatIpa(ipa: string | null): string {
  if (!ipa) return "";
  const cleaned = ipa.replace(/^\/+|\/+$/g, "");
  return cleaned ? "/" + cleaned + "/" : "";
}

export default function WordsUploadPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId");

  const [mode, setMode] = useState<"paste" | "form">("paste");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<PreviewWord[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Form mode state
  const [singleWord, setSingleWord] = useState("");
  const [singleDef, setSingleDef] = useState("");
  const [singleIpa, setSingleIpa] = useState("");
  const [singleCefr, setSingleCefr] = useState("");

  const backUrl = classId ? "/teacher/class/" + classId : "/teacher/dashboard";
  const backLabel = classId ? "← 返回班级" : "← 返回控制台";

  async function handleProcess() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/words/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, classId }),
      });
      const data = await res.json();
      if (res.ok) {
        setPreview(data.words);
      } else {
        setError(data.error ?? "处理失败");
      }
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  async function handleLookup() {
    if (!singleWord.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/words/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: singleWord.trim(), classId }),
      });
      const data = await res.json();
      if (res.ok && data.words?.[0]) {
        const w = data.words[0];
        setSingleIpa(w.phoneticIpa ?? "");
        setSingleDef(w.definition ?? "");
        setSingleCefr(w.cefrLevel ?? "");
      } else {
        setError("未找到该单词，请手动填写");
      }
    } catch {
      setError("网络错误");
    } finally {
      setLoading(false);
    }
  }

  function handleAddWord() {
    if (!singleWord.trim()) return;
    const exists = preview.find(
      (w) => w.english.toLowerCase() === singleWord.trim().toLowerCase()
    );
    if (exists) {
      setError("该单词已在列表中");
      return;
    }
    const newWord: PreviewWord = {
      english: singleWord.trim(),
      phoneticIpa: singleIpa || null,
      definition: singleDef || null,
      cefrLevel: singleCefr || null,
      audioUrl: null,
    };
    setPreview((prev) => [...prev, newWord]);
    setSingleWord("");
    setSingleDef("");
    setSingleIpa("");
    setSingleCefr("");
    setError("");
  }

  function handleRemoveWord(index: number) {
    setPreview((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/words/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words: preview, classId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "保存失败");
      router.push(backUrl);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex flex-col flex-1 px-4 py-6 max-w-2xl mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <h1 className="text-xl font-bold text-[#365314] mb-1">上传单词</h1>
      <p className="text-sm text-gray-400 mb-6">两种方式：粘贴批量处理，或逐词精修录入</p>

      <div className="card p-4">
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setMode("paste")}
            className={"rounded-lg px-4 py-2 text-sm font-medium " + (mode === "paste" ? "bg-[#84cc16] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}
          >
            粘贴模式
          </button>
          <button
            onClick={() => setMode("form")}
            className={"rounded-lg px-4 py-2 text-sm font-medium " + (mode === "form" ? "bg-[#84cc16] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}
          >
            逐词添加
          </button>
        </div>

        {mode === "paste" ? (
          <>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="一行一个单词\nexample\nvocabulary\nchallenge"
              className="h-44 w-full rounded-xl border-2 border-[#84cc16]/30 bg-white p-3 text-base text-[#365314] placeholder:text-gray-300 focus:border-[#84cc16] focus:outline-none"
            />
            <button
              onClick={handleProcess}
              disabled={loading || !text.trim()}
              className="mt-3 rounded-xl bg-[#84cc16] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading ? "处理中..." : "处理并预览"}
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                value={singleWord}
                onChange={(e) => setSingleWord(e.target.value)}
                placeholder="输入英文单词"
                className="flex-1 rounded-xl border-2 border-[#84cc16]/30 bg-white px-3 py-2 text-base text-[#365314] focus:border-[#84cc16] focus:outline-none"
              />
              <button
                onClick={handleLookup}
                disabled={loading || !singleWord.trim()}
                className="rounded-xl border border-[#84cc16]/40 px-4 py-2 text-sm font-medium text-[#65a30d] hover:bg-[#f7fee7] disabled:opacity-50"
              >
                {loading ? "查询中" : "自动填充"}
              </button>
            </div>
            <input
              value={singleIpa}
              onChange={(e) => setSingleIpa(e.target.value)}
              placeholder="IPA 音标（可编辑）"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
            <input
              value={singleCefr}
              onChange={(e) => setSingleCefr(e.target.value)}
              placeholder="CEFR 级别（如 A2）"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
            <textarea
              value={singleDef}
              onChange={(e) => setSingleDef(e.target.value)}
              placeholder="中文释义（可编辑）"
              className="h-24 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
            <button
              onClick={handleAddWord}
              disabled={!singleWord.trim()}
              className="rounded-xl bg-[#84cc16] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              添加到预览列表
            </button>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {preview.length > 0 && (
        <section className="card p-4 mt-4">
          <h2 className="mb-3 text-lg font-semibold text-[#365314]">预览（{preview.length}）</h2>
          <div className="max-h-[360px] space-y-2 overflow-auto pr-1">
            {preview.map((w, i) => (
              <div key={w.english + "-" + i} className="rounded-lg border border-[#ecfccb] bg-[#f6ffdd] p-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#365314]">{w.english}</span>
                  <button
                    onClick={() => handleRemoveWord(i)}
                    className="text-xs text-red-500 hover:text-red-600"
                  >
                    删除
                  </button>
                </div>
                <div className="text-xs text-gray-500">
                  {formatIpa(w.phoneticIpa)} {w.cefrLevel ? "· " + w.cefrLevel : ""}
                </div>
                <div className="mt-1 whitespace-pre-wrap text-sm text-gray-700">{w.definition}</div>
              </div>
            ))}
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="mt-4 rounded-xl bg-[#34d399] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "保存中..." : "确认保存到词表"}
          </button>
        </section>
      )}

      {/* Bottom back button */}
      <div className="mt-auto pt-6">
        <Link href={backUrl}
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#84cc16] text-white font-bold text-lg hover:opacity-95 transition-opacity shadow-[0_4px_0_#65a30d] active:shadow-none active:translate-y-1">
          <AppIcon name="book" size="sm" bare /> {backLabel}
        </Link>
      </div>
    </main>
  );
}
