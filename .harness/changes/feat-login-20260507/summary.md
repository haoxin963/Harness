# Change Summary: feat-login-20260507

| 字段 | 值 |
|---|---|
| Change ID | feat-login-20260507 |
| 类型 | feat |
| 状态 | **DELIVERED** |
| 负责人 | Frontend Owner Agent |
| 起止时间 | 2026-05-07 |
| Spec | [request_analysis/spec.md](request_analysis/spec.md) |
| Tasks | [request_analysis/tasks.md](request_analysis/tasks.md) |

## 阶段进度表

| # | 阶段 | 状态 | 评审轮次 | 产出 |
|---|---|---|---|---|
| 1 | 需求分析 | DONE | — | spec.md, tasks.md |
| 2 | 需求评审 | APPROVED | 1/3 | spec_review_v1.md（含 1 条 MUST FIX 即时修订）|
| 3 | 编码实现 | DONE | — | coding_report_v1.md（14 个文件改动）|
| 4 | 编码评审 | APPROVED | 1/2 | code_review_v1.md（2 条 SHOULD 即时 patch）|
| 5 | 测试编写 | DONE | — | test_plan.md, e2e_plan.md（10 单测 + 2 E2E）|
| 6 | 测试评审 | APPROVED | 1/2 | test_review_v1.md |
| 7 | 代码推送 | DONE | — | commit_message.md |
| 8 | CI 验证 | PASSED | — | ci_summary.md（三重门禁通过）|
| 9 | 部署验证 | PASSED | — | preview_report.md |
| 10 | 用户确认 | CONFIRMED | — | — |

## 关键指标

- **改动文件**：14（entities/auth × 3、features/auth × 6、pages/login × 1、shared × 2、app × 2）
- **新增代码**：约 360 行实现 + 200 行测试
- **新增单测**：10 条（4 store + 3 form + 2 guard + 1 page integration）
- **新增 E2E**：2 条（成功路径、失败路径）
- **AI 代码采纳率**：约 90%（Owner Agent 起草，本人按评审修订）
- **总耗时**：~4 小时（含评审循环 2 次、HITL 确认 4 次）

## 评审循环统计

| 阶段 | 上限 | 实际 | 是否回退 |
|---|---|---|---|
| Stage 2 (Plan Review) | 3 | 1 | 否 |
| Stage 4 (Code Review) | 2 | 1 | 否 |
| Stage 6 (Test Review) | 2 | 1 | 否 |

**实际跑出来评审循环都是 1 轮**——这印证了原文 §6.3 "返工大幅减少"：Skill 体系把硬约束在编码阶段就传达给 Agent，一次写对的概率显著提高。

## 经验沉淀（本期发现的 Harness 改进点）

1. ✅ **MUST FIX 即时修订机制**：Stage 2 评审发现 `httpClient` 反向依赖问题。严格按"REVISION REQUIRED → 回 Stage 1"会浪费一轮。本次改用"评审文件内直接给出修订并合入 tasks.md"——更高效。建议把这种"评审过程中可一笔修订完成的微小问题"记为 SHOULD 而非 MUST FIX，避免空跑循环。**待**反馈到 `.harness/skills/expert-reviewer/SKILL.md`。
2. ✅ **Zustand persist + status 状态机**：localStorage 持久化只存 token + user，不存 status；status 在每次 hydrate 后由 me 校验重新决定。这是非显然的设计，已沉淀到 wiki。
3. ✅ **依赖注入解决 FSD 反向依赖**：`registerTokenGetter` 模式可复用到所有"shared 层需要读上层状态"的场景。**建议**在 `coding-skill/specs/04-shared-spec.md` 新增"依赖注入模板"段落。
4. ⚠️ **未做**：401 全局拦截器、refresh token、多标签页 logout 同步、httpOnly Cookie 化——已记入 spec 风险章节，下一个 change 处理。

## 下一步建议

- `feat-401-interceptor-YYYYMMDD`：httpClient 加 401 响应拦截器，自动 clear session。
- `chore-storage-event-YYYYMMDD`：监听 `storage` 事件实现多标签页 logout 同步。
- 更新 `wiki/architecture.md` 新增「认证与会话」章节。
