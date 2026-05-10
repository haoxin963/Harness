---
name: project-analysis
description: 第一次进入仓库或仓库结构变更后，对 .harness/ 体系与 src/ 分层做全景索引。触发场景包括："新人入场"、"项目分析"、"全局走读"、"梳理项目"。返回一份 ≤120 行的项目地图供后续阶段使用。
---

# Skill: project-analysis

## 何时触发
- 全新会话 + 该 change 还没有任何变更目录。
- `.harness/agents` 或 `.harness/rules` 有新提交。
- 用户主动要求"先帮我熟悉项目"。

## 输入
- 仓库根目录路径
- 上一次分析产出（若存在）：`.harness/wiki/architecture.md`

## 步骤
1. `find .harness -maxdepth 3 -name "*.md" | head -50`，建立 .harness/ 资源索引。
2. `cat src/main.tsx src/app/App.tsx`，确认入口与 Provider 链路。
3. `ls src/{pages,features,entities,shared}`，按 FSD 层级生成切片清单。
4. `grep -rn "useQuery\|useMutation" src/features src/entities`，定位服务端状态调用点。
5. `cat .harness/wiki/architecture.md` 比对实际代码与文档是否漂移；若差异 > 3 处，标记 `STALE`。

## 输出（结构强约束）
返回 Markdown，章节固定如下：

```
## 项目摘要
- 技术栈
- 架构

## .harness/ 体系索引
- agents:
- rules:
- skills:
- wiki:

## src/ 切片清单
| 层 | 切片 | 公共出口 | 状态端点 |

## 文档漂移
- (若无写 NONE)

## 推荐阅读路径
1. ...
2. ...
```

## Checklist（CI / 评审依据）
- [ ] 输出 ≤120 行
- [ ] 切片清单覆盖 `src/{pages,features,entities,shared}` 下所有一级目录
- [ ] 文档漂移段落至少标注 NONE 或具体差异
