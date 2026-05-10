# Spec: 用户修改密码 (feat-change-password-20260510)

## 背景

当前应用已具备登录和注册功能，但用户无法修改自己的密码。出于安全考虑（定期更换密码、密码泄露后修复），需要提供**修改密码**功能。登录用户可以在设置页面输入当前密码和新密码来更新自己的密码。

## 范围（In Scope）

- 新增路由 `/settings/password`，含 ChangePasswordForm 组件。
- 表单字段：
  - 当前密码（`currentPassword`）
  - 新密码（`newPassword`）
  - 确认新密码（`confirmPassword`）
- 提交后调用 `POST /api/auth/change-password`：
  - 请求体：`{ currentPassword, newPassword }`
  - 成功返回 `{ message: "Password changed successfully" }`
  - 当前密码错误返回 401 Unauthorized
- 表单校验：
  - 当前密码：必填
  - 新密码：8-128 字符
  - 确认密码：必须与新密码一致
  - 新密码不能与当前密码相同
- 成功后显示成功提示，清空表单。
- 新增 `/settings` 路由作为设置入口页（或直接使用 `/settings/password`）。
- 用户下拉菜单（UserBadge）增加"修改密码"入口链接。
- 未登录用户访问 `/settings/password` 重定向到 `/login`。
- MSW mock `POST /api/auth/change-password` 端点。
- 完整单测覆盖 + 1 条关键路径 E2E。

## 非目标（Out of Scope）

- ❌ 密码强度校验（大小写、数字、特殊字符）—— 本期只校验长度。
- ❌ 修改密码后强制登出/重新登录。
- ❌ 密码修改邮件通知。
- ❌ 忘记密码/重置密码功能。
- ❌ 密码历史记录（禁止使用近 N 次密码）。
- ❌ 国际化（文案先用中文硬编码）。
- ❌ 视觉走查 / 设计稿对齐（沿用现有极简样式）。

## 核心场景

1. **修改成功**：登录用户打开 `/settings/password` → 输入当前密码 + 新密码 + 确认密码 → 提交 → 显示成功提示 → 表单清空。
2. **当前密码错误**：输入错误的当前密码 → 提交 → 接口返回 401 → 表单下方显示 `role="alert"` 错误提示"当前密码错误"。
3. **确认密码不匹配**：新密码与确认密码不一致 → 前端阻止提交，显示错误提示。
4. **新旧密码相同**：新密码与当前密码相同 → 前端阻止提交，显示错误提示。
5. **密码长度不符**：新密码少于 8 位 → 前端阻止提交，显示错误提示。
6. **从 UserBadge 跳转**：点击用户下拉菜单的"修改密码" → 跳转 `/settings/password`。
7. **未登录访问**：未登录用户访问 `/settings/password` → 重定向到 `/login?next=/settings/password`。

## 验收标准

- AC1：`pnpm test` 通过且新增用例数 ≥ 4（成功 / 当前密码错误 / 确认不匹配 / 新旧相同）。
- AC2：`pnpm test:e2e` 通过且新增至少 1 条 E2E（"登录 → 修改密码成功 → 显示成功提示"）。
- AC3：`pnpm typecheck && pnpm lint` 退出码 0，0 warning。
- AC4：`node scripts/check-deps.mjs` 退出码 0（无 FSD 跨层违规）。
- AC5：浏览器手测：
  - `/settings/password` 可访问，表单可填写
  - 修改成功 → 显示成功提示
  - 当前密码错误 → 显示错误
  - 未登录访问 → 跳转登录
- AC6：`pnpm build` 后 bundle gzip 增长 ≤ 5KB。

## 风险与权衡

- **权衡**：修改密码后不强制重新登录，减少用户打断，但其他设备的 session 仍然有效。
  - **缓解**：本期 MVP 可接受；后续可增加"登出所有设备"选项。
- **权衡**：复用 AuthGuard 保护 `/settings/*` 路由，保持一致性。
