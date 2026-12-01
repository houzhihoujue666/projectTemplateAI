# 贡献指南

欢迎提 Issue 和 Pull Request。这个模板的目标是把“规矩”写清楚，所以贡献本身也请按规矩来。

## 开工前必读

| 顺序 | 文件 |
| --- | --- |
| 1 | `AGENTS.md`（AI 入口与最高原则） |
| 2 | `docs/10-architecture/红线与约束.md` |
| 3 | `docs/decisions/README.md`（已有决策，别重复讨论） |
| 4 | `docs/00-guide/开发流程.md` |
| 5 | `docs/00-guide/文档规范.md` |

核心一句：**仓库文件永远优先于聊天记录**。需求写进变更包，不从对话里回忆。

## 走哪档流程

| 改动 | 档位 |
| --- | --- |
| 加检查项、改门禁规则、动目录结构、改红线 | 完整流程，建变更包 |
| 补文档错别字、加一份示例、微调措辞 | 迷你流程或直接改 |
| 修 typo / 调格式 | 直接改 + CHANGELOG 记一笔 |

拿不准按完整流程走。升级判定清单在 `.agents/skills/project-feature/references/escalation-checklist.md`。判定结果（档位 + 判定依据）必须写进变更包首页，`G11` 会查留痕；判定对不对仍由人拍板。这套模板什么时候划算、什么时候别用，见 `docs/20-reference/成本模型与裁剪纪律.md`。

## 提交前检查表

- [ ] 跑了 `node scripts/check-harness.mjs`（或 Python 版），**全绿**
- [ ] 跑了项目对应的 typecheck / test / lint（接入后）
- [ ] 改了目录或文件名 → 同步 `harness.config.json` 与 `docs/INDEX.md`
- [ ] 加了红线 → 写明 `auto` 或 `manual` 检查方式
- [ ] 加了变更包 → 首页写 `flow` 与具体判定依据（`G11` 会查），并更新 `docs/INDEX.md` 总表与 `CHANGELOG.md`（`G14` 会查）
- [ ] 改了红线 → `auto` 行点名引用真实且启用的门禁编号（`G13` 会查）
- [ ] 没碰冻结层（已批准的变更包、ADR、归档）
- [ ] 没提交密钥、登录态、运行期数据、本地 AI 工具私有目录
- [ ] 提交信息遵循 Conventional Commits，正文写变更包编号

## PR 里请写清这五条

1. **改了什么、为什么**（链到对应变更包编号）。
2. **有没有碰到红线**；碰了的话，怎么满足的。
3. **门禁结果**：typecheck / test / lint / `check-harness` 各自结果。
4. **文档同步到哪一层**：常青层 / 决策层 / 变更层 / 无需同步。
5. **有没有改冻结层**；改了要说明是不是走了“写新文档 + 标 superseded”。

PR 模板已把这五条做成勾选项，照着填就行。

## CI 跑什么

`.github/workflows/ci.yml` 会同时跑 Node 版与 Python 版结构自检，证明两个执行器读同一份配置、结论一致。接入你的项目后，再打开 typecheck / test / lint 三步。

**本地和 CI 必须是同一套判据。** 不要为了过 CI 临时关掉某条 gate；确实要放宽，就把它改成 `warn` 并在 PR 里说明理由。

## 决策归属

智能体可以提议方案、写文档草稿、跑检查，但 **`approved` 与发布放行只能由人来做**。PR 合并前请由维护者确认阶段门禁真的过了，而不是只看“我觉得可以了”。

## 行为准则

参与本项目的所有人（含维护者）都受 `CODE_OF_CONDUCT.md` 约束。遇到不当行为按该文件里的渠道报告。

## 安全漏洞

**不要提公开 Issue**。按 `SECURITY.md` 的私密渠道报告。
