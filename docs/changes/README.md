# 变更包目录

> 一个变更 = 一个目录。变更包记录“这次要做什么、做了什么”，批准后冻结，不原地改写。

## 命名与编号

- 目录格式：`NNNN-短横线英文标题`，例如 `0007-add-export-confirm`
- 目录名只允许数字、英文字母与连字符，**不要带点号或下划线**；`G04` 会按 `harness.config.json` 里的格式核对
- 编号取 `docs/INDEX.md` 变更总表里的最大值 +1，**不复用、不插队**
- 首页 `id` 为 `CHG-NNNN`，需求 ID 为 `REQ-NNNN-MM`
- 前缀可在 `harness.config.json` 的 `project.*Prefix` 改，改完同步所有文档

## 三档产出

| 档位 | 文件 |
| --- | --- |
| 完整流程 | `README.md` + `01-需求.md` + `02-设计.md` + `03-任务.md` + `04-验证.md` + `05-发布.md` |
| 迷你流程 | 只要 `README.md`，把需求 / 设计 / 任务 / 验证压成四小节 |
| 直接改 | 不建包，只在 `CHANGELOG.md` 记一笔；包里出现 `flow: direct` 会被 `G11` 拦下 |

空白模板在 `docs/templates/`；填好的完整范本在 `examples/0001-example-full/`；迷你流程实例在 `0001-example-mini/`。

## 状态机

`draft → review → approved → implementing → done → archived`，任意状态可被 `superseded` 取代。

- `approved` 由**人**标，是冻结起点。
- 推翻时写新包，旧包“取代记录”登记 `superseded by`，不动原文。
- `done` 满一个季度后整包移到 `docs/archive/YYYY-Qn/`，总表标 `archived`，此处不留副本。

## 机器会检查什么

`harness.config.json` 的 `G04` 会核对：目录名格式、编号连续、首页 YAML 头字段齐全、`status` 在枚举内；`G05` 会核对 `docs/INDEX.md` 总表是否登记了每个包；`G10`（接入 git 后开启）会挡住冻结层被原地改写。

`G11` 会核对首页 `flow` 合法、且“流程档位”段写了具体判定依据；`G12` 会按档位核对阶段文档——标 `full` 就要五份齐全且需求含 Non-Goals、设计含备选方案、验证有结果，标 `mini` 就要在首页压进需求 / 设计 / 任务 / 验证四小节；`G14` 会核对每个包都在 `CHANGELOG.md` 记了一笔。**机器只查留痕，判定对不对归人**，别把标了 `mini` 当成确实该走迷你。

## 新建包的快捷步骤

1. 复制 `docs/templates/` 相关文件到 `docs/changes/NNNN-xxx/`
2. 填首页文档头与流程档位判定
3. 在 `docs/INDEX.md` 总表加一行
4. 跑一次 `check-harness`，确认结构、留痕与记账相关门禁全绿
5. 再开始写需求
