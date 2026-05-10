---
name: expert-reviewer
description: 阶段 2 / 4 / 6 评审循环。触发场景："评审 spec"、"评审代码"、"评审测试"、"plan review"、"code review"、"test review"。基于不同模式（plan/execution/test）输出分级评审意见，给出 APPROVED 或 REVISION REQUIRED 决议。
---

# Skill: expert-reviewer

## 模式

| 模式 | 评审对象 | 关注点 |
|---|---|---|
| `plan` | spec.md + tasks.md | 完整性、范围合理、验收可校验、风险识别 |
| `execution` | 代码变更 + coding_report | 是否符合 spec、契约一致、错误处理、可访问性 |
| `test` | 单测 + E2E | 改动驱动覆盖、断言用户视角、mock 走 MSW、独立可重跑 |

## 输入
- 评审对象路径
- 对应 Rules（plan: project-structure；execution: coding-standard + project-structure；test: coding-standard §8）

## 步骤
1. **独立性原则**：评审 Agent 不得阅读编码 Agent 的"自我评估"；只看产出物本身。
2. 按 mode 加载对应检查清单。
3. 逐条产出意见，每条必须含：
   - **位置**：文件:行号 或章节名
   - **问题**：具体观察到的现象（非感受）
   - **建议**：可操作的修改方向
   - **分级**：`MUST FIX` / `SHOULD` / `LOW` / `INFO`
4. 给出最终 verdict：
   - 0 条 MUST FIX → `APPROVED`
   - ≥1 条 MUST FIX → `REVISION REQUIRED`

## 输出
- 文件名约定：`{stage}_review_v{n}.md`，`n` 单调递增，**旧版本不删**（Audit Trail）。

## 必查项（按模式）

### plan
- [ ] 「非目标」章节存在且非空
- [ ] 每条验收标准都可被命令或断言校验
- [ ] 风险章节列出 ≥1 个失败模式与缓解措施
- [ ] tasks 拆解后每个 task 工作量 ≤ 0.5 天

### execution
- [ ] 代码符合 FSD 红线（无跨层/跨切片直接 import）
- [ ] 所有外部数据已用 Zod 校验
- [ ] 没有 `any` / `console.log` / 金额用 `number`
- [ ] 错误状态在 UI 中可观测（`role="alert"` 或显式提示）
- [ ] 改动 ≠ spec 时显式标注偏差并解释

### test
- [ ] 改动文件与新增/修改的测试一一对应
- [ ] 断言走 `getByRole` / `findByText`，无 `container.querySelector`
- [ ] 网络 mock 全部经 MSW
- [ ] 测试可在 `vitest --threads=1` 下独立通过

## Checklist（产出文件本身）
- [ ] 含 verdict（APPROVED / REVISION REQUIRED）
- [ ] 含 mode 字段
- [ ] 每条意见有分级
- [ ] 文件名带 v{n} 版本号
