# 变更日志

本文件遵循 [Keep a Changelog 1.1.0](https://keepachangelog.com/zh-CN/1.1.0/) 与 [SemVer 2.0.0](https://semver.org/lang/zh-CN/)。

原则：

- 倒序排列，日期用 ISO `YYYY-MM-DD`，始终保留 `[Unreleased]` 段。
- 六分类：`Added` / `Changed` / `Deprecated` / `Removed` / `Fixed` / `Security`。
- 每个条目链回对应变更包或 ADR，不写“更新若干”这类无出处的话。
- 版本号与 tag 一致；提交正文写变更包编号。

---

## [Unreleased]

暂无待发布改动。接入新项目后，把后续改动按六分类记在这里，并链回变更包编号。

## [1.0.0] - 2026-12-04

首个可用版本。首次发布于 2026-12-02；2026-12-04 由维护者授权重发，把首发之后补的内容并入同一版本，标签 `v1.0.0` 现指向重发后的提交。取舍与重审条件见 ADR-0003（`accepted`），发布记录见 `CHG-0004`。

对应变更包 `CHG-0001`（示例迷你流程）、`CHG-0002`（完整流程）、`CHG-0003`（迷你流程）、`CHG-0004`（完整流程），以及 ADR-0001 / ADR-0002 / ADR-0003。

### Added

- 七件套骨架：红线宪法、AGENTS.md 薄索引与 Agent Skill 执行器、六阶段 DoR/DoD 门禁、变更包五阶段模板、ADR 与三层文档治理、冲突裁决规则、机器门禁。
- `harness.config.json` 作为所有可检查规则的单一真源，门禁判据集中在此，逐条说明见 `scripts/README.md`。
- 零第三方依赖的双执行器：`scripts/check-harness.mjs`（Node）与 `scripts/check-harness.py`（Python）。
- `.github/` 全套开源协作配置：CI 双执行器校验、Issue 表单、PR 模板、CODEOWNERS、Dependabot。
- 开源说明全套：README、LICENSE、CONTRIBUTING、CODE_OF_CONDUCT、SECURITY、CITATION.cff、.gitignore / .gitattributes / .editorconfig。
- 完整流程范本 `examples/0001-example-full/` 与迷你流程实例 `docs/changes/0001-example-mini/`。
- 调研出处与补强结论 `docs/20-reference/方法论出处.md`。
- 首发门面配置（初始化，无对应变更包）：`LICENSE` / `CITATION.cff` / README 版权行署名“程序员人山”，仓库路径统一为 `houzhihoujue666/projectTemplateAI`；`.github/` 全套链接、CODEOWNERS 与版本对比链接已配齐；安全与行为准则统一走 GitHub 平台私密报告入口，公开文档不留任何邮箱。
- 《成本模型与裁剪纪律》：大白话讲清固定开销、回本点、不建议用的场景、两层裁剪、骨头重篇幅轻，以及按需加载约定；明确本模板**不承诺省 token**。对应 `CHG-0002`。
- 《门禁覆盖与查不出来的边界》：逐条对照“规矩 → 门禁 / 人审”，并明说三类机器查不出来的及其归属。对应 `CHG-0002`。
- 新增一批可执行门禁：流程档位与判定依据留痕、按档位核对阶段文档、红线 `auto` 引用真实且启用的门禁、变更包记账、CLAUDE.md 薄转发、写死数字扫描、运行期目录忽略、单一真源、常青层文档登记。逐条说明见 `scripts/README.md`。对应 `CHG-0002`。
- 完整流程的真实变更包 `docs/changes/0002-harness-coverage-and-cost-model/` 与 ADR-0002。对应 `CHG-0002`。
- 《接入后文件去留清单》：给下游使用者讲清三类文件（绝对不能删 / 不能删但要改写 / 可删但需先解锁），附一张判定图、实测过的直接删除后果，以及真要清干净时配置与文档要同步改的位置；对应 `CHG-0003`。
- ADR-0003 与完整档变更包 `docs/changes/0004-reissue-v100/`，记录首发版本重发的取舍与发布留痕。对应 `CHG-0004`。

### Changed

- 2026-12-04 重发：`v1.0.0` 标签指向重发后的提交，Release 正文补齐后续补充的变更包与 ADR；对应 `CHG-0004`。

### Fixed

- 红线表里引用了已关闭门禁、描述了不存在的检查、只写“结构自检”却不点编号等空头 `auto`，改为点名引用真实启用的门禁，或明确标 `manual`。对应 `CHG-0002`。
- 文档里写死的门禁条数、通过数、用例数与门禁编号区间，改成示意表述；新增的 G16 现在会拦截这类写法。对应 `CHG-0002`。
- `docs/INDEX.md` 漏登记常青层文档；`docs/00-guide/文档规范.md` 的文档头示例缺 `flow` 字段，与变更包模板不一致。对应 `CHG-0002`。
- 整理 `[Unreleased]` 与已发布 `1.0.0` 重叠、以及“尚待授权推送”等过期口径；三处版本说法现已一致。对应 `CHG-0004`。

---

[Unreleased]: https://github.com/houzhihoujue666/projectTemplateAI/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/houzhihoujue666/projectTemplateAI/releases/tag/v1.0.0
