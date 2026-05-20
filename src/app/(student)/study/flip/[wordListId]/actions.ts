"use server";

import { prisma } from "@/lib/prisma";

export async function saveStudySession(
  studentId: string,
  wordListId: string,
  mode: string
) {
  await prisma.studySession.create({
    data: { studentId, wordListId, mode },
  });
}
