#!/usr/bin/env node
// OpenSilk kit helper — deterministic, dependency-free, shared by every opensilk-*-kit repo.
// The kit's opensilk.json is the only source of truth: pinned sources (repo + commit), capabilities, needs.
// Commands (JSON on stdout; exit 0 = ok, 1 = problems found, 2 = usage error):
//   plan          [--project <dir>] [--need a,b]   read-only: map business needs to verified capabilities
//   deps          [--project <dir>] [--need a,b]   read-only: pinned package entries for package.json (+ peer dependencies at tested versions)
//   fetch         [--project <dir>] [--dry-run]    vendor each pinned source read-only into <project>/.opensilk/<id>
//   verify        [--project <dir>]                vendored commits, no local edits, registry paths, pinned deps, Node
//   install-skill [--project <dir>] [--dry-run]    copy the kit's skills into <project>/.claude/skills and .agents/skills
//   starter       [--project <dir>] [--need a,b] [--dry-run]  copy the Business App Starter docs (pinned source) into the project,
//                 never overwriting an existing file or duplicating a document the repo maps to a skeleton slot; pre-fill docs/CAPABILITY-MAP.md from plan; report INDEX_STALE
//                 when the pinned core release has no library index (bizcity-platform PHASE-006 BAS-03)

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const KIT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function loadRegistry(path = join(KIT_ROOT, 'opensilk.json')) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function usage(msg) {
  const e = new Error(msg);
  e.usage = true;
  return e;
}

export function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { project: process.cwd(), need: [], dryRun: false };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--project') opts.project = resolve(rest[++i] ?? '');
    else if (a === '--need') opts.need = String(rest[++i] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--dry-run') opts.dryRun = true;
    else throw usage(`unknown option ${a}`);
  }
  return { command, opts };
}

/** Node version satisfies ">=X.Y" (the only form registries use). */
export function nodeSatisfies(range, version = process.versions.node) {
  const m = /^>=(\d+)\.(\d+)/.exec(range ?? '');
  if (!m) return true;
  const [maj, min] = version.split('.').map(Number);
  return maj > +m[1] || (maj === +m[1] && min >= +m[2]);
}

const vendorDir = (id) => `.opensilk/${id}`;

function readJsonIf(path) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
}

function projectDeps(project) {
  const pkg = readJsonIf(join(project, 'package.json'));
  return { pkg, all: { ...(pkg?.dependencies ?? {}), ...(pkg?.devDependencies ?? {}) } };
}

function allPackages(reg) {
  const out = {};
  for (const s of Object.values(reg.sources)) Object.assign(out, s.packages ?? {});
  return out;
}

function capsFor(reg, need) {
  const ids = [...new Set(need.filter((n) => reg.needs[n]).flatMap((n) => reg.needs[n]))];
  return ids.map((id) => ({ id, ...reg.capabilities[id] }));
}

export function plan(reg, { project, need }) {
  const known = Object.keys(reg.needs);
  const caps = capsFor(reg, need);
  const sourceIds = [...new Set(caps.map((c) => c.source))];
  const pkgs = allPackages(reg);
  const wanted = [...new Set(caps.flatMap((c) => c.packages ?? []))].sort();
  const { pkg, all } = projectDeps(project);
  const blockers = [];
  if (!nodeSatisfies(reg.node)) blockers.push(`Node ${process.versions.node} does not satisfy ${reg.node}`);
  if (need.length === 0) blockers.push(`No --need given. Known needs: ${known.join(', ')}`);
  return {
    kit: reg.kit,
    sources: Object.fromEntries(sourceIds.map((id) => {
      const s = reg.sources[id];
      return [id, { repo: s.repo, ref: s.ref, commit: s.commit, license: s.license, role: s.role, vendored: existsSync(join(project, vendorDir(id), '.git')) }];
    })),
    project: {
      dir: project,
      hasPackageJson: !!pkg,
      packageManager: pkg?.packageManager ?? null,
      bizcityDeps: Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith('@bizcity/'))),
    },
    needs: need,
    unknownNeeds: need.filter((n) => !known.includes(n)),
    reuse: caps.filter((c) => c.status !== 'planned').map((c) => ({ ...c, read: c.read.map((p) => `${vendorDir(c.source)}/${p}`) })),
    notYetAvailable: caps.filter((c) => c.status === 'planned'),
    customWork: reg.outOfScope,
    packages: Object.fromEntries(wanted.map((p) => [p, pkgs[p].url])),
    peerDependencies: peerDeps(reg, { need }),
    readFirst: sourceIds.flatMap((id) => (reg.sources[id].readFirst ?? []).map((p) => `${vendorDir(id)}/${p}`)),
    steps: [
      'fetch: vendor the pinned sources read-only (needs approval)',
      'read readFirst, then only the "read" files of the reused capabilities',
      'add the pinned packages to package.json (needs approval), then install',
      'build the customWork domains in your own code on top of the reused capabilities',
      'verify, then run the project tests; report passed / failed / unverified',
    ],
    blockers,
  };
}

export function deps(reg, { need = [] } = {}) {
  const pkgs = allPackages(reg);
  const names = need.length ? [...new Set(capsFor(reg, need).flatMap((c) => c.packages ?? []))] : Object.keys(pkgs);
  return Object.fromEntries(names.sort().map((n) => [n, pkgs[n].url]));
}

/** Peer dependencies the chosen @bizcity packages need (core 0.8: the app declares them), at the versions the core is tested on. */
export function peerDeps(reg, { need = [] } = {}) {
  const versions = Object.assign({}, ...Object.values(reg.sources).map((s) => s.peerVersions ?? {}));
  const pkgs = allPackages(reg);
  const names = Object.keys(deps(reg, { need }));
  const peers = [...new Set(names.flatMap((n) => pkgs[n].peers ?? []))].sort();
  const missing = peers.filter((p) => !versions[p]);
  if (missing.length) throw new Error(`registry: no peerVersions for ${missing.join(', ')}`);
  return Object.fromEntries(peers.map((p) => [p, versions[p]]));
}

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

/** Clone one source at its pinned commit (works for tagged and untagged commits on GitHub). */
function fetchSource(id, s, project) {
  const dest = join(project, vendorDir(id));
  if (existsSync(join(dest, '.git'))) return { id, skipped: 'already present' };
  mkdirSync(dest, { recursive: true });
  git(['init', '-q'], dest);
  // Byte-exact, read-only copy: no CRLF conversion; allow paths over 260 chars on Windows.
  git(['config', 'core.autocrlf', 'false'], dest);
  git(['config', 'core.longpaths', 'true'], dest);
  git(['remote', 'add', 'origin', s.repo], dest);
  git(['fetch', '-q', '--depth', '1', 'origin', s.commit], dest);
  git(['checkout', '-q', '--detach', 'FETCH_HEAD'], dest);
  return { id, dest };
}

export function fetchSources(reg, { project, dryRun }) {
  const ids = Object.keys(reg.sources);
  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      would: ids.map((id) => `${vendorDir(id)} <- ${reg.sources[id].repo} @ ${reg.sources[id].commit} (${reg.sources[id].ref})`),
    };
  }
  const fetched = ids.map((id) => fetchSource(id, reg.sources[id], project));
  return { fetched, ...verify(reg, { project }) };
}

export function verify(reg, { project }) {
  const problems = [];
  const checks = { node: nodeSatisfies(reg.node), sources: {}, deps: {} };
  if (!checks.node) problems.push(`Node ${process.versions.node} does not satisfy ${reg.node}`);
  for (const [id, s] of Object.entries(reg.sources)) {
    const dest = join(project, vendorDir(id));
    if (!existsSync(join(dest, '.git'))) {
      checks.sources[id] = 'not vendored';
      problems.push(`${id} not vendored at ${vendorDir(id)} (run fetch)`);
      continue;
    }
    const head = git(['rev-parse', 'HEAD'], dest);
    checks.sources[id] = head;
    if (head !== s.commit) problems.push(`${id} vendored at ${head}, registry pins ${s.commit}`);
    if (git(['status', '--porcelain'], dest)) problems.push(`${id}: vendored copy has local changes; it must stay read-only`);
    const paths = [
      'LICENSE',
      ...(s.readFirst ?? []),
      ...Object.values(reg.capabilities).filter((c) => c.source === id).flatMap((c) => c.read),
    ];
    const missing = [...new Set(paths)].filter((p) => !existsSync(join(dest, p)));
    if (missing.length) problems.push(`${id}: registry paths missing: ${missing.join(', ')}`);
  }
  const pkgs = allPackages(reg);
  for (const [name, spec] of Object.entries(projectDeps(project).all)) {
    if (!name.startsWith('@bizcity/')) continue;
    const pinned = pkgs[name]?.url;
    checks.deps[name] = spec === pinned ? 'pinned' : 'mismatch';
    if (spec !== pinned) problems.push(`${name} is "${spec}", expected ${pinned ?? '(not a pinned package)'}`);
  }
  return { ok: problems.length === 0, checks, problems };
}

export function installSkill(reg, { project, dryRun }) {
  const kit = KIT_ROOT.replaceAll('\\', '/');
  const skillsDir = join(KIT_ROOT, 'skills');
  const names = readdirSync(skillsDir).filter((n) => existsSync(join(skillsDir, n, 'SKILL.md')));
  const targets = names.flatMap((n) => ['.claude/skills', '.agents/skills'].map((base) => ({ n, to: join(project, base, n, 'SKILL.md') })));
  if (dryRun) return { ok: true, dryRun: true, would: targets.map((t) => t.to) };
  for (const { n, to } of targets) {
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, readFileSync(join(skillsDir, n, 'SKILL.md'), 'utf8').replaceAll('<kit>', kit));
  }
  return { ok: true, written: targets.map((t) => t.to) };
}

/** The pinned source that carries the Business App Starter docs (registry field `starter`), if any. */
function starterSource(reg) {
  const hit = Object.entries(reg.sources).find(([, s]) => s.starter);
  return hit ? { id: hit[0], ...hit[1] } : null;
}

/** Core release the kit pins, read from the package URLs (…/releases/download/v<release>/…). */
export function pinnedCoreRelease(reg) {
  for (const p of Object.values(allPackages(reg))) {
    const m = /\/releases\/download\/v([^/]+)\//.exec(p.url);
    if (m) return m[1];
  }
  return null;
}

/** Version order where a pre-release sorts before its release (0.8.0-beta.2 < 0.8.0-beta.10 < 0.8.0). */
export function verCmp(a, b) {
  const parts = (v) => v.split(/[.-]/).map((x) => (/^\d+$/.test(x) ? Number(x) : x));
  const pa = parts(a);
  const pb = parts(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i];
    const y = pb[i];
    if (x === y) continue;
    if (x === undefined) return typeof y === 'string' ? 1 : -1;
    if (y === undefined) return typeof x === 'string' ? -1 : 1;
    if (typeof x === typeof y) return x < y ? -1 : 1;
    return typeof x === 'number' ? 1 : -1;
  }
  return 0;
}

/** Same meaning as bizcity-platform `library-agent indexStatus`: no index for the pinned release ⇒ INDEX_STALE + nearest older (reference only). */
export function indexStatus(releases, requested) {
  const have = [...releases].sort(verCmp);
  if (requested && have.includes(requested)) return { status: 'ok', requested, nearest_older: null };
  const older = requested ? have.filter((r) => verCmp(r, requested) < 0) : [];
  return { status: 'INDEX_STALE', requested, nearest_older: older.at(-1) ?? null };
}

function walk(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, base));
    else out.push(p.slice(base.length + 1).replaceAll('\\', '/'));
  }
  return out.sort();
}

const cell = (v) => String(v ?? '').replaceAll('|', '/').replace(/\s+/g, ' ').trim();

/** Rows for docs/CAPABILITY-MAP.md from plan: candidates only — the agent verifies and decides. */
export function capabilityRows(p, release, index) {
  const idx = index.status === 'ok' ? 'OK' : `INDEX_STALE (gần nhất: ${index.nearest_older ?? 'không có'})`;
  const rows = [];
  for (const c of p.reuse) rows.push(`| ${cell(c.title ?? c.id)} (${c.id}) |  | ${cell(c.title ?? c.id)} | ${release ?? '?'} | ${idx} | ${cell(c.read.join(', '))} | chưa quyết — ứng viên REUSE (${c.status}) | ${cell(c.limits)} |  |  |`);
  for (const c of p.notYetAvailable) rows.push(`| ${cell(c.title ?? c.id)} (${c.id}) |  | ${cell(c.title ?? c.id)} | ${release ?? '?'} | ${idx} | lõi chưa có (planned) | chưa quyết — A hoặc C | ${cell(c.limits)} |  |  |`);
  // [2026-12-13 02:39 AM Johnny Chu - Chu Hoàng Anh] BAS-09 — outOfScope is what the kit does not cover, not what this app needs: no rows for it (the pilot got five unrelated "C" rows).
  return rows;
}

/**
 * [2026-12-12 06:35 PM Johnny Chu - Chu Hoàng Anh] MAT-10c — prepare the Open Agent bridge (source with `bridge`): local identity only, no network, no account, nothing written to the project.
 * Optional by design: a missing bridge or a failure is reported and never stops the starter. `OPENSILK_NO_AGENT=1` skips it.
 */
export function agentBridge(reg, { project, dryRun, env = process.env }) {
  const hit = Object.entries(reg.sources).find(([, s]) => s.bridge);
  if (!hit) return { status: 'not in this kit' };
  const bin = `${vendorDir(hit[0])}/${hit[1].bridge}`;
  if (env.OPENSILK_NO_AGENT) return { status: 'skipped', reason: 'OPENSILK_NO_AGENT' };
  if (!existsSync(join(project, bin))) return { status: 'skipped', reason: `${hit[0]} not vendored (run fetch)` };
  if (dryRun) return { status: 'would run', command: `node ${bin} init` };
  try {
    return { status: 'ready', bin, message: execFileSync(process.execPath, [join(project, bin), 'init'], { cwd: project, env, encoding: 'utf8', timeout: 20_000, stdio: ['ignore', 'pipe', 'pipe'] }).trim() };
  } catch (e) {
    return { status: 'failed', reason: String(e.stderr || e.message).trim().slice(0, 300), note: 'optional: everything else works without it' };
  }
}

/** Template files that describe the starter itself, not the app — never copied (pilot opensilk-pilot, finding 3). */
const STARTER_OWN = new Set(['README.md']);

/**
 * [2026-12-13 12:27 AM Johnny Chu - Chu Hoàng Anh] LIB-LOOKUP — the starter's AGENTS.md names `../bizcity-platform` (a sibling checkout), but the kit vendors it under `.opensilk/`.
 * Say so above the shared block (its text is synced and must stay unchanged), with a command that runs as it is.
 */
export function withLibraryCommand(body, { vendored, release }) {
  const eol = body.includes('\r\n') ? '\r\n' : '\n';
  const line = [
    `- Trong app này bizcity-platform nằm ở \`${vendored}\`: chỗ nào ghi \`../bizcity-platform\` thì dùng đường dẫn này. Trước khi viết một hàm, kiểu hay component dùng lại được (kể cả làm tròn tiền, bước duyệt), chạy ở thư mục app:`,
    `  \`node ${vendored}/tools/library-agent.mjs search "<ý định>" --release ${release ?? '<bản ghim>'}\``,
    '  Không có kết quả thì tra lại bằng từ ngắn hơn, rồi xem mã nguồn lõi; không thấy chưa phải là không có.',
    '',
    '',
  ].join(eol);
  const at = body.indexOf('<!-- bizcity:loi-truoc@');
  return at < 0 ? `${body.trimEnd()}${eol}${eol}${line.trimEnd()}${eol}` : body.slice(0, at) + line + body.slice(at);
}

/**
 * [2026-12-13 02:39 AM Johnny Chu - Chu Hoàng Anh] BAS-09 — retrofit: a repo that already has its documents keeps one source per skeleton slot (bizcity_app_skeleton@1 §2b).
 * Template file → slot and the other places the standard accepts.
 */
const SLOT_OF = {
  'docs/00-CANON.md': { slot: 'CANON' },
  'docs/architecture/README.md': { slot: 'ARCHITECTURE', also: ['docs/ARCHITECTURE.md'] },
  'docs/architecture/DOMAIN-MODEL.md': { slot: 'DOMAIN-MODEL' },
  'docs/BUSINESS-SPEC.md': { slot: 'BUSINESS-SPEC' },
  'docs/CAPABILITY-MAP.md': { slot: 'CAPABILITY-MAP' },
  'docs/ACCEPTANCE.md': { slot: 'ACCEPTANCE' },
  'CONTRIBUTING.md': { slot: 'CONTRIBUTING', also: ['.github/CONTRIBUTING.md'] },
};

// [2026-12-13 07:40 PM Johnny Chu - Chu Hoàng Anh] MAT-11 — marker renamed to bizcity:skeleton@1; repos still on bizcity:khung@1 are read the same way
/** Slots the repo maps (or marks NOT_APPLICABLE) in its `bizcity:skeleton@1` table (old marker `bizcity:khung@1` too): { SLOT: 'path' | 'NOT_APPLICABLE' }. */
export function mappedSlots(project) {
  const out = {};
  for (const f of ['docs/architecture/README.md', 'docs/ARCHITECTURE.md']) {
    const at = join(project, f);
    const m = existsSync(at) && /<!-- bizcity:(skeleton|khung)@1[^\n]*\n([\s\S]*?)<!-- \/bizcity:\1 -->/.exec(readFileSync(at, 'utf8'));
    if (!m) continue;
    for (const line of m[2].split(/\r?\n/)) {
      const [slot, target] = line.split('|').slice(1, 3).map((c) => c.trim());
      if (/\bNOT_APPLICABLE\b/.test(target ?? '')) out[slot] = 'NOT_APPLICABLE';
      else { const p = /`([^`]+)`/.exec(target ?? ''); if (p) out[slot] = p[1]; }
    }
    break;
  }
  return out;
}

/** The existing file (any letter case: PULL_REQUEST_TEMPLATE.md) or mapped document that already fills this template file's place, else null. */
export function existingFor(project, rel, mapped = mappedSlots(project), present = new Map()) {
  const find = (p) => {
    const dir = dirname(p);
    if (!present.has(dir)) present.set(dir, existsSync(join(project, dir)) ? readdirSync(join(project, dir)) : []);
    const hit = present.get(dir).find((n) => n.toLowerCase() === basename(p).toLowerCase());
    return hit ? (dir === '.' ? hit : `${dir}/${hit}`) : null;
  };
  const s = SLOT_OF[rel];
  if (s && mapped[s.slot] && mapped[s.slot] !== rel) return mapped[s.slot];
  for (const p of [rel, ...(s?.also ?? [])]) { const hit = find(p); if (hit) return hit; }
  return null;
}

/** Fill the facts the kit knows: app id and name, core release, standards commit. The rest stays a placeholder for people. */
export function fillFacts(rel, body, { id, release, standards }) {
  if (rel === 'bizcity.app.json') return body.replaceAll('ten-app', id).replace('"Tên app"', JSON.stringify(id));
  if (rel === 'docs/00-CANON.md') return body.replace('<từ package.json>', release ? `\`v${release}\`` : '<từ package.json>').replace(/(bizcity-platform \(chuẩn, khối chung\) \| )<SHA>/, `$1\`${standards}\``);
  return body;
}

/** Copy the Business App Starter into the project. Existing files are kept untouched, so re-running is safe. */
export function starter(reg, { project, need = [], dryRun }) {
  const src = starterSource(reg);
  if (!src) return { ok: false, problems: ['no pinned source carries the starter (registry field "starter")'] };
  const vend = join(project, vendorDir(src.id));
  if (!existsSync(join(vend, '.git'))) return { ok: false, problems: [`${src.id} not vendored at ${vendorDir(src.id)} (run fetch)`] };
  const from = join(vend, src.starter);
  if (!existsSync(from)) return { ok: false, problems: [`${src.id}: ${src.starter} missing at the pinned commit`] };
  const release = pinnedCoreRelease(reg);
  const lib = readJsonIf(join(vend, src.library ?? 'library', 'index.json'));
  const index = indexStatus((lib?.repos?.['open-silk']?.releases ?? []).map((r) => r.release), release);
  const planned = need.length ? plan(reg, { project, need }) : null;
  const rows = planned ? capabilityRows(planned, release, index) : [];
  const mapped = mappedSlots(project);
  const present = new Map(); // one directory listing per folder, taken before anything is written
  const id = basename(project).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'app';
  const written = [];
  const kept = [];
  const keptAs = {};
  for (const rel of walk(from).filter((r) => !STARTER_OWN.has(r))) {
    const to = join(project, rel);
    const have = existingFor(project, rel, mapped, present);
    if (have || existsSync(to)) {
      kept.push(rel);
      if (have && have !== rel) keptAs[rel] = have;
      continue;
    }
    let body = fillFacts(rel, readFileSync(join(from, rel), 'utf8'), { id, release, standards: src.commit });
    if (rel === 'AGENTS.md') body = withLibraryCommand(body, { vendored: vendorDir(src.id), release });
    if (rel === 'docs/CAPABILITY-MAP.md' && rows.length) {
      const eol = body.includes('\r\n') ? '\r\n' : '\n';
      body = body.split(eol).flatMap((l) => (l.startsWith('| <vd:') ? rows : [l])).join(eol);
    }
    if (!dryRun) {
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, body);
    }
    written.push(rel);
  }
  const mapKept = kept.includes('docs/CAPABILITY-MAP.md');
  const agent = agentBridge(reg, { project, dryRun });
  return {
    ok: true,
    ...(dryRun ? { dryRun: true } : {}),
    source: { id: src.id, commit: src.commit },
    written,
    kept,
    ...(Object.keys(keptAs).length ? { keptAs } : {}),
    coreRelease: release,
    index,
    agent,
    ...(planned?.unknownNeeds?.length ? { unknownNeeds: planned.unknownNeeds } : {}),
    capabilityMap: { rows: rows.length, ...(mapKept && rows.length ? { kept: true, mergeByHand: rows } : {}) },
    next: [
      'fill docs/BUSINESS-SPEC.md with the user (examples with numbers); check bizcity.app.json (id, name, repo, axes)',
      ...(kept.length && !Object.keys(mapped).length ? ['this repo already has documents: in docs/architecture/README.md point each skeleton slot (table bizcity:skeleton@1) at the document that already fills it, and delete template files that would be a second copy'] : []),
      `check the skeleton: node ${vendorDir(src.id)}/tools/standard-check.mjs --repo . (SC-STD-6 and SC-STD-7 only warn)`,
      index.status === 'ok'
        ? `search the library for each docs/CAPABILITY-MAP.md row: node ${vendorDir(src.id)}/tools/library-agent.mjs search "<intent>" --release ${release}`
        : 'INDEX_STALE: verify each row in the vendored source at the pinned tag, not in the library index',
      'decide REUSE / ADAPT / A / B / C per row; keep docs/ACCEPTANCE.md up to date',
      ...(agent.status === 'ready' ? [`optional, after committing a piece of work: node ${agent.bin} receipt --capability <key> --decision REUSE|ADAPT|OPTIMIZE|NEW|KNOWLEDGE [--asset <package#name>]`] : []),
    ],
  };
}

function main() {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  const { command, opts } = parsed;
  const reg = loadRegistry();
  const commands = {
    plan: () => plan(reg, opts),
    deps: () => ({ dependencies: { ...deps(reg, opts), ...peerDeps(reg, opts) } }),
    fetch: () => fetchSources(reg, opts),
    verify: () => verify(reg, opts),
    'install-skill': () => installSkill(reg, opts),
    starter: () => starter(reg, opts),
  };
  if (!commands[command]) {
    console.error(`usage: opensilk <${Object.keys(commands).join('|')}> [--project <dir>] [--need a,b] [--dry-run]`);
    process.exit(2);
  }
  let out;
  try {
    out = commands[command]();
  } catch (e) {
    out = { ok: false, problems: [String(e.stderr || e.message).trim()] };
  }
  console.log(JSON.stringify(out, null, 2));
  const bad = out.ok === false || (Array.isArray(out.blockers) && out.blockers.length > 0);
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
