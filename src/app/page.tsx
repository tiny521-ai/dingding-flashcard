import Link from "next/link";

const quickFeatures = [
  { title: "Learn", desc: "词汇输入效率拉满" },
  { title: "Review", desc: "翻卡巩固 + 拼词输出" },
  { title: "Race", desc: "游戏化保持学习节奏" },
];

function TeacherIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden>
      <circle cx="12" cy="8" r="3" fill="currentColor" />
      <path d="M5 19c0-3.2 3.1-5 7-5s7 1.8 7 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 6h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 4v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function StudentIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden>
      <circle cx="12" cy="8" r="3" fill="currentColor" />
      <path d="M6 19c0-2.9 2.7-4.6 6-4.6s6 1.7 6 4.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 13l8-3 8 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-10 pt-8 sm:px-6 sm:pt-10">
      <section className="relative mx-auto flex w-full max-w-5xl flex-col gap-6 sm:gap-8">
        <header className="card-glass p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:gap-6">
            <div className="font-en inline-flex w-fit items-center gap-2 rounded-full border-2 border-[#bef264] bg-white/90 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#507a12]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#84cc16]" />
              DingDing Study Lab
            </div>

            <div className="space-y-2">
              <h1 className="font-en text-[30px] font-extrabold leading-tight tracking-tight text-[#243308] sm:text-[44px]">
                Build Vocabulary
                <span className="block text-[#65a30d]">Like A Mobile Game</span>
              </h1>
              <p className="max-w-2xl text-[15px] leading-relaxed font-semibold text-[#4f6135] sm:text-base">
                老师上传词库，学生在轻快的节奏里反复输入、回忆、闯关，把每天学习变成可坚持的动作。
              </p>
            </div>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/student/join" className="group card-elevated relative overflow-hidden rounded-[26px] p-5 transition-transform duration-200 hover:-translate-y-1">
            <div className="relative flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#a3e635] text-[#35500b] shadow-[0_4px_0_#84cc16]">
                <StudentIcon />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-extrabold text-[#233207]">我是学生</h3>
                <p className="mt-1 text-sm leading-relaxed font-semibold text-[#5a6b44]">输入班级码，开启翻卡、拼词与赛车挑战</p>
                <div className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-[#4d7c0f]">进入学习入口 <span className="transition-transform duration-300 group-hover:translate-x-1">→</span></div>
              </div>
            </div>
          </Link>

          <Link href="/teacher/login" className="group card-elevated relative overflow-hidden rounded-[26px] p-5 transition-transform duration-200 hover:-translate-y-1">
            <div className="relative flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#84cc16] text-white shadow-[0_4px_0_#65a30d]">
                <TeacherIcon />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-extrabold text-[#233207]">我是老师</h3>
                <p className="mt-1 text-sm leading-relaxed font-semibold text-[#5a6b44]">创建班级、分发词库、查看学习数据</p>
                <div className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold text-[#4d7c0f]">进入教师控制台 <span className="transition-transform duration-300 group-hover:translate-x-1">→</span></div>
              </div>
            </div>
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {quickFeatures.map((item) => (
            <article key={item.title} className="rounded-2xl border-2 border-[#d9f99d] bg-white p-3.5 shadow-[0_4px_0_rgba(132,204,22,0.18)]">
              <h2 className="font-en text-sm font-extrabold uppercase text-[#3f6212]">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed font-semibold text-[#647857]">{item.desc}</p>
            </article>
          ))}
        </div>

        <footer className="font-en px-1 text-center text-xs font-bold text-[#6e7f55] sm:text-sm">Small steps. Big vocabulary wins.</footer>
      </section>
    </main>
  );
}
