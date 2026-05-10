# Spec: 登录页面 (feat-login-20260507)

## 背景

当前应用的 `/users` 路由对所有访客无条件开放，违反基本安全模型。本次需求新增**邮箱 + 密码登录**入口，并把已有的 `/users` 改造为受保护路由——未登录访问时自动重定向到 `/login`。这是后续"角色权限管理"、"操作审计"等需求的前置依赖。

## 范围（In Scope）

- 新增路由 `/login`，含 LoginForm（邮箱 + 密码 + 提交按钮）。
- 提交后调用 `POST /api/auth/login`，成功取回 `{ token, user }`。
- 登录态由 Zustand store 持有，token 持久化到 `localStorage`（key 固定）。
- 路由守卫 `<AuthGuard>`：未登录访问 `/users*` → 跳转 `/login?next=/users...`；已登录访问 `/login` → 跳转 `next` 或 `/users`。
- 应用顶栏显示当前用户名 + "登出"按钮（仅登录后渲染）。
- httpClient 自动注入 `Authorization: Bearer <token>` 头部。
- MSW mock 三个端点：`POST /api/auth/login`、`POST /api/auth/logout`、`GET /api/auth/me`。
- 完整覆盖单测（form / store / guard）+ 1 条关键路径 E2E。

## 非目标（Out of Scope）

- ❌ 注册 / 忘记密码 / 第三方登录（OAuth、SSO）。
- ❌ 多因素认证（MFA）。
- ❌ 角色 / 权限拦截（仅做登录态拦截，不区分 admin/editor/viewer 可见范围）。
- ❌ refresh token 自动续期（本期 token 过期直接跳回 `/login`，由 401 拦截器处理）。
- ❌ "记住我" 选项 / 登录历史。
- ❌ 国际化（文案先用中文硬编码）。
- ❌ 视觉走查 / 设计稿对齐（本期使用与 user-list 一致的极简样式）。

## 核心场景

1. **未登录访问受保护页**：访客打开 `/users` → 立刻重定向到 `/login?next=/users`，URL 切换 < 100ms。
2. **登录成功**：在 `/login` 输入合法邮箱 + 密码（mock 接受 `alice@example.com` / `password123`）→ 提交 → 跳转回 `next`（默认 `/users`）→ 顶栏显示 "Alice Wang" + 登出。
3. **登录失败**：邮箱密码错 → 接口返回 401 → 表单下方显示 `role="alert"` 错误提示，输入框保留。
4. **已登录访问 `/login`**：自动跳走，不显示登录表单。
5. **登出**：点顶栏"登出" → 清 store + localStorage → 跳 `/login`。
6. **刷新页面**：登录后刷新，token 从 localStorage 恢复 → 调 `GET /api/auth/me` 校验 → 校验通过则保持登录态，校验失败（401）则清状态跳 `/login`。

## 验收标准

- AC1：`pnpm test` 通过且新增用例数 ≥ 4（form 提交 happy / 失败、store 登录登出、guard 重定向）。
- AC2：`pnpm test:e2e` 通过且新增至少 1 条 E2E（"未登录 → 登录成功 → 看到用户列表"）。
- AC3：`pnpm typecheck && pnpm lint` 退出码 0，0 warning。
- AC4：`node scripts/check-deps.mjs` 退出码 0（无 FSD 跨层违规）。
- AC5：浏览器手测：`/users` 直访 → 跳 `/login`；登录 → 回 `/users`；刷新仍登录；登出 → 跳 `/login`。
- AC6：`pnpm build` 后 bundle gzip 增长 ≤ 30KB（相对上一个 baseline 31KB）。

## 风险与权衡

- **风险 A**：localStorage 存 token 暴露 XSS 风险。
  - **缓解**：本期只实现最小可用登录。生产部署前需切到 httpOnly Cookie + CSRF 防御；已在 `.harness/wiki/architecture.md` 待办列表加一条。
- **风险 B**：刷新页面瞬间会闪烁"未登录"状态再恢复。
  - **缓解**：`AuthGuard` 在 `getMe` 未结束前渲染空白占位，避免内容闪现；接受首屏 100-300ms 的占位时间。
- **权衡**：选择 Zustand 而非 React Context 持有 session，是因为 store 需要被 httpClient（非 React 调用）读取，Context 做不到。
- **权衡**：未做 refresh token，是因为本期主要目的是把 Harness 流程跑通；refresh token 涉及拦截器并发去重等复杂度，单独 change 处理。
