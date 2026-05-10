# Tasks: feat-change-password-20260510

## T1 — entities/auth：ChangePassword 类型定义

- **目标**：定义 `ChangePasswordRequestSchema` 和 `ChangePasswordResponseSchema`，新增 `changePassword` API 函数。
- **输入**：spec §范围；现有 `entities/auth/model/types.ts`
- **输出**：
  - 修改 `src/entities/auth/model/types.ts`（新增 schemas）
  - 修改 `src/entities/auth/api/authApi.ts`（新增 `changePassword` 函数）
  - 修改 `src/entities/auth/index.ts`（导出新增类型）
- **验收**：`pnpm typecheck` 通过；schemas 包含正确字段。
- **依赖**：—

## T2 — features/auth：useChangePasswordMutation

- **目标**：新增修改密码 mutation。
- **输入**：T1
- **输出**：
  - 修改 `src/features/auth/api/mutations.ts`（新增 `useChangePasswordMutation`）
  - 修改 `src/features/auth/index.ts`（导出）
- **验收**：调用 mutation 后返回成功消息。
- **依赖**：T1

## T3 — features/auth：ChangePasswordForm 组件

- **目标**：修改密码表单组件（受控、前端校验）。
- **输入**：T2
- **输出**：
  - `src/features/auth/ui/ChangePasswordForm.tsx`
  - `src/features/auth/ui/ChangePasswordForm.test.tsx`
  - 修改 `src/features/auth/index.ts`（导出 ChangePasswordForm）
- **验收**：
  - 表单以 `<form>` 提交
  - 确认密码不匹配 → 显示前端校验错误
  - 新旧密码相同 → 显示前端校验错误
  - 服务端 401 → 显示 `role="alert"` 错误
  - 成功 → 显示成功提示，清空表单
- **依赖**：T2

## T4 — pages/settings + 路由改造

- **目标**：新增 `/settings/password` 路由页面；使用 AuthGuard 保护（未登录跳走）；在 UserBadge 增加修改密码链接。
- **输入**：T3
- **输出**：
  - `src/pages/settings/ChangePasswordPage.tsx`
  - `src/pages/settings/index.ts`
  - 修改 `src/app/App.tsx`（新增路由）
  - 修改 `src/features/auth/ui/UserBadge.tsx`（增加修改密码链接）
- **验收**：
  - 直访 `/settings/password` 显示修改密码表单
  - 未登录访问 `/settings/password` → 跳转 `/login?next=...`
  - UserBadge 有"修改密码"链接
- **依赖**：T3

## T5 — MSW handlers

- **目标**：mock `POST /api/auth/change-password` 端点。
  - 当前密码错误 → 401 Unauthorized `{ message: "Current password is incorrect" }`
  - 成功 → 200 + `{ message: "Password changed successfully" }`
- **输入**：T1 schema
- **输出**：修改 `src/shared/api/msw/handlers.ts`
- **验收**：开发模式手测两种 case；MSW 日志可见拦截。
- **依赖**：T1

## T6 — 测试

- **目标**：满足 AC1 / AC2。
- **输出**：
  - `src/features/auth/ui/ChangePasswordForm.test.tsx`（成功 + 当前密码错误 + 确认不匹配 + 新旧相同）
  - `src/pages/settings/ChangePasswordPage.test.tsx`（集成：登录 → 修改成功）
  - `tests/e2e/change-password.spec.ts`（关键路径 E2E）
- **验收**：`pnpm run ci` 全绿；新增用例 ≥ 4。
- **依赖**：T4, T5

## T7 — 文档与归档

- **目标**：更新 `summary.md` 至 DELIVERED。
- **依赖**：T6
