# Changelog

## Unreleased

- `bizcity-platform` pin moved to `b7c2501`: a new app can read a Silk Thread within a token budget (`silk.mjs project <id> --level --budget`), and its AGENTS.md says what to do on `BUDGET_TOO_SMALL`, open decisions and conflicts. <!-- [2026-12-15 04:29 PM Johnny Chu - Chu Hoàng Anh] MAT-14 ON-03 -->
- `bizcity-platform` pin moved to `5e8c599`: a new app finds three more Business Silks (fixed selling price, combo identity, FIFO costing). <!-- [2026-12-14 09:34 PM Johnny Chu - Chu Hoàng Anh] MAT-13 -->
- `bizcity-platform` pin moved to `8efbc31`: a new app starts with the business specification entry page (20-section template from open-silk) and the rule that takes a specification to code, tests and a Silk Thread in one PR. <!-- [2026-12-14 09:06 PM Johnny Chu - Chu Hoàng Anh] BIZ-SPEC-CORE -->
- `bizcity-platform` pin moved to `39a4d80`: a new app can find Silk Threads of other repos in the Open Library before building.
- `bizcity-platform` pin moved to `0858897`: a new app now gets the current Silk Thread rule (thread committed in the same PR as the business change, credit to the person directing the session, tool updated when missing).
- Silk Thread (MAT-11): `starter` now adds the empty `docs/silk/` skeleton and the shared `AGENTS.md` rule that keeps one link-only note per business capability. The skeleton map marker is `bizcity:skeleton@1` (the old `bizcity:khung@1` is still read).
- `bizcity-platform` pin moved to `d400063`.
- `starter` installs the full repo skeleton: architecture (layers, forbidden shortcuts, trust boundary), domain model, `CONTRIBUTING.md` and `bizcity.app.json`, with the app id, core release and standards commit filled in. <!-- [2026-12-13 02:40 AM Johnny Chu - Chu Hoàng Anh] BAS-09 -->
- Retrofit: a repo that already has documents keeps one source per slot. `starter` reads the `bizcity:khung@1` table, the other accepted places and other letter cases (`PULL_REQUEST_TEMPLATE.md`), and reports them in `keptAs`.
- The capability map no longer gets rows from the kit's out-of-scope list; unknown `--need` values are reported.
- `bizcity-platform` pin moved to `79e2ae8` (bizcity_app_skeleton@1 1.2.0).

- Pins: open-silk `v0.8.0-beta.21` → `v0.8.0-beta.22`; bizcity-platform (standards and library) → `d83f0add`.

- `bizcity-platform` pin moved to `d83f0ad`: a library search for "manager approves a transfer" now finds the core `Workflow`. <!-- [2026-12-13 01:12 AM Johnny Chu - Chu Hoàng Anh] LIB-LOOKUP -->

- Library search works in apps built with the kit: <!-- [2026-12-13 12:27 AM Johnny Chu - Chu Hoàng Anh] LIB-LOOKUP --> `starter` writes the command with the vendored path into `AGENTS.md` (the shared block names a sibling checkout the kit does not create), the skill asks for the search before writing a reusable function, and `bizcity-platform` moves to a commit whose library has the pinned core release (it answered `INDEX_STALE` before).
- Core pin: open-silk `v0.8.0-beta.20` → `v0.8.0-beta.21` (commit, package URLs and sha256 from the release `SHA256SUMS`).

- `starter` prepares the optional Open Agent bridge from its pinned source: a local agent identity, no account, no network, nothing written to the project. It never blocks the starter; `OPENSILK_NO_AGENT=1` skips it.

- Fix: `starter` no longer copies the template's own `README.md` (it describes the starter, not the app). Found by the PHASE-006 pilot (finding 3).
- Fix: `peers` of `@bizcity/server` and `@bizcity/module-sdk` is the closure (`fastify`, `kysely`, `pg`, `zod`): both depend on `@bizcity/platform`, whose peers the app must also declare. Found by the PHASE-006 pilot (`pg` was missing).
- Core pin: open-silk `v0.7.0` → `v0.8.0-beta.20` (commit, package URLs and sha256 from the release `SHA256SUMS`), plus `@bizcity/server` (apps run on the Universal App Runner; attached to the `module` capability). 0.8 makes `fastify`, `kysely`, `pg`, `zod` (and `react` for web-shell) peer dependencies: the registry records `peers` per package and `peerVersions` (the versions the core is tested on); `deps` and `plan` now print them. Every capability `read` path still exists at the new commit (statuses unchanged). The library index has this release, so `starter` no longer reports `INDEX_STALE`.
- `tools/opensilk.mjs starter` (bizcity-platform PHASE-006 BAS-03): copies the Business App Starter docs from the pinned `bizcity-platform` source (`BUSINESS-SPEC`, `00-CANON`, `CAPABILITY-MAP` pre-filled from `plan`, `ACCEPTANCE`, `AGENTS.md`, `CLAUDE.md`, PR template); never overwrites an existing file; reports `INDEX_STALE` when the pinned core release has no library index. New registry source `bizcity-platform` (pinned commit). Kit skill: one step after `fetch`.
- OpenSilk repo standard: generated value statement and ecosystem blocks (from opensilk-growth), `docs/`, `examples/`, `BENCHMARKS.md`, `CONTRIBUTING.md`, SEO audit workflow.

## 0.1.0 — 2026-11-29

- Pinned registry `opensilk.json` (sources by commit, release packages with sha256, capabilities with honest status, needs, out of scope).
- `tools/opensilk.mjs`: `plan`, `deps`, `fetch`, `verify`, `install-skill`; byte-exact vendored copies on Windows.
- Skill `opensilk-erp`; README in English and Vietnamese.
