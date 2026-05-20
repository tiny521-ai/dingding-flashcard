# 调研报告 — GitHub 开源 + 数据源

日期：2026-05-17

## 核心结论

**没有现成的"银弹"项目可以直接 fork。** 推荐策略：Fork QuizTwist 拿 classroom 骨架 + 从零构建闪卡/拼写/赛车模块，深度参考各专项项目。

---

## GitHub 项目参考

### Classroom 管理 → QuizTwist

| 项目 | 详情 |
|------|------|
| URL | github.com/bulletonli/quiztwist |
| 在线 | quiztwist.vercel.app |
| 技术栈 | Next.js 14 + TypeScript + Tailwind + ShadcnUI + MongoDB + NextAuth v4 |
| 可复用 | 教师创建班级、学生加入、测验管理、角色权限 |
| 注意 | MongoDB → 需改为 PostgreSQL |

### 闪卡交互

| 参考 | 类型 |
|------|------|
| react-quizlet-flashcard | npm 包，Quizlet 风格翻转 |
| react-flashcard | npm 包，简单闪卡 |
| flashy (byigitt) | Next.js 闪卡项目，UI 参考 |
| neuropace | Next.js + SM-2 算法 + Shadcn |

### 字母乱序拼写

| 参考 | 详情 |
|------|------|
| word-scramble-react | React + TypeScript + React DnD，拖拽字母，多人对战 |
| drag-n-drop-game | React + TypeScript，更简单的拖拽拼词 |

### 间隔重复 (SRS)

| 参考 | 详情 |
|------|------|
| ts-fsrs (npm) | ★164，TypeScript FSRS 算法（Anki 新一代） |
| ts-fsrs-demo | Next.js 15 + ts-fsrs 完整集成参考 |

### 赛车 / 游戏化

| 参考 | 详情 |
|------|------|
| TypeRush | React + Vite + Tailwind，单词掉落打字 |
| WordRace | React 18 + Socket.IO，2人实时竞速 |
| Typemaster | React + Pixi.js + Zustand，中文开发者 |

### 词典 / IPA

| 参考 | 详情 |
|------|------|
| en-ipa (npm) | 英文单词 → IPA 音标 |
| Free Dictionary API | api.dictionaryapi.dev，免费，IPA + 音频 + 释义 |
| oxford-dictionary-api | Python，爬 Oxford Learner's，更高质量 |

---

## CEFR 数据

| 数据源 | 规模 | 格式 | URL |
|------|------|------|------|
| CEFR Mega Dataset | 152,377 词 (A1-C2) | CSV | github.com/KamronSaparbayev/cefr-dataset |
| Oxford 3000 CEFR | 3,000+ 核心词 | JSON/CSV | github.com/Kolia951/The_Oxford_3000_CEFR |
| Oxford 5000 音频 | 5,000 词 + 音频 | CSV | huggingface.co/spaces/MK-316/oxford5k-audio |

---

## 推荐技术组合

```
Next.js 16 + TypeScript + Tailwind v4 + ShadcnUI
认证：NextAuth v5
数据库：Supabase (PostgreSQL) + Prisma
闪卡：react-quizlet-flashcard
SRS：ts-fsrs
IPA：en-ipa + Free Dictionary API
CEFR：CEFR Mega Dataset → Supabase 查表
图表：ECharts（老师端）
部署：Vercel
```
