import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/classes/validate-join?inviteCode=XXX&name=XXX
export async function GET(req: NextRequest) {
  const inviteCode = req.nextUrl.searchParams.get("inviteCode")?.toUpperCase();
  const name = req.nextUrl.searchParams.get("name")?.trim();

  if (!inviteCode || !name) {
    return NextResponse.json({ valid: false, error: "请填写姓名和班级码" });
  }

  const classRecord = await prisma.class.findUnique({
    where: { inviteCode },
    include: { _count: { select: { students: true } } },
  });

  if (!classRecord) {
    return NextResponse.json({ valid: false, error: "班级码无效，检查一下？" });
  }

  const existing = await prisma.student.findFirst({
    where: {
      classId: classRecord.id,
      name: { equals: name, mode: "insensitive" },
    },
  });

  // Same student re-join should be allowed and reused.
  if (existing) {
    return NextResponse.json({
      valid: true,
      className: classRecord.name,
      existingStudent: true,
      message: "欢迎回来，检测到同名同班，将直接进入原账号。",
    });
  }

  // Class capacity only applies to new students.
  if (classRecord._count.students >= 7) {
    return NextResponse.json({ valid: false, error: "班级已满，最多7人" });
  }

  return NextResponse.json({ valid: true, className: classRecord.name, existingStudent: false });
}
