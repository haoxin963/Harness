# Harness Frontend Scaffold

> 一套**前端版的 Harness Engineering 脚手架**——把阿里巴巴《Harness Engineering：耗时一周，我是如何将应用的 AI Coding 率提升至 90% 的》一文中的 Java 后端方法论完整移植到前端工程。
>
> 配合 Claude Code（或任何兼容 Skill 协议的 Agent）使用，让 Agent 在 10 阶段结构化流程内开发大型前端项目，每行 AI 代码都通过质量门禁。

---

## 这套脚手架解决了什么

按原文的失败模式分类，前端工程同样饱受困扰：

| Anthropic 定义的失败模式 | 前端典型表现 | 本脚手架的对策 |
|---|---|---|
| One-shot Syndrome | "顺手"把列表 + 详情 + 编辑塞一个 PR | spec.md 的「非目标」段落 + tasks 拆分 |
| Premature Victory | 编译通过即声称完成，未跑测试 | `pnpm run ci` 三重校验（status==0 + tests>0 + 0 failed） |
| Premature Feature Completion | 单测过但页面打开白屏 | 阶段 9 `deploy-verify`：Playwright 烟囱 + console.error 计数 |
| Cold Start | 每次新会话重读一遍 src/ | `summary.md` 持久化进度；启动序列只读"必读 4 文件" |

---

## 目录速览

```
.
├── CLAUDE.md                   # Claude Code 进入项目时的常驻上下文（L1）
├── package.json                # 单一 CI 入口：pnpm run ci
├── eslint.config.js            # ESLint flat config + FSD 跨层守护
├── tsconfig.app.json           # TS strict + noUncheckedIndexedAccess
├── vite.config.ts
├── vitest.config.ts            # 70/65/70 覆盖率阈值
├── playwright.config.ts        # 关键路径 E2E
│
├── src/                        # Feature-Sliced Design 五层骨架 + 用户管理示例
│   ├── app/  pages/  features/  entities/  shared/  test/
│
├── tests/e2e/                  # Playwright 用例
│
├── scripts/
│   ├── new-change.mjs          # pnpm harness:new-change <type> <name>
│   ├── harness-doctor.mjs      # pnpm harness:doctor
│   └── check-deps.mjs          # FSD 依赖方向检查
│
└── .harness/                   # ★ Harness 体系本体
    ├── agents/frontend-owner.md       # Application Owner Agent
    ├── rules/                          # 3 份不可商量的规则
    │   ├── project-structure.md
    │   ├── coding-standard.md
    │   └── dev-workflow.md             # 10 阶段定义
    ├── skills/                         # 9 个 Skill（含 YAML frontmatter）
    │   ├── project-analysis/
    │   ├── request-analysis/
    │   ├── expert-reviewer/
    │   ├── coding-skill/   (含 5 份分层 spec)
    │   ├── code-review/
    │   ├── unit-test-write/
    │   ├── e2e-test-write/
    │   ├── deploy-verify/
    │   └── frontend-doctor/
    ├── wiki/                           # 按需查询的知识库
    │   ├── architecture.md
    │   ├── domain-model.md
    │   └── api-contracts.md
    ├── changes/                        # 每个需求一个目录（Audit Trail）
    │   └── feat-user-list-20260507/    # 已交付示范变更
    ├── templates/change-template/
    └── mcp/servers.json                # MCP server 推荐配置
```

---

## 五分钟跑通

```bash
# 0. 确保已安装 Node 20+ 和 pnpm 9+
node -v && pnpm -v

# 1. 安装依赖
pnpm install

# 2. 初始化 MSW Service Worker（首次必须）
pnpm dlx msw init public/ --save

# 3. 启动开发服务器
pnpm dev
# 访问 http://localhost:5173 → 自动跳转 /users，看到 5 条 mock 用户

# 4. 跑全部单测（含 MSW 拦截）
pnpm test

# 5. 跑 E2E（首次会自动下载浏览器）
pnpm exec playwright install
pnpm test:e2e

# 6. 跑完整 CI（这是质量门禁的真源）
pnpm run ci

# 7. Harness 自检
pnpm harness:doctor
```

---

## 三份配套文档

打开 [docs/](docs/) 目录：

| 文档 | 用途 | 何时读 |
|---|---|---|
| [docs/AUTHORING-GUIDE.md](docs/AUTHORING-GUIDE.md) | **谁写什么、新需求 25 步实战** | **首次接触本脚手架时先读这份** |
| [docs/HOW-TO-RUN-LOGIN.md](docs/HOW-TO-RUN-LOGIN.md) | 跑通登录功能的完整 Replay | 需要"看一次别人跑通的样子" |
| [docs/HARNESS-USAGE-GUIDE.md](docs/HARNESS-USAGE-GUIDE.md) | 日常使用 Manual（含反模式 / 演化路径） | 日常参考、出问题时查 |

## 如何用 Claude Code 跑一次完整需求（10 阶段）

下面演示一个全新需求 **"用户导出 CSV"** 从 0 到交付。所有命令都是真实可执行的。

### 步骤 0 — 创建变更目录

```bash
pnpm harness:new-change feat user-export
# ✓ Created change directory: .harness/changes/feat-user-export-YYYYMMDD
```

### 步骤 1 — 启动 Claude Code 会话

打开 Claude Code，进入项目根目录。Claude 会自动加载 `CLAUDE.md`。

### 步骤 2 — 提需求

```
我要给用户列表加一个"导出 CSV"按钮，点击后下载当前过滤结果的全部用户。
```

### 步骤 3 — Owner Agent 调度

Agent 应当：

1. **阶段 1**：调用 `request-analysis` Skill → 生成 `spec.md` + `tasks.md`，明确「非目标」（不做 Excel、不做服务端导出）。
2. **阶段 2**：调用 `expert-reviewer`（plan 模式）→ 产出 `spec_review_v1.md`，verdict APPROVED。
   - **HITL ②**：向你展示计划摘要，等你确认。
3. **阶段 3**：调用 `coding-skill` + 加载 `02-feature-spec.md` → 在 `features/user-management/` 增 `ExportButton`，在 `entities/user/api/userApi.ts` 增 `exportUsers`。
4. **阶段 4**：调用 `code-review` 跑 `pnpm typecheck && pnpm lint && node scripts/check-deps.mjs` → 全绿。
   - **HITL ③**：你确认编码评审。
5. **阶段 5**：调用 `unit-test-write` + `e2e-test-write` → 给 `ExportButton` 写单测、给"点击导出"写 1 条 E2E。
6. **阶段 6**：再次 `expert-reviewer`（test 模式）→ 验证用例独立可重跑。
7. **阶段 7**：`git commit -m "feat(user): add CSV export"`（footer 含 `Change: feat-user-export-YYYYMMDD`）。
8. **阶段 8**：`pnpm run ci` → 三重校验通过。
9. **阶段 9**：`deploy-verify` Skill → `pnpm preview` + Playwright 烟囱 → `preview_report.md`。
   - **HITL ④**：你确认部署参数。
10. **阶段 10**：你说"确认交付"，Agent 把 `summary.md` 状态置 DELIVERED。

任意阶段失败时，按 `dev-workflow.md` 里的回退路径走，**不要**重启整个流程。

---

## 与 Claude Code Skill 系统的对接

`.harness/skills/*/SKILL.md` 已经使用了 Claude Code 标准 frontmatter：

```yaml
---
name: request-analysis
description: 阶段 1 — 需求分析。触发场景：...
---
```

Claude Code 会根据 `description` 自动建议触发对应 Skill。你也可以在对话中显式说：

```
请用 request-analysis Skill 帮我处理这个需求
```

如果你的环境**不**用 Claude Code（比如 Cursor、Codex CLI），可以把 Skill 内容直接当 prompt template 用——文件结构是通用的。

---

## 为什么前端要这么做

原文里阿里把 AI 代码率从 25% 提到 90%，前端环境同样适用，理由：

1. **前端代码库更碎**：组件、Hook、样式、路由、状态、测试散落在多目录，Agent 不知道"组件该放哪"。FSD + ESLint 守护把它编码化。
2. **前端比后端更需要 E2E**：UI 单测过 ≠ 用户能用。`deploy-verify` 的 Playwright 烟囱测试解决 Anthropic 提到的 Premature Feature Completion。
3. **前端契约漂移成本高**：后端字段一改，前端到处崩。Zod schema 集中在 `entities/{x}/model/types.ts`，typecheck 一跑全暴露。
4. **前端 bundle size 是质量指标**：`deploy-verify` 把 bundle 大小作为门禁，避免 Agent 一波"顺手优化"塞进 200KB 依赖。

---

## 关键经验复刻（来自原文 §5）

| 原文经验 | 在本脚手架中的位置 |
|---|---|
| Harness 本身要 Dry Run | 用 `pnpm harness:new-change tmp dry-run` 起一个虚假需求空跑全流程 |
| 质量门禁必须可程序化 | `pnpm run ci` + 「status==0 ∧ tests>0 ∧ failed==0」三重 |
| 分离执行与评判 | `coding-skill` 写、`expert-reviewer` 审，禁止 Agent 自评 |
| 流程一致性优先于效率 | `dev-workflow.md` 强制 10 阶段，无论需求大小 |
| 规范是活文档 | 每发现一个 Agent 错误先改 `.harness/`，不只改代码 |

---

## 常见问题

### 我没有真实后端，能跑吗？
能。MSW 已 mock 全部 `/api/users*` 端点，开发态和测试态共用同一组 handler。

### 怎么把它扩展到我的真实项目？
1. 替换 `entities/user` 为你的领域实体；保留 Zod 校验习惯。
2. 替换 `shared/api/msw/handlers.ts` 为你的真实 baseURL（或继续 mock 后端）。
3. `.harness/wiki/api-contracts.md` 重写。
4. 其余 Rules / Skills 几乎可以原样使用。

### 我能只用 Rules + Skills 不用 .harness/changes/ 吗？
不建议。`changes/` 是 Audit Trail，是 Cold-start 时 Agent 知道"接下来该做什么"的唯一持久化记忆。删掉它就会回到原文描述的"每次都要重新理解一遍项目"。

### 团队同时跑多个 change 会冲突吗？
不会。每个 change 一个独立目录；git 层面用 worktree 或 feature branch 隔离即可。

---

## 参考资料

- 原文：[Harness Engineering：耗时一周，我是如何将应用的 AI Coding 率提升至 90% 的](https://mp.weixin.qq.com/s/rlIyIIZOXFObNIXbPI7gDg)
- Anthropic. *Effective harnesses for long-running agents* — https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- Anthropic. *Harness design for long-running application development* — https://www.anthropic.com/engineering/harness-design-long-running-apps
- OpenAI. *Harness engineering: leveraging Codex in an agent-first world* — https://openai.com/index/harness-engineering/
- Mitchell Hashimoto's definition: "Every time you discover an agent has made a mistake, you take the time to engineer a solution so that it can never make that mistake again."
