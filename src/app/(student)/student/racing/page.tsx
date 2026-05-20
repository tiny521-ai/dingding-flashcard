import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import RacingTrack from "@/components/racing/RacingTrack";
import AppIcon from "@/components/ui/AppIcon";

export default async function RacingPage() {
  const session = await auth();
  if (!session?.user) redirect("/student/join");

  const studentId = session.user.id;
  const classId = session.user.classId;

  const classRecord = await prisma.class.findUnique({
    where: { id: classId as string },
    include: {
      students: {
        include: {
          checkins: {
            orderBy: { checkinDate: "desc" },
            take: 1,
          },
        },
      },
    },
  });

  if (!classRecord) redirect("/student/home");

  const racers = classRecord.students.map((s) => {
    const lastCheckin = s.checkins[0];
    const checkinCount = lastCheckin?.consecutiveCount ?? 0;
    const laps = Math.floor(checkinCount / 8);
    return {
      studentId: s.id,
      name: s.name,
      avatarEmoji: s.avatarEmoji,
      laps,
      checkinCount: checkinCount % 8,
      isYou: s.id === studentId,
    };
  });

  return (
    <main className="flex flex-col flex-1 px-4 py-8 max-w-md mx-auto w-full bg-[#f6ffdd] min-h-screen">
      <div className="mb-6">
        <Link href="/student/home" className="text-sm text-gray-400 hover:text-gray-500">
          ← 返回
        </Link>
        <h1 className="text-xl font-bold text-[#365314] mt-2">{classRecord.name}</h1>
      </div>

      <RacingTrack racers={racers} />

      <div className="mt-8 card p-4">
        <h3 className="font-semibold text-[#365314] mb-2">怎么赢礼物？</h3>
        <p className="text-sm text-gray-500">
          <span className="inline-flex items-center gap-1 align-middle"><AppIcon name="calendar" size="xs" bare />每天打卡学习</span>
          {" "}→ 连续 8 天 = 赛车跑完一圈 →{" "}
          <span className="inline-flex items-center gap-1 align-middle"><AppIcon name="gift" size="xs" bare />老师准备礼物等你来拿！</span>
        </p>
      </div>
    </main>
  );
}
