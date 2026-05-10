# Test Plan — feat-login-20260507

## 改动驱动覆盖映射

| 改动文件 | 测试文件 | 用例数 | 覆盖点 |
|---|---|---|---|
| `features/auth/model/sessionStore.ts` | `sessionStore.test.ts` | 4 | 初始 / setSession / clear / setError |
| `features/auth/ui/LoginForm.tsx` | `LoginForm.test.tsx` | 3 | 成功 / 服务端错误 / 客户端校验 |
| `features/auth/ui/AuthGuard.tsx` | `AuthGuard.test.tsx` | 2 | 未登录重定向 / 已登录透传 |
| `pages/login/LoginPage.tsx` | `LoginPage.test.tsx` | 1 | 集成：成功后跳 `next` |
| `entities/auth/api/authApi.ts` | （间接覆盖）| — | 由 LoginForm / AuthGuard 通过 MSW 间接验证 |

合计 **10 条单测用例**，全部经由 MSW 拦截真实网络。

## E2E（`tests/e2e/login.spec.ts`）

| 路径 | 断言 |
|---|---|
| 未登录 → 跳 `/login?next=%2Fusers` → 登录成功 → 看到 Alice Wang | URL + 文本 + 按钮 |
| 登录失败 → 显示 alert 不跳转 | role=alert + URL 不变 |

## 验证命令

```bash
pnpm test                 # 期望：≥ 15 用例（旧 5 + 新 10）全绿
pnpm test:e2e             # 期望：≥ 5 条（旧 3 + 新 2）全绿
```

## 反模式审计（自查）

- [x] 没有 `vi.mock('zustand')` 之类全局 mock
- [x] 网络全部走 MSW
- [x] 所有断言都用 `getByRole` / `getByLabel` / `findByText`
- [x] 测试间通过 `beforeEach` 清 store + localStorage 保证独立
