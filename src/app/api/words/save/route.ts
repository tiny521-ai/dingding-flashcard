import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher" && session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { classId, wordListId, words } = await req.json();
    if (!classId || !words?.length) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const classRecord = await prisma.class.findUnique({
      where: { id: classId },
    });
    if (!classRecord || classRecord.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Validate word data
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (typeof w.english !== "string" || !w.english.trim()) {
        return NextResponse.json(
          { error: "第" + (i + 1) + "个单词缺少 english 字段" },
          { status: 400 }
        );
      }
    }

    let targetListId: string;

    if (wordListId) {
      const existing = await prisma.wordList.findUnique({ where: { id: wordListId } });
      if (!existing || existing.classId !== classId) {
        return NextResponse.json({ error: "Word list not found" }, { status: 404 });
      }
      targetListId = wordListId;
    } else {
      const wordList = await prisma.wordList.create({
        data: {
          classId,
          name: "单词表 " + new Date().toLocaleDateString("zh-CN"),
        },
      });
      targetListId = wordList.id;
    }

    // Atomic: version increment + word creation in transaction
    await prisma.$transaction([
      prisma.wordList.update({
        where: { id: targetListId },
        data: { version: { increment: 1 } },
      }),
      prisma.word.createMany({
        data: words.map((w: Record<string, unknown>) => ({
          wordListId: targetListId,
          english: (w.english as string).trim(),
          phoneticIpa: w.phoneticIpa,
          definition: w.definition,
          cefrLevel: w.cefrLevel,
          audioUrl: w.audioUrl,
        })),
      }),
    ]);

    return NextResponse.json({ success: true, wordListId: targetListId });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
