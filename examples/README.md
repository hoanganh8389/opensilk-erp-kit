# Examples

Real requests and the commands an agent runs for them with the OpenSilk ERP Kit. Run from the kit folder; `../my-app` is your project.

## Building materials distributor

```bash
node tools/opensilk.mjs install-skill --project ../my-app
node tools/opensilk.mjs plan --project ../my-app --need sales,purchasing,inventory,accounting,customers
```

Then in `my-app`:

```text
Use the opensilk-erp skill. We distribute building materials from one warehouse to contractors. Deliver purchase → stock → sale → cost → P&L end to end first. Ask before changing anything.
```

## Retail chain with POS

```bash
node tools/opensilk.mjs install-skill --project ../my-app
node tools/opensilk.mjs plan --project ../my-app --need pos,inventory,accounting,customers
```

Then in `my-app`:

```text
Use the opensilk-erp skill to plan a retail chain system: POS in 5 stores, central stock, one customer list, every sale in the ledger.
```

## Multi-tenant ERP starter

```bash
node tools/opensilk.mjs install-skill --project ../my-app
node tools/opensilk.mjs plan --project ../my-app --need erp-shell,sales,inventory
```

Then in `my-app`:

```text
Use the opensilk-erp skill to start a multi-tenant ERP: one codebase, one database per site. Show the plan before any code.
```

## What to expect

1. A plan: what is reused (with status), what is not available yet, what will be written for you, blockers.
2. A request for approval before `fetch`, dependency installs or any change.
3. Only the files the plan lists are read from the vendored sources.
4. `verify` and your tests at the end.
