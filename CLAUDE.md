# 叮叮书房 · 单词闪卡学习工具

## 项目概述
为叮叮书房学生做的词汇学习网页。老师贴单词 → 自动补 IPA 音标 + CEFR 分级释义 + 英音 → 学生翻卡学习 + 乱序字母拼词 → 赛车激励。

---

## ⛔ 强制规则（不可违反）

### 规则 1：开工必读 WORK-MAP.md
每次新会话、每次接到"继续干活"指令，**第一步必须是**：
```
Read WORK-MAP.md → 找最后 checkpoint → 从那接着干
```
不读完 WORK-MAP.md 不许写任何代码。

### 规则 2：严格按 Phase 顺序执行
WORK-MAP.md 里 Phase 2 → Phase 3 → Phase 4 ... → Phase 10。
- **不许跳 Phase**
- **不许并行做两个 Phase**（同一 Phase 内的子项可以并行）
- **不许超前做后面的事**，哪怕"看起来很简单"

### 规则 3：每完成一个工作项必须写 Checkpoint
WORK-MAP.md 底部 `## 四、当前 Checkpoint` 是进度记录。格式：

```markdown
### [YYYY-MM-DD] Phase X.Y 完成 — 简短描述

**最后完成项：** Phase X.Y — 具体做了什么
**当前状态：** 一句话
**产出文件：**
- `src/xxx/xxx.ts` ✓  — 新建或修改的文件
**环境变量（新增/变更）：**
- KEY=value
**下一步：** Phase X.Y+1 — 工作项名称
**备注：** 遇到的坑、注意事项、给下一个 Claude Code 的提醒
```

写完代码 → 立刻更新 checkpoint → 才能标记工作项完成。

### 规则 4：不确定的事问 Tony哥，别编
- Supabase 账号密码不知道 → 问
- 某个技术选型有歧义 → 问
- API 行为不确定 → 先测试，不行就问
- **禁止编造数据、编造结果、跳过确认**

### 规则 5：所有代码写在 Mac mini 上
项目路径：`/Users/macmini/ClaudeCode/word-flashcard/`
别碰 MacBook Pro，别在别的地方写。

### 规则 6：先读参考再写代码
每次要写新功能，先看对应的参考文件：
- `docs/design-tokens.md` — 写 UI 前必读
- `docs/research.md` — 选库/选方案前必读
- `PLAN.md` — 不确定产品逻辑时必读

---

## 工作文件

| 文件 | 位置 | 何时读 |
|------|------|--------|
| **WORK-MAP.md** | 项目根目录 | **每次开工第一条** |
| PLAN.md | 项目根目录 | 不确定产品决策时 |
| docs/design-tokens.md | docs/ | 写任何 UI 代码前 |
| docs/research.md | docs/ | 选技术方案前 |

---

## 技术栈
- Next.js 16 (App Router) + TypeScript + Tailwind v4 + ShadcnUI
- Supabase (PostgreSQL) + Prisma ORM
- NextAuth v5 · ts-fsrs · react-quizlet-flashcard · ECharts
- Vercel 部署

## 设计基准
- 完全参照 Qwerty Learner (qwerty.kaiyi.cool)
- 主色 indigo-500 (#6366f1)，背景 #faf9ff，卡片白底靛蓝阴影
- 单词：font-mono，手机 28px
- 手机+iPad 优先，大字号，触控友好

## 用户角色
- **老师：** 邮箱+密码 → 创建班级 → 粘贴单词 → 预览确认 → 看统计（ECharts 柱状图+饼图）
- **学生：** 姓名+班级码 → 翻卡学习 → 乱序字母拼词 → 赛车打卡 → 看班级动态

## 开发原则
- research 优先，能 fork 不写，能组合不造
- 手机优先（max-w-md），触控友好，大字号
- 每个 Phase 做完再进下一个，不跳跃

## 输出语言
用户要求使用中文进行输出和交流。

---

## 🔁 标准工作流（每次执行）

```
1. Read WORK-MAP.md              ← 找最后 checkpoint
2. 对照 WORK-MAP.md 当前 Phase   ← 确认接下来做什么
3. 读需要的参考文件               ← design-tokens / research / PLAN
4. 写代码                         ← 按工作项产出文件清单
5. 验证                           ← 能跑通
6. 更新 WORK-MAP.md checkpoint   ← 立刻写，别拖
7. 告诉 Tony哥 做到哪了           ← 简短汇报
```

漏掉第 6 步 = 白干。换机器接不上。

## Skill routing

When the user's request matches an available skill, ALWAYS invoke it using the Skill
tool as your FIRST action. Do NOT answer directly, do NOT use other tools first.
The skill has specialized workflows that produce better results than ad-hoc answers.

Key routing rules:
- Product ideas, "is this worth building", brainstorming → invoke office-hours
- Bugs, errors, "why is this broken", 500 errors → invoke investigate
- Ship, deploy, push, create PR → invoke ship
- QA, test the site, find bugs → invoke qa
- Code review, check my diff → invoke review
- Update docs after shipping → invoke document-release
- Weekly retro → invoke retro
- Design system, brand → invoke design-consultation
- Visual audit, design polish → invoke design-review
- Architecture review → invoke plan-eng-review
- Save progress, checkpoint, resume → invoke checkpoint
- Code quality, health check → invoke health
