# Spec: 用户列表 + 详情 (feat-user-list-20260507)

## 背景

控制台需要一个最小可用的用户管理入口：列出当前应用的全部用户，支持按姓名 / 邮箱搜索；点击用户进入详情页查看完整信息。该需求作为后续"角色权限管理"、"批量导入"等需求的基础。

## 范围（In Scope）

- 列表页 `/users`：表格展示 id / name / email / role；含搜索框（前端过滤足够）。
- 详情页 `/users/:id`：展示用户全部字段；包含返回按钮。
- API 通过 MSW 模拟，5 条种子数据；未来切换真实后端时只替换 baseURL。
- 完整覆盖单测（pages + features 层）+ E2E（关键路径 3 条）。

## 非目标（Out of Scope）

- ❌ 创建 / 编辑 / 删除用户（属于下一个 change）。
- ❌ 角色权限控制（属于另一个 change）。
- ❌ 国际化 / 主题切换（不在本 change）。
- ❌ 服务端分页（前端搜索本期足够，分页参数已预留）。

## 核心场景

1. 访客打开 `/users`，3s 内看到 5 条用户记录。
2. 在搜索框输入 `bob`，列表立即过滤至 1 条。
3. 点击任一行的"详情"链接，跳转 `/users/u_002`，显示完整字段。

## 验收标准

- AC1：`pnpm test` 全部通过且 `numTotalTests ≥ 3`。
- AC2：`pnpm test:e2e` 全部通过；至少包含「列表加载」「搜索过滤」「列表→详情」3 条用例。
- AC3：`pnpm typecheck && pnpm lint` 退出码 0，0 warning。
- AC4：访问 `/` 自动 301 到 `/users`。
- AC5：`pnpm build` 后 `dist/assets/index-*.js` 单文件 gzip ≤ 250KB。

## 风险与权衡

- **风险**：搜索性能在 5 条数据下完全无问题，但若未来用户超过 1k，需要切服务端搜索；schema 已预留 `q / page / pageSize`。
- **权衡**：选择 MSW 而非 fixtures 直接 import，是为后续平滑切换真实后端，并让 E2E 更接近真实运行时。
