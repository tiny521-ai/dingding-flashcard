# 叮叮单词闪卡 · DingDing Flashcard

叮叮书房学生词汇学习 PWA 应用。老师贴单词 → 自动 IPA 音标 + CEFR 分级释义 → 学生翻卡 + 乱序字母拼词 → 赛车赛道激励。

A progressive web app for vocabulary learning at DingDing Study. Teachers paste word lists → auto IPA + CEFR-graded definitions from Oxford → students flip flashcards + unscramble letters + race track motivation.

## 功能 Features

- **翻卡学习** — 单词卡 + IPA 音标 + CEFR 分级释义 + 英音发音
- **乱序拼词** — 字母乱序 + 键盘/触控拖拽 + Web Audio 音效反馈
- **赛车激励** — 8 次打卡 = 一圈，先跑完有奖励
- **班级管理** — 老师创建班级、邀请码加入、批量上传单词
- **PWA 离线** — 可安装到主屏幕、断网也能翻卡拼词、上线自动同步学习记录
- **学习统计** — ECharts 柱状图 + 饼图
- **词典** — Oxford Learner's Dictionaries + CEFR Mega Dataset + Free Dictionary API

## 技术栈 Tech Stack

| 层 | 选型 |
|---|------|
| 框架 | Next.js 16 (App Router) + Turbopack |
| 语言 | TypeScript |
| 样式 | Tailwind CSS v4 + shadcn/ui |
| 认证 | Auth.js v5 (Credentials + JWT) |
| 数据库 | PostgreSQL (Supabase) + Prisma ORM |
| PWA | Service Worker + Workbox CDN v7.3 + IndexedDB |
| 动画 | Framer Motion |
| 图表 | ECharts + echarts-for-react |
| SRS | ts-fsrs |

## 快速开始 Quick Start

```bash
npm install
cp .env.example .env   # 编辑 .env 填入 Supabase 连接串和 AUTH_SECRET
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 环境变量 Environment Variables

```env
DATABASE_URL=postgresql://...
AUTH_SECRET=your-secret
```

## 项目结构 Project Structure

```
src/
├── app/                    # App Router 页面
│   ├── (student)/          # 学生端：翻卡/拼词/赛车
│   ├── teacher/            # 老师端：班级/账号/词库
│   ├── student/            # 学生加入/登录
│   └── api/                # API 路由
├── components/             # UI 组件
│   ├── flashcard/          # 翻卡组件
│   ├── spelling/           # 拼词组件
│   ├── racing/             # 赛车组件
│   └── teacher/            # 老师端组件
├── hooks/                  # 自定义 Hooks
│   ├── useOnlineStatus.ts  # 在线状态检测
│   ├── useWordListSync.ts  # IndexedDB 词库同步
│   └── useLearningSync.ts  # 离线学习记录同步
├── lib/                    # 工具库
│   ├── sw.ts               # Service Worker 注册
│   ├── idb.ts              # IndexedDB 封装
│   ├── dictionary.ts       # 词典 API
│   └── sounds.ts           # Web Audio 音效
├── proxy.ts                # Auth.js 中间件
└── auth.ts                 # NextAuth 配置
```

## 部署 Deployment

```bash
npm run build
pm2 start npm --name word-flashcard -- start
```

## License

MIT
