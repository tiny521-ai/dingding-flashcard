"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AppIcon from "@/components/ui/AppIcon";

interface TeacherInfo {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

interface Props {
  accounts: TeacherInfo[];
  myId: string;
}

export default function AccountsClient({ accounts: initial, myId }: Props) {
  const router = useRouter();
  const [accounts, setAccounts] = useState<TeacherInfo[]>(initial);
  const [email, setEmail] = useState("");
  const [accName, setAccName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("teacher");
  const [adding, setAdding] = useState(false);
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchText, setBatchText] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const isSuccess = (status: string) => status === "已创建" || status === "已保存" || status === "已更新（密码不变）";

  const addSingle = useCallback(async (formData: FormData) => {
    const e = (formData.get("email") as string)?.trim().toLowerCase();
    const n = (formData.get("name") as string)?.trim();
    const p = (formData.get("password") as string);
    const r = (formData.get("role") as string) === "admin" ? "admin" : "teacher";
    if (!e || !n || !p || p.length < 6) return;
    setAdding(true);
    try {
      const res = await fetch("/api/teachers/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accounts: [{ email: e, name: n, password: p, role: r }] }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.results?.[0] && isSuccess(data.results[0].status)) {
          setAccounts((prev) => [{
            id: "",
            email: e,
            name: n,
            role: r,
            createdAt: new Date().toISOString(),
          }, ...prev]);
          setEmail("");
          setAccName("");
          setPassword("");
          router.refresh();
        }
      }
    } catch { /* network error */ }
    setAdding(false);
  }, [router]);

  const batchCreate = useCallback(async () => {
    const parsed = batchText.split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(",").map((s) => s.trim());
        return {
          email: parts[0] || "",
          name: parts[1] || "",
          password: parts[2] || "",
        };
      })
      .filter((a) => a.email && a.name && a.password);

    if (!parsed.length) return;
    setAdding(true);
    try {
      const res = await fetch("/api/teachers/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accounts: parsed }),
      });
      if (res.ok) {
        const data = await res.json();
        const saved = data.results?.filter((r: { status: string }) => isSuccess(r.status)) || [];
        if (saved.length) {
          const newAccounts: TeacherInfo[] = saved.map((r: { email: string; name: string }) => ({
            id: "",
            email: r.email,
            name: r.name,
            role: "teacher",
            createdAt: new Date().toISOString(),
          }));
          setAccounts((prev) => [...newAccounts, ...prev]);
        }
        setBatchText("");
        setBatchOpen(false);
        router.refresh();
      }
    } catch { /* network error */ }
    setAdding(false);
  }, [batchText, router]);

  const deleteAccount = useCallback(async (id: string, email: string) => {
    if (!confirm("确定删除老师「" + email + "」？其所有班级、学生、数据都将永久丢失！")) return;
    setDeleting(id);
    try {
      const res = await fetch("/api/teachers/" + id, { method: "DELETE" });
      if (res.ok) {
        setAccounts((prev) => prev.filter((a) => a.id !== id));
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "删除失败");
      }
    } catch { /* network error */ }
    setDeleting(null);
  }, [router]);

  return (
    <main className="flex flex-col flex-1 px-4 py-6 max-w-lg mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <h1 className="text-xl font-bold text-[#365314] mb-1">老师账号管理</h1>
      <p className="text-sm text-gray-400 mb-6">{accounts.length} 个账号</p>

      {/* Single add */}
      <form action={addSingle} className="card p-4 mb-3 space-y-3">
        <input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="邮箱" required
          className="w-full px-4 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] placeholder-gray-300 focus:outline-none focus:border-[#84cc16]" />
        <input name="name" value={accName} onChange={(e) => setAccName(e.target.value)}
          placeholder="显示名称" required
          className="w-full px-4 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] placeholder-gray-300 focus:outline-none focus:border-[#84cc16]" />
        <div className="flex gap-2">
          <input name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="初始密码（≥6位）" minLength={6} required
            className="flex-1 px-4 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] placeholder-gray-300 focus:outline-none focus:border-[#84cc16]" />
          <select name="role" value={role} onChange={(e) => setRole(e.target.value)}
            className="px-3 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] focus:outline-none">
            <option value="teacher">老师</option>
            <option value="admin">管理员</option>
          </select>
        </div>
        <button type="submit" disabled={adding}
          className="w-full py-3 rounded-xl bg-[#84cc16] text-white font-semibold hover:opacity-90 disabled:opacity-50">
          {adding ? "保存中..." : "保存账号"}
        </button>
      </form>

      {/* Batch */}
      <button onClick={() => setBatchOpen(!batchOpen)}
        className="text-sm text-[#65a30d] font-semibold mb-4 hover:underline self-start">
        {batchOpen ? "收起批量添加" : "+ 批量添加老师"}
      </button>

      {batchOpen && (
        <div className="card p-4 mb-4 space-y-3">
          <p className="text-xs text-gray-400">每行一个，格式：邮箱,姓名,密码</p>
          <textarea
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            placeholder={"alice@dingding.fun,邹老师,abc123\nbob@dingding.fun,王老师,xyz789"}
            rows={4}
            className="w-full rounded-xl border-2 border-[#84cc16]/30 bg-white p-3 text-sm focus:outline-none focus:border-[#84cc16]"
          />
          <button onClick={batchCreate} disabled={adding || !batchText.trim()}
            className="w-full py-2.5 rounded-xl bg-[#84cc16] text-white font-semibold hover:opacity-90 disabled:opacity-50">
            {adding ? "创建中..." : "批量创建"}
          </button>
        </div>
      )}

      {/* Teacher list */}
      <div className="flex flex-col gap-2">
        {accounts.map((a) => (
          <div key={a.id || a.email} className="card p-3 flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#365314]">{a.name}</p>
              <p className="truncate text-xs text-gray-400">{a.email}</p>
            </div>
            <div className="flex items-center gap-2 ml-3">
              <span className="rounded-full bg-[#ecfccb] px-2 py-0.5 text-[10px] font-bold uppercase text-[#65a30d]">{a.role}</span>
              {a.id !== myId && (
                <button onClick={() => deleteAccount(a.id, a.email)} disabled={deleting === a.id}
                  className="px-2.5 py-1 rounded-lg bg-red-50 text-red-500 text-xs font-semibold hover:bg-red-100 disabled:opacity-50">
                  {deleting === a.id ? "..." : "删除"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-6">
        <Link href="/teacher/dashboard"
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#84cc16] text-white font-bold text-lg hover:opacity-95 transition-opacity shadow-[0_4px_0_#65a30d] active:shadow-none active:translate-y-1">
          <AppIcon name="teacher" size="sm" bare /> ← 返回控制台
        </Link>
      </div>
    </main>
  );
}
