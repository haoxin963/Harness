---
name: frontend-doctor
description: 任意阶段卡死、CI 失败、构建报错、测试反复 flaky 时的系统化诊断。触发场景："构建挂了"、"测试 flaky"、"莫名其妙 CI 红"、"前端排查"。按 5 步法定位根因，禁止"再试一次"式盲修。
---

# Skill: frontend-doctor

## 何时触发
- 同一阶段连续失败 ≥ 2 次
- E2E flaky（同一用例随机失败）
- "本地能跑，CI 跑不过"
- 构建产物异常变大

## 反模式
- ❌ "我再跑一次试试"——不知道根因就别复跑。
- ❌ "升级一下依赖看看"——升级前先复现并定位最小用例。

## 5 步诊断法

### 1. 复现到最小用例
- 先确认能稳定复现（≥3 次失败 / 5 次尝试）。
- 隔离变量：在干净 worktree / 不同 Node 版本 / 关 cache 后再跑。

### 2. 二分查找
- `git bisect` 定位首个引入失败的提交。
- 关掉 ESLint cache / vite cache（`rm -rf node_modules/.vite .eslintcache`）。

### 3. 收集证据
| 现象 | 收集物 |
|---|---|
| 测试失败 | `pnpm test --reporter=verbose` 全文 |
| typecheck 失败 | `pnpm typecheck 2>&1 \| head -50` |
| E2E flaky | `playwright-report/trace.zip`、video |
| 构建失败 | `pnpm build --mode=development` 完整日志 |
| 运行时错误 | 浏览器 console、network 面板、source map 解出的栈 |

### 4. 形成假设
写下：
- 假设：______
- 反证条件：如果 ______ 出现则假设错误
- 验证步骤：______

### 5. 修 Harness 而不仅是修代码
找到根因后，问：
- 这个失败是否能写成自动检查（lint rule / CI step / Skill checklist）？
- 是 → 把它编码进 `.harness/skills/*/Checklist` 或 `eslint.config.js`，**让它再也不能发生**。

## Checklist
- [ ] 复现成功率记录（X/N 次）
- [ ] 至少 1 个反证条件被验证
- [ ] 修复 PR 同时更新某个 Skill / Rule 的 Checklist
- [ ] 在 change 的 `summary.md` 留下 root-cause 1 句话总结
