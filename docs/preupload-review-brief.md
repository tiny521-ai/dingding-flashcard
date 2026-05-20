# 单词闪卡 · 上传前修复清单（发给 Codex 版）

> 审查时间：2026-05-18 | Build ✅ | ESLint ❌ 18 errors + 5 warnings
> 项目路径：`~/ClaudeCode/word-flashcard`
> 格式说明：每条 = 问题描述 + 为什么必须修 + 具体改法（含 diff）+ 风险等级

---

## P0 · 阻断上线（必须修，否则不能上线）

### P0-1 🔴 教师密码明文存储

**文件：** `src/auth.ts` 第 32-33 行

**问题：**
```typescript
// TODO: proper password hashing (bcrypt)
if (teacher.password !== password) return null;
```
教师密码以明文存在 PostgreSQL 里。数据库一旦泄露，所有教师密码直接暴露。
Prisma schema (`prisma/schema.prisma`) 中 `Teacher.password` 字段是 `String`，无任何哈希。

**为什么是 P0：** 这是基本安全问题。教育产品有学生数据 + 教师个人信息，密码必须哈希。

**修法：**
1. `npm install bcryptjs && npm install -D @types/bcryptjs`
2. 在 `auth.ts` 顶部加：`import bcrypt from "bcryptjs";`
3. 第 32-33 行改为：
```typescript
if (!bcrypt.compareSync(password, teacher.password)) return null;
```
4. **关键：** 必须在 Prisma schema 中确认 Teacher 表有已有教师数据。如果有，需要写一个一次性脚本把已存的明文密码批量 bcrypt 哈希化。如果没有种子数据，直接修 auth.ts 就行。
5. 新增教师的地方（目前项目里没有教师注册页面，是手动 seed？）需要用 `bcrypt.hashSync(password, 10)` 写入。

**注意：** 查一下数据库里 teacher 表现在有没有记录。如果那个邮箱+密码是已经在用的，需要先跑迁移脚本把密码哈希化，再改 auth.ts，不然那老师登不进去了。

---

### P0-2 🔴 AUTH_SECRET 太弱

**文件：** `.env` 第 3 行（大约）

**问题：**
```
AUTH_SECRET="dingding-flashcard-secret-2026-may"
```
这是可字典攻击的密钥。NextAuth JWT 签名全靠它，被猜到后攻击者可以伪造任何身份的 session token。

**为什么是 P0：** 密钥泄露 = 任意身份伪造 = 所有鉴权形同虚设。

**修法：**
```bash
# 在 Mac Mini 终端运行，生成一个真正随机的密钥：
openssl rand -hex 32
```
然后把输出粘贴替换 `.env` 里 `AUTH_SECRET` 的值。

**⚠️ 注意：** 换 AUTH_SECRET 后，所有现有 session 立即失效，所有用户需要重新登录。如果已有活跃学生/老师，选一个低流量时间点做。

---

### P0-3 🔴 `Date.now()` 在 Server Component 中直接调用 → React 水合报错

**文件：** `src/app/(student)/student/class/[classId]/page.tsx` 第 61-67 行

**问题：**
```typescript
function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime(); // ← 在 SSR 时执行！
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "刚刚";
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  return `${days}天前`;
}
```
页面是 Server Component（没有 `"use client"`），`Date.now()` 在服务端渲染时调用。服务端生成的时间到客户端水合时已经变了，React 会报警告 `Text content does not match`。ESLint 已报 `react-hooks/purity` error。

**为什么是 P0：** 生产环境 React 水合不一致可能导致页面闪烁或内容错误。

**修法（两步）：**

**步骤 1：** 从 `page.tsx` 删除 `timeAgo` 函数（删除第 61-67 行），把模板中的 `<span>🕐 {timeAgo(s.lastActive)}</span>`（第 108 行附近）改为：
```tsx
<span>🕐 <TimeAgo date={s.lastActive.toISOString()} /></span>
```

**步骤 2：** 新建文件 `src/app/(student)/student/class/[classId]/time-ago.tsx`：
```tsx
"use client";

import { useEffect, useState } from "react";

function format(date: Date): string {
  const diff = Date.now() - date.getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "刚刚";
  if (hours < 24) return `${hours}小时前`;
  return `${Math.floor(hours / 24)}天前`;
}

export function TimeAgo({ date }: { date: string }) {
  const d = new Date(date);
  const [text, setText] = useState(() => format(d));

  useEffect(() => {
    setText(format(d));
    const id = setInterval(() => setText(format(d)), 60_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  return <>{text}</>;
}
```

**注意：** `page.tsx` 传进来的 `date` 必须序列化（`.toISOString()`），因为 Server Component 的 props 传给 Client Component 必须可序列化。`Date` 对象不行。

---

### P0-4 🔴 `Math.random()` 生成班级邀请码 → 可被预测

**文件：** `src/app/(teacher)/teacher/dashboard/page.tsx` 第 35 行

**问题：**
```typescript
inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
```
`Math.random()` 不是密码学安全的随机数生成器。生成的"随机"邀请码可以被预测，攻击者枚举加入任意班级。

**为什么是 P0：** 班级码是唯一的访问控制机制——知道码就能加入班级。可预测 = 没有访问控制。

**修法：**
文件顶部加 import：
```typescript
import crypto from "crypto";
```
第 35 行改为：
```typescript
inviteCode: crypto.randomBytes(4).toString("hex").toUpperCase().slice(0, 6),
```
`crypto.randomBytes` 是 Node.js 内置模块，不需要装额外包。生成 8 位 hex → 取前 6 位大写 = 足够随机。

ESLint 可能仍然报 purity error（因为它把这个 server action 当 render 函数了），如果真的报了，在那一行上面加：
```typescript
// eslint-disable-next-line react-hooks/purity
```

---

## P1 · 建议上线前修（不太会炸但应该修）

### P1-1 🟡 `<a>` 标签代替 `<Link>` → 全页刷新

**文件：** `src/app/(auth)/teacher/login/page.tsx` 第 95 行

**问题：**
```tsx
<a href="/" className="text-center text-sm text-gray-400 hover:text-gray-500">
  ← 返回首页
</a>
```
原生 `<a>` 标签导致浏览器全页导航，丢失所有客户端状态（React 状态、CSS 缓存等）。Next.js 规则要求用 `<Link>`。ESLint 已报 `@next/next/no-html-link-for-pages` error。

**修法：**
文件顶部加：
```typescript
import Link from "next/link";
```
第 95 行 `<a href="/" ...>` 改为 `<Link href="/" ...>`，第 97 行 `</a>` 改为 `</Link>`。其他不变。

---

### P1-2 🟡 `useEffect` + `setState` 读取 URL 参数 → 多余渲染

**文件：** `src/app/(teacher)/teacher/words/upload/page.tsx` 第 37-40 行

**问题：**
```typescript
const [classId, setClassId] = useState<string | null>(null);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  setClassId(params.get("classId"));
}, []);
```
在 Next.js App Router 中，这种模式会导致两次渲染（第一次 `classId=null`，第二次才拿到值），而且 ESLint 报 `react-hooks/set-state-in-effect` error。

**修法：**
删除 `useEffect` import 和 `useEffect` 调用块，删除 `useState` 的 `classId`，改为：
```typescript
import { useSearchParams } from "next/navigation";

// 在组件内直接：
const searchParams = useSearchParams();
const classId = searchParams.get("classId");
```
注意：`WordsUploadPage` 已经是 `"use client"` 组件，`useSearchParams` 可以直接用。不需要 `Suspense` 包裹，因为 Next.js 16 已经内置处理了。

**⚠️ 需要确认：** 页面被包裹在 `<Suspense>` 中。如果没有，Next.js 在 dev 模式会警告。当前页面文件缺少 `loading.tsx`，但 `useSearchParams` 不要求 Suspense（Next.js 16.2.6）。如果报 warning，在 `src/app/(teacher)/teacher/words/upload/` 下新建 `loading.tsx`：
```tsx
export default function Loading() {
  return <div className="p-8 text-center text-gray-400">加载中...</div>;
}
```

---

### P1-3 🟡 `ScrambleLetters` 组件中 `useEffect` + `setState` → 同上

**文件：** `src/components/spelling/ScrambleLetters.tsx` 第 38-43 行

**问题：**
```typescript
useEffect(() => {
  setScrambled(shuffle(word));
  setSlots(new Array(word.length).fill(null));
  setCorrect(false);
  setShaking(false);
}, [word]);
```
ESLint 报 `react-hooks/set-state-in-effect` error。这其实不是真正的 bug（因为父组件用了 `key={word.id}` 强制重新挂载子组件，所以 effect 里的 setState 不会造成循环渲染），但 ESLint 不让过。

**修法（最简单的，不改行为）：**
把 4 个 `setState` 调用合并，把 effect 改成用 `useRef` 跟踪上一个 word，在 render 期间同步重置状态（React 官方推荐的"在 render 中重置状态"模式）：

```typescript
import { useState, useCallback, useRef } from "react";

// 组件内部：替换 useEffect 为：
const prevWordRef = useRef(word);
if (prevWordRef.current !== word) {
  prevWordRef.current = word;
  // 使用 functional update 在下一个 render 触发
}
// 把 scrambled/slots/correct/shaking 的初始状态基于 word 初始化
const [scrambled, setScrambled] = useState<string[]>(() => shuffle(word));
const [slots, setSlots] = useState<(string | null)[]>(() => new Array(word.length).fill(null));
const [correct, setCorrect] = useState(false);
const [shaking, setShaking] = useState(false);
```

**但是**：因为父组件 `SpellStudyPage`（`src/app/(student)/study/spell/[wordListId]/page.tsx` 第 102 行）已经用了 `key={word.id}` 强制重新挂载 `ScrambleLetters`，所以上面的 `useEffect` 加 `setState` 其实没问题——每次挂载都是全新的。最安全的修法是把 `useState` 初始化逻辑简化，然后删除 `useEffect`：

```typescript
// 删除 useEffect import 和 useEffect 块

// 改为直接初始化（因为 key 变化时组件重新挂载）
const [scrambled, setScrambled] = useState(() => shuffle(word));
const [slots, setSlots] = useState<(string | null)[]>(() => new Array(word.length).fill(null));
const [correct, setCorrect] = useState(false);
const [shaking, setShaking] = useState(false);
```

**验证：** 拼写页面翻到下一个词 → 字母重新排列 ✅ → 状态重置 ✅

---

### P1-4 🟡 `any` 类型泛滥

**文件列表：**
- `src/auth.ts` 第 103, 109, 110, 111 行
- `src/proxy.ts` 第 26 行
- `src/app/(student)/student/home/page.tsx` 第 11 行
- `src/app/(student)/student/racing/page.tsx` 第 11 行
- `src/app/api/checkin/route.ts` 第 7, 74 行
- `src/app/api/teacher/stats/route.ts` 第 7 行
- `src/app/api/words/save/route.ts` 第 7 行

**问题：** 项目中 `src/types/next-auth.d.ts` 已经正确扩展了 `next-auth` 的 `Session.user` 类型，加了 `id`、`role`、`classId` 字段。但代码里全省略了类型，用 `(session.user as any).classId` 这种不安全写法。ESLint 的 `@typescript-eslint/no-explicit-any` 在以上 11 处报 error。

**为什么是 P1：** 类型安全是 Next.js + TypeScript 的核心价值。虽然运行时不会炸（因为数据确实有那些字段），但 TypeScript 编译器完全失去了对这些字段的检查，未来改了 auth 逻辑也不会报类型错误。

**修法：**

**`src/auth.ts` callbacks：**
```typescript
// 原来的：
async jwt({ token, user }) {
  if (user) {
    token.id = user.id;
    token.role = user.role;
    token.classId = (user as any).classId;  // ← 改
  }
  return token;
},
async session({ session, token }) {
  if (session.user) {
    (session.user as any).id = token.id || token.sub;     // ← 改
    (session.user as any).role = token.role;               // ← 改
    (session.user as any).classId = token.classId;         // ← 改
  }
  return session;
},

// 改为：
async jwt({ token, user }) {
  if (user) {
    token.id = user.id;
    token.role = user.role;
    token.classId = user.classId ?? undefined;
  }
  return token;
},
async session({ session, token }) {
  if (session.user) {
    session.user.id = token.id || token.sub || "";
    session.user.role = (token.role as "teacher" | "student") || "student";
    session.user.classId = token.classId ?? undefined;
  }
  return session;
},
```

**所有其他文件：** 把 `(session.user as any).classId` 替换为 `session.user.classId`，把 `(session.user as any).role` 替换为 `session.user.role`。

**具体行号映射：**

| 文件 | 行号 | 改法 |
|------|------|------|
| `src/proxy.ts` | 26 | `(session.user as any).role` → `session.user.role` |
| `src/app/(student)/student/home/page.tsx` | 11 | `(session.user as any).classId` → `session.user.classId` |
| `src/app/(student)/student/racing/page.tsx` | 11 | 同上 |
| `src/app/api/checkin/route.ts` | 7 | `(session.user as any).role` → `session.user.role` |
| `src/app/api/checkin/route.ts` | 74 | 同上 |
| `src/app/api/teacher/stats/route.ts` | 7 | 同上 |
| `src/app/api/words/save/route.ts` | 7 | 同上 |

---

### P1-5 🟡 首页 & 学生加入页 vs 学生/教师内页 → 主题不一致

**问题描述：**

项目有两套视觉系统：

| 范围 | 页面 | 背景色 | 主色调 | 按钮风格 |
|------|------|--------|--------|----------|
| A 套 | 首页 `/`、学生加入 `/student/join`、全局 layout | `#f6ffdd` (lime-green) | `#84cc16` (绿) | `btn-primary` 绿渐变 |
| B 套 | 学生首页 `/student/home`、班级动态、赛车榜、翻卡、拼写、教师仪表盘、教师登录、上传单词 | `#faf9ff` (淡蓝紫) | `#818cf8` (indigo) | indigo 自定义按钮 |

用户从首页（绿色）点"我是学生" → 到加入页（绿色）→ 登录后进学生首页（突然变成紫色 indigo），视觉完全割裂。

**为什么是 P1：** 不是功能 bug，但影响用户信任感和产品专业度。教育产品面向家长+孩子，视觉一致性高于功能。

**建议修法（二选一）：**

**选项 A：全部统一为 lime-green 系（推荐，更活泼适合小学生）**
- 全局搜索替换：`bg-[#faf9ff]` → `bg-[#f6ffdd]`
- 全局搜索替换：`text-[#1e1b4b]` → `text-[#263809]` 或 `text-[#243308]`
- 全局搜索替换：`bg-[#818cf8]` → `bg-[#84cc16]` 或 `btn-primary`
- 全局搜索替换：`text-[#818cf8]` → `text-[#4d7c0f]`
- 全局搜索替换：`border-[#818cf8]` → `border-[#84cc16]`
- 全局搜索替换：`text-[#6366f1]` → `text-[#65a30d]`
- 全局搜索替换：`bg-[#e0e7ff]` → `bg-[#ecfccb]`
- 涉及文件：约 8 个页面 + 3 个组件

**选项 B：保持双主题，但在过渡处加说明（不推荐，增加维护成本）**

**⚠️ 注意：** 无论选哪个，都需要在修完后跑一遍 `npm run build` 确认没有遗漏，然后在 375px / 768px / 1440px 三个断点各截一张屏确认。

---

## P2 · 后续优化（不修也能上线）

| # | 文件 | 行号 | 问题 | 修法 |
|---|------|------|------|------|
| P2-1 | `src/components/racing/RacingTrack.tsx` | 23 | `currentStudentId` prop 定义但代码里没用到 | 从 `Props` interface 和组件参数中删掉 `currentStudentId`，调用处 `src/app/(student)/student/racing/page.tsx` 也删掉传参 |
| P2-2 | `src/app/(teacher)/teacher/class/[classId]/words/[wordListId]/page.tsx` | 27-28 | `loadWords` 和 `lRes` 声明但未使用 | 删除这两行 |
| P2-3 | `src/app/api/words/process/route.ts` | 41 | `catch (e)` 中的 `e` 未使用 | 改为 `catch {` 或 `catch (_e) {` |
| P2-4 | `src/app/api/words/save/route.ts` | 58 | 同上 | 同上 |
| P2-5 | 所有子页面 | - | 缺少 `metadata`（页面 title/description） | 每个 `page.tsx` 加 `export const metadata: Metadata = { title: "...", description: "..." }` |
| P2-6 | 所有路由组 | - | 缺少 `loading.tsx` 和 `error.tsx` | 每个路由组文件夹下新建这两个文件 |
| P2-7 | 全部 `/api/*` 路由 | - | API 路由无限流/无 CSRF | 加简单的 rate limit 中间件或用 `next-auth` 内置 CSRF |

---

## 修完后验证步骤

```bash
cd ~/ClaudeCode/word-flashcard

# 1. Lint 必须 0 error
npm run lint

# 2. Build 必须过
npm run build

# 3. 启动 dev 快速冒烟
npm run dev
```

冒烟路径：
1. 打开首页 `/` → 看到绿色主题，两个入口卡片正常
2. 点"我是学生" → `/student/join` → 头像选择、表单、加入按钮正常
3. 输入班级码加入 → `/student/home` → 学生首页正常加载
4. 点翻卡 → 翻卡动画正常
5. 点拼写 → 字母乱序拼词正常
6. 点班级动态 → `/student/class/[classId]` → TimeAgo 显示"刚刚"而不是英文或空
7. 回到首页 → 点"我是老师" → 登录后进仪表盘 → 创建班级 → 邀请码是随机 6 位大写

---

## 风险总表

| 修改项 | 影响范围 | 出问题会怎样 | 回滚难度 |
|--------|----------|------------|----------|
| P0-1 bcrypt 哈希 | auth 流程 | 教师登录失败 | 中（需重置密码） |
| P0-2 AUTH_SECRET | 所有 session | 全部用户掉线 | 低（改回原值即可） |
| P0-3 TimeAgo 组件 | 班级动态页 | 时间显示异常或无显示 | 低（删组件还原函数） |
| P0-4 crypto 邀请码 | 创建班级 | 邀请码格式从 6 位小写变 6 位大写十六进制 | 低（还原 Math.random 即可） |
| P1-1 `<a>` → `<Link>` | 教师登录页返回按钮 | 无影响（Link 和 a 渲染相同 DOM） | 极低 |
| P1-2 useSearchParams | 上传单词页 | classId 为 null 时保存失败 | 低（还原 useEffect 即可） |
| P1-3 ScrambleLetters | 拼写测试 | 字母不重置 | 低（父组件 key 保证了重挂载） |
| P1-4 去 as any | 全局 | TypeScript 编译报错（但运行时不变） | 极低（revert 即可） |
| P1-5 样式统一 | 全局 UI | 颜色错乱 | 中（需逐页过） |

# 补充审查（第二轮，2026-05-18）

## P0-5 🔴 API 权限校验缺失 — 越权访问

**严重程度：CRITICAL**

以下 API 路由只检查了是否登录，**没有校验操作者是否拥有该资源**：

### 5a. GET /api/classes/[classId] — 任意教师可查看任意班级
**文件：** `src/app/api/classes/[classId]/route.ts` 第 13-53 行

GET 方法只检查了 `if (!session?.user)` 和 `if (!cls)`，没有验证 `cls.teacherId !== session.user.id`。任何一个已登录教师可以通过猜 classId 看到其他老师的班级、学生数据和学习记录。

**修法：** 在第 30 行（`if (!cls) return ...` 之后）加：
```typescript
if (cls.teacherId !== session.user.id) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

### 5b. PATCH/DELETE /api/wordlists/[wordListId] — 学生也可修改/删除词表
**文件：** `src/app/api/wordlists/[wordListId]/route.ts` 第 22-65 行

PATCH 和 DELETE 只检查了 `if (!session?.user)`，没有验证：
1. 用户角色是否为 teacher
2. 该词表是否属于该教师的班级

Proxy 中间件只对 `/teacher`、`/student`、`/study` 路径做角色检查。`/api/wordlists` 不在这些路径下 → **学生也能调用 PATCH/DELETE 改或删词表**。

**修法：** 在 PATCH 和 DELETE 中加：
```typescript
if (session.user.role !== "teacher") {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
const wl = await prisma.wordList.findUnique({ 
  where: { id: wordListId },
  include: { class: { select: { teacherId: true } } }
});
if (!wl || wl.class.teacherId !== session.user.id) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

### 5c. PATCH/DELETE /api/words/[wordId] — 完全无权限校验
**文件：** `src/app/api/words/[wordId]/route.ts` 第 4-42 行

DELETE 和 PATCH **完全没有 auth 检查**！连 `session?.user` 都没检查。任何人（包括未登录用户）都可以删改单词。

**修法：** 两个方法顶部都加：
```typescript
import { auth } from "@/auth";

// 在 DELETE 和 PATCH 函数内最顶部：
const session = await auth();
if (!session?.user || session.user.role !== "teacher") {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
// 然后校验该 word 的 wordList 的 class 的 teacherId 是否匹配
const word = await prisma.word.findUnique({
  where: { id: wordId },
  include: { wordList: { include: { class: { select: { teacherId: true } } } } }
});
if (!word || word.wordList.class.teacherId !== session.user.id) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

### 5d. POST /api/words/save — wordListId 追加模式缺少归属校验
**文件：** `src/app/api/words/save/route.ts` 第 27-41 行

当传入 `wordListId`（追加到现有词表）时，代码只验证了 `classId` 属于该 teacher，但没有验证 `wordListId` 也属于同一个 class。攻击者可以传入自己的 classId + 别人的 wordListId 来向别人的词表追加单词。

**修法：** 第 29 行附近（`if (wordListId)` 分支内）加：
```typescript
const existing = await prisma.wordList.findUnique({ 
  where: { id: wordListId },
  select: { classId: true }
});
if (!existing || existing.classId !== classId) {
  return NextResponse.json({ error: "Word list not in this class" }, { status: 400 });
}
```

---

## P1-6 🟡 8 处 `<a>` 标签应替换为 `<Link>`（ESLint 只抓到 1 处）

ESLint 只报了 `teacher/login/page.tsx:95` 一处，实际 grep 结果是 **8 处**：

| # | 文件 | 行号 | href |
|---|------|------|------|
| 1 | `src/app/(auth)/teacher/login/page.tsx` | 95 | `/` |
| 2 | `src/app/(student)/student/racing/page.tsx` | 46 | `/student/home` |
| 3 | `src/app/(student)/student/class/[classId]/page.tsx` | 73 | `/student/home` |
| 4 | `src/app/(student)/study/spell/[wordListId]/page.tsx` | 81 | `/student/home` |
| 5 | `src/app/(student)/study/flip/[wordListId]/page.tsx` | 43 | `/student/home` |
| 6 | `src/app/(teacher)/teacher/words/upload/page.tsx` | 145 | 动态 `/teacher/class/...` |
| 7 | `src/app/(teacher)/teacher/class/[classId]/page.tsx` | 70 | `/teacher/dashboard` |
| 8 | `src/app/(teacher)/teacher/class/[classId]/words/[wordListId]/page.tsx` | 120 | 动态 `/teacher/class/...` |

**统一修法：** 每个文件顶部加 `import Link from "next/link"`（如果还没有），将 `<a href="..."` 改为 `<Link href="..."`，`</a>` 改为 `</Link>`。

---

## P1-7 🟡 API DELETE /api/classes 缺少数据库事务

**文件：** `src/app/api/classes/[classId]/route.ts` 第 104-118 行

删除班级时用了 8 个独立的 `deleteMany` 调用，没有包裹在 Prisma 事务中。如果中间某个操作失败，前面的删除已提交，后面的还没执行 → 产生孤儿数据。

**修法：** 用 `prisma.$transaction` 包裹所有删除操作：
```typescript
await prisma.$transaction([
  prisma.testRecord.deleteMany({ where: { student: { classId } } }),
  prisma.studySession.deleteMany({ where: { student: { classId } } }),
  prisma.checkin.deleteMany({ where: { student: { classId } } }),
  prisma.prize.deleteMany({ where: { student: { classId } } }),
  prisma.word.deleteMany({ where: { wordList: { classId } } }),
  prisma.wordList.deleteMany({ where: { classId } }),
  prisma.student.deleteMany({ where: { classId } }),
  prisma.class.delete({ where: { id: classId } }),
]);
```

---

## P1-8 🟡 WordListManagePage 有未使用的重复函数 + 重复 API 请求

**文件：** `src/app/(teacher)/teacher/class/[classId]/words/[wordListId]/page.tsx` 第 27-31 行

`loadWords` 函数声明了但从未调用（ESLint 报了 unused）。而且它和 useEffect 里的 fetch 逻辑重复。`loadWords` 里第二个 fetch URL 是错的（两个都请求了 `/api/words`），effect 里的版本才是正确的（第二个是 `/api/wordlists`）。

**修法：** 删除 `loadWords` 函数（第 27-31 行整个删除）。

---

## P2 补充

| # | 文件 | 问题 |
|---|------|------|
| P2-15 | `src/lib/dictionary.ts` | `lookupFreeDict` 有 `AbortSignal.timeout(5000)` 但 `lookupCambridge` 没有超时控制。剑桥词典 API 超时会卡死整个单词处理流程 |
| P2-16 | `src/app/api/words/process/route.ts:36` | `batch.map(async (word) => ...)` 中的 `word` 参数缺少类型注解，被推断为 `any` |
| P2-17 | 所有 API 路由 catch 块 | 只返回 `{ error: "Internal server error" }` 不记录日志。生产环境排查问题困难。建议加 `console.error` 或接入日志服务 |
