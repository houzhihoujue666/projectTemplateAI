# 文档地图（唯一入口）

> 人和 AI 都从这一页进。**不要在这里堆正文**，本页只做索引与总表。
> 文档分三层：常青层（当前事实）、决策层（为什么）、变更层（这次做了什么），过期内容进归档层。

版本：v1.0

## 一、先读哪几份

| 你是谁 | 按这个顺序读 |
| --- | --- |
| 第一次接手的人 | `README.md` → `docs/00-guide/快速上手.md` → `docs/00-guide/开发流程.md` |
| 准备动手改代码的人 / AI | `AGENTS.md` → 红线 → ADR 索引 → 开发流程 → 差异登记 |
| 想改规矩的人 | `docs/00-guide/文档规范.md` → `harness.config.json` → `docs/decisions/` |
| 想验收的人 | 对应变更包的 `01-需求.md` 与 `04-验证.md` |
| 想知道这套模板省不省钱 / 大小怎么定 | `docs/20-reference/成本模型与裁剪纪律.md` → `docs/20-reference/门禁覆盖与查不出来的边界.md` |
| 刚拿到模板，想知道哪些文件能删、哪些不能删 | `docs/30-operations/接入后文件去留清单.md` |
| 想知道首发版本为什么重发、版本口径怎么定的 | `docs/decisions/0003-重发首发版本的取舍.md` → `docs/changes/0004-reissue-v100/` |

## 二、常青层（随代码更新）

| 文件 | 内容 |
| --- | --- |
| `docs/00-guide/开发流程.md` | 六阶段 DoR / DoD、逐阶段 checklist、三档流程、机器门禁与查不出来的边界 |
| `docs/00-guide/文档规范.md` | 三层模型、命名、文档头、状态机、冻结 / 取代 / 归档 |
| `docs/00-guide/快速上手.md` | 30 分钟接入清单、上传前检查 |
| `docs/10-architecture/红线与约束.md` | 硬红线唯一真源（含自动检查列，`auto` 必须点名门禁） |
| `docs/10-architecture/架构总览.md` | 系统当前结构（模板为占位，接入后填） |
| `docs/10-architecture/接口契约.md` | 对外接口与错误码（模板为占位，接入后填） |
| `docs/20-reference/实现现状与已知差异.md` | 冲突裁决规则 + 差异登记表 |
| `docs/20-reference/方法论出处.md` | SDD / Harness / 开放标准的调研出处 |
| `docs/20-reference/成本模型与裁剪纪律.md` | 固定开销、回本点、别用场景、两层裁剪、按需加载、不承诺省 token |
| `docs/20-reference/门禁覆盖与查不出来的边界.md` | 规矩 → 门禁 / 人审逐条对照，明说三类查不出来的 |
| `docs/30-operations/模板定制指南.md` | 占位符对照、债务棘轮、改文件名与路径 |
| `docs/30-operations/接入后文件去留清单.md` | 三类文件处置：绝对不能删 / 要改写 / 可删但需解锁，附实测结论与同步清单 |
| `docs/30-operations/开源发布步骤.md` | 上传 GitHub 的分步清单与对外动作边界 |

## 三、决策层（批准后冻结）

索引见 `docs/decisions/README.md`。当前决策：

| 编号 | 决策 | 状态 |
| --- | --- | --- |
| ADR-0001 | 采用三层文档治理与 SDD 流程 | accepted |
| ADR-0002 | 门禁覆盖补强与成本口径 | accepted |
| ADR-0003 | 首发版本重发的取舍 | accepted |

新 ADR 从 `0001` 起顺序编号，模板在 `docs/templates/adr-template.md`。

## 四、变更层（变更后冻结）

模板文件在 `docs/templates/`：

`01-需求` · `02-设计` · `03-任务` · `04-验证` · `05-发布` · `变更包-README` · `adr` · `postmortem`

### 变更包总表

| 编号 | 标题 | 状态 | 档位 | 日期 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 0001 | 示例：迷你流程怎么走 | done | 迷你 | 2026-11-28 | `docs/changes/0001-example-mini/`，仅作示范 |
| 0002 | 补强门禁覆盖，并写清这套模板到底省不省钱 | done | 完整 | 2026-12-01 | `docs/changes/0002-harness-coverage-and-cost-model/`，维护者已批准并发布 |
| 0003 | 补一页说明，讲清接入后哪些文件能删、哪些不能删 | done | 迷你 | 2026-12-04 | `docs/changes/0003-file-disposition-guide/`，已推送，并随 `v1.0.0` 重发并入首发版本（见 `CHG-0004`） |
| 0004 | 重发 v1.0.0，把首发后补充的内容并入首发版本 | done | 完整 | 2026-12-04 | `docs/changes/0004-reissue-v100/`，维护者授权后发布，ADR-0003 已接受 |

填好的完整流程范本见 `examples/0001-example-full/`。新包编号取上表最大值 +1，命名 `NNNN-短横线英文标题`。

## 五、归档层

| 目录 | 放什么 | 规则 |
| --- | --- | --- |
| `docs/postmortem/` | 事故与踩坑复盘 | 只进不改，模板见 `docs/templates/postmortem-template.md` |
| `docs/archive/YYYY-Qn/` | 到期的变更包 | 整包移入，总表标 `archived`，不留副本 |

## 六、状态图例

`draft` 草稿 · `review` 评审中 · `approved` 已批准（冻结起点） · `implementing` 实现中 · `done` 已完成 · `archived` 已归档 · `superseded` 已被取代

## 七、机器门禁

| 入口 | 用途 |
| --- | --- |
| `harness.config.json` | 所有可检查规则的单一真源 |
| `scripts/check-harness.mjs` / `.py` | 本地结构自检 |
| `.github/workflows/ci.yml` | CI 门禁 |
| `scripts/README.md` | 接入 CI / pre-commit / 各语言的方法与检查类型一览 |
| `docs/20-reference/门禁覆盖与查不出来的边界.md` | 哪些规矩自动查、哪些靠人 |

---

> 文档与代码冲突时，以代码和测试为准；发现范围外差异，登记到 `实现现状与已知差异.md`，不要顺手改冻结层。
