# 单词闪卡学习工具 — 计划书 v3

## 背景

叮叮书房老师每周发英文单词表（纯英文），学生需自己查音标、释义、发音。
目标：老师丢单词 → 自动补全 IPA 音标 + 分级释义 + 英音 → 学生翻卡 + 拼写测试 → 赛车激励 + 班级动态 → 老师看统计。

## 已确认决策

| 决策 | 结论 |
|------|------|
| 形态 | 网页版（微信转发链接直接打开） |
| 设备 | **手机+iPad 优先**，大字号，触控友好 |
| 配色/风格 | **完全参照 Qwerty Learner**（indigo 主色，紫白背景，等宽字体单词） |
| 域名 | Vercel 免费域名先跑（xxx.vercel.app） |
| 部署 | Vercel + Supabase，全部免费 |
| 登录 | 老师：邮箱+密码；学生：姓名+班级码（零短信成本） |
| 发音 | 英式发音 |
| 词典 | **牛津高阶**，优先 Oxford Learner's Dictionaries |
| 音标 | **IPA 音标**（教学标准） |
| 释义级别 | **按剑桥英语级别过滤**（对标剑桥，不给高阶释义，小孩用不上） |
| 图表 | ECharts（**仅老师端**：柱状图 + 饼图） |
| 一次单词量 | 最多 100 个 |
| 使用周期 | 发布后一周自动锁定 |
| 学习模式 | **翻卡 + 乱序字母拼词测试** |
| 老师上传 | **纯文本粘贴**（一个单词一个单词贴，后台自动识别，不用 CSV） |
| 开发原则 | **research 优先，能 fork 不写，能组合不造** |

## 设计基准

参照 Qwerty Learner（[qwerty.kaiyi.cool](https://qwerty.kaiyi.cool)）：
- 主色：indigo-500（#6366f1）
- 浅色背景：#faf9ff（微紫白）
- 卡片：白底 + 紫色调阴影 + indigo-400 边框
- 单词：等宽字体（font-mono），24~30px
- 支持浅色/暗色双模式

## 数据库设计

```
classes          — 班级（id, teacher_id, name, invite_code, created_at）
word_lists       — 单词表（id, class_id, name, created_at）
words            — 单词（id, word_list_id, english, phonetic_ipa, chinese_definition,
                         cefr_level, audio_url）
students         — 学生（id, name, class_id, avatar_emoji, created_at）
study_sessions   — 学习记录（id, student_id, word_list_id, mode, completed_at）
test_records     — 拼写记录（id, student_id, word_id, correct, attempted_at）
checkins         — 打卡（id, student_id, checkin_date）— 每天一次，连续计数
prizes           — 奖品（id, student_id, prize_type, awarded_at）— 每跑完一圈8次
```

## 页面（手机优先）

### 学生端

**翻卡模式：**
- 卡片正面：英文单词（大号 28px）+ IPA 音标（灰色）+ 🔊 播放按钮 + "点击翻转"
- 卡片翻面：中文释义（26px）+ CEFR 级别标签 + "翻回看英文"
- 顶部进度条（第 N/总数 个）
- 左右滑动切单词

**拼写测试模式（乱序字母拼词）：**
- 显示中文释义 + 🔊 听发音按钮
- 单词的字母全部打乱顺序排列成字母块
- 学生按正确顺序逐一点击字母块填入上方空格
- 填对 → 字母块变色高亮 + 自动下一词
- 填错 → 字母块抖动 + 清空已填位，不扣分

**赛车激励面板（核心激励）**
- 环形赛道，班里同学的车在赛道上排开
- 每完成 8 次打卡（8 天学习）→ 跑完**一整圈**
- 先跑完一圈的同学 → 🎁 领礼物（老师预设）
- 可以在赛道上看到其他小朋友的车位置
- 视觉：Qwerty Learner 配色 + 可爱的赛车/动物车贴

**班级动态**
- 显示班里都有谁（头像/名字）
- 上一次打卡时间（"小明 2小时前打卡"）
- 别人进度（翻卡完成度 + 拼写正确率百分比）
- 不显示柱状图，纯社交激励

### 老师端
- 创建班级 → 生成邀请码
- 上传单词：**纯文本粘贴框**（一行一个单词，后台自动识别拆分）
- 预览自动生成的 IPA 音标 + 分级释义 + 发音（可手动修正）
- 统计面板（ECharts）：柱状图（翻卡完成度）+ 饼图（拼写正确率分布）
- 班级管理：查看学生列表，设奖品

## 待研究（research 阶段）

1. Oxford Learner's Dictionaries 数据获取方案（API？爬取？替代源？）
2. CEFR 级别映射（单词 → A1/A2/B1/B2/C1/C2）
3. 赛车轨道动画方案（CSS/SVG/Canvas？移动端性能）
4. Qwerty Learner 设计 Token 的精确提取
