type IconSpec = {
  key: string;
  label: string;
  hint: string;
  className: string;
  iconClassName: string;
  stroke?: boolean;
};

const styles: IconSpec[] = [
  {
    key: "soft-solid",
    label: "Soft Solid",
    hint: "圆形底 + 实心符号，最像移动学习 App",
    className: "bg-[#ecfccb] ring-1 ring-[#bef264]",
    iconClassName: "fill-[#65a30d] text-[#65a30d]",
  },
  {
    key: "line-badge",
    label: "Line Badge",
    hint: "细线图标，更清爽，适合后台和学习页",
    className: "bg-white ring-2 ring-[#d9f99d]",
    iconClassName: "fill-none stroke-[#65a30d]",
    stroke: true,
  },
  {
    key: "sticker",
    label: "Sticker",
    hint: "贴纸感，有阴影，更儿童友好",
    className: "bg-[#d9f99d] shadow-[0_6px_0_#a3e635]",
    iconClassName: "fill-[#3f6212] text-[#3f6212]",
  },
  {
    key: "mini-token",
    label: "Mini Token",
    hint: "小徽章，适合列表、统计、状态文字",
    className: "bg-[#f7fee7] ring-1 ring-[#d9f99d]",
    iconClassName: "fill-[#4d7c0f] text-[#4d7c0f]",
  },
  {
    key: "memrise-pill",
    label: "Memrise Pill",
    hint: "胶囊渐变底，圆润、有 App 感",
    className: "bg-gradient-to-br from-[#bef264] to-[#84cc16] shadow-[inset_0_1px_0_rgba(255,255,255,.75),0_8px_16px_rgba(101,163,13,.18)]",
    iconClassName: "fill-white text-white",
  },
  {
    key: "fresh-color",
    label: "Fresh Color",
    hint: "多色扁平，活泼但不原生 emoji",
    className: "bg-[#fef9c3] ring-1 ring-[#fde68a]",
    iconClassName: "fill-[#0ea5e9] text-[#0ea5e9]",
  },
  {
    key: "mono-soft",
    label: "Mono Soft",
    hint: "极简单色，更安静、耐看",
    className: "bg-white shadow-sm ring-1 ring-[#e5e7eb]",
    iconClassName: "fill-[#334155] text-[#334155]",
  },
  {
    key: "game-medal",
    label: "Game Medal",
    hint: "游戏徽章感，适合赛车、奖励、打卡",
    className: "bg-[#facc15] shadow-[0_5px_0_#ca8a04]",
    iconClassName: "fill-[#713f12] text-[#713f12]",
  },
];

const samples = [
  { name: "老师", kind: "teacher" },
  { name: "学生", kind: "student" },
  { name: "赛车", kind: "race" },
  { name: "礼物", kind: "gift" },
  { name: "单词", kind: "book" },
  { name: "发音", kind: "sound" },
  { name: "日历", kind: "calendar" },
  { name: "火焰", kind: "streak" },
  { name: "锁定", kind: "lock" },
  { name: "正确", kind: "check" },
];

const avatarSamples = [
  ["Lime", "#bef264", "#365314"],
  ["Sky", "#bae6fd", "#0369a1"],
  ["Coral", "#fecaca", "#be123c"],
  ["Mint", "#bbf7d0", "#047857"],
  ["Sun", "#fde68a", "#a16207"],
  ["Lilac", "#ddd6fe", "#6d28d9"],
  ["Peach", "#fed7aa", "#c2410c"],
  ["Aqua", "#99f6e4", "#0f766e"],
  ["Rose", "#fbcfe8", "#be185d"],
  ["Leaf", "#d9f99d", "#4d7c0f"],
];

const characterSamples = [
  ["Dot", "#bef264", "#365314"],
  ["Pip", "#a7f3d0", "#047857"],
  ["Milo", "#bae6fd", "#0369a1"],
  ["Nia", "#fecdd3", "#be123c"],
  ["Kiki", "#fde68a", "#a16207"],
  ["Bobo", "#ddd6fe", "#6d28d9"],
  ["Toto", "#fed7aa", "#c2410c"],
  ["Lulu", "#c7d2fe", "#4338ca"],
  ["Momo", "#fbcfe8", "#be185d"],
  ["Zizi", "#ccfbf1", "#0f766e"],
];

const letterSamples = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

const blobSamples = [
  ["Blob 1", "#bef264", "#365314"],
  ["Blob 2", "#bae6fd", "#0369a1"],
  ["Blob 3", "#fecaca", "#be123c"],
  ["Blob 4", "#bbf7d0", "#047857"],
  ["Blob 5", "#fde68a", "#a16207"],
  ["Blob 6", "#ddd6fe", "#6d28d9"],
  ["Blob 7", "#fed7aa", "#c2410c"],
  ["Blob 8", "#99f6e4", "#0f766e"],
  ["Blob 9", "#fbcfe8", "#be185d"],
  ["Blob 10", "#d9f99d", "#4d7c0f"],
];

function AvatarPreview({
  bg,
  fg,
  index,
}: {
  bg: string;
  fg: string;
  index: number;
}) {
  const hair = index % 3;
  return (
    <div
      className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-[22px] shadow-[inset_0_1px_0_rgba(255,255,255,.8),0_8px_18px_rgba(101,163,13,.16)]"
      style={{ backgroundColor: bg }}
    >
      <div className="absolute bottom-1 h-9 w-9 rounded-full bg-white/85" />
      <div
        className="absolute top-3 h-7 w-8 rounded-t-full"
        style={{ backgroundColor: fg }}
      />
      {hair === 1 && (
        <div className="absolute left-4 top-2 h-3 w-5 rounded-full bg-white/45" />
      )}
      {hair === 2 && (
        <div className="absolute right-4 top-2 h-4 w-3 rounded-full bg-white/45" />
      )}
      <div className="absolute top-7 flex gap-2">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: fg }} />
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: fg }} />
      </div>
      <div className="absolute top-10 h-1 w-4 rounded-full bg-black/15" />
    </div>
  );
}

function CharacterAvatar({
  bg,
  fg,
  index,
}: {
  bg: string;
  fg: string;
  index: number;
}) {
  return (
    <div
      className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-[22px] shadow-[inset_0_1px_0_rgba(255,255,255,.85),0_8px_18px_rgba(101,163,13,.16)]"
      style={{ backgroundColor: bg }}
    >
      <div className="absolute bottom-2 h-8 w-10 rounded-[18px] bg-white/85" />
      <div
        className="absolute top-3 h-7 w-9 rounded-[18px_18px_14px_14px]"
        style={{ backgroundColor: fg }}
      />
      <div className="absolute top-6 flex gap-2.5">
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
      </div>
      <div className="absolute top-9 h-1 w-3 rounded-full bg-white/70" />
      {index % 2 === 0 && <div className="absolute left-4 top-2 h-2 w-2 rounded-full bg-white/75" />}
      {index % 3 === 0 && <div className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-white/55" />}
    </div>
  );
}

function LetterAvatar({ letter, index }: { letter: string; index: number }) {
  const colors = [
    ["#bef264", "#365314"],
    ["#bae6fd", "#0369a1"],
    ["#fecaca", "#be123c"],
    ["#bbf7d0", "#047857"],
    ["#fde68a", "#a16207"],
  ];
  const [bg, fg] = colors[index % colors.length];
  return (
    <div
      className="font-en flex h-14 w-14 items-center justify-center rounded-[20px] text-2xl font-black shadow-[inset_0_1px_0_rgba(255,255,255,.8),0_8px_18px_rgba(101,163,13,.14)]"
      style={{ backgroundColor: bg, color: fg }}
    >
      {letter}
    </div>
  );
}

function BlobAvatar({
  bg,
  fg,
  index,
}: {
  bg: string;
  fg: string;
  index: number;
}) {
  const radius = index % 2 === 0 ? "58% 42% 50% 50%" : "45% 55% 48% 52%";
  return (
    <div
      className="relative flex h-14 w-14 items-center justify-center overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,.85),0_8px_18px_rgba(101,163,13,.16)]"
      style={{ backgroundColor: bg, borderRadius: radius }}
    >
      <div className="absolute top-6 flex gap-2">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: fg }} />
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: fg }} />
      </div>
      <div className="absolute top-9 h-1 w-4 rounded-full bg-white/70" />
      <div className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-white/35" />
    </div>
  );
}

function Icon({ kind, className, stroke }: { kind: string; className: string; stroke?: boolean }) {
  const common = stroke
    ? { strokeWidth: 2.3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const }
    : {};

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {kind === "teacher" && (
        stroke ? (
          <path {...common} d="M5 19c1.4-3 3.7-4.5 7-4.5s5.6 1.5 7 4.5M8 8.5a4 4 0 1 0 8 0a4 4 0 0 0-8 0M18.5 5.5v4M16.5 7.5h4" />
        ) : (
          <path d="M12 13.3a4.8 4.8 0 1 0 0-9.6 4.8 4.8 0 0 0 0 9.6Zm-8 7c1.3-3.7 4-5.6 8-5.6s6.7 1.9 8 5.6H4Zm14.7-16.6h1.8v2h2v1.8h-2v2h-1.8v-2h-2V5.7h2v-2Z" />
        )
      )}
      {kind === "student" && (
        stroke ? (
          <path {...common} d="M4 8l8-4l8 4l-8 4l-8-4Zm4 2.4V15c0 1.9 1.8 3.2 4 3.2s4-1.3 4-3.2v-4.6" />
        ) : (
          <path d="M12 3.5L3 8l9 4.5L21 8l-9-4.5Zm-5 7.8v4.1c0 2.4 2.2 4.1 5 4.1s5-1.7 5-4.1v-4.1l-5 2.5l-5-2.5Z" />
        )
      )}
      {kind === "race" && (
        stroke ? (
          <path {...common} d="M5 20V4m0 1h10l-2 3l2 3H5m5 9h9M8 16h7" />
        ) : (
          <path d="M5 3h2v18H5V3Zm4 1h10l-2.4 3.5L19 11H9V4Zm1 12h9v2h-9v-2Z" />
        )
      )}
      {kind === "gift" && (
        stroke ? (
          <path {...common} d="M4 10h16v10H4V10Zm0 0h16V7H4v3Zm8-3v13M8.5 7C6 7 6 4.5 7.7 4.3C9.5 4.1 11 7 12 7c1 0 2.5-2.9 4.3-2.7C18 4.5 18 7 15.5 7" />
        ) : (
          <path d="M3.8 9.3h16.4V20H3.8V9.3Zm0-3h6.6C9.4 4.7 8 3.4 6.5 4.1C4.7 4.9 5.1 6.3 6.7 6.3H3.8Zm9.8 0h3.7c1.6 0 2-1.4.2-2.2c-1.5-.7-2.9.6-3.9 2.2ZM11 9.3h2V20h-2V9.3Z" />
        )
      )}
      {kind === "book" && (
        stroke ? (
          <path {...common} d="M5 5.5A3.5 3.5 0 0 1 8.5 4H20v14H8.5A3.5 3.5 0 0 0 5 19.5v-14Zm0 0A3.5 3.5 0 0 0 8.5 7H20" />
        ) : (
          <path d="M5 4.8A4.2 4.2 0 0 1 9.2 3H20v15H9.2A4.2 4.2 0 0 0 5 20.2V4.8Zm3.8 4.1h8.5v1.8H8.8V8.9Zm0 3.5H16v1.8H8.8v-1.8Z" />
        )
      )}
      {kind === "sound" && (
        stroke ? (
          <path {...common} d="M4 9.5h4l5-4v13l-5-4H4v-5Zm12.5-1.5a5.5 5.5 0 0 1 0 8M19 5.5a9 9 0 0 1 0 13" />
        ) : (
          <path d="M4 9h4l5.5-4.5v15L8 15H4V9Zm12.2-.8a6.2 6.2 0 0 1 0 7.6l-1.5-1.2a4.2 4.2 0 0 0 0-5.2l1.5-1.2Zm3-2.4a10 10 0 0 1 0 12.4l-1.5-1.2a8 8 0 0 0 0-10l1.5-1.2Z" />
        )
      )}
      {kind === "calendar" && (
        stroke ? (
          <path {...common} d="M7 3.5v3M17 3.5v3M4.5 8h15M6 5h12a2 2 0 0 1 2 2v11.5H4V7a2 2 0 0 1 2-2Zm4 8h4" />
        ) : (
          <path d="M7 3h2v3h6V3h2v3h3v14H4V6h3V3Zm-1 7v8h12v-8H6Zm4 2h4v4h-4v-4Z" />
        )
      )}
      {kind === "streak" && (
        stroke ? (
          <path {...common} d="M13 3.5c.5 3.5-2 4.7-3.1 6.5c-.7-1-1-2.1-.8-3.3C6.8 8.5 5.5 11 5.5 13.4A6.4 6.4 0 0 0 12 20a6.4 6.4 0 0 0 6.5-6.6c0-3.7-2.8-6.8-5.5-9.9Z" />
        ) : (
          <path d="M13 3c.7 3.6-1.6 4.9-2.9 6.8c-.8-.9-1.1-2.1-.8-3.5C6.9 8.2 5.5 10.6 5.5 13.5a6.5 6.5 0 0 0 13 0C18.5 9.6 15.6 6.2 13 3Zm-1 15a2.9 2.9 0 0 1-3-3c0-1.2.7-2.3 1.8-3.4c.1 1.4.9 2.2 2.2 3.1c.8.6 1.1 1.2 1.1 1.8A2.1 2.1 0 0 1 12 18Z" />
        )
      )}
      {kind === "lock" && (
        stroke ? (
          <path {...common} d="M7 10V8a5 5 0 0 1 10 0v2M6 10h12v10H6V10Zm6 4v2" />
        ) : (
          <path d="M7 9V7.8a5 5 0 0 1 10 0V9h1.5v11h-13V9H7Zm2 0h6V7.8a3 3 0 0 0-6 0V9Zm2 4.5h2v3h-2v-3Z" />
        )
      )}
      {kind === "check" && (
        stroke ? (
          <path {...common} d="M4.5 12.5l5 5l10-11" />
        ) : (
          <path d="M9.6 17.8L4.2 12.4l2.1-2.1l3.3 3.3l8.1-8.1l2.1 2.1l-10.2 10.2Z" />
        )
      )}
    </svg>
  );
}

export default function IconLabPage() {
  return (
    <main className="min-h-screen bg-[#f6ffdd] px-5 py-7 text-[#365314]">
      <div className="mx-auto flex max-w-md flex-col gap-5">
        <div>
          <p className="font-en text-xs font-extrabold uppercase text-[#65a30d]">
            Icon Style Lab
          </p>
          <h1 className="mt-2 text-2xl font-black">扁平图标风格选择</h1>
          <p className="mt-2 text-sm leading-6 text-[#4d7c0f]">
            选一套，我就把系统 emoji 全站替换成对应风格。
          </p>
        </div>

        {styles.map((style) => (
          <section key={style.key} className="rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-[#d9f99d]">
            <div className="mb-4">
              <h2 className="font-en text-lg font-black text-[#365314]">{style.label}</h2>
              <p className="text-sm text-gray-500">{style.hint}</p>
            </div>
            <div className="grid grid-cols-5 gap-3">
              {samples.map((sample) => (
                <div key={sample.kind} className="flex flex-col items-center gap-1.5">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${style.className}`}>
                    <Icon
                      kind={sample.kind}
                      stroke={style.stroke}
                      className={`h-6 w-6 ${style.iconClassName}`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-gray-500">{sample.name}</span>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className="rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-[#d9f99d]">
          <div className="mb-4">
            <h2 className="font-en text-lg font-black text-[#365314]">Avatar Set</h2>
            <p className="text-sm text-gray-500">10 个同系列学生头像，替代猫狗系统 emoji</p>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {avatarSamples.map(([name, bg, fg], index) => (
              <div key={name} className="flex flex-col items-center gap-1.5">
                <AvatarPreview bg={bg} fg={fg} index={index} />
                <span className="font-en text-[11px] font-semibold text-gray-500">{name}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-[#d9f99d]">
          <div className="mb-4">
            <h2 className="font-en text-lg font-black text-[#365314]">Character Faces</h2>
            <p className="text-sm text-gray-500">更像儿童 App 的角色脸，识别度更强</p>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {characterSamples.map(([name, bg, fg], index) => (
              <div key={name} className="flex flex-col items-center gap-1.5">
                <CharacterAvatar bg={bg} fg={fg} index={index} />
                <span className="font-en text-[11px] font-semibold text-gray-500">{name}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-[#d9f99d]">
          <div className="mb-4">
            <h2 className="font-en text-lg font-black text-[#365314]">Letter Badges</h2>
            <p className="text-sm text-gray-500">字母徽章，最简洁，适合课堂多人列表</p>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {letterSamples.map((letter, index) => (
              <div key={letter} className="flex flex-col items-center gap-1.5">
                <LetterAvatar letter={letter} index={index} />
                <span className="font-en text-[11px] font-semibold text-gray-500">{letter}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-[#d9f99d]">
          <div className="mb-4">
            <h2 className="font-en text-lg font-black text-[#365314]">Soft Blobs</h2>
            <p className="text-sm text-gray-500">抽象小头像，活泼，但不幼稚也不是 emoji</p>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {blobSamples.map(([name, bg, fg], index) => (
              <div key={name} className="flex flex-col items-center gap-1.5">
                <BlobAvatar bg={bg} fg={fg} index={index} />
                <span className="font-en text-[11px] font-semibold text-gray-500">{name}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
