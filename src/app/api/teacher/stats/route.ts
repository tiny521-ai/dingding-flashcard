import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher" && session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const teacherId = session.user.id!;

  const classes = await prisma.class.findMany({
    where: { teacherId },
    include: {
      students: {
        include: {
          studySessions: true,
          testRecords: true,
        },
      },
      wordLists: {
        include: {
          _count: { select: { words: true } },
        },
      },
    },
  });

  const stats = classes.map((cls) => {
    const studentStats = cls.students.map((s) => {
      const sessions = s.studySessions.length;
      const tests = s.testRecords.length;
      const correctTests = s.testRecords.filter((t) => t.correct).length;
      const accuracy = tests > 0 ? Math.round((correctTests / tests) * 100) : 0;
      const totalWords = cls.wordLists.reduce(
        (sum, wl) => sum + wl._count.words,
        0
      );
      const completion =
        totalWords > 0
          ? Math.round((sessions / totalWords) * 100)
          : 0;

      return {
        studentId: s.id,
        name: s.name,
        avatarEmoji: s.avatarEmoji,
        completion,
        accuracy,
        sessions,
        tests,
      };
    });

    return {
      classId: cls.id,
      className: cls.name,
      studentCount: cls.students.length,
      students: studentStats,
    };
  });

  return NextResponse.json({ classes: stats });
}
