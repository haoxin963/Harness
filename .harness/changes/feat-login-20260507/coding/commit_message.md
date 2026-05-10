# Commit Message Draft (Stage 7)

```
feat(auth): add login page and route guard

- entities/auth: Session/LoginRequest schemas + login/logout/getMe APIs
- features/auth: Zustand sessionStore (persist), LoginForm, AuthGuard, UserBadge
- pages/login: LoginPage with ?next= redirect
- shared/api/httpClient: registerTokenGetter for FSD-safe token injection
- shared/api/msw: mock /api/auth/{login,logout,me}
- app: wrap protected routes with AuthGuard, render UserBadge in header

Tests:
- 4 sessionStore + 3 LoginForm + 2 AuthGuard + 1 LoginPage = 10 unit tests
- 2 E2E paths (success / failure)

Mock account: alice@example.com / password123

Change: feat-login-20260507
```

## 审计要点

- commit footer 必须含 `Change: feat-login-20260507`，便于回溯。
- 在真实工程中此 commit message 由 Owner Agent 草拟，由开发者最终确认（Conventional Commits 风格）。
- **不**在同一 commit 中混入超出 spec 范围的"顺手优化"——本次新增的 14 个文件全部对应 7 个 task。
