# Contributing to Harness Frontend Scaffold

感谢你对本项目的关注！我们欢迎各种形式的贡献。

## 快速开始

```bash
# 1. Fork 并 clone 仓库
git clone https://github.com/YOUR_USERNAME/harness-frontend-scaffold.git
cd harness-frontend-scaffold

# 2. 安装依赖
pnpm install

# 3. 初始化 MSW
pnpm dlx msw init public/ --save

# 4. 运行测试确保环境正常
pnpm run ci
pnpm test:e2e
```

## 贡献类型

### 1. Bug 修复

1. 在 Issues 中搜索是否已有相关问题
2. 创建 Issue 描述问题
3. Fork 仓库，创建 `fix/xxx` 分支
4. 按 11 阶段流程提交修复
5. 提交 Pull Request

### 2. 新功能

1. 先开 Issue 讨论功能需求
2. 等待维护者确认后再开始开发
3. Fork 仓库，创建 `feat/xxx` 分支
4. 按 11 阶段流程开发
5. 提交 Pull Request

### 3. 文档改进

1. Fork 仓库
2. 修改 `docs/` 或 `.harness/` 下的文档
3. 提交 Pull Request

### 4. Harness 体系演进

如果你发现 Agent 在使用过程中反复出错，欢迎贡献改进：

1. 在 Issue 中描述问题场景
2. 提出改进方案（升级路径：ESLint 规则 > CI 检查 > Skill Checklist > Rule 红线）
3. 提交 Pull Request

## 代码规范

### 必须遵守

- TypeScript strict 模式，禁止 `any`
- FSD 分层架构：`pages → features → entities → shared`
- 所有外部数据必须 Zod 校验
- 金额/ID 用 `string`，时间用 ISO-8601
- 禁止 `console.log`

### 提交规范

使用 Conventional Commits：

```
feat(user): add export CSV button
fix(auth): handle token expiration
docs(readme): update installation steps
chore(harness): add new rule for error handling
```

## 测试要求

- 每个改动文件至少 1 条单测
- 关键路径至少 1 条 E2E
- 提交前必须通过：

```bash
pnpm run ci      # typecheck + lint + format:check + test + build
pnpm test:e2e    # E2E 测试
```

## Pull Request 流程

1. 确保所有测试通过
2. 更新相关文档
3. 填写 PR 模板
4. 等待 Code Review
5. 根据反馈修改
6. 合并

## 开发环境

- Node.js 20+
- pnpm 9+
- 推荐使用 VSCode + 以下插件：
  - ESLint
  - Prettier
  - TypeScript

## 联系方式

- Issues: 提 Bug 或功能建议
- Discussions: 技术讨论
- Email: [项目维护者邮箱]

## 行为准则

请保持友善和专业。我们致力于为所有人提供一个开放、欢迎的环境。

---

再次感谢你的贡献！
