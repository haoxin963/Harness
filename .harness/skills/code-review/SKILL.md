---
name: code-review
description: 阶段 4 静态代码检查。触发场景："代码检查"、"lint"、"typecheck"、"FSD 红线检查"。在 expert-reviewer 之前先跑一遍机器化检查，把可被命令发现的问题清零。
---

# Skill: code-review

## 与 expert-reviewer 的分工
- **code-review（本 Skill）**：机器能发现的问题。lint、typecheck、FSD 依赖方向、bundle size。
- **expert-reviewer**：机器发现不了的问题。语义错误、契约不一致、过度抽象。

> **OpenAI 经验**：把所有"能机器化"的检查放最前面（"Waiting is expensive, fixing is cheap"）。

## 输入
- 当前 git diff
- L1 Rules

## 步骤（按顺序，遇到失败立即返回）

```bash
# 1. typecheck
pnpm typecheck

# 2. lint（max-warnings=0，0 容忍）
pnpm lint

# 3. format
pnpm format:check

# 4. FSD 依赖方向（自定义检查脚本，见 scripts/check-deps.mjs）
node scripts/check-deps.mjs

# 5. bundle size 比对（构建后比对 dist）
pnpm build
```

## FSD 依赖方向检查清单

- [ ] `pages/` 之外无 `<Route>` 声明
- [ ] `features/` 不 import `pages/`
- [ ] `entities/` 不 import `features/` `pages/`
- [ ] `shared/` 不 import 上述三层
- [ ] 无 `@features/x/internal/...` 类跨切片内部 import

## 输出
- `coding/review/code_review_v{n}.md`，列出每条命令的退出码、输出摘要、违规位置。

## Checklist
- [ ] 全部命令退出码 0
- [ ] 无 lint warning（不仅是 error）
- [ ] FSD 依赖方向 0 违规
