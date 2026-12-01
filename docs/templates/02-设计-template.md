---
id: DEC-NNNN
status: draft # draft | review | approved
owner:
created: YYYY-MM-DD
updated: YYYY-MM-DD
---

# 设计：标题

> 章节对齐 Google Design Doc：重点是**权衡**，不是实现手册。

## Context and Scope

客观背景与范围（不是需求文档），读者需要的前置知识，以及本次不解决的问题。

## Goals / Non-Goals

- Goals：……
- Non-Goals：（本来可以是目标、但明确放弃的）……

## 方案

先给概览，再给细节。写清数据与状态怎么流、失败时怎么恢复。

```mermaid
flowchart LR
    A[触发方] --> B[处理方] --> C[(持久化)]
```

## Alternatives Considered（≥2，必填）

| 方案 | 优点 | 缺点 | 未选原因 |
| --- | --- | --- | --- |
| A（选定） | | | — |
| B | | | |
| C | | | |

只写一个方案的设计文档不合格：说明不了“为什么不是别的”。

## 横切关注点

- 安全与合规：
- 幂等与不可逆动作（重试会不会重复执行）：
- 限速 / 风控 / 熔断：
- 数据脱敏与敏感信息：
- 可观测性（日志 / 指标 / 告警）：
- 兼容与回滚（旧数据、旧调用方怎么办）：

## 契约先行

- 契约真源文件：`harness.config.json` 的 `project.contractDir`
- 本次新增 / 修改的契约：
- 各端如何围绕契约开发：

## 影响的文件清单

- `path/to/file` —— 改什么

## 需要新决策吗

若存在难逆转的取舍 → 在 `docs/decisions/` 写 ADR，并在此链接；否则写“无”。

## 测试策略

每条验收标准对应哪类测试、放在哪里、由谁核对。

## 审批

| 阶段 | 由谁批准 | 日期 |
| --- | --- | --- |
| 设计 approved | 人（不得由智能体代批） | |
