# Checkpoint (Unified)

## 2026-05-20 - Homepage order + documentation alignment

### Completion
- Homepage decision applied: student module first, teacher module second.
- Route structure unchanged (`/` remains single entry page).
- Existing visual system preserved (no theme rollback).
- Project docs aligned into one baseline:
  - `docs/changelog.md`
  - `docs/checkpoint.md`
  - `docs/handoff-2026-05-20-home-order.md`

### Key files changed in this round
- `src/app/page.tsx`
- `docs/changelog.md` (new)
- `docs/checkpoint.md` (new)
- `docs/handoff-2026-05-20-home-order.md` (new)
- `WORK-MAP.md` (checkpoint append)

### Runtime/verification target
- Lint: pass
- Build: pass
- Manual check routes:
  - `/`
  - `/student/join`
  - `/teacher/login`
  - `/teacher/dashboard`

### Notes
- Work executed directly on Mac Mini repository path:
  `/Users/macmini/ClaudeCode/word-flashcard`
- No local mirror workspace used for this round.

## 2026-05-20 - Mobile/Funnel login callback fix

### Completion
- Kept project running on Mac Mini only.
- Enabled stable public test entry via Tailscale Funnel port `9444`.
- Fixed auth callback host mismatch by setting env vars:
  - `AUTH_URL=https://yuans-mac-mini.tail558744.ts.net:9444`
  - `NEXTAUTH_URL=https://yuans-mac-mini.tail558744.ts.net:9444`
  - `AUTH_TRUST_HOST=true`
- Restarted app process; verified callback cookie domain/path over funnel.

### Verification
- `curl -I https://yuans-mac-mini.tail558744.ts.net:9444` returns `200`.
- Cookie now includes:
  - `__Secure-authjs.callback-url=https://yuans-mac-mini.tail558744.ts.net:9444`

## 2026-05-20 - 4G public access fallback (non-Tailscale)

### Completion
- Added public tunnel fallback using Serveo (SSH reverse proxy) because ts.net access is unstable on some mobile networks.
- Current tested public URL:
  - https://378b1f85d35e512c-58-219-73-234.serveousercontent.com
- Verified externally with HTTP 200 and homepage HTML response.
- Verified auth callback cookie host matches public domain (not localhost).

### Runtime notes
- Tunnel process on Mac Mini:
  - `ssh -R 80:127.0.0.1:3000 serveo.net` (started with nohup)
- If URL expires, restart same command to get a new domain.

## 2026-05-20 - Production pm2 deployment (Claude Code session)

### Completion
- Switched from `nohup dev` to **pm2** process management for production stability.
- Installed pm2 globally (`~/.npm-global/bin/pm2`).
- Built production bundle: `npm run build` — 24 routes compiled (Next.js 16.2.6 Turbopack).
- Started production server: `pm2 start npm --name word-flashcard -- run start -- -H 0.0.0.0 -p 3000`.
- pm2 process saved (`pm2 save`), auto-restore on reboot pending `pm2 startup`.

### Verification results
- `curl http://localhost:3000` → 200
- `curl --noproxy "*" http://192.168.31.235:3000` → 200 (LAN accessible; proxy at 127.0.0.1:7890 interferes with local LAN curl only)
- Server binds `*:3000` (all interfaces), confirmed via `lsof`.
- Tailscale Funnel (port 9444) currently **down** — not restarted in this session.

### Key files changed
- No code changes. Infra only: pm2 config saved to `~/.pm2/dump.pm2`.

### Notes
- PATH note: pm2 binary is at `~/.npm-global/bin/pm2`. Shell startup scripts should add `export PATH="$HOME/.npm-global/bin:$PATH"`.
- Proxy note: Mac Mini has `http_proxy=http://127.0.0.1:7890` (Clash). Local curl to LAN IP goes through proxy and returns 502. External devices are NOT affected.
- `npm audit` reports 3 moderate vulnerabilities (dev/transitive deps, not blocking).

## 2026-05-20 - Final delivery (Claude Code session)

### Public URLs verified
All three access methods confirmed working:

| 方式 | URL | 状态 |
|------|-----|------|
| Tailscale Funnel (主) | `https://yuans-mac-mini.tail558744.ts.net:9444` | 200 |
| Tailscale Funnel (path) | `https://yuans-mac-mini.tail558744.ts.net/wordflash` | 200 |
| Serveo 4G 备胎 | `https://e18fa6e5df6fc188-58-219-73-234.serveousercontent.com` | 200 (新URL) |
| 局域网 | `http://192.168.31.235:3000` | 200 |

### Notes
- Serveo tunnel restarted, new URL generated (old one expired).
- Tailscale Funnel remains primary; Serveo is 4G fallback when ts.net is unstable on mobile networks.
- MacBook Pro local `word-flashcard/` deleted (547MB junk, was Next.js boilerplate not flashcard app).

## 2026-05-20 - 班级/老师管理 + 音效 + UI改进

### 新增功能

#### 1. 拼写音效 (Web Audio API)
- src/lib/sounds.ts — 封装三个音效函数
- playKeypress() — 440Hz 80ms 短促按键音
- playCorrect() — 523→659→784Hz 上行三连音
- playIncorrect() — 180Hz 300ms 低沉示警
- ScrambleLetters.tsx 已接入

#### 2. 班级管理独立页面 (/teacher/classes)
- 单独添加班级 + 批量添加（textarea 每行一个班级名）
- 班级列表卡片：名称、邀请码、学生数、词表数
- 每个班级：查看/上传单词/删除
- POST /api/classes/batch — 批量创建 API

#### 3. 老师账号管理独立页面 (/teacher/accounts)
- 单独添加 + 批量添加（格式：邮箱,姓名,密码）
- 老师列表：姓名、邮箱、角色、删除（不能删自己）
- POST /api/teachers/batch + DELETE /api/teachers/[teacherId]

#### 4. Dashboard 精简
- 班级管理和账号管理移出为独立页面，Dashboard 改为导航卡片链接
- 保留：老师信息、修改密码

#### 5. 返回按钮移到页面底部
- spell/flip/class-detail/upload 页面的返回链接从顶部移到底部
- 统一绿色大按钮样式

### 文件改动
新增: src/lib/sounds.ts, src/components/teacher/ClassesClient.tsx, src/components/teacher/AccountsClient.tsx, src/app/api/classes/batch/route.ts, src/app/api/teachers/batch/route.ts, src/app/api/teachers/[teacherId]/route.ts
修改: ScrambleLetters.tsx, classes/page.tsx, accounts/page.tsx, dashboard/page.tsx, class/[classId]/page.tsx, upload/page.tsx, spell/page.tsx, flip/page.tsx

### 验证
- npm run build 通过 (Turbopack + TypeScript)
- pm2 restart 成功
- 局域网 192.168.31.235:3000 正常
- 公网 bore.pub:18800 正常
### 2026-05-20 (第二轮) ECC 代码审查修复

**审查结果**: 3 个 ECC Agent 完成审查，4 个文件修复：

#### 修复清单
1. **sounds.ts** - SSR 兼容: typeof window 守卫 + resume() catch
2. **teachers/batch/route.ts** - 安全修复: bcrypt.hash async + upsert 替换 + limit 50
3. **classes/batch/route.ts** - 添加 MAX_BATCH_SIZE = 50
4. **dashboard/page.tsx** - session?.user?.id 替换非空断言 + revalidatePath

**重建**: npm run build 通过, pm2 重启正常
### 2026-05-20 (第三轮) 音效修复
- sounds.ts: getCtx() async + await resume() — iOS/Safari AudioContext 异步恢复
- playKeypress/Correct/Incorrect → async
- ScrambleLetters.tsx: 回调加 async/await
