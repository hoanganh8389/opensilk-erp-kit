# How the OpenSilk ERP Kit works

## What problem does it solve?

A coding agent asked for a business app regenerates customers, items, documents, permissions and integrations, then debugs them. That is where most tokens go. This kit points the agent at sources that already have them, pinned and verified, so it plans reuse and writes only the business-specific part.

## How do I reduce Claude Code token usage with this kit?

1. `install-skill` puts `opensilk-erp` where the agent finds it (`.claude/skills`, `.agents/skills`).
2. `plan --need …` answers "what already exists?" deterministically, in JSON, instead of the agent exploring repos.
3. `fetch` vendors sources read-only; the agent reads only the files the plan lists.
4. `deps` prints exact package URLs, so no guessing or retries.
5. `verify` checks commits, local edits, dependencies and Node version.

These are the mechanisms behind the "90% of the work already done" target. It is a target, not a measured result; see [BENCHMARKS.md](../BENCHMARKS.md).

## The registry: `opensilk.json`

| Field | Meaning |
| --- | --- |
| `sources` | each pinned repo: commit, license, release packages with sha256 |
| `capabilities` | what a source provides, with `status` (`available`, `partial`, `planned`), limits and the files to read |
| `needs` | business needs mapped to capabilities: `sales`, `purchasing`, `inventory`, `accounting`, `customers`, `pos`, `fixed-assets`, `erp-shell`, `manufacturing`, `hrm` |
| `outOfScope` | domains the sources deliberately leave to your app |

Anything not in this file is unverified, and the skill tells the agent not to invent it.

## Trust rules

- Vendored sources are read-only reference; never patch them.
- A source's own `AGENTS.md` overrides the kit once vendored.
- The agent asks before writes, installs and migrations.

## Related

- [examples/](../examples) — requests and commands.
- [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) — all OpenSilk skills, Claude Code plugin marketplace.
- [opensilk-growth llms.txt](https://github.com/hoanganh8389/opensilk-growth/blob/main/llms.txt) — the ecosystem map for AI search.

<!-- opensilk:footer:start -->
---

## [Clone Everything](https://github.com/hoanganh8389/clone-everything)

**Build business software with 90% of the work already done.**

One Business Document. One App. 10 Minutes.

- 90% of the foundation is ready.
- Focus on your unique business logic.
- Build with trust.
- Connect applications by design.
- Own your code. Own your data.

**[Powered by OpenSilk](https://github.com/hoanganh8389/open-silk).**

<sub>The 90% figure is a design target, not a measured result.</sub>
<!-- opensilk:footer:end -->
