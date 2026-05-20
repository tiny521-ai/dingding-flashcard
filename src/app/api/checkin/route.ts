import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await auth();
  if (!session?.user || session.user.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const studentId = session.user.id!;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check if already checked in today
  const existing = await prisma.checkin.findFirst({
    where: {
      studentId,
      checkinDate: { gte: today },
    },
  });

  if (existing) {
    return NextResponse.json({
      alreadyCheckedIn: true,
      consecutiveCount: existing.consecutiveCount,
    });
  }

  // Get yesterday's checkin for consecutive count
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const yesterdayCheckin = await prisma.checkin.findFirst({
    where: {
      studentId,
      checkinDate: { gte: yesterday, lt: today },
    },
    orderBy: { checkinDate: "desc" },
  });

  const consecutiveCount = yesterdayCheckin
    ? yesterdayCheckin.consecutiveCount + 1
    : 1;

  await prisma.checkin.create({
    data: {
      studentId,
      checkinDate: today,
      consecutiveCount,
    },
  });

  // Check if earned a prize (every 8 consecutive days)
  const earnedPrize = consecutiveCount % 8 === 0;
  if (earnedPrize) {
    await prisma.prize.create({
      data: {
        studentId,
        prizeType: `连续${consecutiveCount}天打卡`,
      },
    });
  }

  return NextResponse.json({
    consecutiveCount,
    earnedPrize,
    laps: Math.floor(consecutiveCount / 8),
  });
}

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const studentId = session.user.id!;

  const lastCheckin = await prisma.checkin.findFirst({
    where: { studentId },
    orderBy: { checkinDate: "desc" },
  });

  return NextResponse.json({
    consecutiveCount: lastCheckin?.consecutiveCount ?? 0,
    lastCheckinDate: lastCheckin?.checkinDate ?? null,
  });
}
