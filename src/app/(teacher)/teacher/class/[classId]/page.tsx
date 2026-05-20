"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AppIcon from "@/components/ui/AppIcon";
import StudentAvatar from "@/components/ui/StudentAvatar";

interface StudentInfo {
  id: string;
  name: string;
  avatarEmoji: string;
  checkinDays: number;
  studyCount: number;
  accuracy: number;
}

interface WordListInfo {
  id: string;
  name: string;
  wordCount: number;
  lockedAt: string | null;
}

export default function TeacherClassDetailPage() {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [wordLists, setWordLists] = useState<WordListInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/classes/" + classId);
      if (!res.ok) { router.push("/teacher/dashboard"); return; }
      const data = await res.json();
      setName(data.name);
      setInviteCode(data.inviteCode);
      setStudents(data.students || []);
      setWordLists(data.wordLists || []);
      setLoading(false);
    })();
  }, [classId, router]);

  const renameClass = async () => {
    if (!nameInput.trim()) return;
    await fetch("/api/classes/" + classId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nameInput.trim() }),
    });
    setName(nameInput.trim());
    setEditingName(false);
  };

  const deleteClass = async () => {
    if (!confirm("确定删除整个班级？所有学生、单词、学习记录都将丢失！此操作不可恢复！")) return;
    await fetch("/api/classes/" + classId, { method: "DELETE" });
    router.push("/teacher/dashboard");
  };

  if (loading) return <main className="flex items-center justify-center min-h-screen bg-[#f6ffdd]"><p className="text-gray-400">加载中...</p></main>;

  return (
    <main className="flex flex-col flex-1 px-4 py-6 max-w-lg mx-auto w-full bg-[#f6ffdd] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          {editingName ? (
            <div className="flex gap-2 items-center flex-1">
              <input value={nameInput} onChange={e => setNameInput(e.target.value)}
                className="flex-1 px-2 py-1 text-xl font-bold rounded border border-[#84cc16] focus:outline-none" autoFocus
                onKeyDown={e => { if (e.key === "Enter") renameClass(); if (e.key === "Escape") setEditingName(false); }} />
              <button onClick={renameClass} className="px-3 py-1 bg-[#84cc16] text-white text-xs rounded-lg">保存</button>
              <button onClick={() => setEditingName(false)} className="px-3 py-1 bg-gray-100 text-xs rounded-lg">取消</button>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold text-[#365314] cursor-pointer"
                onClick={() => { setNameInput(name); setEditingName(true); }} title="点击改名">
                {name}
              </h1>
              <div className="flex gap-2">
                <button onClick={() => { setNameInput(name); setEditingName(true); }}
                  className="text-xs text-gray-400 hover:text-[#65a30d]">改名</button>
                <button onClick={deleteClass} className="text-xs text-red-400 hover:text-red-600">删除班级</button>
              </div>
            </>
          )}
        </div>
        <span className="text-xs text-gray-400 font-mono">邀请码: {inviteCode}</span>
      </div>

      {/* Students */}
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        学生 ({students.length})
      </h2>
      <div className="flex flex-col gap-2 mb-6">
        {students.map((s) => (
          <div key={s.id} className="card p-3 flex items-center gap-3">
            <StudentAvatar value={s.avatarEmoji} size="md" />
            <div className="flex-1">
              <span className="font-semibold text-[#365314] text-sm">{s.name}</span>
              <div className="flex gap-3 text-xs text-gray-400 mt-0.5">
                <span className="inline-flex items-center gap-1"><AppIcon name="streak" size="xs" bare /> {s.checkinDays}天</span>
                <span className="inline-flex items-center gap-1"><AppIcon name="book" size="xs" bare /> {s.studyCount}次</span>
                <span className="inline-flex items-center gap-1"><AppIcon name="pen" size="xs" bare /> {s.accuracy}%</span>
              </div>
            </div>
          </div>
        ))}
        {!students.length && <p className="text-center text-gray-300 py-8">还没有学生加入</p>}
      </div>

      {/* Word lists */}
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">单词表</h2>
      <div className="flex flex-col gap-2 mb-6">
        {wordLists.map((wl) => (
          <Link key={wl.id} href={"/teacher/class/" + classId + "/words/" + wl.id}
            className="card p-3 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <span className="font-semibold text-[#365314] text-sm">{wl.name}</span>
              <span className="ml-2 text-xs text-gray-400">{wl.wordCount} 词</span>
            </div>
            <span className="text-xs text-gray-400 inline-flex items-center gap-1">
              {wl.lockedAt ? (<><AppIcon name="lock" size="xs" bare />已锁定</>) : "管理 →"}
            </span>
          </Link>
        ))}
      </div>

      <Link href={"/teacher/words/upload?classId=" + classId}
        className="w-full py-3 rounded-xl bg-[#84cc16] text-white font-semibold text-center hover:opacity-90 transition-opacity">
        + 上传新单词表
      </Link>

      {/* Bottom back button */}
      <div className="mt-auto pt-6">
        <Link href="/teacher/dashboard"
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#84cc16] text-white font-bold text-lg hover:opacity-95 transition-opacity shadow-[0_4px_0_#65a30d] active:shadow-none active:translate-y-1">
          <AppIcon name="teacher" size="sm" bare /> ← 返回控制台
        </Link>
      </div>
    </main>
  );
}
