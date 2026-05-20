import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET /api/wordlists/[wordListId] — get word list info
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ wordListId: string }> }
) {
  try {
    const { wordListId } = await params;
    const wl = await prisma.wordList.findUnique({
      where: { id: wordListId },
      select: { id: true, name: true, classId: true, lockedAt: true },
    });
    if (!wl) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(wl);
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// PATCH /api/wordlists/[wordListId] — rename word list
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ wordListId: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher" && session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { wordListId } = await params;
    const wl = await prisma.wordList.findUnique({
      where: { id: wordListId },
      include: { class: { select: { teacherId: true } } },
    });
    if (!wl || wl.class.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { name } = await req.json();
    if (!name || typeof name !== "string") return NextResponse.json({ error: "Missing name" }, { status: 400 });
    await prisma.wordList.update({ where: { id: wordListId }, data: { name: name.trim() } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

// DELETE /api/wordlists/[wordListId] — delete word list + all words
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ wordListId: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher" && session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { wordListId } = await params;
    const wl = await prisma.wordList.findUnique({
      where: { id: wordListId },
      include: { class: { select: { teacherId: true } } },
    });
    if (!wl || wl.class.teacherId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.word.deleteMany({ where: { wordListId } });
    await prisma.wordList.delete({ where: { id: wordListId } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
