# Tasks: feat-user-list-20260507

> 每个 task 含五要素：目标 / 输入 / 输出 / 验收 / 依赖。

## T1 — entity 层：User 类型与 API

- **目标**：定义 User 实体的 Zod schema 与纯网络 API。
- **输入**：`.harness/wiki/api-contracts.md`、`domain-model.md`
- **输出**：
  - `src/entities/user/model/types.ts`（Zod + 类型）
  - `src/entities/user/api/userApi.ts`（`listUsers`、`getUser`）
  - `src/entities/user/index.ts`（公共出口）
- **验收**：
  - `import { listUsers } from '@entities/user'` 可正常类型解析
  - `UserSchema.parse({...invalid})` 抛 ZodError
- **依赖**：—

## T2 — MSW handler

- **目标**：mock `/api/users` 与 `/api/users/:id`。
- **输入**：5 条种子数据
- **输出**：`src/shared/api/msw/{handlers.ts, browser.ts, server.ts}`
- **验收**：
  - dev 模式打开 `/users` 看到 5 条数据
  - 单测 `pnpm test` 中 server 拦截成功
- **依赖**：T1

## T3 — feature 层：user-management

- **目标**：暴露 `useUsersQuery` / `useUserQuery` Hook 与 `UserTable` 组件。
- **输入**：T1 / T2 的产出
- **输出**：
  - `features/user-management/api/queries.ts`
  - `features/user-management/ui/UserTable.tsx`
  - `features/user-management/index.ts`
- **验收**：组件可在 storybook-like 隔离环境工作
- **依赖**：T1, T2

## T4 — pages 层：列表 + 详情

- **目标**：组合 feature，实现两个路由页面。
- **输入**：T3
- **输出**：
  - `pages/user-list/UserListPage.tsx`
  - `pages/user-detail/UserDetailPage.tsx`
  - 在 `app/App.tsx` 注册路由
- **验收**：
  - `/users` 渲染表格 + 搜索框
  - `/users/u_001` 渲染详情
  - `/` 跳转 `/users`
- **依赖**：T3

## T5 — 测试

- **目标**：满足 AC1 / AC2。
- **输入**：T1-T4 改动文件
- **输出**：5 条单测（UserTable 3 + UserListPage 2）+ 3 条 E2E
- **验收**：`pnpm test && pnpm test:e2e` 全绿
- **依赖**：T4

## T6 — 文档与变更归档

- **目标**：更新 `summary.md` 至 DELIVERED；将 schema 反向同步至 `wiki/api-contracts.md`。
- **输入**：—
- **输出**：本 change 目录下全部文件
- **验收**：人工 4 项确认（计划 / 编码 / 部署参数 / 最终交付）全部书面留痕。
- **依赖**：T5
