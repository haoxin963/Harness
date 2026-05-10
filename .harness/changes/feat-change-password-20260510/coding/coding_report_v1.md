# Coding Report v1

## Scope

本轮按重新创建后的 `feat-change-password-20260510` 流程复核修改密码功能。源码实现已存在于当前工作树，本阶段未制造无意义源码 diff；以下列出实现文件与核对结果。

## Implemented Files

- `/Users/haoxin/Documents/project/Harness/src/entities/auth/model/types.ts`
  - `ChangePasswordRequestSchema`
  - `ChangePasswordResponseSchema`
  - `ChangePasswordRequest`
  - `ChangePasswordResponse`
- `/Users/haoxin/Documents/project/Harness/src/entities/auth/api/authApi.ts`
  - `changePassword(req)` 调用 `POST /api/auth/change-password`
  - 响应通过 `ChangePasswordResponseSchema.parse`
- `/Users/haoxin/Documents/project/Harness/src/entities/auth/index.ts`
  - 导出 `changePassword`、schema 与类型
- `/Users/haoxin/Documents/project/Harness/src/features/auth/api/mutations.ts`
  - `useChangePasswordMutation`
- `/Users/haoxin/Documents/project/Harness/src/features/auth/ui/ChangePasswordForm.tsx`
  - 当前密码、新密码、确认新密码表单
  - 客户端校验、服务端错误展示、成功提示与清空表单
- `/Users/haoxin/Documents/project/Harness/src/features/auth/ui/UserBadge.tsx`
  - “修改密码”链接
- `/Users/haoxin/Documents/project/Harness/src/pages/settings/ChangePasswordPage.tsx`
  - 设置页容器
- `/Users/haoxin/Documents/project/Harness/src/pages/settings/index.ts`
  - 页面出口
- `/Users/haoxin/Documents/project/Harness/src/app/App.tsx`
  - `/settings/password` 受保护路由
- `/Users/haoxin/Documents/project/Harness/src/shared/api/msw/handlers.ts`
  - `POST /api/auth/change-password` mock

## Public Exports

- `@entities/auth`: `changePassword`、`ChangePasswordRequestSchema`、`ChangePasswordResponseSchema`、相关类型。
- `@features/auth`: `ChangePasswordForm`、`useChangePasswordMutation`。
- `@pages/settings`: `ChangePasswordPage`。

## Key Decisions

- 复用 `AuthGuard` 保护 `/settings/password`，保持与 `/users` 等登录态页面一致。
- 修改密码作为 auth feature 的用户行为，UI 与 mutation 放在 `features/auth`。
- API 契约放在 `entities/auth`，响应进入应用前使用 Zod 校验。
- 服务端状态更新通过 TanStack Query `useMutation`，不在组件中手写 `fetch` 或 `useEffect`。
- 本期不强制登出、不做复杂密码强度策略，保持 spec 范围收敛。

## Verification

- `pnpm typecheck`: exit code 0

## Known Limits

- 本阶段为恢复中断流程后的实现复核，不声称完成 TDD 红绿循环；行为验证由现有单测与 E2E 重新执行证明。
