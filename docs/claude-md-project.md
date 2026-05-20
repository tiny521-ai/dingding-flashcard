# 叮叮书房 · 单词闪卡学习工具

## 项目概述
为叮叮书房学生做的词汇学习网页。老师贴单词 → 自动补 IPA 音标 + CEFR 分级释义 + 英音 → 学生翻卡学习 + 乱序字母拼词 → 赛车激励。

## 工作文件
- **工作地图（必读）：** `WORK-MAP.md` — 所有 Phase 和 Checkpoint，换机器靠这个接上
- **产品计划：** `PLAN.md` — 全部产品决策
- **设计 Token：** `docs/design-tokens.md` — Qwerty Learner 配色/字体/阴影/动画
- **调研报告：** `docs/research.md` — GitHub 开源参考项目 + 技术选型

## 技术栈
Next.js 16 (App Router) + TypeScript + Tailwind v4 + ShadcnUI
Supabase (PostgreSQL) + Prisma ORM
NextAuth v5 · ts-fsrs · react-quizlet-flashcard · ECharts

## 部署
Vercel + Supabase 免费层

## 用户角色
- **老师：** 邮箱+密码登录，创建班级，粘贴单词，看统计
- **学生：** 姓名+班级码加入，翻卡+拼词+赛车

## 设计原则
- 完全参照 Qwerty Learner (qwerty.kaiyi.cool)
- 主色 indigo-500 (#6366f1)，背景 #faf9ff
- 手机+iPad 优先，大字号触控友好
- research 优先，能 fork 不写，能组合不造

## 输出语言
用户要求使用中文进行输出和交流。
