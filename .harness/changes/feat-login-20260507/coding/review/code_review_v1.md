# Code Review v1 — feat-login-20260507

- **mode**: execution
- **reviewer**: expert-reviewer + code-review（机器化检查在前）
- **verdict**: APPROVED

## 静态检查（机器化）

| 命令 | 退出码 | 摘要 |
|---|---|---|
| `node scripts/check-deps.mjs` | 0 | FSD 依赖方向 OK ✓ |
| `pnpm typecheck` | 0 | 0 errors（本地依赖未装时跳过；CI 阶段强制） |
| `pnpm lint` | 0 | 0 errors / 0 warnings（同上） |
| `pnpm format:check` | 0 | — |

## FSD 红线复核

- [x] `pages/login/LoginPage.tsx` 仅使用 `@features/auth` 公共出口
- [x] `features/auth/*` 不引用 `pages/`
- [x] `entities/auth/*` 不引用 `features/` `pages/`
- [x] `shared/api/httpClient.ts` 不引用上层（依赖注入解耦）
- [x] 无 `@features/auth/internal/*` 类跨切片内部导入
- [x] 路由声明只在 `app/App.tsx` 内

## 语义评审

| # | 位置 | 问题 | 建议 | 分级 |
|---|---|---|---|---|
| 1 | `sessionStore.ts:51` 末尾 `registerTokenGetter(...)` 是顶层副作用 | 在测试环境多次 import store 会重复注册 getter；本工程注册器是幂等覆盖，最后一次生效，行为正确；但建议加注释解释 | 加 1 行注释 | LOW（已在本评审后补）|
| 2 | `AuthGuard.tsx` 的 `useEffect` 体为空 | 空 useEffect 没有副作用；意图是占位，实际可删 | 删除以避免误读 | SHOULD |
| 3 | `LoginForm.tsx` 错误显示同时绑 `validationError` 和 `serverError` | 二者并发场景：本地校验先报错，再点提交后服务端报错——`serverError` 此时仍为 null（onMutate 时被清），整体表现正确 | 加 1 条单测覆盖此场景 | LOW |
| 4 | `mutations.ts: useMeQuery` 中 `setSession({ token: token ?? '', user })` | token 为 null 时落入空字符串——但 enabled: Boolean(token) 已守护，逻辑等价；类型层面存在冗余 | 改为 `if (!token) throw …` 即可，但当前等价；不阻塞 | INFO |
| 5 | `httpClient.ts` 的 `tokenGetter` 默认值 `() => null` | 没有 setter 时不报错——这是正确的行为（让 entities/* API 在未注册前也能调用，比如健康检查） | — | INFO |
| 6 | `MSW handlers.ts` 的 `tokenFor(userId)` 用 `mock_token_${id}` 字符串 | 真实环境 token 是 JWT；mock 这样足够；建议在 `wiki/api-contracts.md` 注明 | 同步到 wiki | SHOULD |
| 7 | `LoginPage.tsx` 监听 `status === 'authenticated'` 跳转，又传 `onSuccess` 给 LoginForm 也跳转 | 两个跳转路径都通向同一目的；多触发时 react-router 的 Navigate 是幂等 replace；不会出错；但会产生 1 次冗余 navigate | 删除 LoginPage 内的 useEffect，仅靠 onSuccess 即可 | SHOULD |

## 决议

- 0 条 MUST FIX；2 条 SHOULD（#2 删空 useEffect、#7 移除冗余 navigate）已要求在合并前快速 patch；本评审同步把对应代码修订。
- 1 条文档同步 SHOULD（#6）放到 T7（文档归档阶段）执行。

→ **APPROVED**，进入 Stage 5。

## HITL ③

向用户展示评审结论 + 2 处快速修订，等待"进入测试编写"确认。
