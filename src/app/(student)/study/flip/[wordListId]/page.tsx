import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import FlashcardDeck from "@/components/flashcard/FlashcardDeck";
import AppIcon from "@/components/ui/AppIcon";
import { saveStudySession } from "./actions";

interface Props {
  params: Promise<{ wordListId: string }>;
}

export default async function FlipStudyPage({ params }: Props) {
  const { wordListId } = await params;

  const session = await auth();
  if (!session?.user) redirect("/student/join");

  const words = await prisma.word.findMany({
    where: { wordListId },
    orderBy: { id: "asc" },
  });

  const wordList = await prisma.wordList.findUnique({
    where: { id: wordListId },
    select: { name: true },
  });

  const cards = words.map((w) => ({
    english: w.english,
    phoneticIpa: w.phoneticIpa,
    definition: w.definition,
    cefrLevel: w.cefrLevel,
    audioUrl: w.audioUrl,
  }));

  async function handleComplete() {
    "use server";
    await saveStudySession(session!.user!.id!, wordListId, "flip");
  }

  return (
    <main className="flex flex-col flex-1 px-4 py-8 max-w-md mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[#365314]">
          {wordList?.name ?? "翻卡学习"}
        </h1>
      </div>

      <FlashcardDeck
        cards={cards}
        onComplete={handleComplete as unknown as () => void}
        key={wordListId}
      />

      {/* Bottom back button */}
      <div className="mt-auto pt-6">
        <Link href="/student/home"
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#84cc16] text-white font-bold text-lg hover:opacity-95 transition-opacity shadow-[0_4px_0_#65a30d] active:shadow-none active:translate-y-1">
          <AppIcon name="student" size="sm" bare /> ← 返回首页
        </Link>
      </div>
    </main>
  );
}
