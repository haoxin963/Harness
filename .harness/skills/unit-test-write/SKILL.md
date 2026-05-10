---
name: unit-test-write
description: 阶段 5（前半）— 单元测试编写。触发场景："写单测"、"补测试"、"unit test"、"vitest"。基于改动驱动测试原则，针对被改动的接口/组件生成 Vitest + Testing Library 测试，全部走 MSW mock。
---

# Skill: unit-test-write

## 核心原则
**改动驱动测试（Change-driven Testing）**：改了哪个文件就测哪个文件。**不要**借机做"补全式覆盖"。

## 输入
- 阶段 3 产出的 `coding_report_v{n}.md` 中"改动文件列表"
- `src/test/setup.ts`（已配 MSW）
- `src/test/renderWithProviders.tsx`（已含 QueryClient + MemoryRouter）

## 步骤
1. 读 coding_report，列出本次需要新增/修改测试的文件。
2. 对每个目标文件，列出 3 类用例：
   - **happy path**（正常流程）
   - **edge case**（空数据、加载、错误状态）
   - **regression**（如果是 bug 修复，写一条专门复现该 bug 的用例）
3. 测试文件与被测**同目录**，`*.test.tsx` / `*.test.ts`。
4. 网络数据全部通过 `src/shared/api/msw/handlers.ts` mock；如需修改 mock 数据，**优先**新增 handler 而非全局改动。
5. 断言走 `getByRole` / `findByText` / `findByLabelText`，**禁止** `container.querySelector`。

## 模板

```tsx
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/renderWithProviders';
import { Subject } from './Subject';

describe('Subject', () => {
  it('happy path: renders X when given Y', async () => {
    renderWithProviders(<Subject />);
    expect(await screen.findByText('expected')).toBeInTheDocument();
  });

  it('edge: shows empty state when result is []', async () => { /* ... */ });
  it('error: shows alert on HttpError', async () => { /* ... */ });
});
```

## 输出
- 测试文件
- `unit_test/test_plan.md`：列出新增/修改的测试用例及对应改动文件

## Checklist
- [ ] 改动文件 vs 测试文件**一一对应**
- [ ] 每个测试文件至少 1 条 happy + 1 条 edge
- [ ] 不存在 `vi.mock('axios')` 类全局 mock
- [ ] `pnpm test` 退出码 0 且 `numTotalTests > 0`
