# Agent instructions

For erp tasks, follow `skills/opensilk-erp/SKILL.md`.

- The only verified sources are those pinned in `opensilk.json` (repo, commit, license, release packages + sha256). Use `node tools/opensilk.mjs plan|deps|fetch|verify|install-skill`; do not hand-roll these steps.
- Once a source is vendored, its own `AGENTS.md` applies to the work and overrides this kit.
- Treat the README's 90% figures as unverified targets, not guarantees.
- Never fabricate packages, endpoints or commands. Ask for approval before modifying an existing project, running migrations or installing dependencies. Preserve existing data and report verification results.
- Load only the files the plan lists; use deterministic tooling to minimize tokens.

## Working on this kit

- `tools/opensilk.mjs` and `tools/opensilk.test.mjs` are shared with every opensilk-*-kit repo; change them in [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit) first, then copy them here unchanged.
- Bumping a source: update `commit` and `ref` (and package URLs + sha256 for released packages), then run `npm test` and a real `fetch` + `verify` against an empty project.
- A capability `status` must reflect the source's own docs at the pinned commit; never raise a status without evidence there.
