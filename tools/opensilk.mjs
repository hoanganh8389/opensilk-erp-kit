#!/usr/bin/env node
// OpenSilk kit helper — deterministic, dependency-free, shared by every opensilk-*-kit repo.
// The kit's opensilk.json is the only source of truth: pinned sources (repo + commit), capabilities, needs.
// Commands (JSON on stdout; exit 0 = ok, 1 = problems found, 2 = usage error):
//   plan          [--project <dir>] [--need a,b]   read-only: map business needs to verified capabilities
//   deps          [--project <dir>] [--need a,b]   read-only: pinned package entries for package.json
//   fetch         [--project <dir>] [--dry-run]    vendor each pinned source read-only into <project>/.opensilk/<id>
//   verify        [--project <dir>]                vendored commits, no local edits, registry paths, pinned deps, Node
//   install-skill [--project <dir>] [--dry-run]    copy the kit's skills into <project>/.claude/skills and .agents/skills

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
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
    deps: () => ({ dependencies: deps(reg, opts) }),
    fetch: () => fetchSources(reg, opts),
    verify: () => verify(reg, opts),
    'install-skill': () => installSkill(reg, opts),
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
