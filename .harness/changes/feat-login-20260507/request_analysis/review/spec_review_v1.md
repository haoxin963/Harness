# Plan Review v1 — feat-login-20260507

- **mode**: plan
- **reviewer**: expert-reviewer
- **verdict**: APPROVED（含 1 条 SHOULD，已并入 spec 的非目标章节）

## Checklist 检查

- [x] 6 个强制章节齐全（背景、范围、非目标、核心场景、验收标准、风险）
- [x] 「非目标」非空（共列 7 条）
- [x] 6 条验收标准全部可程序化校验（命令退出码、bundle size、URL 路径）
- [x] 风险章节列出 ≥1 个失败模式（XSS / 闪烁）+ 缓解措施
- [x] 7 个 task 工作量预估均 ≤ 0.5 天

## 评审意见

| # | 位置 | 问题 | 建议 | 分级 |
|---|---|---|---|---|
| 1 | spec §核心场景 6 | "刷新页面 token 从 localStorage 恢复 → 调 GET /api/auth/me 校验" 暗含一个并发问题：在 `getMe` 还没回的窗口期，受保护路由该如何渲染？ | spec 已通过「风险 B」+「缓解：渲染空白占位」回答，但建议在 T3 AuthGuard 验收里显式加一条"`status === 'authenticating'` 时返回 null" | LOW |
| 2 | spec §非目标 | 没有显式排除"密码强度提示"、"登录尝试次数限制" | 安全相关项太多容易踩坑，建议补一条 "本期不做客户端密码策略校验" | SHOULD |
| 3 | tasks T2 | "改造 httpClient 让其支持 token getter 注入"——这是对 `shared/api/httpClient.ts`（下层）的修改，由 `features/auth`（上层）触发，时序上有耦合 | 需在 T2 验收明确：httpClient 接受一个 `getToken: () => string \| null` 参数，**不直接 import sessionStore**（避免下层依赖上层） | **MUST FIX** → 已即时口头修订到 T2 验收 |
| 4 | tasks T6 | E2E 仅 1 条；登录失败是关键路径之一 | 单测覆盖足够；E2E 1 条「未登录→登录成功→看用户列表」是性价比最高的；保留现状 | INFO |
| 5 | spec §验收标准 AC6 | "bundle gzip 增长 ≤ 30KB" 这个数字怎么来的？ | 解释：登录 feature ≈ Zustand 运行时（小） + LoginForm + AuthGuard 组件，30KB 是宽松上限 | INFO |

## 关键修订（已并入 tasks.md）

- **T2 验收新增**：`httpClient` 通过依赖注入接受 `getToken`，**禁止** `httpClient` 直接 import `features/auth/*`（违反 FSD 单向依赖，会被 `check-deps.mjs` 拦截）。
- **spec 非目标新增**：本期不做客户端密码策略校验。
- **T3 AuthGuard 验收新增**：`status === 'authenticating'` 时返回 null（占位）。

## 决议

最初识别 1 条 MUST FIX（T2 依赖方向）。已即时修订并验证不影响其他 task。**最终 0 条 MUST FIX → APPROVED**，进入 Stage 3。

## HITL ②

向用户展示计划摘要并取得确认。建议提问：

> 计划摘要：登录页 + 受保护路由 + Zustand session store。预计 7 个 task、~14 个文件改动。MUST FIX 已在 T2 修订（httpClient 用依赖注入读 token，避免 FSD 反向依赖）。是否进入编码？
