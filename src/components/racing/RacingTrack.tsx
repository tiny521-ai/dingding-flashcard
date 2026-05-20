"use client";
import AppIcon from "@/components/ui/AppIcon";
import StudentAvatar from "@/components/ui/StudentAvatar";

interface Racer {
  studentId: string;
  name: string;
  avatarEmoji: string;
  laps: number; // completed laps
  checkinCount: number; // total checkins (8 = 1 lap)
  isYou: boolean;
}

interface Props {
  racers: Racer[];
}

const LAPS_PER_PRIZE = 8;
const TRACK_COLORS = [
  "#84cc16", "#f59e0b", "#34d399", "#f87171",
  "#a78bfa", "#fb923c", "#60a5fa", "#f472b6",
];

export default function RacingTrack({ racers }: Props) {
  // Sort by laps desc, then checkin count desc
  const sorted = [...racers].sort(
    (a, b) => b.laps * 8 + b.checkinCount - (a.laps * 8 + a.checkinCount)
  );

  if (!sorted.length) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-gray-400">
        
        <AppIcon name="race" size="lg" />
        <p>还没有小朋友上赛道哦</p>
        <p className="text-sm">快去打卡学习吧！</p>
      </div>
    );
  }

  const maxProgress = Math.max(
    ...sorted.map((r) => r.laps * LAPS_PER_PRIZE + (r.checkinCount % LAPS_PER_PRIZE)),
    1
  );

  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto">
      <div className="flex items-center gap-2 justify-center">
        <AppIcon name="race" size="sm" />
        <span className="text-lg font-bold text-[#365314]">
          赛车排行榜
        </span>
        <AppIcon name="race" size="sm" />
      </div>

      <p className="text-xs text-center text-gray-400">
        每 8 天打卡 = 跑完一圈 = 领礼物
      </p>

      {/* Track lanes */}
      <div className="flex flex-col gap-2">
        {sorted.map((racer, idx) => {
          const rawProgress = racer.laps * LAPS_PER_PRIZE + (racer.checkinCount % LAPS_PER_PRIZE);
          const percent = Math.min((rawProgress / maxProgress) * 100, 100);
          const color = TRACK_COLORS[idx % TRACK_COLORS.length];

          return (
            <div
              key={racer.studentId}
              className={`relative flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                racer.isYou
                  ? "border-[#84cc16] bg-[#ecfccb]/50 shadow-md"
                  : "border-gray-100 bg-white"
              }`}
            >
              {/* Name + Avatar */}
              <div className="flex items-center gap-2 min-w-[5rem]">
                <StudentAvatar value={racer.avatarEmoji} size="sm" />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-[#365314] leading-tight">
                    {racer.name}
                    {racer.isYou && (
                      <span className="ml-1 text-[10px] text-[#84cc16]">(你)</span>
                    )}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {racer.laps}圈
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="flex-1 h-6 rounded-full bg-gray-100 overflow-hidden relative">
                <div
                  className="h-full rounded-full transition-all duration-700 flex items-center justify-end pr-1"
                  style={{
                    width: `${Math.max(percent, 5)}%`,
                    backgroundColor: color,
                  }}
                >
                  <StudentAvatar value={racer.avatarEmoji} size="sm" />
                </div>
              </div>

              {/* Prize badges for completed laps */}
              <div className="flex gap-0.5">
                {Array.from({ length: racer.laps }).map((_, i) => (
                  <span key={i} className="text-sm" title={`第${i + 1}圈`}>
                    <AppIcon name="gift" size="xs" bare />
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
