# Architecture（架构）

## 分层关系图

```
┌─────────────────────────────────────────────────┐
│  app/        启动入口、Router、Provider、CSS 变量  │
└──────────────────────┬──────────────────────────┘
                       │ uses
┌──────────────────────▼──────────────────────────┐
│  pages/      路由级页面（容器） — 不写业务逻辑       │
└──────────────────────┬──────────────────────────┘
                       │ uses
┌──────────────────────▼──────────────────────────┐
│  features/   业务能力（UI + Hook + 编排）          │
└──────────────────────┬──────────────────────────┘
                       │ uses
┌──────────────────────▼──────────────────────────┐
│  entities/   领域模型（类型 + Zod + 纯 API）        │
└──────────────────────┬──────────────────────────┘
                       │ uses
┌──────────────────────▼──────────────────────────┐
│  shared/     通用资产（无业务依赖）                 │
└─────────────────────────────────────────────────┘
```

## 核心数据流

```
UI 触发 (pages/UserListPage)
  └→ feature Hook (features/user-management/api/queries.ts)
        └→ entity API (entities/user/api/userApi.ts)
              └→ shared httpClient (shared/api/httpClient.ts)
                    └→ MSW 拦截 (shared/api/msw/handlers.ts) — 仅 dev/test
                    └→ 真实后端 — prod
```

## 状态管理边界

| 状态类型 | 工具 | 例 |
|---|---|---|
| 服务端状态 | TanStack Query | 用户列表、用户详情 |
| 跨页面客户端状态 | Zustand | 当前登录用户、UI 主题、全局通知 |
| 同页面 UI 状态 | useState / useReducer | 表单输入、抽屉开关 |
| 路由状态 | React Router | URL 参数、查询参数 |

## 入口启动序列

1. `src/main.tsx` 调 `bootstrap()`。
2. dev 模式启动 MSW Service Worker（`shared/api/msw/browser.ts`）。
3. 渲染 `<App />`，注入 `QueryClientProvider` + `BrowserRouter`。
4. 路由根据 URL 渲染对应 `pages/*`。

## 改动边界

- 修改 entity 类型 → 影响所有调用方，**强制**触发 typecheck，把所有不一致暴露出来。
- 新增 feature → 不需要触碰已有 feature；只在 `pages` 组合层引用。
- 修改 shared → 必须搜索全局调用方，影响半径最大。

## 避坑指南

- React Query 的 `queryKey` 必须**稳定可序列化**，不要塞函数 / class 实例。
- MSW 的 service worker 文件 `mockServiceWorker.js` 由 `pnpm dlx msw init public/` 初次生成（构建时不会丢失）。
- `BrowserRouter` 在测试中要换 `MemoryRouter`，`renderWithProviders` 已处理。
