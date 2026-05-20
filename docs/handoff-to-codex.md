# Codex 交接手册 — 2026-05-18

> Alice（Claude Code）已完成所有 P0/P1 代码修复。
> 剩余工作：**主题统一（lime-green）+ 闪卡滑动翻页** — 由你来完成。

---

## 一、已完成的修改（你不需要再动）

### 安全修复 (P0)

| 问题 | 文件 | 改动 |
|------|------|------|
| P0-1 密码明文比对 | `src/auth.ts` | 导入 bcryptjs，`bcrypt.compareSync` 替代明文比对；role 改为 `teacher.role`，支持 admin；jwt/session callback 去掉所有 `as any` |
| P0-2 AUTH_SECRET 太弱 | `.env` | AUTH_SECRET 已替换为 `7c5ca96380e18acff4167bbfe3ce2a7c75517c1a799d7080823717ab1b6d63d0` |
| P0-3 Date.now() SSR | `src/app/(student)/student/class/[classId]/time-ago.tsx` (新文件) | 提取 TimeAgo 为 Client Component，消除水合报错 |
| P0-4 Math.random() 邀请码 | `src/app/(teacher)/teacher/dashboard/page.tsx` | 改用 `crypto.randomBytes(4).toString("hex").toUpperCase().slice(0, 6)` |
| P0-5a classes GET 越权 | `src/app/api/classes/[classId]/route.ts` | GET 加 `teacherId` 校验 |
| P0-5b wordlists 学生可改 | `src/app/api/wordlists/[wordListId]/route.ts` | PATCH/DELETE 加 role + teacherId 校验 |
| P0-5c words 无鉴权 | `src/app/api/words/[wordId]/route.ts` | DELETE/PATCH 加完整 auth + teacher 归属链校验 |
| P0-5d words/save 归属 | `src/app/api/words/save/route.ts` | 已有校验（`existing.classId !== classId`），仅去掉了 `as any` |

### 类型安全 + 代码质量 (P1)

| 问题 | 改动 |
|------|------|
| P1-4 11 处 `as any` | 全部消除，`session.user.role` / `session.user.classId` 直接访问 |
| P1-6 8 处 `<a>` → `<Link>` | 全部替换，加了 Link import |
| P1-7 DELETE class 缺事务 | 8 个 deleteMany 包裹在 `prisma.$transaction([])` 中 |
| P1-8 loadWords 死代码 | `WordListManagePage` 中已删除 |
| P1-2 useEffect+useState | `WordsUploadPage` 改用 `useSearchParams` |
| P1-3 ScrambleLetters | useEffect+setState 改为 useState 初始化函数 |
| RacingTrack 未使用 prop | `currentStudentId` 已从 Props 和调用方移除 |
| catch (e) 未使用 | 改为 `catch` |
| 所有 ESLint warnings | 全部清理 |

### 类型定义

- `src/types/next-auth.d.ts`: role union 改为 `"teacher" | "student" | "admin"`
- `src/auth.ts`: TeacherPrisma 的 role 正确传递到 session

### 新增文件

- `src/app/(student)/student/class/[classId]/time-ago.tsx` — TimeAgo Client Component
- `src/app/(teacher)/teacher/words/upload/layout.tsx` — Suspense 包裹 useSearchParams
- `src/app/(teacher)/teacher/words/upload/loading.tsx` — 加载状态

---

## 二、管理员账号

| 字段 | 值 |
|------|-----|
| Email | `admin@dingding.fun` |
| 密码 | `GSmCUy+7PPFdUNgK` |
| Role | `admin` |
| 密码存储 | bcrypt 哈希，已在 DB |

Prisma schema 已加 `role String @default("teacher")`，DB 已 push。

---

## 三、验证结果

- **ESLint**: 0 errors, 0 warnings ✅
- **Next.js Build (Turbopack)**: 全部 22 路由编译成功 ✅
- **TypeScript**: 通过 ✅

---

## 四、待你完成的工作

### 🔴 必须：主题统一为 lime-green

Tony哥要求**全部页面统一为 lime-green 系**，不要双主题。

当前状态：
- 首页 `/`、学生加入 `/student/join` → 已经是 lime-green (`#84cc16`) ✅
- 所有内页（学生首页、班级动态、翻卡、拼写、赛车榜、教师仪表盘、教师登录、上传单词等）→ 还是 indigo 紫蓝系 **需要改**

**需要改的颜色映射：**

| 原值 (indigo/purple) | 替换为 (lime-green) |
|---------------------|-------------------|
| `bg-[#faf9ff]` (淡紫背景) | `bg-[#f6ffdd]` |
| `text-[#1e1b4b]` (深紫文字) | `text-[#365314]` 或 `text-[#3f6212]` |
| `bg-[#818cf8]` (indigo 按钮) | `bg-[#84cc16]` 或直接用 `btn-primary` |
| `text-[#818cf8]` | `text-[#4d7c0f]` |
| `border-[#818cf8]` | `border-[#84cc16]` |
| `text-[#6366f1]` | `text-[#65a30d]` |
| `bg-[#e0e7ff]` (淡 indigo) | `bg-[#ecfccb]` |
| `bg-[#eef2ff]` | `bg-[#f7fee7]` |
| `border-[#e0e7ff]` | `border-[#d9f99d]` |
| `border-[#c7d2fe]` | `border-[#bef264]` |
| `bg-[#f0eeff]` | `bg-[#ecfccb]` |
| `focus:border-[#818cf8]` | `focus:border-[#84cc16]` |
| `hover:bg-[#e0e7ff]` | `hover:bg-[#d9f99d]` |
| `hover:text-[#6366f1]` | `hover:text-[#4d7c0f]` |

**涉及文件（至少这些，请全局搜索确认）：**
1. `src/app/(student)/student/home/page.tsx`
2. `src/app/(student)/student/class/[classId]/page.tsx`
3. `src/app/(student)/student/racing/page.tsx`
4. `src/app/(student)/study/spell/[wordListId]/page.tsx`
5. `src/app/(student)/study/flip/[wordListId]/page.tsx`
6. `src/app/(teacher)/teacher/dashboard/page.tsx`
7. `src/app/(teacher)/teacher/class/[classId]/page.tsx`
8. `src/app/(teacher)/teacher/class/[classId]/words/[wordListId]/page.tsx`
9. `src/app/(teacher)/teacher/words/upload/page.tsx`
10. `src/app/(auth)/teacher/login/page.tsx`
11. `src/components/spelling/ScrambleLetters.tsx`
12. `src/components/flashcard/Flashcard.tsx`
13. `src/components/flashcard/FlashcardDeck.tsx`
14. `src/components/racing/RacingTrack.tsx`

**操作建议：**
```bash
cd ~/ClaudeCode/word-flashcard

# 全局搜索替换（逐个确认不要漏）
grep -rn "bg-\[#faf9ff\]" src/
grep -rn "text-\[#1e1b4b\]" src/
grep -rn "bg-\[#818cf8\]" src/
grep -rn "text-\[#818cf8\]" src/
grep -rn "border-\[#818cf8\]" src/
grep -rn "text-\[#6366f1\]" src/
grep -rn "bg-\[#e0e7ff\]" src/
# ... 逐一替换
```

改完后必须跑 `npm run lint && npm run build` 验证。

---

### 🟡 建议：闪卡滑动翻页

Tony哥建议在翻卡学习页面（`study/flip`）加左右滑动切换单词的手势。

当前状态：翻卡页用按钮"上一张/下一张"翻页，没有触摸滑动。

建议方案：
1. 加 `touchstart` / `touchend` 事件监听
2. 左滑 → 下一个词，右滑 → 上一个词
3. 或者用 `onPointerDown` / `onPointerUp` 支持鼠标拖拽 + 触摸
4. 加 `transition-transform` 做滑动动画

这个看你的实现方案，我只是转达 Tony哥的想法。

---

## 五、注意事项

1. **`"use client"` 必须是文件第一行** — 加 import 时别插到它前面
2. **所有修改后跑 `npm run lint && npm run build`** — 当前是干净的，别引入新 warning
3. **不要改 auth.ts、.env、prisma/schema.prisma** — 这三块我已经调好了
4. **管理员账号不要删** — `admin@dingding.fun` 是 Tony哥的超级管理员
5. **改颜色时注意对比度** — lime-green 背景配深绿文字，确保可读性

---

有问题随时找我。Alice @ 2026-05-18

---

## 六、状态更新（2026-05-18 后续收尾）

已完成以下剩余项：
1. 全站 indigo/purple 主题已统一替换为 lime-green 系（含 student/teacher 内页与核心组件）。
2. 闪卡学习页已增强为支持左右滑动与鼠标拖拽翻页（`FlashcardDeck`）。
3. 质量校验通过：
   - `npm run lint` ✅
   - `npm run build` ✅

当前状态：可直接进入上传/部署流程。

---

## 七、状态更新（2026-05-18 管理后台与闪卡交互）

已完成：
1. `tiny521@gmail.com` 已加入超级管理员，密码为 `Aa888888`，数据库内为 bcrypt 哈希。
2. 老师后台新增“修改登录密码”模块。
3. 管理员后台新增轻量“账号管理”模块，可新增老师/管理员账号，也可重置已有账号密码。
4. 闪卡页去掉“上一个/下一个”按钮，改为整张卡左右滑走/回弹动画。
5. admin 已允许进入老师后台与老师 API。

验证：
- `npm run lint` ✅
- `npm run build` ✅

---

## 八、状态更新（2026-05-18 夜间定版：Character Faces + Memrise Pill）

### 定版决策
1. 功能图标统一采用 `Memrise Pill` 风格（扁平、胶囊渐变）。
2. 学生头像统一采用 `Character Faces` 10 款（`face-1` ~ `face-10`）。

### 已实施内容
1. 新增 `src/components/ui/AppIcon.tsx`，替换功能型 emoji（老师/学生/赛车/礼物/单词/发音/锁定/打卡等）。
2. 新增 `src/components/ui/StudentAvatar.tsx`，作为学生头像统一渲染组件。
3. 学生加入页头像选择从系统 emoji 改为 Character Faces。
4. 登录创建学生默认头像改为 `face-1`。
5. 全站页面与组件接入图标与头像组件（student/teacher/flashcard/spelling/racing 等）。

### 兼容策略
- 历史数据里的 `🐱🐶...` 未删，`StudentAvatar` 内有映射表自动映射到 `face-1~10`，旧账号无需迁移即可正常显示新头像。

### 验证结果
- `npm run lint` ✅
- `npm run build` ✅

### 当前状态
- UI 已进入上线前版本，可交给 Claude 做终检（逻辑回归 + 视觉巡检）。
