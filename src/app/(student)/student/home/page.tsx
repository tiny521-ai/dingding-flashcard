import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import AppIcon from "@/components/ui/AppIcon";
import StudentAvatar from "@/components/ui/StudentAvatar";

export default async function StudentHomePage() {
  const session = await auth();
  if (!session?.user) redirect("/student/join");

  const studentId = session.user.id;
  const classId = session.user.classId;

  const [student, classRecord, wordLists] = await Promise.all([
    prisma.student.findUnique({ where: { id: studentId! } }),
    prisma.class.findUnique({
      where: { id: classId as string },
      include: { students: { orderBy: { createdAt: "asc" } } },
    }),
    prisma.wordList.findMany({
      where: { classId: classId as string },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!student || !classRecord) redirect("/student/join");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCheckin = await prisma.checkin.findFirst({
    where: { studentId: studentId!, checkinDate: { gte: today } },
  });

  return (
    <main className="flex flex-col flex-1 px-6 py-8 max-w-md mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <StudentAvatar value={student.avatarEmoji} size="md" />
        <div>
          <h1 className="text-xl font-bold text-[#365314]">Hi, {student.name}!</h1>
          <p className="text-sm text-gray-400">{classRecord.name}</p>
        </div>
      </div>

      <div className="card p-4 mb-6 flex items-center gap-4">
        <AppIcon name={todayCheckin ? "streak" : "calendar"} size="md" />
        <div>
          <p className="font-semibold text-[#365314]">
            {todayCheckin
              ? `已连续 ${todayCheckin.consecutiveCount} 天打卡`
              : "今天还没打卡哦"}
          </p>
          <p className="text-xs text-gray-400">
            打卡 8 天 = 赛车跑一圈 = 领礼物
          </p>
        </div>
      </div>

      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">单词表</h2>
      <div className="flex flex-col gap-3 mb-6">
        {wordLists.map((list) => (
          <div
            key={list.id}
            className="card p-4 flex items-center justify-between"
          >
            <div>
              <p className="font-semibold text-[#365314]">{list.name}</p>
              <p className="text-xs text-gray-400">
                {list.lockedAt ? "已锁定" : "学习中"}
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/study/spell/${list.id}`}
                className="px-3 py-1.5 rounded-lg bg-[#ecfccb] text-[#65a30d] text-xs font-semibold hover:bg-[#bef264] transition-colors"
              >
                拼写测试
              </Link>
              <Link
                href={`/study/flip/${list.id}`}
                className="px-3 py-1.5 rounded-lg bg-[#84cc16] text-white text-xs font-semibold hover:opacity-90"
              >
                翻卡学习 →
              </Link>
            </div>
          </div>
        ))}
        {!wordLists.length && (
          <p className="text-center text-gray-300 py-8">老师还没有上传单词哦</p>
        )}
      </div>

      <div className="flex gap-3 mt-auto">
        <Link
          href="/student/racing"
          className="flex-1 py-3 rounded-xl bg-[#84cc16] text-white font-semibold text-center hover:opacity-90 transition-opacity"
        >
          <span className="inline-flex items-center gap-1"><AppIcon name="race" size="xs" bare className="text-white" />赛车榜</span>
        </Link>
        <Link
          href={`/student/class/${classRecord.id}`}
          className="flex-1 py-3 rounded-xl bg-white border-2 border-[#84cc16] text-[#65a30d] font-semibold text-center hover:bg-[#ecfccb] transition-colors"
        >
          <span className="inline-flex items-center gap-1"><AppIcon name="users" size="xs" bare />班级动态</span>
        </Link>
      </div>
    </main>
  );
}
