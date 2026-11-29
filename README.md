# OpenSilk ERP Kit

**English** · [Tiếng Việt](README.vi.md)

### Build an ERP with your AI agent. Connected apps on one spine, not one giant generated monolith.

**Aim to use up to 90% fewer AI tokens than generating an ERP from scratch. Own your code. Own your data.**

ERPs fail when every module invents its own customers, items and documents. OpenSilk ERP Kit gives Claude Code, Cursor, Codex, Gemini CLI and other coding agents a pinned set of apps that already share one spine: immutable identities, business documents, one ledger. The agent connects them and builds what is unique to your business.

> **Design target, not a measured result.** "Up to 90%" is the goal for comparable workflows where the foundation, ledger and customer spine are reused. We will publish reproducible benchmarks; until then, treat it as a target.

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

## License

This kit (docs, skills, tools) is [MIT](LICENSE). The pinned sources (open-silk, open-ketoan, open-cake) are GPL-2.0-or-later; an application that bundles or links them must comply with the GPL. Check each source's LICENSE at the pinned commit.
