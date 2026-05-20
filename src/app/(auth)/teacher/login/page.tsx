"use client";
import Link from "next/link";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import AppIcon from "@/components/ui/AppIcon";

export default function TeacherLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
    const result = await signIn("credentials", {
      role: "teacher",
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("邮箱或密码错误: " + result.error);
      return;
    }

    if (!result?.ok) {
      setError("登录失败，请重试");
      return;
    }

    router.push("/teacher/dashboard");
    router.refresh();
    } catch (err: unknown) {
      setError("网络错误: " + (err instanceof Error ? err.message : "未知错误"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-col flex-1 items-center justify-center px-6 py-16 min-h-screen bg-[#f6ffdd]">
      <div className="flex flex-col gap-8 max-w-sm w-full">
        {/* Header */}
        <div className="flex flex-col items-center gap-2">
          <AppIcon name="teacher" size="xl" />
          <h1 className="text-2xl font-bold text-[#365314]">老师登录</h1>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-600">邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teacher@example.com"
              required
              className="w-full px-4 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] placeholder-gray-300 focus:outline-none focus:border-[#84cc16] transition-colors text-base"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-600">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="输入密码"
              required
              className="w-full px-4 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] placeholder-gray-300 focus:outline-none focus:border-[#84cc16] transition-colors text-base"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#84cc16] text-white font-semibold text-base hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "登录中..." : "登录"}
          </button>
        </form>

        {/* Back */}
        <Link href="/" className="text-center text-sm text-gray-400 hover:text-gray-500">
          ← 返回首页
        </Link>
      </div>
    </main>
  );
}
