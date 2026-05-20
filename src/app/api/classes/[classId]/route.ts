import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET /api/classes/[classId] — get class detail
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ classId: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { classId } = await params;
    const cls = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        students: {
          include: {
            studySessions: true,
            testRecords: true,
            checkins: { orderBy: { checkinDate: "desc" }, take: 1 },
          },
        },
        wordLists: {
          include: { _count: { select: { words: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!cls) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (cls.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({
      name: cls.name,
      inviteCode: cls.inviteCode,
      students: cls.students.map((s) => {
        const totalTests = s.testRecords.length;
        const correctTests = s.testRecords.filter((t) => t.correct).length;
        return {
          id: s.id,
          name: s.name,
          avatarEmoji: s.avatarEmoji,
          checkinDays: s.checkins[0]?.consecutiveCount ?? 0,
          studyCount: s.studySessions.length,
          accuracy: totalTests > 0 ? Math.round((correctTests / totalTests) * 100) : 0,
        };
      }),
      wordLists: cls.wordLists.map((wl) => ({
        id: wl.id,
        name: wl.name,
        wordCount: wl._count.words,
        lockedAt: wl.lockedAt?.toISOString() ?? null,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// PATCH /api/classes/[classId] — rename class
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ classId: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { classId } = await params;
    const cls = await prisma.class.findUnique({ where: { id: classId } });
    if (!cls || cls.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { name } = await req.json();
    if (!name || typeof name !== "string") return NextResponse.json({ error: "Missing name" }, { status: 400 });
    await prisma.class.update({ where: { id: classId }, data: { name: name.trim() } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

// DELETE /api/classes/[classId] — delete class + all children
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ classId: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { classId } = await params;
    const cls = await prisma.class.findUnique({ where: { id: classId } });
    if (!cls || cls.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.$transaction([
      prisma.testRecord.deleteMany({ where: { student: { classId } } }),
      prisma.studySession.deleteMany({ where: { student: { classId } } }),
      prisma.checkin.deleteMany({ where: { student: { classId } } }),
      prisma.prize.deleteMany({ where: { student: { classId } } }),
      prisma.word.deleteMany({ where: { wordList: { classId } } }),
      prisma.wordList.deleteMany({ where: { classId } }),
      prisma.student.deleteMany({ where: { classId } }),
      prisma.class.delete({ where: { id: classId } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
