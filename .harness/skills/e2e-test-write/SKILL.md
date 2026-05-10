---
name: e2e-test-write
description: 阶段 5（后半）— 关键路径 E2E 测试。触发场景："写 E2E"、"playwright"、"端到端测试"、"关键路径验证"。在真实浏览器内验证用户流程，弥补 Anthropic 提到的 Premature Feature Completion 失败模式。
---

# Skill: e2e-test-write

## 何时触发
变更涉及任何**用户可见的关键路径**——列表→详情、表单提交、登录登出、付款流程等。

## 输入
- spec.md 中「核心场景」段落
- `playwright.config.ts`（已配 webServer 自动启动 vite dev）
- 现有 spec 文件：`tests/e2e/*.spec.ts`

## 范围控制
**关键路径 only**。不要给每个细节加 E2E——单测已经覆盖。E2E 解决的是"组合起来能不能跑通"。

## 步骤
1. 列出本次变更的 ≤3 条核心用户路径。
2. 每条路径写 1 个 `test()`，断言**用户可见**的结果（文本、URL、视觉截图）。
3. 选择器优先级：`getByRole` > `getByLabel` > `getByText` > `getByTestId`。**禁止** xpath / 复杂 CSS 选择器。

## 模板

```ts
import { test, expect } from '@playwright/test';

test.describe('用户管理 - 列表页', () => {
  test('搜索后跳转详情', async ({ page }) => {
    await page.goto('/users');
    await page.getByLabel('搜索用户').fill('alice');
    await expect(page.getByText('Alice Wang')).toBeVisible();
    await page.getByRole('link', { name: '详情' }).first().click();
    await expect(page).toHaveURL(/\/users\/u_/);
  });
});
```

## 输出
- `tests/e2e/{change-id}.spec.ts`
- `e2e_test/e2e_plan.md`：路径清单

## 失败时排查
- `pnpm test:e2e:ui` 用 Playwright UI 模式重放
- `playwright-report/` 含 trace + 截图（开启 `trace: 'on-first-retry'`）

## Checklist
- [ ] 每个核心路径有且仅有 1 个 E2E 用例
- [ ] 全部用 `getByRole` / `getByLabel` / `getByText`
- [ ] `pnpm test:e2e` 退出码 0
- [ ] 任意失败用例都有 `trace.zip` 可回放
