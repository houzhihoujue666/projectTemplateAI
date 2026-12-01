#!/usr/bin/env node
/**
 * check-harness.mjs — 零第三方依赖的结构自检（Node 18+）
 *
 * 规则的唯一真源是根目录 harness.config.json；本文件只是它的一种执行器。
 * Python 版 scripts/check-harness.py 与本文件行为等价，二选一即可。
 *
 * 用法：
 *   node scripts/check-harness.mjs
 *   node scripts/check-harness.mjs --json
 *   node scripts/check-harness.mjs --root /path/to/another/project
 *
 * 退出码：存在 error 级失败 → 1；只有 warn 或全部通过 → 0。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const AS_JSON = argv.includes('--json');
const rootIdx = argv.indexOf('--root');
const ROOT = rootIdx !== -1 && argv[rootIdx + 1]
  ? path.resolve(argv[rootIdx + 1])
  : path.resolve(SCRIPT_DIR, '..');

const CONFIG_PATH = path.join(ROOT, 'harness.config.json');
const SKIP_DIRS = new Set(['.git', 'node_modules', '.venv', '__pycache__', 'dist', 'build', 'coverage', '.cache']);
const TEXT_EXT = new Set(['.md', '.json', '.yml', '.yaml', '.cff', '.mjs', '.js', '.cjs', '.ts', '.py', '.txt', '.sh', '.toml', '.cfg', '.ini', '.xml', '.html', '.css']);
const TEXT_NAMES = new Set(['.gitignore', '.gitattributes', '.editorconfig', '.env.example', 'LICENSE', 'Makefile']);

const at = (rel) => path.join(ROOT, rel);
const exists = (rel) => fs.existsSync(at(rel));
const isDir = (rel) => exists(rel) && fs.statSync(at(rel)).isDirectory();
const read = (rel) => fs.readFileSync(at(rel), 'utf8');

function fail(msg) {
  console.error(`[harness] ${msg}`);
  process.exit(2);
}

if (!exists('harness.config.json')) fail(`找不到配置文件：${CONFIG_PATH}`);
let config;
try {
  config = JSON.parse(read('harness.config.json'));
} catch (e) {
  fail(`harness.config.json 不是合法 JSON：${e.message}`);
}

/** 解析 YAML frontmatter 的键值（够用即可，不引入 YAML 依赖） */
function frontmatter(text) {
  const m = text.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].replace(/\s+#.*$/, '').trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[kv[1]] = v;
  }
  return out;
}

/** 递归收集文本文件的相对路径 */
function textFiles() {
  const out = [];
  function walk(dir, rel) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(at(r), r);
      } else if (entry.isFile()) {
        if (TEXT_EXT.has(path.extname(entry.name)) || TEXT_NAMES.has(entry.name)) out.push(r);
      }
    }
  }
  walk(ROOT, '');
  return out;
}

function isAllowed(rel, allowList) {
  return (allowList || []).some((a) => {
    const base = a.replace(/\/$/, '');
    return rel === base || rel === a || rel.startsWith(`${base}/`);
  });
}

/** 列出所有变更包目录（支持多个根：docs/changes 与 examples） */
function packageDirs(dirs) {
  const out = [];
  for (const base of dirs || []) {
    if (!isDir(base)) continue;
    for (const e of fs.readdirSync(at(base), { withFileTypes: true })) {
      if (e.isDirectory() && /^\d{4}-/.test(e.name)) {
        out.push({ base, name: e.name, readme: `${base}/${e.name}/README.md` });
      }
    }
  }
  return out;
}

/** 取某个二级标题下的正文（到下一个二级标题为止），找不到返回 null */
function section(text, heading) {
  const lines = text.split(/\r?\n/);
  const re = new RegExp(`^##\\s+${heading}\\s*$`);
  const start = lines.findIndex((l) => re.test(l.trim()));
  if (start === -1) return null;
  const body = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s+/.test(lines[i].trim())) break;
    body.push(lines[i]);
  }
  return body.join('\n');
}

/** 每个检查函数返回 { ok: boolean, details: string[] } 或 { skip: string } */
const CHECKS = {
  'files-exist': (g) => {
    const missing = (g.targets || []).filter((t) => !exists(t));
    return { ok: missing.length === 0, details: missing.map((t) => `缺少文件：${t}`) };
  },

  'dirs-and-templates': (g) => {
    const details = [];
    for (const d of g.dirs || []) if (!isDir(d)) details.push(`缺少目录：${d}`);
    const tdir = config.project.templatesDir;
    for (const t of g.templates || []) if (!exists(`${tdir}/${t}`)) details.push(`缺少模板：${tdir}/${t}`);
    return { ok: details.length === 0, details };
  },

  'no-unresolved-placeholders': (g) => {
    const ph = config.placeholders || {};
    const re = new RegExp(ph.pattern || '[A-Z_]+', 'g');
    const allow = ph.allowIn || [];
    const hits = [];
    for (const rel of textFiles()) {
      if (isAllowed(rel, allow)) continue;
      let text;
      try { text = read(rel); } catch { continue; }
      const found = text.match(re);
      if (found) hits.push(`${rel} → ${[...new Set(found)].slice(0, 3).join(', ')}`);
    }
    return { ok: hits.length === 0, details: hits };
  },

  'change-packages': (g) => {
    const dir = g.dir || config.project.changeDir;
    const details = [];
    if (!isDir(dir)) return { ok: false, details: [`缺少变更包目录：${dir}`] };
    const pattern = new RegExp(g.dirPattern || '^[0-9]{4}-[A-Za-z0-9-]+$');
    const dirs = fs.readdirSync(at(dir), { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .map((e) => e.name).sort();

    if (dirs.length === 0) details.push('变更包目录为空：至少需要一个示例包');
    const numbers = [];
    for (const name of dirs) {
      if (!pattern.test(name)) { details.push(`目录名不合规：${name}`); continue; }
      const num = Number(name.slice(0, 4));
      numbers.push(num);
      const readme = `${dir}/${name}/README.md`;
      if (!exists(readme)) { details.push(`${name} 缺 README.md`); continue; }
      const fm = frontmatter(read(readme));
      if (!fm) { details.push(`${name}/README.md 缺 YAML 文档头`); continue; }
      for (const key of g.requiredFrontmatter || []) {
        if (!fm[key] || String(fm[key]).length === 0) details.push(`${name}/README.md 文档头缺字段：${key}`);
      }
      if (g.validStatuses && !g.validStatuses.includes(fm.status)) {
        details.push(`${name}/README.md status 非法：${fm.status || '(空)'}`);
      }
    }
    if (g.sequential && numbers.length) {
      const expected = Array.from({ length: numbers.length }, (_, i) => i + 1);
      if (numbers.join(',') !== expected.join(',')) {
        details.push(`编号不连续：${numbers.join(',')}，应为 ${expected.join(',')}`);
      }
    }
    return { ok: details.length === 0, details };
  },

  'index-synced': (g) => {
    const dir = g.dir || config.project.changeDir;
    const file = g.file || config.project.indexFile;
    const details = [];
    if (!exists(file)) return { ok: false, details: [`缺少文档总表：${file}`] };
    const text = read(file);
    if (!isDir(dir)) return { ok: false, details: [`缺少变更包目录：${dir}`] };
    for (const name of fs.readdirSync(at(dir), { withFileTypes: true })
      .filter((e) => e.isDirectory() && /^\d{4}-/.test(e.name)).map((e) => e.name)) {
      const num = name.slice(0, 4);
      if (!text.includes(num)) details.push(`总表未登记变更包编号 ${num}`);
    }
    return { ok: details.length === 0, details };
  },

  'changelog-unreleased': (g) => {
    const file = g.file || config.project.changelogFile;
    if (!exists(file)) return { ok: false, details: [`缺少变更日志：${file}`] };
    const ok = /\[Unreleased\]/i.test(read(file));
    return { ok, details: ok ? [] : ['CHANGELOG 缺少 [Unreleased] 段'] };
  },

  'redline-coverage': (g) => {
    const file = g.file || config.project.redlineFile;
    if (!exists(file)) return { ok: false, details: [`缺少红线文件：${file}`] };
    const text = read(file);
    if (!text.includes(g.requireColumn || '自动检查')) {
      return { ok: false, details: [`红线表缺少“${g.requireColumn}”列`] };
    }
    let rows = 0;
    const details = [];
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim().startsWith('|')) continue;
      const cols = line.split('|').slice(1, -1).map((s) => s.trim());
      if (cols.length < 4 || !/^\d+$/.test(cols[0])) continue; // 表头与分隔行跳过
      rows += 1;
      const last = cols[cols.length - 1] || '';
      if (!/^[`*\s]*(auto|manual)\s*:/i.test(last)) details.push(`第 ${cols[0]} 条红线未写明 auto / manual 检查方式`);
    }
    if (rows === 0) details.push('红线表里没有数据行');
    return { ok: details.length === 0, details };
  },

  'skill-spec': (g) => {
    const dir = g.dir || config.project.skillDir;
    const details = [];
    const skill = `${dir}/SKILL.md`;
    if (!exists(skill)) return { ok: false, details: [`缺少 Skill：${skill}`] };
    const fm = frontmatter(read(skill));
    if (!fm) return { ok: false, details: [`${skill} 缺 YAML frontmatter`] };
    const folder = path.basename(dir);
    if (fm.name !== folder) details.push(`name“${fm.name}”与目录名“${folder}”不一致`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.name || '')) details.push(`name 不合规（仅小写字母、数字、连字符）：${fm.name}`);
    const desc = fm.description || '';
    if (desc.length < (g.minDescriptionLength || 40)) details.push(`description 过短（${desc.length} 字符），要写清做什么 + 什么时候用`);
    if (desc.length > 1024) details.push('description 超过 1024 字符');
    for (const kw of g.triggerKeywords || []) {
      if (!desc.includes(kw)) details.push(`description 缺触发关键词：${kw}`);
    }
    return { ok: details.length === 0, details };
  },

  'commands-configured': (g) => {
    const details = [];
    for (const key of g.required || []) {
      const c = (config.commands || {})[key];
      if (!c || !c.cmd || String(c.cmd).trim().length === 0) details.push(`未配置门禁命令：${key}`);
    }
    return { ok: details.length === 0, details };
  },

  'frozen-unchanged': (g) => {
    if (g.enabled === false) return { skip: '接入 git 并配置 baseRef 后把 enabled 改成 true' };
    // 可选实现：用 git diff 比对基准分支，检查冻结路径是否被修改。
    // 模板保持零依赖，此处只给入口与提示，具体用法见 scripts/README.md。
    return { skip: '需要基准分支配置，见 scripts/README.md' };
  },

  'change-flow-declared': (g) => {
    const details = [];
    const pkgs = packageDirs(g.dirs);
    if (pkgs.length === 0) details.push('没有找到任何变更包目录');
    for (const p of pkgs) {
      if (!exists(p.readme)) { details.push(`${p.base}/${p.name} 缺 README.md`); continue; }
      const text = read(p.readme);
      const fm = frontmatter(text);
      if (!fm) { details.push(`${p.base}/${p.name}/README.md 缺 YAML 文档头`); continue; }
      const flow = String(fm.flow || '').trim();
      if (!flow) { details.push(`${p.base}/${p.name}/README.md 文档头缺 flow（流程档位）`); continue; }
      if (g.validFlows && !g.validFlows.includes(flow)) details.push(`${p.base}/${p.name}/README.md flow 非法：${flow}`);
      if ((g.disallowFlowsInPackages || []).includes(flow)) details.push(`${p.base}/${p.name}/README.md 标了 ${flow}，但直接改不建变更包`);
      const sec = section(text, g.rationaleHeading || '流程档位');
      if (sec === null) { details.push(`${p.base}/${p.name}/README.md 缺“${g.rationaleHeading}”段`); continue; }
      const key = g.rationaleKey || '判定依据';
      const line = sec.split('\n').find((l) => l.includes(key));
      if (!line) { details.push(`${p.base}/${p.name} 的流程档位段缺“${key}”`); continue; }
      let val = line.split(/[:：]/).slice(1).join('').trim();
      while (val.startsWith('-') || val.startsWith('*') || val.startsWith('>')) val = val.slice(1).trim();
      if (val.length < (g.minRationaleLength || 8)) details.push(`${p.base}/${p.name} 的“${key}”为空或过短：要写清为什么走这一档`);
    }
    return { ok: details.length === 0, details };
  },

  'change-stage-artifacts': (g) => {
    const details = [];
    for (const p of packageDirs(g.dirs)) {
      if (!exists(p.readme)) continue;
      const text = read(p.readme);
      const fm = frontmatter(text);
      const flow = fm ? String(fm.flow || '').trim() : '';
      if (flow === 'full') {
        for (const doc of g.fullDocs || []) {
          if (!exists(`${p.base}/${p.name}/${doc}`)) details.push(`${p.base}/${p.name} 标完整流程但缺 ${doc}`);
        }
        for (const [doc, markers] of Object.entries(g.fullMarkers || {})) {
          const rel = `${p.base}/${p.name}/${doc}`;
          if (!exists(rel)) continue;
          const body = read(rel);
          if (!(markers || []).some((m) => body.includes(m))) details.push(`${rel} 缺关键小节：${markers.join(' / ')}`);
        }
      } else if (flow === 'mini') {
        const lines = text.split('\n').map((l) => l.trim());
        for (const s of g.miniSections || []) {
          if (!lines.includes(`## ${s}`)) details.push(`${p.base}/${p.name}/README.md 迷你流程缺“${s}”小节`);
        }
      }
    }
    return { ok: details.length === 0, details };
  },

  'redline-gate-refs': (g) => {
    const file = g.file || config.project.redlineFile;
    const details = [];
    if (!exists(file)) return { ok: false, details: [`缺少红线文件：${file}`] };
    const gates = config.gates || [];
    const byId = new Map(gates.map((x) => [x.id, x]));
    const seen = new Set();
    for (const id of gates.map((x) => x.id)) {
      if (!/^G[0-9]{2}$/.test(id || '')) details.push(`门禁编号格式不合规：${id}`);
      if (seen.has(id)) details.push(`门禁编号重复：${id}`);
      seen.add(id);
    }
    let rows = 0;
    for (const line of read(file).split('\n')) {
      if (!line.trim().startsWith('|')) continue;
      const cols = line.split('|').slice(1, -1).map((s) => s.trim());
      if (cols.length < 4 || !/^[0-9]+$/.test(cols[0])) continue;
      rows += 1;
      const last = (cols[cols.length - 1] || '').replace(/^[`*\s]+/, '').trim();
      const kind = (last.match(/^(auto|manual)\s*:/i) || [])[1];
      if (!kind) { details.push(`第 ${cols[0]} 条红线未写明 auto / manual`); continue; }
      if (kind.toLowerCase() !== 'auto') continue;
      const refs = [...new Set(last.match(/G[0-9]{2,3}/g) || [])];
      if (refs.length === 0) { details.push(`第 ${cols[0]} 条红线写了 auto 却没点名引用任何门禁编号`); continue; }
      for (const r of refs) {
        const gate = byId.get(r);
        if (!gate) { details.push(`第 ${cols[0]} 条红线引用了不存在的门禁 ${r}`); continue; }
        if (gate.enabled === false) details.push(`第 ${cols[0]} 条红线引用了已关闭的门禁 ${r}；应改标 manual 或启用它`);
      }
    }
    if (rows === 0) details.push('红线表里没有数据行');
    return { ok: details.length === 0, details };
  },

  'changelog-synced': (g) => {
    const file = g.file || config.project.changelogFile;
    if (!exists(file)) return { ok: false, details: [`缺少变更日志：${file}`] };
    const text = read(file);
    const details = [];
    for (const p of packageDirs(g.dirs || [config.project.changeDir])) {
      const num = p.name.slice(0, 4);
      if (!text.includes(num)) details.push(`变更日志未记录变更包 ${num}（${p.name}）`);
    }
    return { ok: details.length === 0, details };
  },

  'claude-thin-forward': (g) => {
    const file = g.file || 'CLAUDE.md';
    if (!exists(file)) return { ok: false, details: [`缺少文件：${file}`] };
    const text = read(file);
    const details = [];
    for (const s of g.mustContain || []) if (!text.includes(s)) details.push(`${file} 未指向 ${s}`);
    for (const s of g.forbid || []) if (text.includes(s)) details.push(`${file} 含“${s.trim()}”，疑似写成了规则正文，应只保留一句转发`);
    const lines = text.split('\n').filter((l) => l.trim()).length;
    if (lines > (g.maxLines || 12)) details.push(`${file} 有 ${lines} 行有效内容，超过薄转发上限 ${g.maxLines}`);
    return { ok: details.length === 0, details };
  },

  'no-stale-counts': (g) => {
    const details = [];
    const regexes = (g.patterns || []).map((p) => new RegExp(p, 'g'));
    for (const rel of g.targets || []) {
      if (!exists(rel)) { details.push(`缺少待检查文件：${rel}`); continue; }
      const text = read(rel);
      regexes.forEach((re, i) => {
        const found = text.match(re);
        if (found) details.push(`${rel} 写死了会漂移的数字：“${[...new Set(found)].slice(0, 2).join('，')}”（命中规则 ${i + 1}）`);
      });
    }
    return { ok: details.length === 0, details };
  },

  'gitignore-required': (g) => {
    const file = g.file || '.gitignore';
    if (!exists(file)) return { ok: false, details: [`缺少文件：${file}`] };
    const lines = read(file).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    const raw = config.project[g.dataDirKey || 'dataDir'] || 'data/';
    const dataItem = raw.endsWith('/') ? raw.slice(0, -1) : raw;
    const details = [];
    for (const item of [dataItem, ...(g.required || [])]) {
      if (!lines.some((l) => l === item || l === `${item}/` || l.startsWith(`${item}/`))) details.push(`${file} 未忽略 ${item}`);
    }
    return { ok: details.length === 0, details };
  },

  'single-source': (g) => {
    const details = [];
    const files = textFiles();
    const skills = files.filter((r) => path.basename(r) === 'SKILL.md');
    const cfgs = files.filter((r) => path.basename(r) === 'harness.config.json');
    const skillFile = g.skillFile || `${config.project.skillDir}/SKILL.md`;
    const cfgFile = g.configFile || 'harness.config.json';
    if (skills.length !== 1) details.push(`SKILL.md 应恰好 1 份，实际 ${skills.length} 份：${skills.join(', ') || '无'}`);
    else if (skills[0] !== skillFile) details.push(`SKILL.md 位置不符：${skills[0]}，应为 ${skillFile}`);
    if (cfgs.length !== 1) details.push(`harness.config.json 应恰好 1 份，实际 ${cfgs.length} 份：${cfgs.join(', ') || '无'}`);
    else if (cfgs[0] !== cfgFile) details.push(`配置文件位置不符：${cfgs[0]}`);
    for (const d of g.forbiddenCopies || []) if (isDir(d)) details.push(`存在工具私有规则副本目录：${d}（会漂移，请删除或改为生成）`);
    return { ok: details.length === 0, details };
  },

  'index-doc-coverage': (g) => {
    const file = g.file || config.project.indexFile;
    if (!exists(file)) return { ok: false, details: [`缺少文档地图：${file}`] };
    const text = read(file);
    const details = [];
    for (const d of g.dirs || []) {
      if (!isDir(d)) { details.push(`缺少常青层目录：${d}`); continue; }
      for (const e of fs.readdirSync(at(d), { withFileTypes: true })) {
        if (!e.isFile() || !e.name.endsWith('.md')) continue;
        const name = e.name.slice(0, -3);
        if (!text.includes(name)) details.push(`文档地图未登记：${d}/${e.name}`);
      }
    }
    return { ok: details.length === 0, details };
  },
};

/** 执行全部 gates */
const results = [];
for (const gate of config.gates || []) {
  const fn = CHECKS[gate.check];
  if (!fn) {
    results.push({ id: gate.id, name: gate.name, severity: gate.severity || 'error', status: 'fail', details: [`未实现的检查类型：${gate.check}`] });
    continue;
  }
  let r;
  try { r = fn(gate); } catch (e) {
    r = { ok: false, details: [`执行异常：${e.message}`] };
  }
  if (r.skip) {
    results.push({ id: gate.id, name: gate.name, severity: gate.severity || 'error', status: 'skip', details: [r.skip] });
  } else {
    results.push({ id: gate.id, name: gate.name, severity: gate.severity || 'error', status: r.ok ? 'pass' : 'fail', details: r.details || [] });
  }
}

const count = (s) => results.filter((r) => r.status === s).length;
const errFail = results.filter((r) => r.status === 'fail' && r.severity === 'error').length;
const warnFail = results.filter((r) => r.status === 'fail' && r.severity !== 'error').length;

if (AS_JSON) {
  console.log(JSON.stringify({
    project: config.project.name,
    version: config.version,
    pass: count('pass'), fail: errFail, warn: warnFail, skip: count('skip'),
    results,
  }, null, 2));
} else {
  console.log(`${config.project.name} · harness ${config.version} · ${config.gates.length} 条门禁`);
  console.log('─'.repeat(64));
  for (const r of results) {
    const tag = r.status === 'pass' ? 'PASS' : r.status === 'skip' ? 'SKIP' : r.severity === 'warn' ? 'WARN' : 'FAIL';
    console.log(`[${tag}] ${r.id} ${r.name}`);
    for (const d of r.details) console.log(`        - ${d}`);
  }
  console.log('─'.repeat(64));
  console.log(`结果：${count('pass')} PASS / ${errFail} FAIL / ${warnFail} WARN / ${count('skip')} SKIP`);
  if (errFail === 0) console.log('护栏完整，可以进入下一阶段。');
}

process.exit(errFail > 0 ? 1 : 0);
