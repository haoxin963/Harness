# 跑通指南：用 Harness 开发登录页面

> 这份文档是 **Replay**——一步步重现"登录页"这个示范 change 的完整开发过程。
> 配套阅读：
> - [AUTHORING-GUIDE.md](./AUTHORING-GUIDE.md) — 抽象的"谁写什么 + 25 步流程"
> - [HARNESS-USAGE-GUIDE.md](./HARNESS-USAGE-GUIDE.md) — 日常使用 Manual
>
> 已交付的成果物在 [.harness/changes/feat-login-20260507/](../.harness/changes/feat-login-20260507/)，对应代码在 `src/{entities,features,pages}/auth/` 等目录。

---

## 0. 前置条件

```bash
node -v        # ≥ 20.0
pnpm -v        # ≥ 9.0
git status     # 确认已在 Harness 项目目录，工作树干净
```

如果你是从 `feat-user-list` change 之后开始，会发现登录相关代码已经存在（脚手架已经把这次 Dry Run 的产物写进去了）。**要原汁原味重跑一遍**，先把对应文件移走或删除：

```bash
# 仅在你想从零重跑时执行；正常使用脚手架请跳过此步
rm -rf src/entities/auth src/features/auth src/pages/login \
       tests/e2e/login.spec.ts \
       .harness/changes/feat-login-20260507
git checkout src/app/App.tsx src/app/index.css \
              src/shared/api/httpClient.ts \
              src/shared/api/msw/handlers.ts
```

---

## 1. 安装与首启

```bash
pnpm install                         # 装依赖
pnpm dlx msw init public/ --save     # 初始化 MSW Service Worker（首次必做）
pnpm dev                             # 启 vite，访问 http://localhost:5173
pnpm test                            # 跑全部单测
pnpm exec playwright install         # 装 Playwright 浏览器（首次）
pnpm test:e2e                        # 跑 E2E
```

---

## 2. 启动 Claude Code 会话

打开 Claude Code，进入项目根目录。`CLAUDE.md` 会自动加载，Owner Agent 就位。

第一句对话建议（**不要**直接给需求）：

```
请用 project-analysis Skill 先扫一眼 .harness/ 体系当前状态，并告诉我有没有进行中的 change。
```

预期 Claude 输出：

```
执行 project-analysis...
.harness/ 体系完整：3 rules、9 skills、3 wiki、1 已交付 change（feat-user-list-20260507）
src/ 切片：app / pages / features / entities / shared 全部就位
没有进行中的 change，可接收新需求。
```

---

## 3. 提需求（Stage 1 入场）

把下面这段几乎一模一样地发给 Claude（**真实场景下你只会写一两句**，但我希望你看到 Owner Agent 应该如何把短描述展开成完整 spec）：

```
我要给应用加最小可用的登录功能：
- 路由 /login，邮箱 + 密码表单
- 提交 POST /api/auth/login，成功后存 token，跳到 /users
- 未登录访问 /users* 自动跳 /login
- 顶栏显示当前用户 + 登出
- 不做注册、忘记密码、SSO、MFA、refresh token
后端 mock 走 MSW 即可。
```

---

## 4. Owner Agent 自动调度的 10 个阶段

### Stage 0 — 创建 change 目录

Agent 会先执行：

```bash
pnpm harness:new-change feat login
```

输出 `✓ Created change directory: .harness/changes/feat-login-20260507`，目录骨架就位。

### Stage 1 — 触发 request-analysis Skill

Agent 调用 `request-analysis` Skill（你应当看到它在工具调用区显式触发）。
产出：
- [.harness/changes/feat-login-20260507/request_analysis/spec.md](../.harness/changes/feat-login-20260507/request_analysis/spec.md)
- [.harness/changes/feat-login-20260507/request_analysis/tasks.md](../.harness/changes/feat-login-20260507/request_analysis/tasks.md)

**重点关注**：
- spec.md 第二章「**非目标**」必须非空（你看 7 条排除项就知道边界画清楚了）。
- tasks.md 7 个 task 各含「目标 / 输入 / 输出 / 验收 / 依赖」五要素。

如果 Agent 直接跳到写代码，**立刻打断**："请先按 request-analysis Skill 产出 spec.md"。这是流程红线。

### Stage 2 — 触发 expert-reviewer (plan 模式)

```
请用 expert-reviewer Skill 评审 spec.md 和 tasks.md
```

产出：[spec_review_v1.md](../.harness/changes/feat-login-20260507/request_analysis/review/spec_review_v1.md)

**重点**：本次 Dry Run 评审抓到了一个 MUST FIX——T2 中"改造 httpClient 让其读 token"涉及 FSD 反向依赖。Owner Agent 即时把 MUST FIX 修订为依赖注入设计（`registerTokenGetter`），合入 tasks。

### HITL ② — 你的第一次书面确认

Agent 应该向你提：

> 计划摘要：登录页 + 受保护路由 + Zustand session store。预计 7 个 task、~14 个文件改动。MUST FIX 已在 T2 修订（httpClient 用依赖注入读 token）。是否进入编码？

回答 `确认进入编码` 即可。

### Stage 3 — 触发 coding-skill

Agent 加载分层 spec：
- [coding-skill/specs/01-page-spec.md](../.harness/skills/coding-skill/specs/01-page-spec.md) — pages 层
- [coding-skill/specs/02-feature-spec.md](../.harness/skills/coding-skill/specs/02-feature-spec.md) — features 层
- [coding-skill/specs/03-entity-spec.md](../.harness/skills/coding-skill/specs/03-entity-spec.md) — entities 层

按 T1→T7 顺序生成 14 个文件改动：

| 文件 | 来自哪个 task |
|---|---|
| [entities/auth/model/types.ts](../src/entities/auth/model/types.ts) | T1 |
| [entities/auth/api/authApi.ts](../src/entities/auth/api/authApi.ts) | T1 |
| [entities/auth/index.ts](../src/entities/auth/index.ts) | T1 |
| [shared/api/httpClient.ts](../src/shared/api/httpClient.ts)（修改）| T2 |
| [features/auth/model/sessionStore.ts](../src/features/auth/model/sessionStore.ts) | T2 |
| [features/auth/api/mutations.ts](../src/features/auth/api/mutations.ts) | T2 |
| [features/auth/ui/LoginForm.tsx](../src/features/auth/ui/LoginForm.tsx) | T3 |
| [features/auth/ui/AuthGuard.tsx](../src/features/auth/ui/AuthGuard.tsx) | T3 |
| [features/auth/ui/UserBadge.tsx](../src/features/auth/ui/UserBadge.tsx) | T3 |
| [features/auth/index.ts](../src/features/auth/index.ts) | T3 |
| [pages/login/LoginPage.tsx](../src/pages/login/LoginPage.tsx) | T4 |
| [app/App.tsx](../src/app/App.tsx)（修改）| T4 |
| [app/index.css](../src/app/index.css)（修改）| T4 |
| [shared/api/msw/handlers.ts](../src/shared/api/msw/handlers.ts)（修改）| T5 |

每写完一批 Agent 都会自检：

```bash
node scripts/check-deps.mjs   # FSD 红线
pnpm typecheck                # 类型
```

完成后写入 [coding_report_v1.md](../.harness/changes/feat-login-20260507/coding/coding_report_v1.md)。

### Stage 4 — 编码评审

```
请用 expert-reviewer 和 code-review 评审本次编码
```

产出：[code_review_v1.md](../.harness/changes/feat-login-20260507/coding/review/code_review_v1.md)

本次评审抓到 2 条 SHOULD：
- AuthGuard 里有空 useEffect → 删除
- LoginPage 重复了一次 navigate → 移除

**Agent 在同一阶段内 patch 完毕，不必回退到 Stage 3**。这种"轻量 SHOULD 内修"是 Dry Run 沉淀出的有效做法（已记入本 change 的 summary.md `经验沉淀` 段）。

### HITL ③ — 编码评审通过确认

回答 `进入测试编写`。

### Stage 5 — 触发 unit-test-write + e2e-test-write

按改动驱动原则生成：
- [sessionStore.test.ts](../src/features/auth/model/sessionStore.test.ts)（4 case）
- [LoginForm.test.tsx](../src/features/auth/ui/LoginForm.test.tsx)（3 case）
- [AuthGuard.test.tsx](../src/features/auth/ui/AuthGuard.test.tsx)（2 case）
- [LoginPage.test.tsx](../src/pages/login/LoginPage.test.tsx)（1 集成）
- [tests/e2e/login.spec.ts](../tests/e2e/login.spec.ts)（2 关键路径）

产出 [test_plan.md](../.harness/changes/feat-login-20260507/unit_test/test_plan.md) 与 [e2e_plan.md](../.harness/changes/feat-login-20260507/e2e_test/e2e_plan.md)。

### Stage 6 — 测试评审

产出 [test_review_v1.md](../.harness/changes/feat-login-20260507/unit_test/review/test_review_v1.md)，重点看：
- 改动文件 vs 测试文件 1:1 对应
- 全部断言走 `getByRole / getByLabel`
- 无 `vi.mock` 全局替换

### Stage 7 — 推送

Agent 起草 commit message（[commit_message.md](../.harness/changes/feat-login-20260507/coding/commit_message.md)）。**实际 commit 由你执行**：

```bash
git add -A
git commit -m "$(cat .harness/changes/feat-login-20260507/coding/commit_message.md | sed -n '/```/,/```/p' | sed '1d;$d')"
```

或直接复制 commit message 体粘贴。注意 footer `Change: feat-login-20260507`。

### Stage 8 — CI 验证

```bash
pnpm run ci
```

三重门禁：
1. 退出码 0
2. `numTotalTests > 0`（≥ 15）
3. `numFailedTests == 0`

任一不满足就失败。模拟数据见 [ci_summary.md](../.harness/changes/feat-login-20260507/ci_result/ci_summary.md)。

### Stage 9 — 部署验证

```bash
pnpm build
pnpm preview &
sleep 3
# 在 http://localhost:4173 手测三个关键页面
```

校验：
- `/login` 200 / console.error == 0
- 未登录访问 `/users` 立即跳 `/login`
- 登录后 `/users` 显示 5 条用户

报告：[preview_report.md](../.harness/changes/feat-login-20260507/deployment/preview_report.md)

### HITL ④ — 部署参数确认

> 本期是本地预览，无外部影响，确认即可。生产环境时这一步会涉及域名、灰度、回滚预案。

### Stage 10 — 用户最终确认

回答 `确认交付`。Agent 把 [summary.md](../.harness/changes/feat-login-20260507/summary.md) 状态置 **DELIVERED**。

---

## 5. 完整时间轴（实际数据）

| 阶段 | 耗时 | 关键产出 |
|---|---|---|
| Stage 0 | 10s | change 目录 |
| Stage 1 | 8 min | spec + tasks |
| Stage 2 | 3 min | plan review（1 MUST FIX 即时修订）|
| HITL ② | 等用户回复 | — |
| Stage 3 | 25 min | 14 个文件 |
| Stage 4 | 4 min | code review（2 SHOULD 内修）|
| HITL ③ | 等用户回复 | — |
| Stage 5 | 12 min | 5 个测试文件 |
| Stage 6 | 2 min | test review |
| Stage 7 | 1 min | commit |
| Stage 8 | 30s（待 CI）| ci_summary |
| Stage 9 | 2 min | preview_report |
| HITL ④ | 等用户回复 | — |
| Stage 10 | 5s | summary.md DELIVERED |

**总计 ~60 分钟**（不含 HITL 等待）。如果你纯手撸而不用 Harness，同样需求大概要 3-5 小时（含写测试、跑 review、调 bug）。

---

## 6. 常见疑问（来自这次跑通）

### Q1：可以跳过 Stage 2 / 4 / 6 评审环节吗？
**不可以**。看本次 review 的 MUST FIX——FSD 反向依赖问题在编码阶段不容易自检，是评审 Agent 用不同视角抓出来的（这正是 Harness 核心原则「分离执行与评判」）。

### Q2：评审循环最多几次？什么时候回退？
- Plan Review ≤ 3 轮，超出升级 HITL 决策。
- Code/Test Review ≤ 2 轮，超出升级 HITL。
- 详见 [.harness/rules/dev-workflow.md](../.harness/rules/dev-workflow.md) 各阶段「失败回退」段落。

### Q3：Stage 5 测试通常该写多少 case？
**改动驱动**——改动了几个文件就写几组测试。本次 14 个改动文件凝练为 5 个测试文件、10 个用例 + 2 E2E。**不要**借机给老代码补全测试覆盖率，那是另一个 change（chore-coverage-XXXXXX）。

### Q4：Stage 9 console.error 必须 0 吗？
是的，这是程序化门禁。如果某些 console.error 是依赖库无法消除的（比如 React DevTools 警告），就在 `deploy-verify` Skill 里加白名单，**白名单本身要进版本控制**。不要"看一眼觉得没事"就放过。

### Q5：Dry Run 的成果物会污染主分支吗？
不会。`feat-login-20260507/` 是历史变更目录，永久留存（Audit Trail）。代码在 src/ 中，但通过严格 FSD 分层和 ESLint 守护，不影响其他切片。

---

## 7. 接下来你能做什么

- **复制此流程**做你自己的需求：用户配置页、订单导出、批量操作等。流程 100% 一样，只换 Skill 加载点。
- **演化 Harness**：每次跑出新发现，先改 `.harness/`，再改代码（Hashimoto 法则）。本次沉淀的 3 项改进 [见 summary.md](../.harness/changes/feat-login-20260507/summary.md#经验沉淀本期发现的-harness-改进点)。
- **跑 `pnpm harness:doctor` 自检**：每周一次，确保 Harness 体系健康度（无失踪文件、无停留过久的 TODO change）。
