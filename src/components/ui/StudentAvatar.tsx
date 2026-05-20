const LEGACY_MAP: Record<string, string> = {
  "🐱": "face-1",
  "🐶": "face-2",
  "🐰": "face-3",
  "🐼": "face-4",
  "🦊": "face-5",
  "🐸": "face-6",
  "🐵": "face-7",
  "🦁": "face-8",
  "🐮": "face-9",
  "🐷": "face-10",
};

const FACE_COLORS = [
  ["#bef264", "#365314"],
  ["#a7f3d0", "#047857"],
  ["#bae6fd", "#0369a1"],
  ["#fecdd3", "#be123c"],
  ["#fde68a", "#a16207"],
  ["#ddd6fe", "#6d28d9"],
  ["#fed7aa", "#c2410c"],
  ["#c7d2fe", "#4338ca"],
  ["#fbcfe8", "#be185d"],
  ["#ccfbf1", "#0f766e"],
] as const;

function faceIndex(id: string | null | undefined): number {
  if (!id) return 0;
  const mapped = LEGACY_MAP[id] ?? id;
  const match = mapped.match(/face-(\d+)/);
  if (!match) return 0;
  const n = Number(match[1]);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(9, n - 1));
}

interface StudentAvatarProps {
  value?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeCls = {
  sm: "h-8 w-8 rounded-[12px]",
  md: "h-10 w-10 rounded-[14px]",
  lg: "h-14 w-14 rounded-[22px]",
};

export default function StudentAvatar({ value, size = "md", className = "" }: StudentAvatarProps) {
  const idx = faceIndex(value);
  const [bg, fg] = FACE_COLORS[idx];

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,.85),0_8px_18px_rgba(101,163,13,.16)] ${sizeCls[size]} ${className}`}
      style={{ backgroundColor: bg }}
    >
      <span className="absolute bottom-[8%] h-[56%] w-[68%] rounded-[18px] bg-white/85" />
      <span
        className="absolute top-[18%] h-[48%] w-[62%] rounded-[18px_18px_14px_14px]"
        style={{ backgroundColor: fg }}
      />
      <span className="absolute top-[43%] flex gap-[14%]">
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
      </span>
      <span className="absolute top-[62%] h-1 w-4 rounded-full bg-white/70" />
      {idx % 2 === 0 && <span className="absolute left-[28%] top-[12%] h-2 w-2 rounded-full bg-white/75" />}
      {idx % 3 === 0 && <span className="absolute right-[18%] top-[16%] h-2.5 w-2.5 rounded-full bg-white/55" />}
    </span>
  );
}

export const STUDENT_FACE_IDS = [
  "face-1",
  "face-2",
  "face-3",
  "face-4",
  "face-5",
  "face-6",
  "face-7",
  "face-8",
  "face-9",
  "face-10",
];
