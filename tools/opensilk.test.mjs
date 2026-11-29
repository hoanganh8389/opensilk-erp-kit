// Registry-driven tests: the same file runs unchanged in every opensilk-*-kit repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadRegistry, plan, deps, verify, fetchSources, installSkill, nodeSatisfies } from './opensilk.mjs';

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

test('nodeSatisfies', () => {
  assert.equal(nodeSatisfies('>=22.12', '22.12.0'), true);
  assert.equal(nodeSatisfies('>=22.12', '22.11.9'), false);
  assert.equal(nodeSatisfies('>=22.12', '24.0.0'), true);
});
