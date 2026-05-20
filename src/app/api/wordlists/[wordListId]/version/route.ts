import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ wordListId: string }> }
) {
  try {
    const { wordListId } = await params;
    const wl = await prisma.wordList.findUnique({
      where: { id: wordListId },
      select: { version: true },
    });
    if (!wl) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ version: wl.version });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
