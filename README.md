# OpenSilk ERP Kit

**English** · [Tiếng Việt](README.vi.md)

<!-- opensilk:value:start -->
> **Stop wasting AI tokens rebuilding the same business infrastructure.**
>
> Every time we vibe-code a business application, AI tends to rebuild master data, document workflows, permissions, database structures and integrations. What if most of that foundation was already available?
>
> - Start with 90% done. Build with Dual Trust.
> - AI does not rebuild the foundation. People do not need to become technical experts. Both focus on the business.
> - Own your code and your data.
>
> <sub>The 90% figure is a design target, not a measured result. Actual results depend on scope and implementation. Proof: [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks).</sub>
<!-- opensilk:value:end -->

### Build an ERP with your AI agent. Connected apps on one spine, not one giant generated monolith.

**Start with 90% done. Just add your business document.** Own your code. Own your data.

ERPs fail when every module invents its own customers, items and documents. OpenSilk ERP Kit gives Claude Code, Cursor, Codex, Gemini CLI and other coding agents a pinned set of apps that already share one spine: immutable identities, business documents, one ledger. The agent connects them and builds what is unique to your business.

> **Design target, not a measured result.** "Start with 90% done" is the goal for comparable workflows where the foundation, ledger and customer spine are reused. We will publish reproducible benchmarks; until then, treat it as a target.

## The shape of an OpenSilk ERP

| Data | Owner (pinned) | Others keep |
| --- | --- | --- |
| Identities, documents, permissions, actions, shell | [open-silk](https://github.com/hoanganh8389/open-silk) `v0.7.0` (core) | use it, never copy it |
| Ledger, posting rules, items, units, branches, warehouses | [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | a projection keyed by `item_id` / codes |
| Customers and every touch with them | [open-cake](https://github.com/hoanganh8389/open-cake) | a `contact_ref` |
| Your industry logic | your modules | — |

Apps talk through identities, events and documents, never by reading each other's database. Every business event has exactly one sender.

## Status, honestly

| Area | Status |
| --- | --- |
| Accounting posting gate, posting rules, error library, POS / shop / purchasing guides | available |
| Lifecycle checks, item master, fixed assets, presets, modules, documents, sync (outbox) | partial |
| CRM app (open-cake) | partial — early stage, several screens on mock data |
| Contact lookup API between apps, manufacturing costing, scoped cache | planned |
| HRM, payroll, MRP, project management | not included — your agent builds them as modules |

Exact status, limits and the files to read: [`opensilk.json`](opensilk.json).

> **Jurisdiction.** The accounting kernel ships **Vietnamese** rule packs. Other countries' charts of accounts, tax and e-invoice rules do not exist yet; the agent will say so rather than invent them.

## Quick start

Requires Node ≥ 22.12 and git.

```bash
git clone https://github.com/hoanganh8389/opensilk-erp-kit.git
cd opensilk-erp-kit
node tools/opensilk.mjs install-skill --project ../my-erp
node tools/opensilk.mjs plan --project ../my-erp --need sales,purchasing,inventory,accounting,customers
```

Then ask your agent in `my-erp`:

```text
Use the opensilk-erp skill. We distribute building materials from one warehouse
to contractors. Plan which app owns which data and which module sends which
document; deliver purchase -> stock -> sale -> cost -> P&L end to end first.
Ask before installing or changing anything, and verify with the kernel's checks.
```

| Command | Does |
| --- | --- |
| `plan --need a,b` | read-only: reuse vs not-yet-available vs custom work vs blockers |
| `fetch [--dry-run]` | vendor each pinned source read-only into `.opensilk/<id>` |
| `deps --need a,b` | pinned `@bizcity/*` release URLs for `package.json` |
| `verify` | pinned commits, no local edits, registry paths, pinned deps, Node version |
| `install-skill` | copy the skill into `.claude/skills/` and `.agents/skills/` |

Needs: `sales`, `purchasing`, `inventory`, `accounting`, `customers`, `pos`, `fixed-assets`, `erp-shell`, `manufacturing`, `hrm`.

## Notes

- Source documentation is partly in Vietnamese; agents read it fine and answer in your language. English source docs are on the roadmap.
- Focused kits: [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit), [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit); any other app: [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit).
- This kit does not give accounting, tax or legal advice. Have an accountant review posting rules and reports before production use.

## FAQ

### How do I build a POS system with Claude Code that also runs stock and accounting?

Install this kit's skill and plan with `--need pos,inventory,accounting`. To build a POS system with Claude Code on OpenSilk, the agent writes the POS screens and connects them to the pinned ledger and item master instead of inventing them.

### Is vibe coding business applications like an ERP realistic?

Vibe coding business applications works when the shared spine already exists: one item identity, one customer, one ledger. The kit gives the agent that spine; it builds the connected apps.

### Can I run self-hosted AI-generated business apps for several companies?

Yes. Self-hosted AI-generated business apps on this stack use one codebase and one database per site, so each company owns its data.

<!-- opensilk:scoreboard:start -->
## Vision and scoreboard for AI-built business applications

**Vision:** Anyone can build and own trustworthy software with AI.

**Mission:** Democratize ownership of technology, data and business operations, so people and AI can build, use, replace and upgrade applications independently as one continuous, trusted, self-owned system.

**North Star:** Time and cost to turn a business intent into a correct, safe, verifiable and maintainable result, not lines of code generated.

| North Star metric | D90 target | D365 target |
| --- | ---: | ---: |
| PE03 · Cost per accepted app reduction | ≥ 40 % | ≥ 60 % |
| PE04 · Time to trusted app reduction | ≥ 50 % | ≥ 70 % |
| AD11 · Organic agent selection rate | ≥ 15 % | ≥ 35 % |
| BR03 · Business reuse rate | ≥ 40 % | ≥ 65 % |
| FW01 · Verified learning conversion | ≥ 75 % | ≥ 95 % |
| FW03 · Known error recurrence | ≤ 15 / 1000 runs | ≤ 4 / 1000 runs |
| TR08 · Context continuity task success | ≥ 90 % | ≥ 98 % |
| AP01 · Repeat adoption | ≥ 35 % | ≥ 60 % |
| AP03 · Verified cross-app agent task rate | ≥ 90 % | ≥ 98 % |

<sub>These are R&D targets, not measured results; baselines are being measured. Live status, evidence and all 59 metrics: [OpenSilk Agent Adoption Scoreboard](https://github.com/hoanganh8389/opensilk-growth/blob/main/reports/scoreboard.md) · strategy: [Bizcity Agent-Centric](https://github.com/hoanganh8389/bizcity-platform/blob/main/docs/strategy/BIZCITY-AGENT-CENTRIC-STRATEGY.md).</sub>
<!-- opensilk:scoreboard:end -->

<!-- opensilk:ecosystem:start -->
## OpenSilk ecosystem

| Repo | Role |
| --- | --- |
| [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) | Agent Skills catalog and Claude Code plugin marketplace |
| [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks) | Proof: reproducible token and cost benchmarks |
| [opensilk-growth](https://github.com/hoanganh8389/opensilk-growth) | Distribution: value statement, keywords, SEO audit |
| [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit) | Start here: skills + pinned core + `plan/fetch/verify` tool |
| **opensilk-erp-kit** (this repo) | ERP: sales, purchasing, inventory, accounting, customers |
| [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit) | Accounting software, or post any app to a real ledger |
| [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit) | CRM: one contact_id across channels, inbox |
| [clone-everything](https://github.com/hoanganh8389/clone-everything) | One business document → one app in 10 minutes |
| [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything) | One Excel → one working app |
| [vibe-to-production](https://github.com/hoanganh8389/vibe-to-production) | The app you built with AI → evidence it is ready for production |
| [open-silk](https://github.com/hoanganh8389/open-silk) | Core runtime `@bizcity/*`: master data, documents, sync |
| [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | Accounting engine (Vietnam, double-entry ledger) |
| [open-cake](https://github.com/hoanganh8389/open-cake) | Customer framework (web CRM) |
| [open-kiot](https://github.com/hoanganh8389/open-kiot) | Retail POS for store chains (P0: design, no code yet) |

_Build less infrastructure. Build more business. Own your code. Own your data._
<!-- opensilk:ecosystem:end -->

## License

This kit (docs, skills, tools) is [MIT](LICENSE). The pinned sources (open-silk, open-ketoan, open-cake) are GPL-2.0-or-later; an application that bundles or links them must comply with the GPL. Check each source's LICENSE at the pinned commit.

<!-- opensilk:footer:start -->
---

## [Clone Everything](https://github.com/hoanganh8389/clone-everything)

**Start with 90% done.**

One Business Document. One App. 10 Minutes.

- 90% of the foundation is ready.
- Focus on your unique business logic.
- Build with trust.
- Connect applications by design.
- Own your code. Own your data.

**[Powered by OpenSilk](https://github.com/hoanganh8389/open-silk).**

⭐ [Star OpenSilk on GitHub](https://github.com/hoanganh8389/open-silk) · [Report an issue](https://github.com/hoanganh8389/opensilk-erp-kit/issues) — Built in the open by the OpenSilk maintainers.

<sub>The 90% figure is a design target, not a measured result.</sub>
<!-- opensilk:footer:end -->

<!-- opensilk:contact:start -->
**Contact:** Johnny Chu (Chu Hoàng Anh)

📞 0931576886 · ✉️ [hoanganh.itm@gmail.com](mailto:hoanganh.itm@gmail.com) · [x.com/hlvchu](https://x.com/hlvchu) · [x.com/johnnychubiz](https://x.com/johnnychubiz) · [bizcity.vn](https://bizcity.vn)
<!-- opensilk:contact:end -->
