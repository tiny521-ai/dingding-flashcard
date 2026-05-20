import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// DELETE /api/teachers/[teacherId] — delete teacher (admin only, cannot delete self)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ teacherId: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized — admin only" }, { status: 401 });
  }

  try {
    const { teacherId } = await params;

    if (teacherId === session.user.id) {
      return NextResponse.json({ error: "不能删除自己的账号" }, { status: 400 });
    }

    const target = await prisma.teacher.findUnique({ where: { id: teacherId } });
    if (!target) {
      return NextResponse.json({ error: "账号不存在" }, { status: 404 });
    }

    // Cascade: delete all classes owned by this teacher and their children
    const classIds = await prisma.class.findMany({
      where: { teacherId },
      select: { id: true },
    });
    const ids = classIds.map((c) => c.id);

    await prisma.$transaction([
      prisma.testRecord.deleteMany({ where: { student: { classId: { in: ids } } } }),
      prisma.studySession.deleteMany({ where: { student: { classId: { in: ids } } } }),
      prisma.checkin.deleteMany({ where: { student: { classId: { in: ids } } } }),
      prisma.prize.deleteMany({ where: { student: { classId: { in: ids } } } }),
      prisma.word.deleteMany({ where: { wordList: { classId: { in: ids } } } }),
      prisma.wordList.deleteMany({ where: { classId: { in: ids } } }),
      prisma.student.deleteMany({ where: { classId: { in: ids } } }),
      prisma.class.deleteMany({ where: { teacherId } }),
      prisma.teacher.delete({ where: { id: teacherId } }),
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
