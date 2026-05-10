---
name: coding-skill
description: 阶段 3 — 编码实现。触发场景："写代码"、"实现 feature"、"开发组件"、"新增页面"。基于 spec/tasks 按 FSD 分层 Spec 完成代码变更，产出 coding_report 并通过 typecheck 门禁。
---

# Skill: coding-skill

## 何时触发
阶段 2 评审通过 + 用户确认进入实现。

## 输入
- `spec.md` + `tasks.md`
- L1 Rules（已加载）
- 分层规范：`./specs/01-page-spec.md`、`02-feature-spec.md`、`03-entity-spec.md`、`04-shared-spec.md`、`05-styling-spec.md`

## 工作流（每个 task 重复）

```
load specs/{layer}-spec.md   # 按本 task 影响层加载，**不要全部加载**
read existing code in target slice
plan minimal diff
write code following spec
run: pnpm typecheck   # 必须绿
write coding_report entry
```

## 输出
- 代码变更（最小必要 diff）
- `coding/coding_report_v{n}.md`，含：
  - 改动文件列表（绝对路径 + 行数）
  - 新增/删除的公共出口
  - 关键决策（为什么这样做、放弃了什么方案）
  - 已知限制 / 后续工作

## 硬性约束（重申，由 code-review 校验）

- **金额** 用 `string` 单位"分"。
- **ID** 用 `string`。
- 所有 fetch / message / storage 数据**必须** Zod 校验。
- 服务端状态走 TanStack Query；**禁止** `useEffect` 自行 fetch。
- 跨切片只能通过 `index.ts` 公共出口；**禁止** `@features/a/internal/...`。
- 路由声明只能在 `pages/` 内部。

## 反模式
- ❌ 顺手把 spec 之外的"看起来不规范"的代码也改了——另开 change。
- ❌ 在 feature 里直接调 `fetch()`——应包装成 entity 的 API + TanStack Query Hook。
- ❌ 给 `<table>` 加自定义点击事件而非 `<button>` / `<a>`——破坏可访问性。

## Checklist
- [ ] `pnpm typecheck` 退出码 0
- [ ] coding_report 列出全部改动文件
- [ ] 改动未触碰 spec 之外的模块
