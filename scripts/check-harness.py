#!/usr/bin/env python3
"""
check-harness.py — 零第三方依赖的结构自检（Python 3.9+）

规则的唯一真源是根目录 harness.config.json；本文件只是它的一种执行器。
Node 版 scripts/check-harness.mjs 与本文件行为等价，二选一即可。

用法：
    python scripts/check-harness.py
    python scripts/check-harness.py --json
    python scripts/check-harness.py --root /path/to/another/project

退出码：存在 error 级失败 → 1；只有 warn 或全部通过 → 0。
"""

import json
import re
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

SCRIPT_DIR = Path(__file__).resolve().parent
ARGV = sys.argv[1:]
AS_JSON = "--json" in ARGV
ROOT = SCRIPT_DIR.parent
if "--root" in ARGV:
    idx = ARGV.index("--root")
    if idx + 1 < len(ARGV):
        ROOT = Path(ARGV[idx + 1]).resolve()

CONFIG_PATH = ROOT / "harness.config.json"
SKIP_DIRS = {".git", "node_modules", ".venv", "__pycache__", "dist", "build", "coverage", ".cache"}
TEXT_EXT = {".md", ".json", ".yml", ".yaml", ".cff", ".mjs", ".js", ".cjs", ".ts", ".py", ".txt", ".sh", ".toml", ".cfg", ".ini", ".xml", ".html", ".css"}
TEXT_NAMES = {".gitignore", ".gitattributes", ".editorconfig", ".env.example", "LICENSE", "Makefile"}


def at(rel):
    return ROOT / rel


def exists(rel):
    return at(rel).exists()


def is_dir(rel):
    return at(rel).is_dir()


def read(rel):
    return at(rel).read_text(encoding="utf-8")


def die(msg):
    print(f"[harness] {msg}", file=sys.stderr)
    sys.exit(2)


if not CONFIG_PATH.exists():
    die(f"找不到配置文件：{CONFIG_PATH}")
try:
    CONFIG = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
except Exception as e:
    die(f"harness.config.json 不是合法 JSON：{e}")


def frontmatter(text):
    """解析 YAML frontmatter 的键值（够用即可，不引入第三方依赖）"""
    m = re.match(r"^---\s*\r?\n([\s\S]*?)\r?\n---", text)
    if not m:
        return None
    out = {}
    for line in m.group(1).splitlines():
        kv = re.match(r"^([A-Za-z_][\w-]*)\s*:\s*(.*)$", line)
        if not kv:
            continue
        v = re.sub(r"\s+#.*$", "", kv.group(2)).strip()
        if len(v) >= 2 and v[0] == v[-1] and v[0] in ("\"", "'"):
            v = v[1:-1]
        out[kv.group(1)] = v
    return out


def text_files():
    """递归收集文本文件的相对路径"""
    out = []

    def walk(directory, rel):
        for entry in sorted(directory.iterdir()):
            r = f"{rel}/{entry.name}" if rel else entry.name
            if entry.is_dir():
                if entry.name not in SKIP_DIRS:
                    walk(entry, r)
            elif entry.is_file():
                if entry.suffix in TEXT_EXT or entry.name in TEXT_NAMES:
                    out.append(r)

    walk(ROOT, "")
    return out


def is_allowed(rel, allow_list):
    for a in allow_list or []:
        base = a.rstrip("/")
        if rel == base or rel == a or rel.startswith(base + "/"):
            return True
    return False


def package_dirs(dirs):
    """列出所有变更包目录（支持多个根：docs/changes 与 examples）"""
    out = []
    for base in dirs or []:
        if not is_dir(base):
            continue
        for e in sorted(at(base).iterdir()):
            if e.is_dir() and re.match(r"^\d{4}-", e.name):
                out.append({"base": base, "name": e.name, "readme": f"{base}/{e.name}/README.md"})
    return out


def section(text, heading):
    """取某个二级标题下的正文（到下一个二级标题为止），找不到返回 None"""
    lines = text.splitlines()
    re_head = re.compile(r"^##\s+" + re.escape(heading) + r"\s*$")
    start = None
    for i, line in enumerate(lines):
        if re_head.match(line.strip()):
            start = i
            break
    if start is None:
        return None
    body = []
    for line in lines[start + 1:]:
        if re.match(r"^##\s+", line.strip()):
            break
        body.append(line)
    return "\n".join(body)


def check_files_exist(g):
    missing = [t for t in g.get("targets", []) if not exists(t)]
    return {"ok": not missing, "details": [f"缺少文件：{t}" for t in missing]}


def check_dirs_and_templates(g):
    details = [f"缺少目录：{d}" for d in g.get("dirs", []) if not is_dir(d)]
    tdir = CONFIG["project"]["templatesDir"]
    details += [f"缺少模板：{tdir}/{t}" for t in g.get("templates", []) if not exists(f"{tdir}/{t}")]
    return {"ok": not details, "details": details}


def check_placeholders(g):
    ph = CONFIG.get("placeholders", {})
    regex = re.compile(ph.get("pattern", "[A-Z_]+"))
    allow = ph.get("allowIn", [])
    hits = []
    for rel in text_files():
        if is_allowed(rel, allow):
            continue
        try:
            text = read(rel)
        except Exception:
            continue
        found = sorted(set(regex.findall(text)))
        if found:
            hits.append(f"{rel} → {', '.join(found[:3])}")
    return {"ok": not hits, "details": hits}


def check_change_packages(g):
    d = g.get("dir", CONFIG["project"]["changeDir"])
    details = []
    if not is_dir(d):
        return {"ok": False, "details": [f"缺少变更包目录：{d}"]}
    pattern = re.compile(g.get("dirPattern", r"^[0-9]{4}-[A-Za-z0-9-]+$"))
    names = sorted(e.name for e in at(d).iterdir() if e.is_dir() and not e.name.startswith("."))
    if not names:
        details.append("变更包目录为空：至少需要一个示例包")
    numbers = []
    for name in names:
        if not pattern.match(name):
            details.append(f"目录名不合规：{name}")
            continue
        numbers.append(int(name[:4]))
        readme = f"{d}/{name}/README.md"
        if not exists(readme):
            details.append(f"{name} 缺 README.md")
            continue
        fm = frontmatter(read(readme))
        if fm is None:
            details.append(f"{name}/README.md 缺 YAML 文档头")
            continue
        for key in g.get("requiredFrontmatter", []):
            if not fm.get(key):
                details.append(f"{name}/README.md 文档头缺字段：{key}")
        statuses = g.get("validStatuses", [])
        if statuses and fm.get("status") not in statuses:
            details.append(f"{name}/README.md status 非法：{fm.get('status') or '(空)'}")
    if g.get("sequential") and numbers:
        expected = list(range(1, len(numbers) + 1))
        if numbers != expected:
            details.append(f"编号不连续：{numbers}，应为 {expected}")
    return {"ok": not details, "details": details}


def check_index_synced(g):
    d = g.get("dir", CONFIG["project"]["changeDir"])
    f = g.get("file", CONFIG["project"]["indexFile"])
    if not exists(f):
        return {"ok": False, "details": [f"缺少文档总表：{f}"]}
    text = read(f)
    if not is_dir(d):
        return {"ok": False, "details": [f"缺少变更包目录：{d}"]}
    details = []
    for e in at(d).iterdir():
        if e.is_dir() and re.match(r"^\d{4}-", e.name):
            num = e.name[:4]
            if num not in text:
                details.append(f"总表未登记变更包编号 {num}")
    return {"ok": not details, "details": details}


def check_changelog(g):
    f = g.get("file", CONFIG["project"]["changelogFile"])
    if not exists(f):
        return {"ok": False, "details": [f"缺少变更日志：{f}"]}
    ok = bool(re.search(r"\[Unreleased\]", read(f), re.I))
    return {"ok": ok, "details": [] if ok else ["CHANGELOG 缺少 [Unreleased] 段"]}


def check_redline_coverage(g):
    f = g.get("file", CONFIG["project"]["redlineFile"])
    if not exists(f):
        return {"ok": False, "details": [f"缺少红线文件：{f}"]}
    text = read(f)
    col = g.get("requireColumn", "自动检查")
    if col not in text:
        return {"ok": False, "details": [f"红线表缺少“{col}”列"]}
    rows = 0
    details = []
    for line in text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cols = [c.strip() for c in line.split("|")[1:-1]]
        if len(cols) < 4 or not re.fullmatch(r"\d+", cols[0]):
            continue  # 表头与分隔行跳过
        rows += 1
        last = cols[-1] or ""
        if not re.match(r"^[`*\s]*(auto|manual)\s*:", last, re.I):
            details.append(f"第 {cols[0]} 条红线未写明 auto / manual 检查方式")
    if rows == 0:
        details.append("红线表里没有数据行")
    return {"ok": not details, "details": details}


def check_skill_spec(g):
    d = g.get("dir", CONFIG["project"]["skillDir"])
    skill = f"{d}/SKILL.md"
    if not exists(skill):
        return {"ok": False, "details": [f"缺少 Skill：{skill}"]}
    fm = frontmatter(read(skill))
    if fm is None:
        return {"ok": False, "details": [f"{skill} 缺 YAML frontmatter"]}
    details = []
    folder = Path(d).name
    name = fm.get("name", "")
    if name != folder:
        details.append(f"name“{name}”与目录名“{folder}”不一致")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        details.append(f"name 不合规（仅小写字母、数字、连字符）：{name}")
    desc = fm.get("description", "")
    if len(desc) < g.get("minDescriptionLength", 40):
        details.append(f"description 过短（{len(desc)} 字符），要写清做什么 + 什么时候用")
    if len(desc) > 1024:
        details.append("description 超过 1024 字符")
    for kw in g.get("triggerKeywords", []):
        if kw not in desc:
            details.append(f"description 缺触发关键词：{kw}")
    return {"ok": not details, "details": details}


def check_commands(g):
    details = []
    for key in g.get("required", []):
        c = CONFIG.get("commands", {}).get(key)
        if not c or not str(c.get("cmd", "")).strip():
            details.append(f"未配置门禁命令：{key}")
    return {"ok": not details, "details": details}


def check_frozen(g):
    if g.get("enabled") is False:
        return {"skip": "接入 git 并配置 baseRef 后把 enabled 改成 true"}
    return {"skip": "需要基准分支配置，见 scripts/README.md"}


def check_change_flow(g):
    details = []
    pkgs = package_dirs(g.get("dirs"))
    if not pkgs:
        details.append("没有找到任何变更包目录")
    for p in pkgs:
        if not exists(p["readme"]):
            details.append(f"{p['base']}/{p['name']} 缺 README.md")
            continue
        text = read(p["readme"])
        fm = frontmatter(text)
        if fm is None:
            details.append(f"{p['base']}/{p['name']}/README.md 缺 YAML 文档头")
            continue
        flow = str(fm.get("flow", "") or "").strip()
        if not flow:
            details.append(f"{p['base']}/{p['name']}/README.md 文档头缺 flow（流程档位）")
            continue
        if g.get("validFlows") and flow not in g["validFlows"]:
            details.append(f"{p['base']}/{p['name']}/README.md flow 非法：{flow}")
        if flow in g.get("disallowFlowsInPackages", []):
            details.append(f"{p['base']}/{p['name']}/README.md 标了 {flow}，但直接改不建变更包")
        sec = section(text, g.get("rationaleHeading", "流程档位"))
        if sec is None:
            details.append(f"{p['base']}/{p['name']}/README.md 缺“{g.get('rationaleHeading')}”段")
            continue
        key = g.get("rationaleKey", "判定依据")
        line = next((l for l in sec.splitlines() if key in l), None)
        if line is None:
            details.append(f"{p['base']}/{p['name']} 的流程档位段缺“{key}”")
            continue
        val = "".join(re.split(r"[:：]", line)[1:]).strip()
        while val.startswith(("-", "*", ">")):
            val = val[1:].strip()
        if len(val) < g.get("minRationaleLength", 8):
            details.append(f"{p['base']}/{p['name']} 的“{key}”为空或过短：要写清为什么走这一档")
    return {"ok": not details, "details": details}


def check_change_stage_artifacts(g):
    details = []
    for p in package_dirs(g.get("dirs")):
        if not exists(p["readme"]):
            continue
        text = read(p["readme"])
        fm = frontmatter(text)
        flow = str(fm.get("flow", "") or "").strip() if fm else ""
        if flow == "full":
            for doc in g.get("fullDocs", []):
                if not exists(f"{p['base']}/{p['name']}/{doc}"):
                    details.append(f"{p['base']}/{p['name']} 标完整流程但缺 {doc}")
            for doc, markers in g.get("fullMarkers", {}).items():
                rel = f"{p['base']}/{p['name']}/{doc}"
                if not exists(rel):
                    continue
                body = read(rel)
                if not any(m in body for m in markers):
                    details.append(f"{rel} 缺关键小节：{' / '.join(markers)}")
        elif flow == "mini":
            lines = [l.strip() for l in text.splitlines()]
            for s in g.get("miniSections", []):
                if f"## {s}" not in lines:
                    details.append(f"{p['base']}/{p['name']}/README.md 迷你流程缺“{s}”小节")
    return {"ok": not details, "details": details}


def check_redline_gate_refs(g):
    f = g.get("file", CONFIG["project"]["redlineFile"])
    if not exists(f):
        return {"ok": False, "details": [f"缺少红线文件：{f}"]}
    details = []
    gates = CONFIG.get("gates", [])
    by_id = {x.get("id"): x for x in gates}
    seen = set()
    for gid in [x.get("id") for x in gates]:
        if not re.fullmatch(r"G[0-9]{2}", gid or ""):
            details.append(f"门禁编号格式不合规：{gid}")
        if gid in seen:
            details.append(f"门禁编号重复：{gid}")
        seen.add(gid)
    rows = 0
    for line in read(f).splitlines():
        if not line.strip().startswith("|"):
            continue
        cols = [c.strip() for c in line.split("|")[1:-1]]
        if len(cols) < 4 or not re.fullmatch(r"[0-9]+", cols[0]):
            continue
        rows += 1
        last = re.sub(r"^[`*\s]+", "", cols[-1] or "").strip()
        m = re.match(r"^(auto|manual)\s*:", last, re.I)
        if not m:
            details.append(f"第 {cols[0]} 条红线未写明 auto / manual")
            continue
        if m.group(1).lower() != "auto":
            continue
        refs = sorted(set(re.findall(r"G[0-9]{2,3}", last)))
        if not refs:
            details.append(f"第 {cols[0]} 条红线写了 auto 却没点名引用任何门禁编号")
            continue
        for r in refs:
            gate = by_id.get(r)
            if gate is None:
                details.append(f"第 {cols[0]} 条红线引用了不存在的门禁 {r}")
                continue
            if gate.get("enabled") is False:
                details.append(f"第 {cols[0]} 条红线引用了已关闭的门禁 {r}；应改标 manual 或启用它")
    if rows == 0:
        details.append("红线表里没有数据行")
    return {"ok": not details, "details": details}


def check_changelog_synced(g):
    f = g.get("file", CONFIG["project"]["changelogFile"])
    if not exists(f):
        return {"ok": False, "details": [f"缺少变更日志：{f}"]}
    text = read(f)
    details = []
    for p in package_dirs(g.get("dirs", [CONFIG["project"]["changeDir"]])):
        num = p["name"][:4]
        if num not in text:
            details.append(f"变更日志未记录变更包 {num}（{p['name']}）")
    return {"ok": not details, "details": details}


def check_claude_thin_forward(g):
    f = g.get("file", "CLAUDE.md")
    if not exists(f):
        return {"ok": False, "details": [f"缺少文件：{f}"]}
    text = read(f)
    details = []
    for s in g.get("mustContain", []):
        if s not in text:
            details.append(f"{f} 未指向 {s}")
    for s in g.get("forbid", []):
        if s in text:
            details.append(f"{f} 含“{s.strip()}”，疑似写成了规则正文，应只保留一句转发")
    lines = len([l for l in text.splitlines() if l.strip()])
    if lines > g.get("maxLines", 12):
        details.append(f"{f} 有 {lines} 行有效内容，超过薄转发上限 {g.get('maxLines')}")
    return {"ok": not details, "details": details}


def check_no_stale_counts(g):
    details = []
    regexes = [re.compile(p) for p in g.get("patterns", [])]
    for rel in g.get("targets", []):
        if not exists(rel):
            details.append(f"缺少待检查文件：{rel}")
            continue
        text = read(rel)
        for i, rx in enumerate(regexes):
            found = rx.findall(text)
            if found:
                uniq = list(dict.fromkeys(found))[:2]
                details.append(f"{rel} 写死了会漂移的数字：“{'，'.join(uniq)}”（命中规则 {i + 1}）")
    return {"ok": not details, "details": details}


def check_gitignore_required(g):
    f = g.get("file", ".gitignore")
    if not exists(f):
        return {"ok": False, "details": [f"缺少文件：{f}"]}
    lines = [l.strip() for l in read(f).splitlines() if l.strip() and not l.strip().startswith("#")]
    raw = CONFIG["project"].get(g.get("dataDirKey", "dataDir"), "data/")
    data_item = raw[:-1] if raw.endswith("/") else raw
    details = []
    for item in [data_item] + g.get("required", []):
        if not any(l == item or l == item + "/" or l.startswith(item + "/") for l in lines):
            details.append(f"{f} 未忽略 {item}")
    return {"ok": not details, "details": details}


def check_single_source(g):
    details = []
    files = text_files()
    skills = [r for r in files if Path(r).name == "SKILL.md"]
    cfgs = [r for r in files if Path(r).name == "harness.config.json"]
    skill_file = g.get("skillFile", f"{CONFIG['project']['skillDir']}/SKILL.md")
    cfg_file = g.get("configFile", "harness.config.json")
    if len(skills) != 1:
        details.append(f"SKILL.md 应恰好 1 份，实际 {len(skills)} 份：{', '.join(skills) or '无'}")
    elif skills[0] != skill_file:
        details.append(f"SKILL.md 位置不符：{skills[0]}，应为 {skill_file}")
    if len(cfgs) != 1:
        details.append(f"harness.config.json 应恰好 1 份，实际 {len(cfgs)} 份：{', '.join(cfgs) or '无'}")
    elif cfgs[0] != cfg_file:
        details.append(f"配置文件位置不符：{cfgs[0]}")
    for d in g.get("forbiddenCopies", []):
        if is_dir(d):
            details.append(f"存在工具私有规则副本目录：{d}（会漂移，请删除或改为生成）")
    return {"ok": not details, "details": details}


def check_index_doc_coverage(g):
    f = g.get("file", CONFIG["project"]["indexFile"])
    if not exists(f):
        return {"ok": False, "details": [f"缺少文档地图：{f}"]}
    text = read(f)
    details = []
    for d in g.get("dirs", []):
        if not is_dir(d):
            details.append(f"缺少常青层目录：{d}")
            continue
        for e in sorted(at(d).iterdir()):
            if e.is_file() and e.name.endswith(".md"):
                name = e.name[:-3]
                if name not in text:
                    details.append(f"文档地图未登记：{d}/{e.name}")
    return {"ok": not details, "details": details}


CHECKS = {
    "files-exist": check_files_exist,
    "dirs-and-templates": check_dirs_and_templates,
    "no-unresolved-placeholders": check_placeholders,
    "change-packages": check_change_packages,
    "index-synced": check_index_synced,
    "changelog-unreleased": check_changelog,
    "redline-coverage": check_redline_coverage,
    "skill-spec": check_skill_spec,
    "commands-configured": check_commands,
    "frozen-unchanged": check_frozen,
    "change-flow-declared": check_change_flow,
    "change-stage-artifacts": check_change_stage_artifacts,
    "redline-gate-refs": check_redline_gate_refs,
    "changelog-synced": check_changelog_synced,
    "claude-thin-forward": check_claude_thin_forward,
    "no-stale-counts": check_no_stale_counts,
    "gitignore-required": check_gitignore_required,
    "single-source": check_single_source,
    "index-doc-coverage": check_index_doc_coverage,
}


def main():
    results = []
    for gate in CONFIG.get("gates", []):
        fn = CHECKS.get(gate.get("check"))
        severity = gate.get("severity", "error")
        if fn is None:
            results.append({"id": gate.get("id"), "name": gate.get("name"), "severity": severity,
                            "status": "fail", "details": [f"未实现的检查类型：{gate.get('check')}"]})
            continue
        try:
            r = fn(gate)
        except Exception as e:
            r = {"ok": False, "details": [f"执行异常：{e}"]}
        if "skip" in r:
            results.append({"id": gate.get("id"), "name": gate.get("name"), "severity": severity,
                            "status": "skip", "details": [r["skip"]]})
        else:
            results.append({"id": gate.get("id"), "name": gate.get("name"), "severity": severity,
                            "status": "pass" if r.get("ok") else "fail", "details": r.get("details", [])})

    def count(s):
        return sum(1 for r in results if r["status"] == s)

    err_fail = sum(1 for r in results if r["status"] == "fail" and r["severity"] == "error")
    warn_fail = sum(1 for r in results if r["status"] == "fail" and r["severity"] != "error")

    if AS_JSON:
        print(json.dumps({
            "project": CONFIG["project"]["name"],
            "version": CONFIG.get("version"),
            "pass": count("pass"), "fail": err_fail, "warn": warn_fail, "skip": count("skip"),
            "results": results,
        }, ensure_ascii=False, indent=2))
    else:
        print(f"{CONFIG['project']['name']} · harness {CONFIG.get('version')} · {len(CONFIG.get('gates', []))} 条门禁")
        print("─" * 64)
        for r in results:
            tag = {"pass": "PASS", "skip": "SKIP"}.get(r["status"], "WARN" if r["severity"] == "warn" else "FAIL")
            print(f"[{tag}] {r['id']} {r['name']}")
            for d in r["details"]:
                print(f"        - {d}")
        print("─" * 64)
        print(f"结果：{count('pass')} PASS / {err_fail} FAIL / {warn_fail} WARN / {count('skip')} SKIP")
        if err_fail == 0:
            print("护栏完整，可以进入下一阶段。")

    sys.exit(1 if err_fail > 0 else 0)


if __name__ == "__main__":
    main()
