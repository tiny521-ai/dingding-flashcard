import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import crypto from "crypto";

const MAX_BATCH_SIZE = 50;

// POST /api/classes/batch — bulk create classes
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "teacher" && session.user.role !== "admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { names } = await req.json();
    if (!Array.isArray(names) || names.length === 0) {
      return NextResponse.json({ error: "请提供班级名称列表" }, { status: 400 });
    }

    const trimmed = names.map((n: string) => n.trim()).filter(Boolean);
    if (trimmed.length === 0) {
      return NextResponse.json({ error: "至少需要一个班级名称" }, { status: 400 });
    }
    if (trimmed.length > MAX_BATCH_SIZE) {
      return NextResponse.json({ error: "单次最多创建" + MAX_BATCH_SIZE + "个班级" }, { status: 400 });
    }

    const created = await Promise.all(
      trimmed.map((name) =>
        prisma.class.create({
          data: {
            teacherId: session.user!.id!,
            name,
            inviteCode: crypto.randomBytes(4).toString("hex").toUpperCase().slice(0, 6),
          },
          select: { id: true, name: true, inviteCode: true },
        })
      )
    );

    return NextResponse.json({ created });
  } catch {
    return NextResponse.json({ error: "批量创建失败" }, { status: 500 });
  }
}
