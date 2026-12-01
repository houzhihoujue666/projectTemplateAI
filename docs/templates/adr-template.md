---
status: proposed # proposed | accepted | rejected | deprecated | superseded by ADR-NNNN
date: YYYY-MM-DD
decision-makers:
consulted:
informed:
supersedes:
---

# ADR-NNNN 一句话标题

## Context and Problem Statement

背景与要解决的问题。写客观事实，不写方案。说明有哪些约束、为什么现在必须做决定。

## Decision Drivers

- 驱动力一
- 驱动力二
- 驱动力三

## Considered Options

- 方案 A
- 方案 B
- 方案 C（至少两个）

## Decision Outcome

选择哪个方案，以及**理由**（对应上面的驱动力）。

### Consequences

- Good:
- Bad:

### Confirmation

怎么验证实现符合本决策：代码位置、测试、人工检查项。这一段是 ADR 最容易被省掉、也最值钱的部分——它把“决定”和“事实”拴在一起。

## Pros and Cons of the Options

### 方案 A

- Good, because
- Bad, because

### 方案 B

- Good, because
- Bad, because

## More Information

- 相关变更包 / 红线 / 其他 ADR 链接
- 何时重审（例如：某个外部条件变了、出现新的可行方案）

---

> `accepted` 之后本文件即冻结：不改结论、不改理由。需要推翻 → 写新 ADR 并在此登记 `superseded by`；只是补充事实 → 文末追加“后续修订”章节并注明日期，同时写明上文是当时原文、保留不改。
