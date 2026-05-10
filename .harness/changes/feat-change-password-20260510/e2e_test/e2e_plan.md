# E2E Plan

## Core Paths

- 登录用户从 UserBadge 进入修改密码页，提交正确当前密码后看到成功提示。
- 登录用户提交错误当前密码后看到错误提示。
- 登录用户点击 UserBadge 的“修改密码”链接后 URL 变为 `/settings/password`。
- 未登录用户直访 `/settings/password` 后跳转到 `/login`。

## Test File

- `/Users/haoxin/Documents/project/Harness/tests/e2e/change-password.spec.ts`

## Selector Rules

- 优先使用 `getByRole`、`getByLabel`。
- 不使用 XPath 或复杂 CSS 选择器。
