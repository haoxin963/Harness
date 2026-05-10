# Rule: 工程结构（Project Structure）

> 这是不可商量的硬约束。Agent 创建/移动任何文件前**必须**先确认它落在正确的层。

## 1. 分层（Feature-Sliced Design）

```
src/
├── app/        # 启动入口、Provider、全局样式
├── pages/      # 路由级页面（一个路由 = 一个目录）
├── features/   # 业务能力（含 UI + hook + API 调用，闭包某种"用户行为"）
├── entities/   # 业务实体（领域模型 + 该实体的纯 API 封装）
├── shared/     # 与业务无关的通用资产
│   ├── ui/     # 通用 UI（Button/Modal/Table 等）
│   ├── lib/    # 工具函数（formatDate、money 等）
│   ├── hooks/  # 通用 Hook
│   ├── api/    # http 客户端、MSW、错误约定
│   └── config/ # 环境变量、常量
└── test/       # 测试工具（providers、msw setup）
```

## 2. 依赖方向（Single-direction Dependency Rule）

`pages → features → entities → shared`

- **允许**：上层 import 下层。
- **禁止**：下层 import 上层。
- **禁止**：同层之间互相 import（兄弟切片之间通过 entities/shared 通讯）。
- 跨切片的内部实现**必须**通过 `index.ts` 公共出口暴露。`eslint-no-restricted-imports` 已守护。
- **例外**：`import type { ... }`（type-only 导入）允许跨层。运行时被擦除，不构成真实依赖。这给了 MSW handlers / 测试 fixture 访问领域类型的合法通道。

## 3. 切片内部结构

每个 `features/{name}/` 与 `entities/{name}/` 应包含：

```
{slice}/
├── api/      # 网络调用 / TanStack Query Hook
├── model/    # 类型 + Zod schema + 派生数据
├── ui/       # 该切片专属 UI（不通用）
└── index.ts  # 公共出口（只 re-export 该切片对外暴露的 API）
```

页面级目录：

```
pages/{name}/
├── {Name}Page.tsx         # 路由对应的容器组件
├── {Name}Page.test.tsx    # 集成测试（含 MSW）
└── parts/                 # 仅本页面使用的私有片段
```

## 4. 文件命名

| 类型 | 风格 | 示例 |
|---|---|---|
| 组件 / 类 | PascalCase | `UserTable.tsx`、`HttpError` |
| Hook | `useCamelCase` | `useUsersQuery` |
| 工具 / 普通模块 | camelCase | `httpClient.ts`、`formatDate.ts` |
| 类型/Schema 文件 | `types.ts`、`schemas.ts` | — |
| 测试 | `*.test.tsx` 与被测同目录 | `UserTable.test.tsx` |

## 5. 路径别名

只允许使用以下别名（在 `tsconfig.app.json` / `vite.config.ts` 注册）：

- `@/*` → `src/*`（仅在 test/ 内部允许）
- `@app/*` `@pages/*` `@features/*` `@entities/*` `@shared/*`

**禁止**使用相对路径跨越层级（`../../../`）。

## 6. 红线（Red Lines）

任一红线触发会被 `code-review` Skill 直接 MUST FIX：

1. `pages/` 之外的任何模块声明 `<Route>` / 路由 hook。
2. `features/` 引用 `pages/`。
3. `entities/` 引用 `features/` 或 `pages/`。
4. `shared/` 引用 `entities/` / `features/` / `pages/`。
5. 一个 feature 直接 import 另一个 feature 的内部文件（`@features/a/api/...`）。
6. 不通过 `index.ts` 暴露切片公共 API。
