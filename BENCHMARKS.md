# Benchmarks

**No measured results yet.** "90% of the work already done" is a design target for this kit, not a measured result. Runs will measure time, tokens and acceptance tests.

Benchmarks run in [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks): the same requirement, model and acceptance checks, built once from an empty project and once with this kit. A reduction is published only after at least 5 passing runs per arm, as a median.

| | |
| --- | --- |
| Task that exercises this kit | [`crm-contacts`](https://github.com/hoanganh8389/opensilk-benchmarks/blob/main/tasks/crm-contacts/TASK.md) |
| Method | [METHODOLOGY.md](https://github.com/hoanganh8389/opensilk-benchmarks/blob/main/METHODOLOGY.md) |
| Results | [BENCHMARKS.md](https://github.com/hoanganh8389/opensilk-benchmarks/blob/main/BENCHMARKS.md) |

Want to measure your own sessions? `node tools/tokens.mjs --latest ~/.claude/projects/<project>` in opensilk-benchmarks prints the token totals of a Claude Code session.
