# 校验脚本说明

## 两份执行器，一份规则

| 文件 | 运行方式 | 依赖 |
| --- | --- | --- |
| `check-harness.mjs` | `node scripts/check-harness.mjs` | Node 18+，零第三方包 |
| `check-harness.py` | `python scripts/check-harness.py` | Python 3.9+，零第三方包 |

两者**读同一份 `harness.config.json`，行为等价**。选你项目里顺手的那一个；CI 里也可以两个都跑，用来证明规则不依赖某种语言。

不需要安装项目的技术栈也能跑结构自检——纯文档仓库、配置仓库都能用。

## 命令参数

```bash
node scripts/check-harness.mjs                       # 人读输出
node scripts/check-harness.mjs --json                # 机器读输出，便于接其它工具
node scripts/check-harness.mjs --root /path/to/proj  # 检查另一个项目目录
python scripts/check-harness.py --json               # Python 版参数一致
```

默认根目录按**脚本自身位置**往上推一级，所以在仓库任意子目录调用都能正确定位；`--root` 可覆盖。

退出码：`0` 全绿或只有 warn；`1` 有 error 级失败；`2` 配置本身读不了。

## 输出长什么样

```text
projectTemplateAI · harness 1.0.0 · N 条门禁
────────────────────────────────────────────────────────────────
[PASS] G01 开工前必读与协作文件齐全
[PASS] G02 阶段模板与目录齐全
...
[SKIP] G10 冻结层未被原地改写
        接入 git 并配置 baseRef 后把 enabled 改成 true
────────────────────────────────────────────────────────────────
结果：N PASS / 0 FAIL / 0 WARN / 1 SKIP
护栏完整，可以进入下一阶段。
```

示例里的 `N` 是示意：门禁条数与通过数由 `harness.config.json` 实时算出，**不要在文档里写死**，写死了加一条门禁就过期（G16 会拦）。

`severity: warn` 的检查失败只告警、不拦 CI，用于“债务棘轮”——老项目接入时先把存量违规设成 `warn`，只减不增，逐步转回 `error`。

## 检查类型一览

新增 gate 时，`check` 字段填下面任一项即可；没有的就在两个脚本里各加一个同名函数（**行为必须一致**）。

| check | 判什么 | 用到的配置字段 |
| --- | --- | --- |
| `files-exist` | 指定文件都存在 | `targets` |
| `dirs-and-templates` | 指定目录与模板都存在 | `dirs`、`templates`（相对 `project.templatesDir`） |
| `no-unresolved-placeholders` | 白名单外没有未替换的占位符 | `placeholders.pattern`、`allowIn` |
| `change-packages` | 编号格式、连续、首页头字段、状态枚举 | `dir`、`dirPattern`、`requiredFrontmatter`、`validStatuses`、`sequential` |
| `index-synced` | 文档总表登记了每个变更包 | `file`、`dir` |
| `changelog-unreleased` | CHANGELOG 保留 `[Unreleased]` | `file` |
| `redline-coverage` | 每条红线都写了 `auto`/`manual` | `file`、`requireColumn` |
| `skill-spec` | Skill 的 name、description 符合开放标准 | `dir`、`triggerKeywords`、`minDescriptionLength` |
| `commands-configured` | 门禁命令都已配置 | `required` |
| `frozen-unchanged` | 冻结层未被原地改写（可选） | `enabled`、`paths` |
| `change-flow-declared` | 变更包写明合法流程档位与非空判定依据 | `dirs`、`validFlows`、`disallowFlowsInPackages`、`rationaleHeading`、`rationaleKey`、`minRationaleLength` |
| `change-stage-artifacts` | 按档位核对阶段文档与关键小节 | `dirs`、`fullDocs`、`fullMarkers`、`miniSections` |
| `redline-gate-refs` | 红线 `auto` 引用真实且启用的门禁；编号唯一且格式合法 | `file`、`requireAutoRef` |
| `changelog-synced` | 每个变更包都在 CHANGELOG 记了一笔 | `file`、`dirs` |
| `claude-thin-forward` | CLAUDE.md 只做一句转发，没写成规则正文 | `file`、`mustContain`、`forbid`、`maxLines` |
| `no-stale-counts` | 文档里不写死会漂移的门禁数与通过数 | `targets`、`patterns` |
| `gitignore-required` | 运行期数据与私密文件已被忽略 | `file`、`dataDirKey`、`required` |
| `single-source` | 规则与 Skill 只有一份真源，无工具私有副本 | `skillFile`、`configFile`、`forbiddenCopies` |
| `index-doc-coverage` | 常青层每份文档都登记进文档地图 | `file`、`dirs` |

## 哪些规矩自动查、哪些靠人

`docs/20-reference/门禁覆盖与查不出来的边界.md` 把每条规矩对应到门禁或人审，并明说三类机器查不出来的（判定对不对、是否真读必读、直接改有没有补测试）。补门禁前先看那一页：**别为了“全自动”硬造检查**，查不出来的写清楚归谁管更可信。

## 接进 CI

`.github/workflows/ci.yml` 已经把两个执行器都跑起来了。接入你自己的项目后：

1. 把 `commands` 里的 typecheck / test / lint 填成真实命令并设 `enabled: true`；
2. 取消 CI 里对应步骤的注释；
3. 确认 CI 与本地跑的是同一份 `harness.config.json`（不要复制一份规则到 CI 里）。

新增 gate 不需要改 CI：两个执行器读同一份配置，配置加了它们就自动查。

## 接进 pre-commit（可选）

不使用额外工具的最小做法，在项目根建 `.git/hooks/pre-commit`：

```bash
#!/usr/bin/env sh
node scripts/check-harness.mjs || { echo "结构自检未通过，提交已阻止"; exit 1; }
```

想跨团队共享钩子，可以用 `core.hooksPath` 指向仓库内受版本控制的 `hooks/` 目录，或使用 husky / pre-commit 一类工具。**钩子只做提醒与兜底，CI 才是最终判据**——钩子能被跳过，CI 不能。

## 关于 `frozen-unchanged`（G10）

这条默认关闭，因为它需要 git 与基准分支。接入你的仓库后可以这样实现：

```bash
git diff --name-only origin/main...HEAD -- docs/decisions/ docs/changes/ docs/archive/ | grep . && exit 1 || exit 0
```

配合 PR 模板里“是否修改了冻结层”的勾选项，就能挡住“偷偷改已批准文档”。模板保持零依赖，没有把 git 调用写死在脚本里，你可以按项目的分支策略自行实现。红线表里这条在 G10 启用前明确标成 `manual`，G13 会拦“引用了关掉的门禁还写 auto”。

## 一条设计原则

**规则数据化，执行器可替换。** 今天用 Node 和 Python，明天换成 Go、Rust 或者某个 CI 原生步骤都行——只要还读同一份 `harness.config.json`，就不会出现“本地绿、线上红”或者“换个工具规矩就变”。
