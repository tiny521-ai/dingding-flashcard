import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { TimeAgo } from "./time-ago";
import AppIcon from "@/components/ui/AppIcon";
import StudentAvatar from "@/components/ui/StudentAvatar";

interface Props {
  params: Promise<{ classId: string }>;
}

export default async function StudentClassPage({ params }: Props) {
  const { classId } = await params;

  const session = await auth();
  if (!session?.user) redirect("/student/join");

  const classRecord = await prisma.class.findUnique({
    where: { id: classId },
    include: {
      students: {
        include: {
          studySessions: { orderBy: { completedAt: "desc" }, take: 1 },
          testRecords: true,
          prizes: true,
        },
      },
      wordLists: { include: { _count: { select: { words: true } } } },
    },
  });

  if (!classRecord) redirect("/student/home");

  const totalWords = classRecord.wordLists.reduce(
    (sum, wl) => sum + wl._count.words, 0
  );

  const studentsWithProgress = classRecord.students.map((s) => {
    const completedSessions = s.studySessions.length;
    const totalTests = s.testRecords.length;
    const correctTests = s.testRecords.filter((t) => t.correct).length;
    const accuracy = totalTests > 0 ? Math.round((correctTests / totalTests) * 100) : 0;
    const completion = totalWords > 0 ? Math.round((completedSessions / totalWords) * 100) : 0;
    const lastActive = s.studySessions[0]?.completedAt ?? s.createdAt;
    const prizeCount = s.prizes.length;

    return {
      id: s.id,
      name: s.name,
      avatarEmoji: s.avatarEmoji,
      completion,
      accuracy,
      lastActive,
      prizeCount,
    };
  });

  studentsWithProgress.sort((a, b) => {
    if (b.prizeCount !== a.prizeCount) return b.prizeCount - a.prizeCount;
    return b.lastActive.getTime() - a.lastActive.getTime();
  });


  return (
    <main className="flex flex-col flex-1 px-6 py-8 max-w-md mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <div className="mb-6">
        <Link href="/student/home" className="text-sm text-gray-400 hover:text-gray-500">
          ← 返回
        </Link>
        <h1 className="text-xl font-bold text-[#365314] mt-2">{classRecord.name}</h1>
        <p className="text-sm text-gray-400">{classRecord.students.length} 个同学</p>
      </div>

      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        班级动态
      </h2>
      <div className="flex flex-col gap-3">
        {studentsWithProgress.map((s) => (
          <div
            key={s.id}
            className={`card p-4 ${
              s.id === session.user.id ? "border-[#84cc16] bg-[#ecfccb]/30" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <StudentAvatar value={s.avatarEmoji} size="md" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#365314]">
                    {s.name}
                    {s.id === session.user.id && (
                      <span className="ml-1 text-[10px] text-[#84cc16]">(你)</span>
                    )}
                  </span>
                  {s.prizeCount > 0 && (
                    <span className="inline-flex gap-1">
                      {Array.from({ length: Math.min(s.prizeCount, 3) }).map((_, i) => (
                        <AppIcon key={i} name="gift" size="xs" bare />
                      ))}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                  <span className="inline-flex items-center gap-1"><AppIcon name="book" size="xs" bare />翻卡 {s.completion}%</span>
                  <span className="inline-flex items-center gap-1"><AppIcon name="pen" size="xs" bare />正确率 {s.accuracy}%</span>
                  <span className="inline-flex items-center gap-1"><AppIcon name="clock" size="xs" bare /><TimeAgo date={s.lastActive.toISOString()} /></span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {!studentsWithProgress.length && (
          <p className="text-center text-gray-300 py-8">还没有同学加入</p>
        )}
      </div>

      <Link
        href="/student/racing"
        className="w-full mt-6 py-3 rounded-xl bg-[#84cc16] text-white font-semibold text-center hover:opacity-90 transition-opacity"
      >
        <span className="inline-flex items-center gap-1"><AppIcon name="race" size="xs" bare className="text-white" />看赛车排行榜</span>
      </Link>
    </main>
  );
}
