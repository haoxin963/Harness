# Tasks: feat-user-register-20260510

## T1 — entities/auth：Register 类型定义

- **目标**：定义 `RegisterRequestSchema` 和复用 `LoginResponseSchema` 作为注册响应，新增 `register` API 函数。
- **输入**：spec §范围；现有 `entities/auth/model/types.ts`
- **输出**：
  - 修改 `src/entities/auth/model/types.ts`（新增 `RegisterRequestSchema`）
  - 修改 `src/entities/auth/api/authApi.ts`（新增 `register` 函数）
  - 修改 `src/entities/auth/index.ts`（导出新增类型）
- **验收**：`pnpm typecheck` 通过；`RegisterRequestSchema` 包含 name/email/password 三个字段。
- **依赖**：—

## T2 — features/auth：useRegisterMutation

- **目标**：新增注册 mutation，成功后自动更新 sessionStore。
- **输入**：T1
- **输出**：
  - 修改 `src/features/auth/api/mutations.ts`（新增 `useRegisterMutation`）
- **验收**：调用 mutation 后 sessionStore 状态变为 `authenticated`。
- **依赖**：T1

## T3 — features/auth：RegisterForm 组件

- **目标**：注册表单组件（受控、前端校验、提交防抖）。
- **输入**：T2
- **输出**：
  - `src/features/auth/ui/RegisterForm.tsx`
  - `src/features/auth/ui/RegisterForm.test.tsx`
  - 修改 `src/features/auth/index.ts`（导出 RegisterForm）
- **验收**：
  - 表单以 `<form>` 提交（按 Enter 也能提交）
  - 邮箱格式错误 → 显示前端校验错误
  - 服务端 409 → 显示 `role="alert"` 错误
  - 成功 → 调用 mutation
- **依赖**：T2

## T4 — pages/register + 路由改造

- **目标**：新增 `/register` 路由页面；复用 AuthGuard 逻辑（已登录跳走）；在登录页增加注册链接。
- **输入**：T3
- **输出**：
  - `src/pages/register/RegisterPage.tsx`
  - `src/pages/register/index.ts`
  - 修改 `src/app/App.tsx`（新增路由）
  - 修改 `src/features/auth/ui/LoginForm.tsx`（增加注册链接）
- **验收**：
  - 直访 `/register` 显示注册表单
  - 已登录访问 `/register` → 跳转 `/users`
  - `/login` 有"立即注册"链接
- **依赖**：T3

## T5 — MSW handlers

- **目标**：mock `POST /api/auth/register` 端点。
  - 邮箱已存在 → 409 Conflict `{ message: "Email already registered" }`
  - 成功 → 200 + `{ token, user }`（新用户 ID 为 `u_new_xxx`，role 为 `viewer`）
- **输入**：T1 schema
- **输出**：修改 `src/shared/api/msw/handlers.ts`
- **验收**：开发模式手测两种 case；MSW 日志可见拦截。
- **依赖**：T1

## T6 — 测试

- **目标**：满足 AC1 / AC2。
- **输出**：
  - `src/features/auth/ui/RegisterForm.test.tsx`（成功 + 邮箱冲突 + 前端校验）
  - `src/pages/register/RegisterPage.test.tsx`（集成：注册 → 自动登录 → 跳转）
  - `tests/e2e/register.spec.ts`（关键路径 E2E）
- **验收**：`pnpm run ci` 全绿；新增用例 ≥ 4。
- **依赖**：T4, T5

## T7 — 文档与归档

- **目标**：更新 `summary.md` 至 DELIVERED；同步契约到 `wiki/api-contracts.md`（新增 register 端点）。
- **依赖**：T6
