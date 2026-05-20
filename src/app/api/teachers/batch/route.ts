import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import bcrypt from "bcryptjs";

const MAX_BATCH_SIZE = 50;

// POST /api/teachers/batch — bulk create teacher accounts (admin only)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized — admin only" }, { status: 401 });
  }

  try {
    const { accounts } = await req.json();
    if (!Array.isArray(accounts) || accounts.length === 0) {
      return NextResponse.json({ error: "请提供账号列表" }, { status: 400 });
    }
    if (accounts.length > MAX_BATCH_SIZE) {
      return NextResponse.json({ error: "单次最多创建" + MAX_BATCH_SIZE + "个账号" }, { status: 400 });
    }

    const results: { email: string; name: string; status: string }[] = [];

    for (const a of accounts) {
      const email = a.email?.trim().toLowerCase();
      const name = a.name?.trim();
      const password = a.password?.trim();
      const role = a.role === "admin" ? "admin" : "teacher";

      if (!email || !name || !password || password.length < 6) {
        results.push({ email: email || "(空)", name: name || "(空)", status: "跳过 — 信息不完整" });
        continue;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // Only create new accounts; do not overwrite existing passwords
      const existing = await prisma.teacher.findUnique({ where: { email } });
      if (existing) {
        // Update non-sensitive fields only
        await prisma.teacher.update({
          where: { email },
          data: { name, role },
        });
        results.push({ email, name, status: "已更新（密码不变）" });
      } else {
        await prisma.teacher.create({
          data: { email, name, role, password: hashedPassword },
        });
        results.push({ email, name, status: "已创建" });
      }
    }

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: "批量创建失败" }, { status: 500 });
  }
}
