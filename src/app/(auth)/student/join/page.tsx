"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import AppIcon from "@/components/ui/AppIcon";
import StudentAvatar, { STUDENT_FACE_IDS } from "@/components/ui/StudentAvatar";

const AVATARS = STUDENT_FACE_IDS;

interface JoinValidationResult {
  valid: boolean;
  error?: string;
  className?: string;
  existingStudent?: boolean;
  message?: string;
}

export default function StudentJoinPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [avatar, setAvatar] = useState("face-1");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [className, setClassName] = useState("");

  async function validateJoin(nameVal: string, codeVal: string): Promise<JoinValidationResult | null> {
    if (!nameVal.trim() || !codeVal.trim()) return null;
    const res = await fetch(
      `/api/classes/validate-join?inviteCode=${encodeURIComponent(codeVal.trim().toUpperCase())}&name=${encodeURIComponent(nameVal.trim())}`
    );
    return res.json() as Promise<JoinValidationResult>;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!name.trim()) return setError("请输入你的英文名，如 Tom");
    if (!inviteCode.trim()) return setError("请输入班级码");

    setLoading(true);
    try {
      const validation = await validateJoin(name, inviteCode);
      if (validation && !validation.valid) {
        setError(validation.error || "加入失败，请重试");
        return;
      }

      if (validation?.className) setClassName(validation.className);
      if (validation?.message) setNotice(validation.message);

      const result = await signIn("credentials", {
        role: "student",
        name: name.trim(),
        inviteCode: inviteCode.trim().toUpperCase(),
        avatarEmoji: avatar,
        redirect: false,
      });

      if (result?.error || !result?.ok) {
        setError("加入失败，请重试");
        return;
      }

      router.push("/student/home");
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "未知错误";
      setError("网络错误: " + message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-5 py-10">
      <div className="relative mx-auto max-w-sm">
        <div className="card-elevated rounded-[30px] p-6 sm:p-7">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center">
              <AppIcon name="student" size="xl" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#263809]">Join Class</h1>
            <p className="mt-1 text-sm font-semibold text-[#667852]">输入老师给的班级码，继续你的学习进度</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-extrabold text-[#3f6212]">选择头像</label>
              <div className="grid grid-cols-5 gap-2">
                {AVATARS.map((avatarId) => (
                  <button
                    key={avatarId}
                    type="button"
                    onClick={() => setAvatar(avatarId)}
                    className={`h-10 rounded-xl border-2 text-xl transition ${
                      avatar === avatarId
                        ? "border-[#84cc16] bg-[#ecfccb] shadow-[0_3px_0_rgba(132,204,22,0.28)]"
                        : "border-[#d9f99d] bg-white hover:border-[#84cc16]"
                    }`}
                  >
                    <span className="flex items-center justify-center">
                      <StudentAvatar value={avatarId} size="sm" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-extrabold text-[#3f6212]">你的英文名</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tom, Lily, Emma"
                required
                className="input-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-extrabold text-[#3f6212]">班级码</label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="6位邀请码"
                maxLength={6}
                required
                className="input-primary uppercase tracking-[0.2em]"
              />
            </div>

            {error && <p className="text-center text-sm font-bold text-[#dc2626]">{error}</p>}
            {notice && !error && <p className="text-center text-sm font-bold text-[#4d7c0f]">{notice}</p>}
            {className && !error && <p className="text-center text-sm font-bold text-[#4d7c0f]">将加入：{className}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full text-base disabled:opacity-60">
              {loading ? "加入中..." : "加入班级"}
            </button>
          </form>
        </div>

        <Link href="/" className="mt-5 block text-center text-sm font-bold text-[#68804c] hover:text-[#4d7c0f]">
          ← 返回首页
        </Link>
      </div>
    </main>
  );
}
