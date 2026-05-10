# E2E Plan — feat-login-20260507

## 路径选择原则

只覆盖**用户可见的关键路径**。其他细节由单测托底。

## 路径

### 1. 未登录 → 登录 → 受保护页（happy path）

```
访客 (未登录) ─→ /users
              └→ AuthGuard 检测无 token → Navigate /login?next=%2Fusers
              ─→ 表单输入 alice@example.com / password123
              ─→ 提交
              └→ POST /api/auth/login → 200 → setSession → navigate('/users')
              ─→ /users 页面，AuthGuard 透传，看到 "Alice Wang"
```

断言：
- URL 链路 `/users` → `/login?next=%2Fusers` → `/users`
- 最终页面包含 "Alice Wang"

### 2. 登录失败（unhappy path）

```
/login ─→ alice@example.com / wrongPass1 ─→ 提交
       └→ POST /api/auth/login → 401 → setError
       ─→ 显示 role="alert"，URL 仍在 /login
```

断言：
- `role="alert"` 元素可见
- URL 不变

## 不在 E2E 覆盖（由单测托底）

- 邮箱格式校验（已在 `LoginForm.test.tsx`）
- 多次 setSession 的 store 状态变迁（已在 `sessionStore.test.ts`）
- AuthGuard 在 status="error" 时的重定向（已在 `AuthGuard.test.tsx`）
- 登出按钮（next change 单独覆盖；本期手测）

## 失败排查

```bash
pnpm test:e2e:ui             # UI 模式重放
ls playwright-report/        # 失败时含 trace.zip + 截图
```
