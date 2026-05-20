"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AppIcon from "@/components/ui/AppIcon";

interface ClassInfo {
  id: string;
  name: string;
  inviteCode: string;
  _count: { students: number; wordLists: number };
}

interface Props {
  classes: ClassInfo[];
}

export default function ClassesClient({ classes: initial }: Props) {
  const router = useRouter();
  const [classes, setClasses] = useState<ClassInfo[]>(initial);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchText, setBatchText] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const createClass = useCallback(async (formData: FormData) => {
    const n = (formData.get("name") as string)?.trim();
    if (!n) return;
    setCreating(true);
    const res = await fetch("/api/classes/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ names: [n] }),
    });
    if (res.ok) {
      const data = await res.json();
      setClasses((prev) => [...data.created, ...prev]);
      setName("");
    }
    setCreating(false);
  }, []);

  const batchCreate = useCallback(async () => {
    const names = batchText.split("\n").filter((s) => s.trim());
    if (!names.length) return;
    setCreating(true);
    const res = await fetch("/api/classes/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ names }),
    });
    if (res.ok) {
      const data = await res.json();
      setClasses((prev) => [...data.created, ...prev]);
      setBatchText("");
      setBatchOpen(false);
    }
    setCreating(false);
  }, [batchText]);

  const deleteClass = useCallback(async (id: string) => {
    if (!confirm("确定删除该班级？所有学生、单词、学习记录都将永久丢失！")) return;
    setDeleting(id);
    await fetch("/api/classes/" + id, { method: "DELETE" });
    setClasses((prev) => prev.filter((c) => c.id !== id));
    setDeleting(null);
    router.refresh();
  }, [router]);

  return (
    <main className="flex flex-col flex-1 px-4 py-6 max-w-lg mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <h1 className="text-xl font-bold text-[#365314] mb-1">班级管理</h1>
      <p className="text-sm text-gray-400 mb-6">{classes.length} 个班级</p>

      {/* Single add form */}
      <form action={createClass} className="flex gap-2 mb-3">
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="班级名称"
          required
          className="flex-1 px-4 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] placeholder-gray-300 focus:outline-none focus:border-[#84cc16]"
        />
        <button type="submit" disabled={creating}
          className="px-5 py-3 rounded-xl bg-[#84cc16] text-white font-semibold hover:opacity-90 disabled:opacity-50 whitespace-nowrap">
          + 创建
        </button>
      </form>

      {/* Batch toggle */}
      <button onClick={() => setBatchOpen(!batchOpen)}
        className="text-sm text-[#65a30d] font-semibold mb-4 hover:underline self-start">
        {batchOpen ? "收起批量添加" : "+ 批量添加班级"}
      </button>

      {batchOpen && (
        <div className="card p-4 mb-4 space-y-3">
          <p className="text-xs text-gray-400">每行一个班级名称</p>
          <textarea
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            placeholder={"自然拼读A班\n自然拼读B班\n剑桥FCE冲刺"}
            rows={4}
            className="w-full rounded-xl border-2 border-[#84cc16]/30 bg-white p-3 text-sm focus:outline-none focus:border-[#84cc16]"
          />
          <button onClick={batchCreate} disabled={creating || !batchText.trim()}
            className="w-full py-2.5 rounded-xl bg-[#84cc16] text-white font-semibold hover:opacity-90 disabled:opacity-50">
            {creating ? "创建中..." : "批量创建"}
          </button>
        </div>
      )}

      {/* Class list */}
      <div className="flex flex-col gap-3">
        {classes.map((cls) => (
          <div key={cls.id} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-[#365314]">{cls.name}</h3>
              <span className="text-xs text-gray-400 font-mono bg-gray-50 px-2 py-1 rounded">
                {cls.inviteCode}
              </span>
            </div>
            <div className="flex gap-4 text-xs text-gray-400 mb-3">
              <span className="inline-flex items-center gap-1"><AppIcon name="users" size="xs" bare /> {cls._count.students}</span>
              <span className="inline-flex items-center gap-1"><AppIcon name="book" size="xs" bare /> {cls._count.wordLists}</span>
            </div>
            <div className="flex gap-2">
              <Link href={"/teacher/class/" + cls.id}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#84cc16] text-[#65a30d] text-xs font-semibold hover:bg-[#ecfccb]">
                查看班级
              </Link>
              <Link href={"/teacher/words/upload?classId=" + cls.id}
                className="px-3 py-1.5 rounded-lg bg-[#84cc16] text-white text-xs font-semibold hover:opacity-90">
                + 上传单词
              </Link>
              <button onClick={() => deleteClass(cls.id)} disabled={deleting === cls.id}
                className="ml-auto px-3 py-1.5 rounded-lg bg-red-50 text-red-500 text-xs font-semibold hover:bg-red-100 disabled:opacity-50">
                {deleting === cls.id ? "删除中" : "删除"}
              </button>
            </div>
          </div>
        ))}
        {!classes.length && (
          <p className="text-center text-gray-300 py-12">还没有班级，用上方表单创建</p>
        )}
      </div>

      {/* Bottom nav */}
      <div className="mt-auto pt-6">
        <Link href="/teacher/dashboard"
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#84cc16] text-white font-bold text-lg hover:opacity-95 transition-opacity shadow-[0_4px_0_#65a30d] active:shadow-none active:translate-y-1">
          <AppIcon name="teacher" size="sm" bare /> ← 返回控制台
        </Link>
      </div>
    </main>
  );
}
