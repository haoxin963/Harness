# Tasks: feat-change-password-20260510

## T1 — entities/auth 修改密码契约

- **目标**：定义修改密码请求/响应 schema 与 API 封装。
- **输入**：`spec.md` 范围与验收标准；现有 `src/entities/auth/model/types.ts`、`src/entities/auth/api/authApi.ts`。
- **输出**：
  - `src/entities/auth/model/types.ts`：新增 `ChangePasswordRequestSchema`、`ChangePasswordResponseSchema` 及类型。
  - `src/entities/auth/api/authApi.ts`：新增 `changePassword(req)`。
  - `src/entities/auth/index.ts`：通过公共出口导出新增 API、类型和 schema。
- **验收**：`pnpm typecheck` 通过；响应数据通过 `ChangePasswordResponseSchema.parse` 校验。
- **依赖**：无。

## T2 — features/auth mutation

- **目标**：为 UI 提供修改密码 mutation。
- **输入**：T1 的 `changePassword` 与 `ChangePasswordRequest`。
- **输出**：
  - `src/features/auth/api/mutations.ts`：新增 `useChangePasswordMutation`。
  - `src/features/auth/index.ts`：导出 `useChangePasswordMutation`。
- **验收**：mutation 调用 `changePassword`；不使用 `useEffect` 自行 fetch。
- **依赖**：T1。

## T3 — ChangePasswordForm 组件

- **目标**：实现修改密码表单与用户可见反馈。
- **输入**：T2 的 mutation；T1 的请求 schema。
- **输出**：
  - `src/features/auth/ui/ChangePasswordForm.tsx`
  - `src/features/auth/index.ts`：导出 `ChangePasswordForm`
- **验收**：
  - 表单使用 `<form>` 提交。
  - 输入有可访问 label。
  - 确认密码不匹配时前端阻止提交并显示错误。
  - 新旧密码相同时前端阻止提交并显示错误。
  - 服务端 401 时显示 `role="alert"` 错误。
  - 成功时显示 `role="status"` 成功提示并清空表单。
- **依赖**：T2。

## T4 — settings 页面与路由入口

- **目标**：新增修改密码页面、受保护路由和 UserBadge 入口。
- **输入**：T3 的 `ChangePasswordForm`；现有 `AuthGuard` 与路由结构。
- **输出**：
  - `src/pages/settings/ChangePasswordPage.tsx`
  - `src/pages/settings/index.ts`
  - `src/app/App.tsx`：注册 `/settings/password` 受保护路由。
  - `src/features/auth/ui/UserBadge.tsx`：新增“修改密码”链接。
- **验收**：
  - 登录用户访问 `/settings/password` 看到修改密码表单。
  - 未登录用户访问 `/settings/password` 跳转 `/login?next=/settings/password`。
  - UserBadge 中存在可点击的“修改密码”链接。
- **依赖**：T3。

## T5 — MSW mock

- **目标**：提供修改密码接口 mock，支持成功与当前密码错误。
- **输入**：T1 请求契约；现有 `src/shared/api/msw/handlers.ts`。
- **输出**：
  - `src/shared/api/msw/handlers.ts`：新增 `POST /api/auth/change-password`。
- **验收**：
  - 当前密码为错误值时返回 401 与错误 message。
  - 其他合法输入返回 `{ message: "Password changed successfully" }`。
- **依赖**：T1。

## T6 — 单元测试与集成测试

- **目标**：覆盖修改密码组件和页面关键行为。
- **输入**：T3-T5 实现；测试工具 `renderWithProviders` 与 MSW。
- **输出**：
  - `src/features/auth/ui/ChangePasswordForm.test.tsx`
  - 如需页面集成测试，放在 `src/pages/settings/ChangePasswordPage.test.tsx`。
- **验收**：
  - 至少覆盖成功、当前密码错误、确认密码不匹配、新旧密码相同、长度错误。
  - 测试使用 Testing Library 用户视角断言。
  - 网络 mock 走 MSW，不使用全局 `vi.mock` 替换网络层。
- **依赖**：T3-T5。

## T7 — E2E 测试

- **目标**：覆盖浏览器真实路径。
- **输入**：T4-T5 实现；现有 Playwright 配置。
- **输出**：
  - `tests/e2e/change-password.spec.ts`
- **验收**：
  - 覆盖登录用户修改成功。
  - 覆盖当前密码错误。
  - 覆盖 UserBadge 跳转。
  - 覆盖未登录访问跳转登录页。
  - `pnpm test:e2e` 通过。
- **依赖**：T4-T5。

## T8 — 验证与归档

- **目标**：完成质量门禁并补齐阶段产物。
- **输入**：T1-T7。
- **输出**：
  - `coding/coding_report_v1.md`
  - `coding/review/code_review_v1.md`
  - `unit_test/test_plan.md`
  - `unit_test/review/test_review_v1.md`
  - `ci_result/ci_summary.md`
  - `e2e_test/e2e_summary.md`
  - `deployment/preview_report.md`
- **验收**：
  - `node scripts/check-deps.mjs` 通过。
  - `pnpm run ci` 通过。
  - `pnpm test:e2e` 通过。
  - `summary.md` 阶段状态与实际产物一致。
- **依赖**：T1-T7。
