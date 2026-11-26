# COST

**Business. Beautifully simplified.**

COST is a local-first INR bookkeeping workspace with an optional multi-company PostgreSQL service. This engineering release includes invoice posting, payment allocations, reports, inventory, material production, bank matching and permissioned invoice exchange. Commercial launch is pending the gates in [Implementation status](IMPLEMENTATION_STATUS.md).

![COST sample company financial overview](docs/screenshots/workspace-wide.png)

## Start locally

Install Node 24.12 or newer in the 24.x line and npm. From the repository root run:

```sh
npm ci
npm run dev
```

Open [the workspace](http://localhost:3000/workspace). Create an empty company or follow **Explore the sample company** to seed the isolated device demo. Sample seeding is idempotent. Local Edition needs no environment variables.

## Verify and install the offline shell

```sh
npm test
npm run build
npm run typecheck
npm start
```

Visit [COST](http://localhost:3000) online once. Open the workspace and let the production service worker install. Reopen the page before disconnecting on first use. The guide covers installation on desktop and mobile. Use **Settings → Export backup** and **Restore backup → Preview backup** to move company records between browser profiles.

Browser tests start an isolated production server after the build. Use installed Google Chrome with `npm run test:e2e`, or install Chromium with `npx playwright install chromium` and set `COST_BROWSER_CHANNEL=chromium`.

## Connected books

Configure the verified-email identity provider and PostgreSQL before opening `/connected`. Owners grant reader or posting roles by account ID and expiry. `/accountant` lists the signed-in reviewer's authorised clients. The operating instructions cover migrations, database roles, backup and restoration. [Deployment](DEPLOYMENT.md) · [Accounting rules](ACCOUNTING_RULES.md) · [Security](SECURITY.md) · [Testing](TESTING.md) · [Feature matrix](FEATURE_MATRIX.md).

