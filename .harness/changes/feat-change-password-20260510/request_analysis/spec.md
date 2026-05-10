# Spec: 用户修改密码 (feat-change-password-20260510)

## 背景

当前应用已支持登录、注册和登录态保护，但登录用户缺少自助修改密码入口。该能力用于用户在密码泄露、定期轮换密码或主动提升账号安全时，能够在不退出当前会话的情况下完成密码更新。

## 范围（In Scope）

- 新增登录用户可访问的 `/settings/password` 修改密码页面。
- 页面包含修改密码表单，字段为：
  - 当前密码 `currentPassword`
  - 新密码 `newPassword`
  - 确认新密码 `confirmPassword`
- 表单提交调用 `POST /api/auth/change-password`，请求体为 `{ currentPassword, newPassword }`。
- API 成功响应 `{ message: "密码修改成功" }`，当前密码错误时返回 401。
- 前端校验：
  - 当前密码必填。
  - 新密码长度 8-128 字符。
  - 确认新密码必须与新密码一致。
  - 新密码不能与当前密码相同。
- 成功后显示成功提示，并清空表单。
- `UserBadge` 增加“修改密码”入口，跳转到 `/settings/password`。
- 未登录用户访问 `/settings/password` 时重定向到 `/login?next=/settings/password`。
- MSW 增加 `POST /api/auth/change-password` mock。
- 增加单元测试与 E2E 覆盖关键路径。

## 非目标（Out of Scope）

- 不做密码强度策略（大小写、数字、特殊字符）校验。
- 不做修改密码后强制登出或重新登录。
- 不做邮件、短信或站内信通知。
- 不做忘记密码、重置密码或密码历史功能。
- 不新增国际化体系，文案沿用当前中文硬编码风格。
- 不重构认证、路由、样式系统或全局导航结构。

## 核心场景

1. 登录用户从 `UserBadge` 点击“修改密码”，进入 `/settings/password`。
2. 用户输入正确当前密码、新密码和确认密码，提交后看到成功提示，三个密码字段被清空。
3. 用户输入错误当前密码，接口返回 401，表单显示 `role="alert"` 错误提示“当前密码错误”。
4. 用户输入不一致的确认密码，前端阻止提交并显示校验错误。
5. 用户输入与当前密码相同的新密码，前端阻止提交并显示校验错误。
6. 用户输入长度不符合要求的新密码，前端阻止提交并显示校验错误。
7. 未登录用户直访 `/settings/password`，被 `AuthGuard` 重定向到登录页并保留 `next` 参数。

## 验收标准

- AC1：`src/entities/auth/model/types.ts` 存在 `ChangePasswordRequestSchema` 和 `ChangePasswordResponseSchema`，外部响应进入应用前经过 Zod 校验。
- AC2：`src/entities/auth/api/authApi.ts` 提供 `changePassword`，请求路径为 `/api/auth/change-password`。
- AC3：`src/features/auth/api/mutations.ts` 提供 `useChangePasswordMutation`，使用 TanStack Query mutation。
- AC4：`src/features/auth/ui/ChangePasswordForm.tsx` 完成四类前端校验：必填、长度、确认密码一致、新旧密码不同。
- AC5：`src/app/App.tsx` 注册受保护的 `/settings/password` 路由；未登录访问跳转 `/login?next=/settings/password`。
- AC6：`src/features/auth/ui/UserBadge.tsx` 有“修改密码”链接。
- AC7：`src/shared/api/msw/handlers.ts` mock 成功与 401 当前密码错误场景。
- AC8：`pnpm run ci` 退出码为 0，Vitest `numTotalTests > 0` 且 `numFailedTests == 0`。
- AC9：`pnpm test:e2e` 退出码为 0，Playwright 全部通过，覆盖修改密码成功、当前密码错误、入口跳转和未登录跳转。
- AC10：`node scripts/check-deps.mjs` 退出码为 0，无 FSD 依赖方向违规。

## 风险与权衡

- 修改密码后不强制重新登录会降低安全闭环强度，但能避免打断当前会话；本期作为 MVP 接受。
- 密码强度只校验长度，策略简单且与当前需求一致；复杂策略后续由独立 change 承接。
- 当前功能复用既有 AuthGuard、TanStack Query 和 MSW 体系，避免引入新的状态管理或网络层。
