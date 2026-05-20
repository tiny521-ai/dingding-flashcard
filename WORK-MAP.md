# 单词闪卡学习工具 — 工作地图 + 交接手册

**最后更新：** 2026-05-18
**当前阶段：** Phase 10 — 打磨/测试/部署

---

## ⚠️ 本文件怎么用（给 Claude Code 看）

**你是 Claude Code，接到继续开发本项目指令时，必须按以下步骤：**

1. **找位置：** 翻到文件末尾 `## 四、当前 Checkpoint`，读最后一条记录
2. **读工作项：** 根据"下一步"找到对应 Phase 的详细工作项
3. **读参考文件：** 按工作项要求读 `docs/design-tokens.md` / `docs/research.md` / `PLAN.md`
4. **干活：** 严格按工作项的产出文件清单和手顺执行
5. **写 Checkpoint：** 完成工作项后，立刻更新 `## 四、当前 Checkpoint`，格式见下方模板
6. **不许跳 Phase，不许超前做后面的事**

**Checkpoint 模板（复制使用）：**
```markdown
### [YYYY-MM-DD] Phase X.Y 完成 — 简短描述

**最后完成项：** Phase X.Y — 具体做了什么
**当前状态：** 一句话
**产出文件：**
- `src/xxx/xxx.ts` ✓
- `prisma/schema.prisma` ✓
**环境变量（新增/变更）：**
- KEY=value
**下一步：** Phase X.Y+1 — 工作项名称
**备注：** 坑 / 注意事项
```

---

## 〇、环境速查

### Mac mini（主力开发机）
| 项目 | 值 |
|------|-----|
| IP | 100.99.132.77 (Tailscale) |
| 用户/密码 | macmini / 88888888 |
| 项目路径 | `/Users/macmini/ClaudeCode/word-flashcard/` |
| Node.js | v24.15.0 (via nvm, `source ~/.nvm/nvm.sh`) |
| 包管理 | npm 11.12.1 |
| 框架 | Next.js 16.2.6 + React 19.2.4 |

### MacBook Pro（本机 / 遥控）
| 项目 | 值 |
|------|-----|
| 项目记忆 | `~/.claude/projects/-Users-tonysmacbookpro-Claude-Code/memory/` |
| 计划书 | `~/.claude/plans/mellow-prancing-lemur.md` |
| 备用脚手架 | `/Users/tonysmacbookpro/Claude Code/word-flashcard/`（废弃） |

### SSH 连接模板
```bash
# 直接 SSH（交互输入密码）
ssh macmini@100.99.132.77

# 或 expect 无交互
expect -c '
set timeout 10
spawn ssh macmini@100.99.132.77 "<command>"
expect "password:" { send "88888888\r" }
expect eof
'
```

---

## 一、工作地图总览

```
Phase 0  [DONE]    环境搭建           ████████████
Phase 1  [DONE]    项目脚手架 + 调研   ████████████
Phase 2  [DONE]    Supabase + Prisma  ████████████
Phase 3  [DONE]    认证系统           ████████████
Phase 4  [DONE]    词典数据管线       ████████████
Phase 5  [DONE]    翻卡学习模式       ████████████
Phase 6  [DONE]    乱序字母拼词测试   ████████████
Phase 7  [DONE]    赛车激励系统       ████████████
Phase 8  [DONE]    老师端 Dashboard   ████████████
Phase 9  [DONE]    学生端社交面板     ████████████
Phase 10 [TODO]    打磨/测试/部署     ░░░░░░░░░░░░
```

---

## 二、详细工作项（每个 = 一个 Checkpoint）

---

## Phase 2: Supabase + Prisma + 数据库

### □ 2.1 创建 Supabase 项目
**目标：** 在 Supabase 免费层创建项目，获取连接字符串
**产出：**
- Supabase 项目 URL
- `anon` public key
- `service_role` secret key
- PostgreSQL 连接字符串 (port 5432)
**手顺：**
1. 浏览器打开 [supabase.com](https://supabase.com)，登录 Tony哥账号
2. New Project → 命名 `word-flashcard`，region 选 `ap-southeast-1`（新加坡/东京离上海最近）
3. 等待数据库就绪（~2分钟）
4. Settings → Database → Connection string → 复制 URI
**Checkpoint 交付物：**
- `.env.local` 文件包含 `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

---

### □ 2.2 安装 Prisma + 初始化
**目标：** 项目中加入 Prisma ORM
**依赖：** Phase 2.1 完成
**命令：**
```bash
cd ~/ClaudeCode/word-flashcard
npm install prisma --save-dev
npm install @prisma/client
npx prisma init
```
**Checkpoint 交付物：**
- `prisma/schema.prisma` 存在
- `.env` 中 DATABASE_URL 已配置
- `npx prisma db push` 成功

---

### □ 2.3 编写 Prisma Schema
**目标：** 按计划书定义所有数据表
**产出文件：** `prisma/schema.prisma`
**表清单：**

```
classes         — 班级
  id            String   @id @default(cuid())
  teacherId     String
  name          String
  inviteCode    String   @unique  (6位随机码)
  createdAt     DateTime

wordLists       — 单词表
  id            String   @id @default(cuid())
  classId        String   (FK → classes)
  name          String
  createdAt     DateTime
  lockedAt      DateTime?  (发布后一周自动锁定)

words           — 单词
  id            String   @id @default(cuid())
  wordListId    String   (FK → wordLists)
  english       String
  phoneticIpa   String?
  definition    String?
  cefrLevel     String?  (A1/A2/B1/B2/C1/C2)
  audioUrl      String?

students        — 学生
  id            String   @id @default(cuid())
  name          String
  classId        String   (FK → classes)
  avatarEmoji   String   @default("🐱")
  createdAt     DateTime

studySessions   — 学习记录
  id            String   @id @default(cuid())
  studentId     String   (FK → students)
  wordListId    String   (FK → wordLists)
  mode          String   (flip / spell)
  completedAt   DateTime

testRecords     — 拼写记录
  id            String   @id @default(cuid())
  studentId     String   (FK → students)
  wordId        String   (FK → words)
  correct       Boolean
  attemptedAt   DateTime

checkins        — 打卡
  id            String   @id @default(cuid())
  studentId     String   (FK → students)
  checkinDate   DateTime   (一天一次)
  consecutiveCount Int   @default(0)

prizes          — 奖品
  id            String   @id @default(cuid())
  studentId     String   (FK → students)
  prizeType     String
  awardedAt     DateTime
```

**Checkpoint 交付物：**
- `prisma/schema.prisma` 包含上述所有表
- `npx prisma db push` 在 Supabase 上创建表成功
- `npx prisma generate` 生成客户端

---

### □ 2.4 创建 Prisma 单例工具
**目标：** 全局 Prisma Client 实例（避免 Next.js 热重载创建多个连接）
**产出文件：** `src/lib/prisma.ts`
```ts
import { PrismaClient } from '@prisma/client'
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }
export const prisma = globalForPrisma.prisma || new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```
**Checkpoint：** 文件存在，TypeScript 编译通过

---

## Phase 3: 认证系统

### □ 3.1 安装 NextAuth v5
**命令：**
```bash
npm install next-auth@beta @auth/prisma-adapter
```
**Checkpoint：** `npm ls next-auth` 显示 v5 beta

---

### □ 3.2 配置 NextAuth
**产出文件：** `src/auth.ts`
**逻辑：**
- 老师：邮箱 + 密码登录（Supabase Auth 或 NextAuth Credentials）
- 学生：姓名 + 班级邀请码（无密码，匹配 `classes.inviteCode`）
- JWT session 策略
- 角色区分：`role: "teacher" | "student"`

**Checkpoint 交付物：**
- `src/auth.ts` — NextAuth 配置
- `src/app/api/auth/[...nextauth]/route.ts` — API 路由
- `src/middleware.ts` — 保护路由中间件

---

### □ 3.3 老师注册/登录页面
**产出文件：** `src/app/(auth)/teacher/login/page.tsx`
**UI：** 邮箱 + 密码表单，Qwerty Learner 风格
**Checkpoint：** 可以用邮箱密码登录，跳转到老师 Dashboard

---

### □ 3.4 学生加入页面
**产出文件：** `src/app/(auth)/student/join/page.tsx`
**UI：** 输入姓名 + 班级码（6位），选择头像 emoji
**后端：** `src/app/api/class/[inviteCode]/join/route.ts`
**逻辑：** 匹配 inviteCode → 创建 student 记录 → 生成 session
**Checkpoint：** 学生可以用班级码加入，跳转到学习主页

---

## Phase 4: 词典数据管线

### □ 4.1 下载并导入 CEFR 数据集
**目标：** 将 152k 词的 CEFR Mega Dataset 导入 Supabase
**数据源：** `github.com/KamronSaparbayev/cefr-dataset` → `cefr_mega_dataset.csv`
**手顺：**
1. `git clone` 或下载 CSV raw
2. 写脚本 `scripts/import-cefr.ts`，用 `csv-parser` 读 CSV
3. 建 Prisma model `cefr_words` (english, cefr_level)
4. 批量 insert（分批 1000 条避免超时）
**Checkpoint 交付物：**
- Supabase 中 `cefr_words` 表存在，~152k 条记录
- `src/lib/cefr.ts` — 查词函数 `getCEFRLevel(word: string): string | null`

---

### □ 4.2 集成 Free Dictionary API
**目标：** 单词 → IPA + 英音 + 释义
**产出文件：** `src/lib/dictionary.ts`
**API：** `GET https://api.dictionaryapi.dev/api/v2/entries/en/{word}`
**逻辑：**
1. 调用 API
2. 提取第一条 `phonetics[].text` (IPA) + `phonetics[].audio` (英音优先)
3. 提取 `meanings[].definitions[].definition`
4. 错误处理：API 不可用时返回 null
**Checkpoint：** 
- `src/lib/dictionary.ts` 导出 `lookupWord(word: string): Promise<WordData | null>`

---

### □ 4.3 老师上传单词页面
**产出文件：** `src/app/(teacher)/words/upload/page.tsx`
**UI：**
- 大文本框（一行一个单词，纯文本粘贴）
- 选择班级
- "生成"按钮 → 调用后台管线
**后端：** `src/app/api/words/process/route.ts`
**流水线逻辑：**
```
用户粘贴文字 → 按换行分割 → 去重去空 →
对每个单词:
  1. lookupWord(word) → IPA + 音频 + 释义
  2. getCEFRLevel(word) → CEFR 级别
  3. 筛选 A1-B1 释义（儿童友好）
→ 返回预览列表给老师确认
```
**Checkpoint：** 粘贴 10 个单词 → 生成 IPA/释义预览 → 老师可逐条修正 → 确认入库

---

### □ 4.4 预览 + 手动修正 + 入库
**产出文件：** `src/app/(teacher)/words/preview/page.tsx`（可合并在同一页）  
**产出文件：** `src/app/api/words/save/route.ts`
**逻辑：** 老师确认后的单词列表 → 写入 `words` 和 `wordLists` 表
**Checkpoint：** 一个班级的单词表完整入库，老师可查看

---

## Phase 5: 翻卡学习模式

### □ 5.1 安装闪卡依赖
```bash
npm install react-quizlet-flashcard framer-motion
```
**Checkpoint：** 包安装成功

---

### □ 5.2 Flashcard 组件
**产出文件：** `src/components/flashcard/Flashcard.tsx`
**设计 Token（来自 Qwerty Learner）：**
- 卡片：白底 + 多层靛蓝阴影 + indigo-400 边框 + rounded-xl
- 正面：英文单词（font-mono, 28px）+ IPA 音标（灰色）+ 🔊 按钮
- 反面：中文释义（26px）+ CEFR 标签
- 翻转动画：3D rotateY（framer-motion / CSS transform）
- 点击翻转，左右滑动切词
**Checkpoint：** 单张卡片可以翻转，显示英文↔中文

---

### □ 5.3 Flashcard Deck 组件
**产出文件：** `src/components/flashcard/FlashcardDeck.tsx`
**功能：**
- 接收单词列表 props
- 进度条（第 N / 总数 M 个）
- 左右滑动手势切词（touch events + mouse drag）
- "已学会" / "再练练" 按钮
**Checkpoint：** 完整牌组可逐一翻转学习

---

### □ 5.4 翻卡学习页面
**产出文件：** `src/app/(student)/study/flip/[wordListId]/page.tsx`
**逻辑：**
- 路由参数 `wordListId` → 取单词列表
- 嵌入 FlashcardDeck
- 完成时记录 `studySessions`
- 返回按钮
**Checkpoint：** 学生打开链接 → 翻卡学习 → 完成记录入库

---

## Phase 6: 乱序字母拼词测试

### □ 6.1 ScrambleLetters 组件
**产出文件：** `src/components/spelling/ScrambleLetters.tsx`
**交互逻辑：**
1. 显示中文释义 + 🔊 听发音
2. 单词字母全部打乱 → 显示为可拖拽/可点击字母块
3. 上方一排空槽（目标位置数 = 单词长度）
4. 点击字母块 → 填入第一个空槽
5. 点击已填槽 → 字母退回
6. 全部填对 → 绿色高亮 + 自动 0.5s 后下一词
7. 填错 → 红色抖动 + 清空重来

**设计 Token：**
- 字母块：font-mono, 24px, indigo-400 边框, rounded-md, 白底
- 空槽：dashed indigo-200 边框
- 正确：green-400 填充
- 错误抖动：`shake 0.82s cubic-bezier(.36,.07,.19,.97)`
**Checkpoint：** 一个单词可拼写交互

---

### □ 6.2 Spelling Game 页面
**产出文件：** `src/app/(student)/study/spell/[wordListId]/page.tsx`
**功能：**
- 路由参数取词列表
- 嵌入 ScrambleLetters
- 计分（正确率 %）
- 完成时记录 `testRecords`
**Checkpoint：** 完整拼词流程跑通

---

## Phase 7: 赛车激励系统

### □ 7.1 打卡 API
**产出文件：** `src/app/api/checkin/route.ts`
**逻辑：**
- POST：当日首次访问 → 写入 `checkins`，更新连续打卡天数
- GET：返回学生打卡历史 + 连续天数
**Checkpoint：** 每天打卡一次，`consecutiveCount` 正确递增

---

### □ 7.2 RacingTrack 组件
**产出文件：** `src/components/racing/RacingTrack.tsx`
**设计：**
- SVG/Canvas 环形赛道
- 每位学生一辆小车（emoji 或彩色图标）
- 位置 = 打卡次数 / 8 * 100%（一圈 = 8次）
- 先到终点的车 → 🎁 动画
- 动画：CSS transition / framer-motion
**Checkpoint：** 赛道可见，学生车位置随打卡更新

---

### □ 7.3 赛车页面
**产出文件：** `src/app/(student)/racing/page.tsx`
**功能：**
- 显示全班赛车赛道
- 自己的车高亮
- 领礼物提示
- "去打卡"按钮 → 跳转学习
**Checkpoint：** 完整赛车激励页面

---

## Phase 8: 老师端 Dashboard

### □ 8.1 安装 ECharts
```bash
npm install echarts echarts-for-react
```
**Checkpoint：** 包安装成功

---

### □ 8.2 统计 API
**产出文件：** `src/app/api/teacher/stats/route.ts`
**返回数据：**
- 每个学生翻卡完成度 %
- 每个学生拼写正确率 %
- 班级整体分布
**Checkpoint：** API 返回统计数据

---

### □ 8.3 Dashboard 页面
**产出文件：** `src/app/(teacher)/dashboard/page.tsx`
**图表（ECharts）：**
- 柱状图：每个学生翻卡完成度
- 饼图：拼写正确率分布（优秀/良好/需努力）
- 班级列表 + 管理入口
**Checkpoint：** 老师可看全班学习情况

---

### □ 8.4 班级管理页面
**产出文件：** `src/app/(teacher)/class/[classId]/page.tsx`
**功能：**
- 查看学生列表（姓名/头像/进度）
- 生成/复制邀请码
- 上传单词入口
- 设置奖品
**Checkpoint：** 完整班级管理

---

## Phase 9: 学生端社交面板

### □ 9.1 班级动态页面
**产出文件：** `src/app/(student)/class/[classId]/page.tsx`
**显示：**
- 全班同学头像 + 名字
- 最近打卡时间（"小明 2小时前打卡"）
- 进度（翻卡完成度 % + 拼写正确率 %）
- 赛车入口按钮
**Checkpoint：** 学生可看到全班状态

---

## Phase 10: 打磨 / 测试 / 部署

### □ 10.1 Tailwind Config（设计 Token）
**产出文件：** `tailwind.config.ts`（如使用 Tailwind v4，则在 `src/app/globals.css`）
**嵌入 Qwerty Learner Token：**
- 颜色：primary = `#6366f1`
- 阴影：`.card-shadow` 多层靛蓝
- 动画：`shake`, `gradient-text-hue`
- 字体：font-mono 单词专用

---

### □ 10.2 响应式适配（手机优先）
**检查项：**
- 所有页面 mobile-first（max-w-md, 大字号, 触控友好）
- 翻卡/字母块在 375px 宽度下可用
- 赛车赛道在小屏上缩放

---

### □ 10.3 测试
- 单元测试：`src/lib/dictionary.ts`, `src/lib/cefr.ts`, 打卡逻辑
- E2E：翻卡流程、拼词流程、打卡流程
- 覆盖率 ≥ 80%

---

### □ 10.4 部署
- Vercel 连接 GitHub 仓库
- 环境变量注入
- 域名绑定（先用 xxx.vercel.app）
- 生产构建验证

---

## 三、机器切换 Checkpoint 格式

每次完成一个工作项后，在下方更新 checkpoint：

```markdown
### [日期] [机器名] Phase X.Y 完成

**最后完成项：** Phase 2.3 — Prisma Schema 编写
**当前状态：** schema.prisma 已写好，prisma db push 成功，表在 Supabase 建好
**产出文件：**
- `prisma/schema.prisma` ✓
- `src/lib/prisma.ts` ✓
**环境变量：**
- DATABASE_URL=postgresql://...
- NEXT_PUBLIC_SUPABASE_URL=https://...
**下一步：** Phase 3.1 — 安装 NextAuth v5
**备注：** （遇到的坑/注意事项）
```

在另一台机器上恢复时，Claude Code 只需：
1. 读此文件 → 找到最后完成的 checkpoint
2. 确认环境变量 → 继续下一步

---

## 四、当前 Checkpoint

### [2026-05-18] [MacMini] 上线前收尾完成 - 首页定版 + 字体定版 + 交接完成

**最后完成项：**
- 首页最终版确认：保持当前布局与视觉层次。
- 字体策略最终确认：英文保持现有风格；中文不换字库，仅通过全局字重提升可读性。
- 学生重复加入逻辑确认：同班同名复用原账号，不再创建第二人。
- 临时字体实验页已清理，避免带入上线包。
- 新增交接手册：docs/handoff-2026-05-18-ui-final.md。

**当前状态：** 可进入上传前检查阶段。

**产出文件（本轮关键）：**
- src/app/page.tsx
- src/app/globals.css
- src/app/layout.tsx
- src/app/(auth)/student/join/page.tsx
- src/app/api/classes/validate-join/route.ts
- src/auth.ts
- src/proxy.ts
- docs/handoff-2026-05-18-ui-final.md

**运行备注：**
- 本地预览建议命令：NODE_OPTIONS="--max-old-space-size=12288" npm run dev -- --webpack --hostname 0.0.0.0 --port 3000

**下一步：** 全量 lint/type/build 通过后，执行上传。

---

### [2026-05-18] [MacMini] UI 风格改版 + 学生同名复用登录修复

**最后完成项：**
- 🎨 首页视觉改版：按用户指定参考风格完成主色、卡片、按钮、排版重构
- 🎨 字体匹配优化：中英混排调整，英文保留圆润感，中文改为更协调字族
- 🎨 首页结构调整：保留 slogan 在上，老师/学生入口上移，功能词条下移
- 🎨 入口图标调整：老师/学生入口由原生 emoji 改为扁平图标
- 🛠 学生重复加入修复：同班同名学生重复进入复用原账号，不再创建第二人
- 🛠 班级满员逻辑修复：满员限制仅拦新学生，不拦老学生回归
- 🛠 加入页体验修复：重复登录给出“欢迎回来”提示并可正常进入
- 🔧 预览链路修复：本机隧道 + MacMini dev server 联通恢复

**当前状态：** 主要逻辑稳定，首页与学生加入页新版 UI 已可预览；用户确认“基本就是这个意思”。

**产出文件（新增/变更）：**
- src/app/page.tsx ✓ — 首页结构/视觉/图标重做
- src/app/layout.tsx ✓ — 字体策略、viewport 配置
- src/app/globals.css ✓ — 全局配色、按钮、卡片、输入框样式重定义
- src/app/(auth)/student/join/page.tsx ✓ — Join 页风格与提示优化
- src/app/api/classes/validate-join/route.ts ✓ — 同名复用放行 + 满员判断顺序调整
- src/auth.ts ✓ — 学生授权逻辑改为“先复用后限流”

**环境变量（运行注意）：**
- Dev 启动建议：NODE_OPTIONS="--max-old-space-size=8192"（避免 Next dev OOM）

**下一步：** Phase 10 — 打磨/测试/部署（优先把 student/home、study/flip、study/spell 统一到同一套视觉）

**备注：**
- 当前存在 dev server 内存压力，若预览再次“加载不了”，先重启 dev 并保留 8192MB 内存上限。
- 右侧预览地址固定：http://localhost:3000 。

---
### [2026-05-18] [MacMini] Bug 修复批处理 — 词表添加 + 学生登录 + 班级限制

**最后完成项：**
- 🔧 **词表添加单词修复：** `/api/words/save` 支持 `wordListId` 参数，传了就加到已有词表，不传建新词表
- 🔧 **词表管理页修复：** `addWord()` 之前没传 `wordListId`，每次都建新词表 → 现在正确传入
- 🔧 **单词 API 补字段：** `GET /api/words` 缺 `phoneticIpa`、`cefrLevel` → 补上
- 🔧 **学生登录逻辑修复：** 之前每次都 `create` 新学生 → 现在先查同班同名（不区分大小写），有就复用
- 🔧 **班级人数限制：** 每个班最多 7 人，写死在 auth.ts 和 validate-join API
- 🔧 **加入页前置验证：** 新建 `GET /api/classes/validate-join` 公开接口，提交前先验证（班级无效/已满/重名中文提示）
- 🔧 **加入页文案：** label 改为“你的英文名”，placeholder 改为 `Tom, Lily, Emma`，加提示文字
- 🔧 **proxy.ts：** validate-join 加入公开路由白名单
- 🧹 **脏数据清理：** DEMO01 从 9 个测试学生清理回 1 个

**当前状态：** 全部修复完成，TypeScript 零错误，服务运行中

**产出文件（新增/变更）：**
- `src/app/api/words/save/route.ts` ✓ — 支持 wordListId 参数
- `src/app/api/words/route.ts` ✓ — 补 phoneticIpa + cefrLevel
- `src/app/api/classes/validate-join/route.ts` ✓ — 新增验证接口
- `src/app/(teacher)/teacher/class/[classId]/words/[wordListId]/page.tsx` ✓ — addWord 传 wordListId
- `src/app/(auth)/student/join/page.tsx` ✓ — 前置验证 + 英文名提示
- `src/auth.ts` ✓ — 学生登录去重 + 7人限制
- `src/proxy.ts` ✓ — validate-join 公开路由

**下一步：** 等待 Tony哥验收 → 部署 Vercel / Phase 10

---

### [2026-05-18] [MacMini] 词典升级 + 单词管理 + 音频切换 + 班级词表 CRUD

**最后完成项：**
- 🎵 英音音源：FreeDict → **Cambridge Dictionary**（剑桥大学出版社会专业英音，真人录制）
- 📖 中文释义：MyMemory 机器翻译 → **ECDICT**（77万词专业中英词典，带词性标注）
- 🔊 朗读按钮：大按钮「🔊 朗读」，点击反复播放，卡片正反面都有
- ✏️ 单词上传：**双模式**（粘贴模式 + 逐词添加），释义/音标可手动修改
- 🗑️ 单词管理：新增 `/teacher/class/[classId]/words/[wordListId]` 页面，支持**编辑/删除/新增**单词
- 🔤 IPA 修复：无双斜杠，Cambridge 标准音标格式，存储时去斜杠、显示时加一层
- 🐛 修复：auth.ts JWT session 缺 `id` → 登录后 Dashboard 崩溃
- 🐛 修复：学生首页 `<a>` 嵌套 `<a>` 水合错误
- 🐛 修复：next.config.ts 缺 `allowedDevOrigins` → Tailscale IP 被拦截，手机无法访问
- 🐛 修复：ECDICT 释义 `\n` 分隔符（literal backslash-n）
- 🐛 修复：FreeDict audio 空字符串 fallback 逻辑

**当前状态：** 10 个 demo 单词全部 Cambridge 英音 + ECDICT 释义 + 标准 IPA，全链路验证通过

**产出文件（新增/变更）：**
- `src/lib/dictionary.ts` ✓ — Cambridge + ECDICT + FreeDict fallback 管线
- `src/components/flashcard/Flashcard.tsx` ✓ — 朗读按钮 + IPA 格式修正
- `src/app/(teacher)/teacher/words/upload/page.tsx` ✓ — 双模式上传
- `src/app/(teacher)/teacher/class/[classId]/words/[wordListId]/page.tsx` ✓ — 单词管理
- `src/app/api/words/[wordId]/route.ts` ✓ — DELETE + PATCH API
- `src/app/(teacher)/teacher/class/[classId]/page.tsx` ✓ — 单词表可点击链接
- `src/app/(student)/student/home/page.tsx` ✓ — 修复嵌套 Link
- `src/auth.ts` ✓ — JWT callback 补 id + avatarEmoji
- `src/types/next-auth.d.ts` ✓ — JWT.id 类型
- `next.config.ts` ✓ — allowedDevOrigins
- `package.json` ✓ — 新增 cambridge-dictionary-api, ecdict

**环境变量（新增）：**
- AUTH_URL=http://localhost:3000

**Demo 账号：**
- 老师：`demo@dingding.study` / `888888`
- 学生：任意名字 + `DEMO01`

**下一步：** 等待用户确认 → 部署 Vercel / 继续 Phase 10

---

### [2026-05-17] [MacMini] Phase 2-9 完成 — 沙箱修复 + dev server 验证通过 ✅ (历史记录)

**已完成：**
- Phase 2: Supabase 项目 + Prisma Schema 10 张表 + db push 成功
- Phase 3: NextAuth v5 认证（proxy.ts + 老师登录 + 学生加入）
- Phase 4: 词典管线（dictionary.ts + cefr.ts + 单词上传页）
- Phase 5: 翻卡组件（Flashcard + FlashcardDeck + 学习页）
- Phase 6: 乱序拼词组件（ScrambleLetters + 拼写测试页）
- Phase 7: 赛车激励（RacingTrack + 打卡 API + 赛车页）
- Phase 8: 老师端 Dashboard + 班级管理
- Phase 9: 学生端班级动态
- 设计 Token 注入 globals.css
- package.json 含全部依赖
- TypeScript / ESLint 零错误
- **沙箱已修复**（`coworkEgressAllowedHosts: ["*"]` → 沙箱不开启）
- **6 个旧路由目录已清理**
- **dev server 启动零错误，首页 + 老师登录 + 学生加入页均验证通过**

**路由结构（已验证）：**
```
/                          → page.tsx (首页) ✅
/teacher/login             → (auth)/teacher/login/page.tsx ✅
/student/join              → (auth)/student/join/page.tsx ✅
/teacher/dashboard         → (teacher)/teacher/dashboard/page.tsx
/teacher/words/upload      → (teacher)/teacher/words/upload/page.tsx
/teacher/class/[classId]   → (teacher)/teacher/class/[classId]/page.tsx
/student/home              → (student)/student/home/page.tsx
/student/racing            → (student)/student/racing/page.tsx
/student/class/[classId]   → (student)/student/class/[classId]/page.tsx
/study/flip/[wordListId]   → (student)/study/flip/[wordListId]/page.tsx
/study/spell/[wordListId]  → (student)/study/spell/[wordListId]/page.tsx
```

**环境变量：** `.env` 和 `.env.local` 均已配置（Supabase + AUTH_SECRET）

**下一步：** Phase 10 — 打磨/测试/部署


---

## 五、关键文件索引

| 文件 | 位置 | 用途 |
|------|------|------|
| 计划书 | MBP: `~/.claude/plans/mellow-prancing-lemur.md` | 产品决策 |
| 工作地图 | MBP: `~/.claude/projects/.../memory/WORK-MAP.md` | 本文件 |
| 设计 Token | MBP memory | Qwerty Learner 设计参考 |
| 项目代码 | Mac mini: `~/ClaudeCode/word-flashcard/` | Next.js 项目 |
| 设计参考 | Mac mini: `~/Claude Code/sparkles/design-qwerty-learner.md` | 原版设计笔记 |

### [2026-05-18] Phase 10 收尾完成 — 全站 lime-green + 闪卡滑动增强

**最后完成项：** 主题统一（lime-green）与翻卡页手势增强（触摸+鼠标拖拽）
**当前状态：** 代码可上传，质量门禁通过
**产出文件：**
- `src/components/flashcard/FlashcardDeck.tsx` ✓
- `src/app/(student)/...` 多页面颜色统一 ✓
- `src/app/(teacher)/...` 多页面颜色统一 ✓
- `src/components/spelling/ScrambleLetters.tsx` ✓
- `src/components/racing/RacingTrack.tsx` ✓
**环境变量（新增/变更）：**
- 无
**下一步：** 上传仓库并做线上部署
**备注：** 已验证 `npm run lint` 与 `npm run build` 均通过

### [2026-05-18] Phase 10 收尾追加 — 管理员账号 + 轻量账号管理 + 闪卡滑走动画

**最后完成项：** 添加 `tiny521@gmail.com` 超级管理员账号；老师后台新增改密码与账号管理模块；闪卡改为整张卡滑走交互
**当前状态：** `npm run lint` 与 `npm run build` 均通过
**产出文件：**
- `src/app/(teacher)/teacher/dashboard/page.tsx` ✓
- `src/components/flashcard/FlashcardDeck.tsx` ✓
- `src/proxy.ts` ✓
- `src/app/api/words/[wordId]/route.ts` ✓
- `src/app/api/words/save/route.ts` ✓
- `src/app/api/wordlists/[wordListId]/route.ts` ✓
- `src/app/api/teacher/stats/route.ts` ✓
**环境变量（新增/变更）：**
- 无
**下一步：** 上传仓库并做线上部署
**备注：** `tiny521@gmail.com` 已设置为 `admin`，密码使用 bcrypt 存储；后台账号管理保持轻量，不单独扩成复杂 admin 系统

### [2026-05-18] Phase 10 收尾追加2 — Character Faces 头像定版 + 全站扁平图标替换

**最后完成项：** 头像系统定版为 Character Faces（10 款）并全站替换系统 emoji 为扁平图标（Memrise Pill 风格）
**当前状态：** 可提交 Claude 终检，准备上线
**产出文件：**
- `src/components/ui/AppIcon.tsx` ✓（全局功能图标）
- `src/components/ui/StudentAvatar.tsx` ✓（Character Faces 头像 + 老数据兼容映射）
- `src/app/(auth)/student/join/page.tsx` ✓（头像选择改为 face-1~10）
- `src/auth.ts` ✓（默认头像从 emoji 改为 `face-1`）
- `src/app/(student)/student/home/page.tsx` ✓
- `src/app/(student)/student/class/[classId]/page.tsx` ✓
- `src/app/(student)/student/racing/page.tsx` ✓
- `src/app/(student)/study/spell/[wordListId]/page.tsx` ✓
- `src/app/(auth)/teacher/login/page.tsx` ✓
- `src/app/(teacher)/teacher/dashboard/page.tsx` ✓
- `src/app/(teacher)/teacher/class/[classId]/page.tsx` ✓
- `src/components/racing/RacingTrack.tsx` ✓
- `src/components/flashcard/Flashcard.tsx` ✓
- `src/components/spelling/ScrambleLetters.tsx` ✓
- `src/components/teacher/ClassCardActions.tsx` ✓
**环境变量（新增/变更）：**
- 无
**下一步：** Claude 终检 → 无阻塞后上线
**备注：** 代码中仅保留 `StudentAvatar` 的旧 emoji 到新 face-id 的映射用于历史数据兼容，界面层已不再显示系统 emoji

### [2026-05-20] [MacMini] 首页入口顺序确认 + 文档口径统一

**最后完成项：**
- 首页保持同一路由入口（`/`），不拆分新入口页。
- 首页入口顺序调整为：学生在上（优先位），老师在下。
- 视觉体系保持不变（字体、配色、图标风格不回退）。
- 文档口径统一：新增 changelog/checkpoint/handoff 三件套。

**当前状态：** 进入上线前验证阶段（lint/build + 路由手测）。

**产出文件（本轮）：**
- `src/app/page.tsx`
- `docs/changelog.md`
- `docs/checkpoint.md`
- `docs/handoff-2026-05-20-home-order.md`

**下一步：** 运行 `npm run lint && npm run build`，手测首页与登录主链路。
