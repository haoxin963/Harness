# Coding Report: feat-user-register-20260510

| 字段 | 值 |
|---|---|
| 版本 | v1 |
| 日期 | 2026-05-10 |
| Tasks 完成 | T1-T5 (T6/T7 待后续阶段) |

## 文件变更清单

| 文件 | 操作 | 说明 |
|---|---|---|
| `src/entities/auth/model/types.ts` | 修改 | 新增 `RegisterRequestSchema` |
| `src/entities/auth/api/authApi.ts` | 修改 | 新增 `register` 函数 |
| `src/entities/auth/index.ts` | 修改 | 导出新增类型和函数 |
| `src/features/auth/api/mutations.ts` | 修改 | 新增 `useRegisterMutation` |
| `src/features/auth/ui/RegisterForm.tsx` | **新增** | 注册表单组件 |
| `src/features/auth/ui/LoginForm.tsx` | 修改 | 添加"立即注册"链接 |
| `src/features/auth/index.ts` | 修改 | 导出 `RegisterForm` 和 `useRegisterMutation` |
| `src/pages/register/RegisterPage.tsx` | **新增** | 注册页面 |
| `src/pages/register/index.ts` | **新增** | 页面导出 |
| `src/app/App.tsx` | 修改 | 新增 `/register` 路由 |
| `src/shared/api/msw/handlers.ts` | 修改 | 新增 `POST /api/auth/register` handler |

**总计**：11 个文件（3 新增 + 8 修改）

## 验证结果

| 检查项 | 结果 |
|---|---|
| `pnpm typecheck` | ✅ 通过 |
| `pnpm lint` | ✅ 通过 (0 warning) |
| `node scripts/check-deps.mjs` | ✅ FSD dependency direction OK |

## 实现要点

1. **RegisterRequestSchema**：包含 `name`、`email`、`password` 三个字段，校验规则与 spec 一致
2. **useRegisterMutation**：结构与 `useLoginMutation` 保持一致，成功后自动更新 sessionStore
3. **RegisterForm**：受控表单，前端 Zod 校验 + 服务端错误显示（`role="alert"`）
4. **RegisterPage**：已登录用户访问时通过检查 `status === 'authenticated'` 直接 Navigate
5. **MSW handler**：邮箱重复返回 409，成功创建新用户（role 默认 `viewer`）并返回 token

## 与 spec 偏差

无偏差。
