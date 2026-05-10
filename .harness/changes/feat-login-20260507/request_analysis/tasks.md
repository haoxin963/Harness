# Tasks: feat-login-20260507

## T1 — entities/auth：Session 类型 + 纯 API

- **目标**：定义 Session/LoginRequest 的 Zod schema 与 `login`/`logout`/`getMe` 三个纯函数 API。
- **输入**：spec §核心场景；`shared/api/httpClient.ts`
- **输出**：
  - `src/entities/auth/model/types.ts`（`SessionSchema`、`LoginRequestSchema`、`LoginResponseSchema`）
  - `src/entities/auth/api/authApi.ts`
  - `src/entities/auth/index.ts`
- **验收**：`UserSchema` 复用自 `entities/user`；非法响应时 schema 抛 ZodError；`pnpm typecheck` 通过。
- **依赖**：—

## T2 — features/auth：sessionStore + httpClient 注入

- **目标**：用 Zustand 持有 `{ token, user, status }`；`httpClient` 自动读取 token 注入 Authorization 头。
- **输入**：T1
- **输出**：
  - `src/features/auth/model/sessionStore.ts`（持久化到 localStorage）
  - `src/features/auth/api/mutations.ts`（`useLoginMutation`、`useLogoutMutation`）
  - 改造 `src/shared/api/httpClient.ts` 让其支持 token getter 注入
- **验收**：刷新页面 token 仍存在；store 状态机：`anonymous → authenticating → authenticated/error`。
- **依赖**：T1

## T3 — features/auth：LoginForm + AuthGuard 组件

- **目标**：表单组件（受控、内置邮箱格式校验、提交防抖）+ 路由守卫。
- **输入**：T2
- **输出**：
  - `src/features/auth/ui/LoginForm.tsx`
  - `src/features/auth/ui/AuthGuard.tsx`
  - `src/features/auth/ui/UserBadge.tsx`（顶栏用户名 + 登出按钮）
  - `src/features/auth/index.ts`
- **验收**：表单以 `<form>` 提交（按 Enter 也能提交）；错误渲染用 `role="alert"`。
- **依赖**：T2

## T4 — pages/login + App.tsx 路由改造

- **目标**：新增 `/login` 路由；用 `<AuthGuard>` 包裹 `/users*`；顶栏接入 `<UserBadge>`。
- **输入**：T3
- **输出**：
  - `src/pages/login/LoginPage.tsx`
  - 修改 `src/app/App.tsx`、`src/app/index.css`
- **验收**：直访 `/users` → URL 变为 `/login?next=/users`；登录成功后回到 `next`。
- **依赖**：T3

## T5 — MSW handlers

- **目标**：mock 三个 auth 端点。
  - `POST /api/auth/login`：`alice@example.com` / `password123` → 200；其他 → 401。
  - `GET /api/auth/me`：根据请求头 token 决定 200 / 401。
  - `POST /api/auth/logout`：始终 204。
- **输入**：T1 schema
- **输出**：在 `src/shared/api/msw/handlers.ts` 追加 handler。
- **验收**：开发模式手测三种 case；单测可以拦截。
- **依赖**：T1

## T6 — 测试

- **目标**：满足 AC1 / AC2 / AC4。
- **输出**：
  - `LoginForm.test.tsx`（成功 + 失败 + 邮箱格式校验）
  - `sessionStore.test.ts`（登录写入 / 登出清除 / 持久化）
  - `AuthGuard.test.tsx`（已登录直通 / 未登录重定向）
  - `LoginPage.test.tsx`（集成）
  - `tests/e2e/login.spec.ts`（关键路径）
- **验收**：`pnpm run ci` 全绿；`numTotalTests > 0`；新增用例 ≥ 4。
- **依赖**：T4, T5

## T7 — 文档与归档

- **目标**：更新 `summary.md` 至 DELIVERED；同步契约到 `wiki/api-contracts.md`、`wiki/domain-model.md`（Session 类型）。
- **依赖**：T6
