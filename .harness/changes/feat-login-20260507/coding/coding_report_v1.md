# Coding Report v1 — feat-login-20260507

## 改动文件清单

| 路径 | 类型 | 行数 | 备注 |
|---|---|---|---|
| `src/entities/auth/model/types.ts` | 新增 | 17 | LoginRequestSchema / SessionSchema / LoginResponseSchema |
| `src/entities/auth/api/authApi.ts` | 新增 | 22 | login / logout / getMe 三个纯函数 |
| `src/entities/auth/index.ts` | 新增 | 3 | 公共出口 |
| `src/features/auth/model/sessionStore.ts` | 新增 | 51 | Zustand 5 + persist；status 状态机 |
| `src/features/auth/api/mutations.ts` | 新增 | 64 | useLoginMutation / useLogoutMutation / useMeQuery |
| `src/features/auth/ui/LoginForm.tsx` | 新增 | 71 | 受控表单 + 客户端 Zod 校验 |
| `src/features/auth/ui/AuthGuard.tsx` | 新增 | 30 | 路由守卫 + 占位渲染 |
| `src/features/auth/ui/UserBadge.tsx` | 新增 | 28 | 顶栏用户名 + 登出 |
| `src/features/auth/index.ts` | 新增 | 5 | 公共出口 |
| `src/pages/login/LoginPage.tsx` | 新增 | 22 | 路由容器 |
| `src/shared/api/httpClient.ts` | 修改 | +14 / -1 | 新增 `registerTokenGetter` 注入点 |
| `src/shared/api/msw/handlers.ts` | 修改 | +37 / -0 | 新增 3 个 auth handlers |
| `src/app/App.tsx` | 修改 | +20 / -3 | /login 路由 + AuthGuard 包裹 + UserBadge |
| `src/app/index.css` | 修改 | +18 / -0 | login-form / user-badge 样式 |

新增 ~360 行，修改 ~89 行。

## 关键决策

### 1. 依赖注入解决 FSD 反向依赖（响应评审 MUST FIX）
`shared/api/httpClient.ts` 暴露 `registerTokenGetter(getter)`，而不是直接 `import { useSessionStore }`。
`features/auth/model/sessionStore.ts` 在模块加载时调用 `registerTokenGetter(() => useSessionStore.getState().token)`。
这样 shared 层永远不知道 features 的存在；`check-deps` 通过验证。

### 2. Zustand 持久化只存 token + user，不存 status
`partialize: (s) => ({ token: s.token, user: s.user })`——`status` / `error` 在每次 hydrate 时回到初始 `'anonymous'`，由 `useMeQuery` 重新校验后再切到 `'authenticated'`。
这避免了"localStorage 里残留 authenticated 状态但 token 实际已过期"的不一致。

### 3. 防闪烁策略
`AuthGuard` 在 `token != null && status in ['anonymous','authenticating'] && meQuery.isPending` 时返回 `null`（占位）。
- 没 token → 立刻跳 `/login`，不闪。
- 有 token 但还没 me 校验完 → 占位空白，避免内容闪现。
- me 校验失败 → store.clear() → 重渲染 → 跳 `/login`。

### 4. `next` 参数 URL 编码
跳转 `/login?next=${encodeURIComponent(...)}`，保留查询字符串部分（如 `/users?q=alice`），登录成功后 `searchParams.get('next')` 自动解码。
`LoginPage` 默认 `next = '/users'`，避免直接打开 `/login` 时 `next` 为 null。

### 5. 客户端校验 + 服务端校验双层
LoginForm 用 `LoginRequestSchema.safeParse` 做即时校验（邮箱格式 / 密码 ≥ 8 位），失败时不发请求。
但服务端（mock）依然校验账号 / 密码——客户端校验只是 UX，绝不替代服务端校验。

## 已知限制

- localStorage 存 token 受 XSS 影响。生产前必须改 httpOnly Cookie + CSRF token。已在 spec 风险章节记录，不在本 change 修复。
- 没有 401 响应自动登出拦截器：401 时 store 不会自动 clear。当前由 `useMeQuery` 在 query function 抛错时清。后续 change 加 `httpClient` 全局拦截器。
- 没有 refresh token；token 过期需要用户手动重登录。
- 多标签页之间的 logout 不会自动同步（缺 `storage` 事件监听）；本期不做。

## 验证

```bash
node scripts/check-deps.mjs   # ✓ FSD dependency direction OK
# pnpm typecheck              # 需要本地装依赖；CI 阶段会跑
```
