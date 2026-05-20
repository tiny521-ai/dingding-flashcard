# 交接文档 — 班级/老师管理 + 音效 + UI改进

**日期**: 2026-05-20
**状态**: 已完成并部署
**分支**: main

## 本次改动摘要

### 1. 拼写音效 (Web Audio API)
- 文件: `src/lib/sounds.ts`
- 无需外部音频文件，纯 Web Audio API 合成
- 三音效: 按键音(440Hz)、正确上行三连音(523/659/784Hz)、错误嗡嗡声(180Hz)
- 含 SSR 守卫和 AudioContext resume catch

### 2. 班级管理独立页面
- 页面: `/teacher/classes` — `src/app/(teacher)/teacher/classes/page.tsx`
- 客户端组件: `src/components/teacher/ClassesClient.tsx`
- API: `POST /api/classes/batch` — 批量创建(限50)，`src/app/api/classes/batch/route.ts`
- 功能: 单独添加/批量添加(每行一个)/删除班级

### 3. 老师账号管理独立页面
- 页面: `/teacher/accounts` — `src/app/(teacher)/teacher/accounts/page.tsx` (仅admin)
- 客户端组件: `src/components/teacher/AccountsClient.tsx`
- API: `POST /api/teachers/batch` — 批量创建, `DELETE /api/teachers/[teacherId]` — 删除
- 安全: async bcrypt, upsert替换为显式create/update, 不能删自己, 限50

### 4. Dashboard 精简
- `teacher/dashboard/page.tsx` — 嵌入内容改为导航卡片链接
- 保留: 老师信息头部, 修改密码

### 5. 返回按钮移到底部 (4个页面)
- `/study/spell/[wordListId]`, `/study/flip/[wordListId]`
- `/teacher/class/[classId]`, `/teacher/words/upload`
- 统一绿色圆角大按钮样式

### 6. ECC 代码审查修复 (第二轮)
- sounds.ts: SSR 守卫
- teachers/batch: async bcrypt + 显式 upsert → create/update + 批量限制
- classes/batch: 批量限制
- dashboard: 去除非空断言 + revalidatePath

## 新增文件
```
src/lib/sounds.ts
src/components/teacher/ClassesClient.tsx
src/components/teacher/AccountsClient.tsx
src/app/api/classes/batch/route.ts
src/app/api/teachers/batch/route.ts
src/app/api/teachers/[teacherId]/route.ts
```

## 修改文件
```
src/components/spelling/ScrambleLetters.tsx
src/app/(teacher)/teacher/dashboard/page.tsx
src/app/(teacher)/teacher/classes/page.tsx
src/app/(teacher)/teacher/accounts/page.tsx
src/app/(teacher)/teacher/class/[classId]/page.tsx
src/app/(teacher)/teacher/words/upload/page.tsx
src/app/(student)/study/spell/[wordListId]/page.tsx
src/app/(student)/study/flip/[wordListId]/page.tsx
```

## 部署信息
- 公网: http://bore.pub:18800
- 局域网: http://192.168.31.235:3000
- pm2: word-flashcard + bore-tunnel

## 构建
npm run build 通过 (Next.js 16.2.6 Turbopack)
