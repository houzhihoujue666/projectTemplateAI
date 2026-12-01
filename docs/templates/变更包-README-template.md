---
id: CHG-NNNN
title: 一句话标题
status: draft # draft | review | approved | implementing | done | archived | superseded
owner:
created: YYYY-MM-DD
updated: YYYY-MM-DD
code_version: vX.Y.Z
superseded_by:
flow: full # full | mini | direct
---

# CHG-NNNN 标题

## 状态与时间线

| 阶段 | 状态 | 日期 | 备注 |
| --- | --- | --- | --- |
| 需求 | ☐ | | |
| 设计 | ☐ | | |
| 开发 | ☐ | | |
| 验证 | ☐ | | |
| 发布 | ☐ | | |

`approved` 与发布放行只能由人标；智能体不得代批。

## 流程档位

- 档位：完整 / 迷你 / 直接改（与文档头 `flow` 一致）
- 判定依据（是否存在“选错了会返工”的抉择）：**必填，写具体**，`G11` 会查是否留痕、是否为空
- 命中的升级条件：
- 判定由人拍板；机器只查留痕，判定对不对归人（`docs/20-reference/成本模型与裁剪纪律.md`）

## 一页说明

这段功能要解决什么（3 句话说清），以及**明确不做**什么。

## 文档

- [01-需求.md](01-需求.md)
- [02-设计.md](02-设计.md)
- [03-任务.md](03-任务.md)
- [04-验证.md](04-验证.md)
- [05-发布.md](05-发布.md)

> 迷你流程把上面五份压缩进本文件，在“一页说明”下直接写需求 / 设计 / 任务 / 验证四小节即可。

## 关联

- 相关 ADR：
- 相关红线：
- CHANGELOG 条目：

## 取代记录

> 本包被取代时在此登记，不修改上面的原文。

| 日期 | 被谁取代 | 取代了什么 |
| --- | --- | --- |
| | | |
