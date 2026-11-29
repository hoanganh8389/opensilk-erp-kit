# Contributing

Thanks for helping agents build business apps without rebuilding infrastructure.

- **Skill** (`skills/opensilk-erp/SKILL.md`): this repo is its home. After a change, the copy in [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) is refreshed from here.
- **Registry** (`opensilk.json`): a capability `status` must match the source's own docs at the pinned commit. Bumping a source = new commit, ref, package URLs and sha256 from its release; then `npm test` and a real `fetch` + `verify` on an empty project.
- **Tool** (`tools/opensilk.mjs`, `tools/opensilk.test.mjs`): identical in all four kits; change it in [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit) first.
- **Wording**: the value statement and ecosystem table are generated from [opensilk-growth](https://github.com/hoanganh8389/opensilk-growth); edit them there, not between the `opensilk:*` markers.
- **Claims**: "90%" is a target until [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks) measures it.

`npm test` must pass. Contributions are released under the MIT License.
