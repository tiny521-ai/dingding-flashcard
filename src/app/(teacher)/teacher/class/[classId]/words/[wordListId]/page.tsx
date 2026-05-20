"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface Word {
  id: string;
  english: string;
  phoneticIpa: string | null;
  definition: string | null;
  cefrLevel: string | null;
}

export default function WordListManagePage() {
  const { classId, wordListId } = useParams<{ classId: string; wordListId: string }>();
  const router = useRouter();
  const [words, setWords] = useState<Word[]>([]);
  const [listName, setListName] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Word>>({});
  const [saving, setSaving] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [newWord, setNewWord] = useState({ english: "", definition: "" });

  // Load words + list name
  useEffect(() => {
    (async () => {
      const [wRes, lRes] = await Promise.all([
        fetch(`/api/words?wordListId=${wordListId}`),
        fetch(`/api/wordlists/${wordListId}`),
      ]);
      if (wRes.ok) setWords(await wRes.json());
      if (lRes.ok) {
        const listData = await lRes.json();
        setListName(listData.name || "");
      }
      setLoading(false);
    })();
  }, [wordListId]);

  const handleDelete = useCallback(async (id: string) => {
    if (!confirm("确定删除这个单词？")) return;
    await fetch(`/api/words/${id}`, { method: "DELETE" });
    setWords((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const startEdit = (w: Word) => {
    setEditingId(w.id);
    setEditForm({ english: w.english, definition: w.definition ?? "", phoneticIpa: w.phoneticIpa ?? "" });
  };
  const cancelEdit = () => { setEditingId(null); setEditForm({}); };

  const saveEdit = async (id: string) => {
    setSaving(true);
    await fetch(`/api/words/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    setWords((prev) => prev.map((w) => (w.id === id ? { ...w, ...editForm } : w)));
    setEditingId(null);
    setSaving(false);
  };

  const addWord = async () => {
    if (!newWord.english.trim()) return;
    setSaving(true);
    const res = await fetch("/api/words/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classId,
        wordListId,
        words: [{ english: newWord.english.trim(), definition: newWord.definition || null }],
      }),
    });
    if (res.ok) {
      setNewWord({ english: "", definition: "" });
      const r2 = await fetch(`/api/words?wordListId=${wordListId}`);
      if (r2.ok) setWords(await r2.json());
    }
    setSaving(false);
  };

  const renameList = async () => {
    if (!nameInput.trim()) return;
    await fetch(`/api/wordlists/${wordListId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nameInput.trim() }),
    });
    setListName(nameInput.trim());
    setEditingName(false);
  };

  const deleteList = async () => {
    if (!confirm("确定删除整个单词表？所有单词将丢失！")) return;
    await fetch(`/api/wordlists/${wordListId}`, { method: "DELETE" });
    router.push(`/teacher/class/${classId}`);
  };

  if (loading) return <main className="flex items-center justify-center min-h-screen bg-[#f6ffdd]"><p className="text-gray-400">加载中...</p></main>;

  return (
    <main className="flex flex-col flex-1 px-4 py-6 max-w-lg mx-auto w-full bg-[#f6ffdd] min-h-screen">
      {/* Header with rename/delete */}
      <div className="mb-4">
        <Link href={`/teacher/class/${classId}`} className="text-sm text-gray-400 hover:text-gray-500">← 返回班级</Link>
        <div className="flex items-center justify-between mt-2">
          {editingName ? (
            <div className="flex gap-2 items-center flex-1">
              <input
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                className="flex-1 px-2 py-1 text-xl font-bold rounded border border-[#84cc16] focus:outline-none"
                autoFocus
                onKeyDown={e => { if (e.key === "Enter") renameList(); if (e.key === "Escape") setEditingName(false); }}
              />
              <button onClick={renameList} className="px-3 py-1 bg-[#84cc16] text-white text-xs rounded-lg">保存</button>
              <button onClick={() => setEditingName(false)} className="px-3 py-1 bg-gray-100 text-xs rounded-lg">取消</button>
            </div>
          ) : (
            <>
              <h1
                className="text-xl font-bold text-[#365314] cursor-pointer hover:text-[#65a30d]"
                onClick={() => { setNameInput(listName); setEditingName(true); }}
                title="点击改名"
              >
                {listName || "单词表"}
              </h1>
              <div className="flex gap-2">
                <button onClick={() => { setNameInput(listName); setEditingName(true); }}
                  className="text-xs text-gray-400 hover:text-[#65a30d]">改名</button>
                <button onClick={deleteList}
                  className="text-xs text-red-400 hover:text-red-600">删除词表</button>
              </div>
            </>
          )}
        </div>
        <p className="text-sm text-gray-400 mt-1">{words.length} 个单词</p>
      </div>

      {/* Add new word */}
      <div className="card p-3 mb-4 flex flex-col gap-2">
        <p className="text-xs font-semibold text-gray-500">+ 添加单词</p>
        <div className="flex gap-2">
          <input
            value={newWord.english} onChange={e => setNewWord(p => ({...p, english: e.target.value}))}
            placeholder="英文" className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#84cc16]"
            onKeyDown={e => { if (e.key === "Enter") addWord(); }}
          />
          <input
            value={newWord.definition} onChange={e => setNewWord(p => ({...p, definition: e.target.value}))}
            placeholder="释义（可选）" className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#84cc16]"
            onKeyDown={e => { if (e.key === "Enter") addWord(); }}
          />
          <button onClick={addWord} disabled={saving || !newWord.english.trim()}
            className="px-4 py-2 rounded-lg bg-[#84cc16] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 whitespace-nowrap">
            添加
          </button>
        </div>
      </div>

      {/* Word list */}
      <div className="flex flex-col gap-2">
        {words.map((w) => (
          <div key={w.id} className="card p-3">
            {editingId === w.id ? (
              <div className="flex flex-col gap-2">
                <input value={editForm.english || ""} onChange={e => setEditForm(p => ({...p, english: e.target.value}))}
                  className="font-mono font-semibold text-[#365314] px-2 py-1 rounded border border-[#84cc16] focus:outline-none" />
                <textarea value={editForm.definition || ""} onChange={e => setEditForm(p => ({...p, definition: e.target.value}))}
                  placeholder="中文释义" rows={2}
                  className="text-sm px-2 py-1 rounded border border-gray-200 focus:outline-none focus:border-[#84cc16] resize-none" />
                <input value={editForm.phoneticIpa || ""} onChange={e => setEditForm(p => ({...p, phoneticIpa: e.target.value}))}
                  placeholder="IPA音标" className="text-sm font-mono text-gray-400 px-2 py-1 rounded border border-gray-200 focus:outline-none focus:border-[#84cc16]" />
                <div className="flex gap-2">
                  <button onClick={() => saveEdit(w.id)} disabled={saving}
                    className="px-3 py-1 rounded-lg bg-[#84cc16] text-white text-xs font-semibold">保存</button>
                  <button onClick={cancelEdit} className="px-3 py-1 rounded-lg bg-gray-100 text-gray-500 text-xs">取消</button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-semibold text-[#365314]">{w.english}</span>
                    {w.phoneticIpa && <span className="text-xs text-gray-400 font-mono">/{w.phoneticIpa}/</span>}
                  </div>
                  {w.definition && <p className="text-sm text-gray-600 mt-0.5 whitespace-pre-line">{w.definition}</p>}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => startEdit(w)}
                    className="px-2 py-1 rounded text-xs text-[#65a30d] hover:bg-[#ecfccb]">编辑</button>
                  <button onClick={() => handleDelete(w.id)}
                    className="px-2 py-1 rounded text-xs text-red-400 hover:bg-red-50">删除</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {!words.length && <p className="text-center text-gray-300 py-8">还没有单词，用上方表单添加</p>}
      </div>
    </main>
  );
}
