import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// DELETE /api/words/[wordId] — delete a word
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ wordId: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher" && session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { wordId } = await params;
    const word = await prisma.word.findUnique({
      where: { id: wordId },
      include: { wordList: { include: { class: { select: { teacherId: true } } } } },
    });
    if (!word || word.wordList.class.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    await prisma.word.delete({ where: { id: wordId } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}

// PATCH /api/words/[wordId] — update word fields
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ wordId: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher" && session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { wordId } = await params;
    const word = await prisma.word.findUnique({
      where: { id: wordId },
      include: { wordList: { include: { class: { select: { teacherId: true } } } } },
    });
    if (!word || word.wordList.class.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const data: Record<string, string> = {};
    if (body.english !== undefined) data.english = body.english;
    if (body.definition !== undefined) data.definition = body.definition;
    if (body.phoneticIpa !== undefined) data.phoneticIpa = body.phoneticIpa;
    if (body.cefrLevel !== undefined) data.cefrLevel = body.cefrLevel;
    await prisma.word.update({ where: { id: wordId }, data });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}
