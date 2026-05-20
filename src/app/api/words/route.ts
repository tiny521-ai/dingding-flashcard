import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const wordListId = req.nextUrl.searchParams.get("wordListId");
  if (!wordListId) {
    return NextResponse.json({ error: "Missing wordListId" }, { status: 400 });
  }

  const words = await prisma.word.findMany({
    where: { wordListId },
    orderBy: { id: "asc" },
    select: {
      id: true,
      english: true,
      phoneticIpa: true,
      definition: true,
      cefrLevel: true,
      audioUrl: true,
    },
  });

  return NextResponse.json(words);
}
