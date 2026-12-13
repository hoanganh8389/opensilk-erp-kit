// Registry-driven tests: the same file runs unchanged in every opensilk-*-kit repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadRegistry, plan, deps, peerDeps, verify, fetchSources, installSkill, nodeSatisfies, starter, agentBridge, indexStatus, verCmp, mappedSlots, existingFor, fillFacts, capabilityRows, pinnedCoreRelease, withLibraryCommand } from './opensilk.mjs';
import { mkdirSync } from 'node:fs';

const reg = loadRegistry();
const tmp = () => mkdtempSync(join(tmpdir(), 'opensilk-'));
const allPkgs = Object.assign({}, ...Object.values(reg.sources).map((s) => s.packages ?? {}));
const firstNeed = Object.keys(reg.needs)[0];

test('registry: sources pinned to full commits on https GitHub repos', () => {
  for (const [id, s] of Object.entries(reg.sources)) {
    assert.match(s.commit, /^[0-9a-f]{40}$/, id);
    assert.match(s.repo, /^https:\/\/github\.com\/.+\.git$/, id);
    assert.ok(s.license, id);
  }
});

test('registry: needs -> capabilities -> sources and packages all resolve', () => {
  for (const [need, caps] of Object.entries(reg.needs)) {
    for (const c of caps) {
      const cap = reg.capabilities[c];
      assert.ok(cap, `${need} -> unknown capability ${c}`);
      assert.ok(reg.sources[cap.source], `${c} -> unknown source ${cap.source}`);
      assert.ok(['available', 'partial', 'planned'].includes(cap.status), `${c} status`);
      for (const p of cap.packages ?? []) assert.ok(allPkgs[p], `${c} -> unpinned package ${p}`);
    }
  }
});

test('registry: package URLs are release assets with sha256', () => {
  for (const [name, p] of Object.entries(allPkgs)) {
    assert.match(p.url, /^https:\/\/github\.com\/.+\/releases\/download\//, name);
    assert.match(p.sha256, /^[0-9a-f]{64}$/, name);
  }
});

test('plan separates reuse, not-yet-available and custom work', () => {
  const out = plan(reg, { project: tmp(), need: [firstNeed, 'nope'] });
  assert.deepEqual(out.unknownNeeds, ['nope']);
  assert.ok(out.reuse.length > 0);
  assert.ok(out.reuse.every((c) => c.read.every((p) => p.startsWith(`.opensilk/${c.source}/`))));
  assert.ok(Array.isArray(out.customWork.domains));
  assert.deepEqual(out.blockers.filter((b) => b.startsWith('No --need')), []);
});

test('plan without needs reports a blocker', () => {
  assert.ok(plan(reg, { project: tmp(), need: [] }).blockers.length > 0);
});

test('fetch --dry-run lists every pinned source and writes nothing', () => {
  const out = fetchSources(reg, { project: tmp(), dryRun: true });
  assert.equal(out.would.length, Object.keys(reg.sources).length);
  for (const s of Object.values(reg.sources)) assert.ok(out.would.some((w) => w.includes(s.commit)));
});

test('verify flags unpinned @bizcity deps and missing sources', () => {
  const dir = tmp();
  const pinned = deps(reg);
  const [first] = Object.keys(pinned);
  const depsObj = { '@bizcity/not-real': '^1.0.0' };
  if (first) depsObj[first] = pinned[first];
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: depsObj }));
  const out = verify(reg, { project: dir });
  assert.equal(out.ok, false);
  assert.equal(out.checks.deps['@bizcity/not-real'], 'mismatch');
  if (first) assert.equal(out.checks.deps[first], 'pinned');
  assert.ok(out.problems.some((p) => p.includes('not vendored')));
});

test('install-skill writes every skill to both agent locations with the kit path filled in', () => {
  const out = installSkill(reg, { project: tmp(), dryRun: false });
  assert.ok(out.written.length >= 2 && out.written.length % 2 === 0);
  for (const f of out.written) {
    const body = readFileSync(f, 'utf8');
    assert.ok(!body.includes('<kit>'), f);
    assert.match(body, /^---\nname: /, f);
  }
});

// bizcity-platform PHASE-006 BAS-03: the Business App Starter is installed from a pinned source, never over existing files.
const starterSrc = Object.entries(reg.sources).find(([, s]) => s.starter);

/** A project with a fake vendored starter source: two template files + a library index listing `releases`. */
function starterProject(releases) {
  const project = tmp();
  const [id, s] = starterSrc;
  const vend = join(project, '.opensilk', id);
  mkdirSync(join(vend, '.git'), { recursive: true });
  mkdirSync(join(vend, s.starter, 'docs'), { recursive: true });
  writeFileSync(join(vend, s.starter, 'AGENTS.md'), '# AGENTS.md — <tên app>\n');
  writeFileSync(join(vend, s.starter, 'README.md'), '# Business App Starter — bộ mẫu\n'); // describes the template, not the app
  writeFileSync(join(vend, s.starter, 'docs', 'CAPABILITY-MAP.md'), '# map\n\n| Năng lực | x |\n|---|---|\n| <vd: example> | x |\n');
  mkdirSync(join(vend, s.library), { recursive: true });
  writeFileSync(join(vend, s.library, 'index.json'), JSON.stringify({ repos: { 'open-silk': { releases: releases.map((release) => ({ release })) } } }));
  return project;
}

test('registry: exactly one pinned source carries the starter, with its library', () => {
  assert.ok(starterSrc, 'a source with "starter"');
  assert.equal(Object.values(reg.sources).filter((s) => s.starter).length, 1);
  assert.ok(starterSrc[1].library);
});

test('verCmp and indexStatus: pre-releases order, INDEX_STALE names the nearest older index only', () => {
  assert.deepEqual(['0.8.0', '0.8.0-beta.10', '0.7.0', '0.8.0-beta.2'].sort(verCmp), ['0.7.0', '0.8.0-beta.2', '0.8.0-beta.10', '0.8.0']);
  assert.deepEqual(indexStatus(['0.8.0-beta.18', '0.8.0-beta.16'], '0.8.0-beta.20'), { status: 'INDEX_STALE', requested: '0.8.0-beta.20', nearest_older: '0.8.0-beta.18' });
  assert.equal(indexStatus(['0.8.0-beta.18'], '0.8.0-beta.18').status, 'ok');
  assert.equal(indexStatus(['0.8.0-beta.16'], '0.7.0').nearest_older, null);
  assert.match(pinnedCoreRelease(reg), /^\d+\.\d+\.\d+/);
});

test('agent bridge: ready when vendored, and never in the way when missing, switched off or broken', () => {
  const project = starterProject([]);
  const at = join(project, '.opensilk', 'open-agent', 'bin');
  assert.match(agentBridge(reg, { project }).reason, /not vendored/);
  mkdirSync(at, { recursive: true });
  writeFileSync(join(at, 'open-agent.mjs'), "console.log('agent ' + process.argv[2] + ' ' + (process.cwd().length > 0));");
  assert.equal(agentBridge(reg, { project, dryRun: true }).status, 'would run');
  assert.equal(agentBridge(reg, { project, env: { ...process.env, OPENSILK_NO_AGENT: '1' } }).status, 'skipped');
  const out = starter(reg, { project, need: [firstNeed] });
  assert.equal(out.agent.status, 'ready'); assert.equal(out.agent.message, 'agent init true'); assert.ok(out.next.some((x) => /open-agent\.mjs receipt/.test(x)));
  writeFileSync(join(at, 'open-agent.mjs'), "console.error('no key'); process.exit(1);");
  const broken = starter(reg, { project }); assert.equal(broken.ok, true); assert.equal(broken.agent.status, 'failed'); assert.match(broken.agent.reason, /no key/);
});

test('starter: copies the docs, pre-fills the capability map, then never overwrites (re-run, user edits)', () => {
  const project = starterProject([]);
  const out = starter(reg, { project, need: [firstNeed] });
  assert.equal(out.ok, true);
  assert.deepEqual(out.written, ['AGENTS.md', 'docs/CAPABILITY-MAP.md']);
  assert.ok(!existsSync(join(project, 'README.md')), 'the template README is not the app README (pilot finding 3)');
  const map = readFileSync(join(project, 'docs', 'CAPABILITY-MAP.md'), 'utf8');
  assert.ok(!map.includes('| <vd:'), 'example row replaced');
  assert.ok(out.capabilityMap.rows > 0 && map.includes('chưa quyết — ứng viên REUSE'), 'plan rows written as undecided candidates');
  assert.equal(out.index.status, 'INDEX_STALE');
  writeFileSync(join(project, 'AGENTS.md'), 'user content\n');
  const again = starter(reg, { project, need: [firstNeed] });
  assert.deepEqual(again.written, []);
  assert.deepEqual(again.kept, ['AGENTS.md', 'docs/CAPABILITY-MAP.md']);
  assert.equal(readFileSync(join(project, 'AGENTS.md'), 'utf8'), 'user content\n');
  assert.ok(again.capabilityMap.mergeByHand.length > 0, 'kept map: rows returned for a manual merge');
});

test('starter: --dry-run writes nothing; index has the pinned release ⇒ ok; not vendored ⇒ problem', () => {
  const project = starterProject([pinnedCoreRelease(reg)]);
  const dry = starter(reg, { project, need: [firstNeed], dryRun: true });
  assert.equal(dry.dryRun, true);
  assert.equal(dry.index.status, 'ok');
  assert.deepEqual(dry.written, ['AGENTS.md', 'docs/CAPABILITY-MAP.md']);
  assert.throws(() => readFileSync(join(project, 'AGENTS.md')));
  const bare = starter(reg, { project: tmp(), need: [firstNeed] });
  assert.equal(bare.ok, false);
  assert.match(bare.problems[0], /not vendored .*run fetch/);
});

test('peer dependencies: every declared peer has a tested version; deps of the core packages include them', () => {
  const versions = Object.assign({}, ...Object.values(reg.sources).map((s) => s.peerVersions ?? {}));
  for (const [name, p] of Object.entries(allPkgs)) for (const peer of p.peers ?? []) assert.ok(versions[peer], `${name} -> peer ${peer} without peerVersions`);
  const all = peerDeps(reg, {});
  if (Object.values(allPkgs).some((p) => (p.peers ?? []).length)) assert.ok(Object.keys(all).length > 0);
  for (const v of Object.values(all)) assert.match(v, /^\d+\.\d+\.\d+$/, 'exact tested version, not a range');
  assert.deepEqual(plan(reg, { project: tmp(), need: [firstNeed] }).peerDependencies, peerDeps(reg, { need: [firstNeed] }));
});

test('nodeSatisfies', () => {
  assert.equal(nodeSatisfies('>=22.12', '22.12.0'), true);
  assert.equal(nodeSatisfies('>=22.12', '22.11.9'), false);
  assert.equal(nodeSatisfies('>=22.12', '24.0.0'), true);
});

// [2026-12-13 12:27 AM Johnny Chu - Chu Hoàng Anh] LIB-LOOKUP
test('starter: AGENTS.md gives a library command that matches where the kit vendors bizcity-platform', () => {
  const project = starterProject([pinnedCoreRelease(reg)]);
  starter(reg, { project });
  const agents = readFileSync(join(project, 'AGENTS.md'), 'utf8');
  assert.ok(agents.includes(`node .opensilk/${starterSrc[0]}/tools/library-agent.mjs search "<ý định>" --release ${pinnedCoreRelease(reg)}`));
  const block = '<!-- bizcity:loi-truoc@1 -->\nnode ../bizcity-platform/x\n<!-- /bizcity:loi-truoc -->\n';
  const out = withLibraryCommand(`# app\n\n${block}`, { vendored: '.opensilk/bizcity-platform', release: '1.0.0' });
  assert.ok(out.endsWith(block), 'the shared block is unchanged');
  assert.ok(out.indexOf('library-agent.mjs') < out.indexOf('bizcity:loi-truoc'));
});

// [2026-12-13 02:39 AM Johnny Chu - Chu Hoàng Anh] BAS-09
test('starter: retrofit keeps one source per slot (mapped, other accepted place, other letter case)', () => {
  const project = starterProject([]);
  const tpl = join(project, '.opensilk', starterSrc[0], starterSrc[1].starter);
  const put = (root, rel, body) => { mkdirSync(join(root, rel, '..'), { recursive: true }); writeFileSync(join(root, rel), body); };
  for (const f of ['CONTRIBUTING.md', 'docs/00-CANON.md', 'docs/ACCEPTANCE.md', 'docs/BUSINESS-SPEC.md', 'docs/architecture/DOMAIN-MODEL.md', 'docs/architecture/README.md', '.github/pull_request_template.md']) put(tpl, f, 'template\n');
  put(project, 'docs/ARCHITECTURE.md', '# kt\n<!-- bizcity:khung@1 — x -->\n| Ô khuôn | Tệp thật | Ghi chú |\n|---|---|---|\n| DOMAIN-MODEL | `docs/spine.md` | |\n| BUSINESS-SPEC | NOT_APPLICABLE | hạ tầng |\n<!-- /bizcity:khung -->\n');
  put(project, 'docs/spine.md', 'mine\n');
  put(project, '.github/CONTRIBUTING.md', 'mine\n');
  put(project, '.github/PULL_REQUEST_TEMPLATE.md', 'mine\n');
  assert.deepEqual(mappedSlots(project), { 'DOMAIN-MODEL': 'docs/spine.md', 'BUSINESS-SPEC': 'NOT_APPLICABLE' });
  const renamed = tmp();
  put(renamed, 'docs/ARCHITECTURE.md', '<!-- bizcity:skeleton@1 — x -->\n| Slot | Real file |\n|---|---|\n| DOMAIN-MODEL | `docs/spine.md` |\n<!-- /bizcity:skeleton -->\n');
  assert.deepEqual(mappedSlots(renamed), { 'DOMAIN-MODEL': 'docs/spine.md' });
  const out = starter(reg, { project });
  assert.deepEqual(out.written, ['AGENTS.md', 'docs/00-CANON.md', 'docs/ACCEPTANCE.md', 'docs/CAPABILITY-MAP.md']);
  assert.deepEqual(out.keptAs, { '.github/pull_request_template.md': '.github/PULL_REQUEST_TEMPLATE.md', 'CONTRIBUTING.md': '.github/CONTRIBUTING.md', 'docs/BUSINESS-SPEC.md': 'NOT_APPLICABLE', 'docs/architecture/DOMAIN-MODEL.md': 'docs/spine.md', 'docs/architecture/README.md': 'docs/ARCHITECTURE.md' });
  assert.equal(readFileSync(join(project, '.github', 'PULL_REQUEST_TEMPLATE.md'), 'utf8'), 'mine\n');
  assert.equal(existingFor(project, 'docs/ACCEPTANCE.md'), 'docs/ACCEPTANCE.md');
  assert.deepEqual(starter(reg, { project }).written, [], 're-run writes nothing');
});

test('starter: fills app id, core release and standards commit; leaves the rest to people', () => {
  const facts = { id: 'kho-nho', release: '0.8.0-beta.22', standards: 'abc' };
  assert.deepEqual(JSON.parse(fillFacts('bizcity.app.json', '{"id":"ten-app","name":"Tên app","repo":"chu-repo/ten-app"}', facts)), { id: 'kho-nho', name: 'kho-nho', repo: 'chu-repo/kho-nho' });
  assert.equal(fillFacts('docs/00-CANON.md', '| Lõi | <từ package.json> |\n| bizcity-platform (chuẩn, khối chung) | <SHA> |', facts), '| Lõi | `v0.8.0-beta.22` |\n| bizcity-platform (chuẩn, khối chung) | `abc` |');
  assert.equal(fillFacts('docs/BUSINESS-SPEC.md', 'ten-app', facts), 'ten-app');
});

test('capability map rows: only what the plan asks for, never the kit out-of-scope list', () => {
  const p = plan(reg, { project: tmp(), need: [firstNeed] });
  const rows = capabilityRows(p, '1.0.0', { status: 'ok' });
  assert.equal(rows.length, p.reuse.length + p.notYetAvailable.length);
  for (const d of p.customWork?.domains ?? []) assert.ok(!rows.some((r) => r.startsWith(`| ${d} |`)), d);
});
