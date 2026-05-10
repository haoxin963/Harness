# Harness Frontend Scaffold

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-20+-green.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org)
[![pnpm](https://img.shields.io/badge/pnpm-9+-orange.svg)](https://pnpm.io)

> **让 AI Agent 像资深工程师一样写前端代码**
>
> 一套结构化的 AI 编码约束系统，通过 11 阶段流程 + 质量门禁，让每行 AI 代码都符合工程标准。

---

## 痛点与方案

你是否遇到过这些问题？

| 😩 痛点 | ✅ Harness 方案 |
|---|---|
| Agent 写代码东一块西一块，文件放哪全凭心情 | **FSD 架构 + ESLint 守护**：强制 `pages → features → entities → shared` 分层 |
| "编译通过了"就说完成，结果页面白屏 | **11 阶段门禁**：必须跑完 typecheck + lint + 单测 + E2E 才算完成 |
| 每次新会话都要重新解释项目结构 | **持久化记忆**：`summary.md` 记录进度，Agent 秒速恢复上下文 |
| Agent 自己写自己审，bug 看不出来 | **执行与评审分离**：写代码和 review 用不同 Skill，禁止自评 |

---

## 3 分钟快速上手

```bash
# 1️⃣ 安装依赖
pnpm install

# 2️⃣ 初始化 MSW（首次必须）
pnpm dlx msw init public/ --save

# 3️⃣ 启动开发
pnpm dev
# → 访问 http://localhost:5173
```

验证环境：

```bash
pnpm run ci        # 完整 CI 检查（typecheck + lint + test + build）
pnpm test:e2e      # E2E 测试
pnpm harness:doctor  # Harness 自检
```

---

## 11 阶段工作流

每个需求都走完整流程，AI 不能跳步：

```
需求分析 → 需求评审 → 编码实现 → 编码评审 → 测试编写
    │                                          │
    │          ◀── 5 个人工确认点 ──▶            │
    │                                          │
    └→ 测试评审 → 代码推送 → CI → E2E → 部署验证 → 用户确认
```

**人工只需在 5 个关键节点确认**，其余 Agent 自动推进。

### 跑一次真实需求

```bash
# 1. 创建变更目录
pnpm harness:new-change feat user-export

# 2. 打开 Claude Code，提需求
"我要给用户列表加一个导出 CSV 按钮"

# 3. Agent 自动走 11 阶段，你只在关键点确认
# 4. 最后说"确认交付"，完成
```

---

## 项目结构

```text
.
├── src/                    # 业务代码（FSD 架构）
│   ├── app/               # 启动入口、Provider
│   ├── pages/             # 路由页面（只组合，不写逻辑）
│   ├── features/          # 业务功能模块
│   ├── entities/          # 领域模型（类型 + API）
│   └── shared/            # 通用工具（无业务依赖）
│
├── .harness/               # ★ Harness 体系
│   ├── agents/            # Owner Agent 定义
│   ├── rules/             # 3 份硬约束（不可商量）
│   ├── skills/            # 9 个 Skill（各阶段 SOP）
│   ├── wiki/              # 项目知识库
│   └── changes/           # 需求追踪（Audit Trail）
│
├── tests/e2e/              # Playwright E2E 测试
└── scripts/                # Harness CLI 工具
```

---

## 技术栈

| 类别 | 选型 |
|---|---|
| 构建 | Vite 5 + TypeScript 5 (strict) |
| UI | React 18 + React Router 6 |
| 状态 | TanStack Query (服务端) + Zustand (客户端) |
| 校验 | Zod（所有外部数据必须校验） |
| 测试 | Vitest (单测) + Playwright (E2E) + MSW (Mock) |
| 规范 | ESLint flat config + Prettier |

---

## 文档

| 文档 | 内容 | 推荐阅读时机 |
|---|---|---|
| [AUTHORING-GUIDE](docs/AUTHORING-GUIDE.md) | 谁写什么、27 步实战流程 | **首次使用必读** |
| [HOW-TO-RUN-LOGIN](docs/HOW-TO-RUN-LOGIN.md) | 完整功能开发 Replay | 想看实际案例时 |
| [HARNESS-USAGE-GUIDE](docs/HARNESS-USAGE-GUIDE.md) | 日常使用手册 | 遇到问题时查阅 |

---

## 核心理念

1. **流程一致性 > 效率**：无论需求大小，都走 11 阶段
2. **执行与评判分离**：写代码的 Skill 和审代码的 Skill 必须不同
3. **质量门禁可程序化**：`pnpm run ci` 一个命令判生死
4. **规范是活文档**：发现 Agent 犯错，先改 `.harness/`，再改代码
5. **持久化记忆**：`changes/` 目录让 Agent 随时恢复上下文

---

## 常见问题

### 没有真实后端能跑吗？

能。MSW 已 mock 全部 `/api/users*` 端点，开发和测试共用同一组 handler。

### 怎么扩展到我的真实项目？

1. 替换 `entities/user` 为你的领域实体
2. 替换 `shared/api/msw/handlers.ts` 为真实 API
3. 重写 `.harness/wiki/api-contracts.md`
4. Rules / Skills 几乎可以原样使用

### 能只用 Rules + Skills，不用 changes/ 吗？

不建议。`changes/` 是 Agent 的持久化记忆，删掉它就回到"每次都要重新理解项目"的状态。

### 团队同时跑多个 change 会冲突吗？

不会。每个 change 独立目录，git 用 feature branch 隔离即可。

---

## 参与贡献

欢迎 PR 和 Issue！详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 参考资料

- Anthropic. [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- Anthropic. [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- OpenAI. [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/)
- Mitchell Hashimoto: *"Every time you discover an agent has made a mistake, you take the time to engineer a solution so that it can never make that mistake again."*

---

## License

[MIT](LICENSE) © 2026 Haoxin
