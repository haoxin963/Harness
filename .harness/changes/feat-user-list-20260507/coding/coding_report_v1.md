# Coding Report v1 — feat-user-list-20260507

## 改动文件

| 路径 | 行数 | 类型 |
|---|---|---|
| `src/entities/user/model/types.ts` | 24 | 新增 |
| `src/entities/user/api/userApi.ts` | 32 | 新增 |
| `src/entities/user/index.ts` | 3 | 新增 |
| `src/shared/api/httpClient.ts` | 28 | 新增 |
| `src/shared/api/msw/handlers.ts` | 33 | 新增 |
| `src/shared/api/msw/browser.ts` | 4 | 新增 |
| `src/shared/api/msw/server.ts` | 4 | 新增 |
| `src/features/user-management/api/queries.ts` | 24 | 新增 |
| `src/features/user-management/ui/UserTable.tsx` | 38 | 新增 |
| `src/features/user-management/index.ts` | 2 | 新增 |
| `src/pages/user-list/UserListPage.tsx` | 33 | 新增 |
| `src/pages/user-detail/UserDetailPage.tsx` | 22 | 新增 |
| `src/app/App.tsx` | 36 | 新增 |
| `src/app/index.css` | 30 | 新增 |
| `src/main.tsx` | 22 | 新增 |

合计 ~340 行新增。

## 关键决策

1. **MSW handlers 与 entity Zod schema 共用**：handlers 返回的对象在 dev/test 都被 entity 层重新 `parse`，确保契约漂移立刻被捕获。
2. **TanStack Query 的 retry 设为 1**：避免 dev 时长时间报错；test 中由 `renderWithProviders` 进一步关掉 retry。
3. **不引入 axios**：原生 fetch + 自定义 `HttpError` 已满足，少一个依赖。
4. **路由保持极简**：未引入 lazy / Suspense，等需求量上来再做代码分割。

## 已知限制

- 搜索是纯前端（依赖 MSW server-side filter 同时实现）；规模化时改服务端搜索。
- 未做错误页面分级（404 / 403 / 500），后续 change 单独处理。

## 验证

```bash
pnpm typecheck   # ✓ 0 errors
```
