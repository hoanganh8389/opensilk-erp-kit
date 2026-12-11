# Changelog

## Unreleased

- `tools/opensilk.mjs starter` (bizcity-platform PHASE-006 BAS-03): copies the Business App Starter docs from the pinned `bizcity-platform` source (`BUSINESS-SPEC`, `00-CANON`, `CAPABILITY-MAP` pre-filled from `plan`, `ACCEPTANCE`, `AGENTS.md`, `CLAUDE.md`, PR template); never overwrites an existing file; reports `INDEX_STALE` when the pinned core release has no library index. New registry source `bizcity-platform` (pinned commit). Kit skill: one step after `fetch`.
- OpenSilk repo standard: generated value statement and ecosystem blocks (from opensilk-growth), `docs/`, `examples/`, `BENCHMARKS.md`, `CONTRIBUTING.md`, SEO audit workflow.

## 0.1.0 — 2026-11-29

- Pinned registry `opensilk.json` (sources by commit, release packages with sha256, capabilities with honest status, needs, out of scope).
- `tools/opensilk.mjs`: `plan`, `deps`, `fetch`, `verify`, `install-skill`; byte-exact vendored copies on Windows.
- Skill `opensilk-erp`; README in English and Vietnamese.
