"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AppIcon from "@/components/ui/AppIcon";

interface Props {
  classId: string;
  className: string;
}

export default function ClassCardActions({ classId, className }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(className);
  const [saving, setSaving] = useState(false);

  async function handleRename() {
    if (!name.trim()) return;
    setSaving(true);
    await fetch(`/api/classes/${classId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    setSaving(false);
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`确定删除「${className}」？所有数据将丢失！`)) return;
    await fetch(`/api/classes/${classId}`, { method: "DELETE" });
    router.refresh();
  }

  if (editing) {
    return (
      <div className="flex gap-1">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-24 px-1.5 py-0.5 text-xs rounded border border-[#84cc16] focus:outline-none"
          autoFocus
          onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setEditing(false); }}
        />
        <button onClick={handleRename} disabled={saving}
          className="px-2 py-0.5 text-xs bg-[#84cc16] text-white rounded inline-flex items-center"><AppIcon name="check" size="xs" bare className="text-white" /></button>
        <button onClick={() => setEditing(false)}
          className="px-2 py-0.5 text-xs bg-gray-100 rounded inline-flex items-center"><AppIcon name="close" size="xs" bare className="text-gray-500" /></button>
      </div>
    );
  }

  return (
    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
      <button onClick={() => { setName(className); setEditing(true); }}
        className="text-xs text-gray-400 hover:text-[#65a30d] px-1 inline-flex items-center"><AppIcon name="pen" size="xs" bare /></button>
      <button onClick={handleDelete}
        className="text-xs text-gray-400 hover:text-red-500 px-1 inline-flex items-center"><AppIcon name="close" size="xs" bare className="text-current" /></button>
    </div>
  );
}
