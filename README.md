# projectTemplateAI

> 一套可以直接抄走的 AI 时代工程规范：把“规矩、图纸、验收、门禁”全部写进仓库，让 AI 每次进场都走同一条轨道。

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Agent Skills](https://img.shields.io/badge/Agent%20Skills-open%20standard-green.svg)
![SDD](https://img.shields.io/badge/SDD-spec--driven-orange.svg)
![中文](https://img.shields.io/badge/文档-中文-brightgreen.svg)
[![harness](https://github.com/houzhihoujue666/projectTemplateAI/actions/workflows/ci.yml/badge.svg)](https://github.com/houzhihoujue666/projectTemplateAI/actions/workflows/ci.yml)

---

## 这是什么

这是一个**项目模板**，但它交付的不是能跑起来的业务代码，而是一套**方法论的落地文件**。

复制这个目录，改一份配置文件，你的新项目立刻自带：

- 一套 AI 开工前必读的硬规矩（宪法）
- 一个会自动触发的流程执行器（Agent Skill）
- 一套“需求 → 设计 → 任务 → 验证 → 发布 → 沉淀”的阶段门禁
- 一套决策与历史的可追溯机制（ADR、变更包、变更日志）
- 一个把上面所有规矩变成**机器可检查**的校验器与 CI 门禁

一句话：**以后每开一个新项目，不用再把同一套规矩跟 AI 重新讲一遍。**

### 它不是什么

| 容易误会成 | 实际上 |
| --- | --- |
| 某语言的项目脚手架（Vue / Spring / Django 起步包） | 与语言、框架、构建工具完全无关，任何项目都能套 |
| 一个要安装、要配环境的 CLI 工具 | 只有文本文件；附带的脚本是零依赖、可删可换的样例 |
| 一份“AI 编程最佳实践”的阅读材料 | 是**可执行的约束**：文件在仓库里，AI 自动读，CI 自动查 |
| 只适合大团队的重流程 | 内置三档裁剪，小改动三分钟走完，单人项目也能用 |
| 一个能省 token 的工具 | **不是**。小活儿用它反而更费；省的是返工、重述与接手的总账，见 `docs/20-reference/成本模型与裁剪纪律.md` |

---

## 为什么需要它

AI 写代码最常见的三种翻车，都不是模型不够聪明：

| 翻车现场 | 根因 | 本模板怎么挡 |
| --- | --- | --- |
| 同一件事，这次这么说、下次那么做 | 规矩只存在聊天记录里，换个会话就丢了 | 规矩写进仓库，且写明“仓库文件永远优先于聊天记录” |
| 做着做着跑偏，顺手加了一堆没要求的东西 | 没有“意图的唯一来源” | 需求写成可判定句 + 明确写出“不做什么”，AI 照单干活 |
| 文档写得漂漂亮亮，没人守 | 规范全靠自觉，没有强制 | 每条红线要么有自动检查，要么显式标注人工检查；CI 不放行就不算完成 |

业界的说法很直白：**要强制，不要只叮嘱**。同一个模型， harness 搭得好不好，产出质量能差出一大截。这个模板就是把“叮嘱”变成“强制”的最小完整实现。

---

## 一图看懂

```mermaid
flowchart LR
    A["宪法<br/>红线与约束"] --> B["执行器<br/>AGENTS.md + Agent Skill"]
    B --> C["意图<br/>变更包 需求/设计/任务"]
    C --> D["门禁<br/>DoR / DoD 六阶段"]
    D --> E["实现<br/>契约先行 · 垂直切片"]
    E --> F["验证<br/>逐条验收 + 测试证据"]
    F --> G["历史<br/>ADR / CHANGELOG / 归档"]
    G --> H["机器门<br/>check-harness + CI"]
    H -. 不合格就打回 .-> C
```

七个环节环环相扣，少一个，护栏就塌一段。**最容易被漏掉、也最该补的是最后那个“机器门”**——把规则本身自动化，否则前面六条都只是纸面文章。

---

## 七件套：每个文件管什么

| # | 要素 | 落在哪个文件 | 大白话 | 少了会怎样 |
| --- | --- | --- | --- | --- |
| 1 | 宪法 | `docs/10-architecture/红线与约束.md` | 绝对不能碰的几条，每条写清为什么、代码在哪、怎么自动查 | AI 每次都重新发明边界 |
| 2 | 执行器 | `AGENTS.md` + `.agents/skills/project-feature/SKILL.md` | AI 一进仓库就自动加载的那张“开工清单” | 规范写得再好也没人读 |
| 3 | 门禁 | `docs/00-guide/开发流程.md` | 每一步的入口条件和出口标准，不过不许进下一步 | 半成品被当成完成 |
| 4 | 意图 | `docs/templates/01~03-*-template.md` | 要什么、为什么、怎么验收、明确不做什么 | 需求靠回忆，越做越偏 |
| 5 | 历史 | `docs/decisions/` + `docs/changes/` + `CHANGELOG.md` | 为什么这么定、什么时候改的、怎么回滚 | 半年后没人敢动代码 |
| 6 | 裁决 | `docs/20-reference/实现现状与已知差异.md` | 文档和代码打架时听谁的 | 两边都不敢信 |
| 7 | 机器门 | `harness.config.json` + `scripts/check-harness.*` + `.github/workflows/ci.yml` | 上面这些规矩，机器挨个查一遍 | 全靠自觉，规范慢慢烂掉 |

**单一真源**：所有可检查的规则集中在 `harness.config.json`；Node 版和 Python 版脚本只是同一个配置的两种执行器；Skill 只保留一份，不搞多副本同步。规则改一处，三处同时生效。

---

## 5 分钟上手

```bash
# 1. 复制模板到你的新项目（或点 GitHub 上的 Use this template）
cp -r projectTemplateAI my-new-project && cd my-new-project

# 2. 只改一份配置：填项目名、目录、门禁命令、联系人
#    具体每一项怎么填，见 docs/30-operations/模板定制指南.md
$EDITOR harness.config.json

# 3. 跑一遍自检，全绿就说明护栏已经装好
node scripts/check-harness.mjs     # 或  python scripts/check-harness.py
```

然后照 `docs/00-guide/快速上手.md` 花半小时做一遍接入清单（改 README 署名、开 CI 门禁、填第一批红线），就结束了。

> 模板仓库自己也跑第 3 步并且全绿——这叫**自举**：它自己先守自己定的规矩。

---

## 目录结构

```text
projectTemplateAI/
├── AGENTS.md                  # 跨工具 AI 入口（薄索引）
├── CLAUDE.md                  # 只做一句转发，避免 Claude Code 漏读 AGENTS.md
├── harness.config.json        # ★ 规则单一真源：所有可检查项都在这里
├── README.md  LICENSE  CHANGELOG.md  CONTRIBUTING.md
├── CODE_OF_CONDUCT.md  SECURITY.md  CITATION.cff
├── .gitignore  .gitattributes  .editorconfig
│
├── .agents/skills/
│   └── project-feature/
│       ├── SKILL.md           # ★ 流程执行器（Agent Skills 开放标准）
│       └── references/
│           └── escalation-checklist.md
│
├── scripts/
│   ├── check-harness.mjs      # ★ Node 零依赖校验器
│   ├── check-harness.py       # ★ Python 零依赖等价实现
│   └── README.md              # 怎么接进 CI / pre-commit / 各种语言
│
├── .github/
│   ├── workflows/ci.yml       # ★ 门禁流水线
│   ├── ISSUE_TEMPLATE/        # 缺陷 / 需求 结构化表单
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── CODEOWNERS  dependabot.yml  FUNDING.yml
│
├── docs/
│   ├── INDEX.md               # ★ 文档唯一入口
│   ├── 00-guide/              # 开发流程、文档规范、快速上手
│   ├── 10-architecture/       # 红线、架构总览、接口契约
│   ├── 20-reference/          # 差异登记、方法论出处、成本模型、门禁覆盖
│   ├── 30-operations/         # 模板定制指南、开源发布步骤、接入后文件去留清单
│   ├── decisions/             # ADR 索引与各篇决策全文
│   ├── templates/             # 8 份空白模板（变更包五阶段 + ADR + 复盘 + 包首页）
│   ├── changes/               # 变更包（迷你流程实例与填好的完整流程包）
│   ├── postmortem/            # 事故复盘
│   └── archive/               # 冻结归档
│
└── examples/
    └── 0001-example-full/     # 一个填好的完整变更包，照着抄
```

---

## 三档流程，不搞一刀切

判定只有一条：**这次改动有没有“选错了会返工”的抉择**。

| 情形 | 走哪档 | 要写什么 |
| --- | --- | --- |
| 改数据结构、不可逆动作、有两种以上方案、碰到红线、跨端契约 | **完整流程** | 变更包五份文档 + 首页 |
| 半天以内、方案没争议 | **迷你流程** | 一个 `README.md` 把需求/设计/任务/验证压在一起 |
| 改错别字、调样式、加日志 | **直接改** | 代码 + 测试 + CHANGELOG 记一笔，不写文档 |

拿不准就按完整流程走——多写一份文档，比返工便宜。详细的升级判定清单在 `.agents/skills/project-feature/references/escalation-checklist.md`。

---

## 机器门禁到底查什么

`harness.config.json` 里每一条 `gate` 都是一条可执行判据。默认包含：

| 编号 | 检查 | 不放行的原因 |
| --- | --- | --- |
| G01 | 宪法 / 门禁 / 决策 / 入口四份必读文件都在 | 少一份，AI 就没有完整轨道 |
| G02 | 八份阶段模板齐全 | 模板缺了，流程会临时发明格式 |
| G03 | 除白名单外，文件里没有未替换的 `{{占位符}}` | 说明模板还没接入完 |
| G04 | 变更包编号格式正确、连续、`README.md` 头字段齐全、状态合法 | 历史断链就查不到来龙去脉 |
| G05 | 文档总表里登记了每个变更包 | 唯一入口名不副实 |
| G06 | CHANGELOG 有 `[Unreleased]` 段 | 版本史没在维护 |
| G07 | 红线表每行都写明“自动检查 / 人工检查” | 跑不了的规则等于不存在的规则 |
| G08 | `SKILL.md` 的 name 与目录名一致、description 写清“做什么 + 什么时候用” | 触发条件写坏，Skill 永远不加载 |
| G09 | 三条门禁命令都已配置 | 验证阶段没有可执行判据 |
| G10 | 冻结层没被原地改写（可选，接入 git 后开启） | 已批准的决策被偷偷改掉 |
| G11 | 变更包写明合法流程档位与非空判定依据 | 该走完整却偷偷走迷你，至少留下可追问的痕迹 |
| G12 | 按档位核对阶段文档与关键小节 | 标了完整流程就不许缺需求、设计、验证 |
| G13 | 红线里的 `auto` 都引用真实且启用的门禁 | 挡住“宣称自动、实际没兜底”或引用了关掉的门禁 |
| G14 | 每个变更包都在 CHANGELOG 记了一笔 | 建了包却不记账，历史上查不到 |
| G15 | `CLAUDE.md` 只做一句转发 | 一旦写成规则正文，用 Claude Code 的人会漏读整套规范 |
| G16 | 文档里不写死门禁条数与通过数 | 写死就会随配置漂移，与红线自相矛盾 |
| G17 | 运行期数据与私密文件已被 `.gitignore` 忽略 | 上传即泄露，且 git 历史很难清干净 |
| G18 | 规则与 Skill 只有一份真源 | 手工副本一定会漂移 |
| G19 | 常青层每份文档都登记进文档地图 | 唯一入口名不副实 |

每一条都可以单独关掉，也可以照格式加自己的。接入方式见 `scripts/README.md`。

**门禁多不等于每次任务更重**：这些是一次性配好的规则数据，AI 每次只跑一条自检命令，不会因为判据变多就多读文档。哪条规矩自动查、哪条只能靠人，逐条列在 `docs/20-reference/门禁覆盖与查不出来的边界.md`；三类机器查不出来的（判定对不对、是否真读必读、直接改有没有补测试）也如实写在那里，不假装全自动。

---

## 和业界怎么对上

这套东西不是自创的，主流做法都能一一对上：

| 业界 | 本模板对应 |
| --- | --- |
| GitHub Spec Kit 的 `constitution → specify → plan → tasks → implement` | 红线 → 需求 → 设计 → 任务 → 实现 → 验证 → 沉淀 |
| AWS Kiro 的 `requirements.md / design.md / tasks.md` 与 EARS 句式 | `01/02/03-*-template.md`，需求一律写成 `WHEN … THEN …` |
| AGENTS.md 开放标准（Linux Foundation 旗下托管） | 根目录 `AGENTS.md`，薄索引、可嵌套 |
| Agent Skills 开放标准 | `.agents/skills/project-feature/SKILL.md` |
| Harness 三大支柱：上下文工程 / 架构约束 / 熵管理 | 分层文档与 Skill / 红线与结构检查 / 差异登记与定期清理 |
| Keep a Changelog + SemVer + Conventional Commits | `CHANGELOG.md` 六分类、tag 规范、提交正文写变更包编号 |

**一个关键区别**：Spec Kit 一类工具靠斜杠命令和 CLI 驱动，本模板不依赖任何工具——**流程本身就是仓库的一部分**，换 AI 工具、换模型、换语言都不用重搭。

完整的出处与调研结论在 `docs/20-reference/方法论出处.md`。

---

## 常见问题

**问：我不用 Node，能用吗？**
能。`scripts/check-harness.py` 是等价实现，零第三方依赖；再不济，`harness.config.json` 本身就是一份人可读的 checklist，照着人工勾也行。

**问：单人项目搞这么全，会不会太重？**
用三档裁剪。日常小改走“直接改 + CHANGELOG 记一笔”，一分钟完成；只有遇到会返工的抉择才展开完整流程。规范文档本身不需要天天读。

**问：模板里这么多文件，哪些能删、哪些不能删？**
分三类：护栏本体绝对不能删，写着示例的要改成你自己的内容，填好的范例最好留着当教材（直接删会让自检变红，删之前还得同步改配置）。一页清单讲清楚：`docs/30-operations/接入后文件去留清单.md`。

**问：版本已经发布了，后来补的文件能不能让原版本包含？**
能，但这是对外不可逆动作：要由项目所有者本人授权，走完整流程并写一份 ADR，把为什么不另发新版本号说清楚。本模板的 `v1.0.0` 就是这么重发的，取舍见 `docs/decisions/0003-重发首发版本的取舍.md`，步骤见 `docs/30-operations/开源发布步骤.md`。已经有稳定下游使用者时，优先另发新版本号，别再重写旧标签。

**问：用了会更省 token 吗？**
不承诺。小活儿用它反而更费（固定开销收不回来）；要跨会话、有人接手、要维护几个月的活儿，省的是返工、重述、重新问一遍的总账。回本点什么时候到、哪些场景别用，一页纸算清楚：`docs/20-reference/成本模型与裁剪纪律.md`。

**问：已经有一堆历史代码的项目怎么套？**
用**债务棘轮**：把存量违规登记进 `docs/20-reference/实现现状与已知差异.md`，只减不增；新代码必须合规。别搞一个“千文件大清理”的 PR。步骤见 `docs/30-operations/模板定制指南.md`。

**问：文件名是中文，能改成英文吗？**
能。改完同步 `harness.config.json` 里的路径，再跑一次自检就行。中文只是为了和源项目习惯一致、读起来不费劲。

**问：AI 能不能自己批准设计、自己宣布做完？**
不能。模板里写死一条：**智能体可以提议决策，但永远不能批准决策**；阶段门禁的 `approved` 只能由人来标。验收同理，得看测试证据和人工核对，不接受“我觉得可以了”。

---

## 开源与协作

| 事项 | 文件 |
| --- | --- |
| 许可证 | `LICENSE`（MIT） |
| 如何贡献 | `CONTRIBUTING.md` |
| 行为准则 | `CODE_OF_CONDUCT.md` |
| 安全漏洞报告 | `SECURITY.md` |
| 版本记录 | `CHANGELOG.md` |
| 学术引用 | `CITATION.cff` |
| 发布步骤 | `docs/30-operations/开源发布步骤.md`（含对外动作的边界） |

顶部徽章已指向本仓库 `houzhihoujue666/projectTemplateAI`，上传后 CI 徽章会自动生效；仓库设置里建议填上 Topics（例如 `sdd`、`agent-skills`、`harness-engineering`、`project-template`、`spec-driven-development`），方便别人找到。**复制本模板去开新项目时，记得把徽章与所有仓库链接换成你自己的路径。**

---

## 致谢与出处

本模板提炼自一个真实按企业级标准开发、并公开在 GitHub 的项目，方法论参考了 GitHub Spec Kit、AWS Kiro、AGENTS.md 开放标准、Agent Skills 规范，以及 OpenAI 与 Anthropic 关于 harness engineering 的公开文章。逐条出处见 `docs/20-reference/方法论出处.md`。

> 做法不新，账变了：以前规范写给审计看，现在规范的第一读者是 AI，写完立刻兑现收益。

---

版权所有 © 2026 程序员人山，依据 [MIT 许可证](LICENSE) 开源。
