# Setup and deployment

## Local Edition

Install Node 24.12+ in the 24.x line, run `npm ci`, then `npm run dev` from the repository root. Open localhost:3000. For installation and offline use run `npm run build` and `npm start`. An HTTPS origin or localhost is required for Web Crypto and the service worker. Device books are bound to the browser profile and origin. Export an encrypted backup before changing either.

## Connected configuration

1. Provision PostgreSQL and a Supabase Auth installation. Managed and self-hosted Supabase use the same Auth HTTP endpoints. Enable email/password, require verified email, configure SMTP, rate limits and the site's verification redirect. Verify email delivery in a staging account.
2. Create a database migration owner and a separate login role named `cost_app`. Use TLS with certificate validation for external PostgreSQL. Keep the `cost` schema private and outside Supabase's exposed Data API schemas.
3. Supply the four values from `.env.example`. `APP_ORIGIN` is the exact external origin. `DATABASE_URL` in the web process belongs to the restricted runtime role. `SUPABASE_URL` is the Auth project base URL. `SUPABASE_PUBLISHABLE_KEY` is the public project key. No service-role key is required.
4. To migrate, set `DATABASE_URL` in a separate maintenance process to the migration-owner connection, then run `npm run migrate`. Alternatively use `node --env-file=.env.migrations scripts/migrate.mjs`. The script uses one transaction, an advisory lock and content checksums. Rerun it to confirm the schema is current.
5. As the migration owner run `psql -f database/runtime-grants.sql` against that database after creating `cost_app`. Use the runtime account for the web process. Test login, company creation, posting, access revocation, exchange acceptance and export before enabling real books.
6. A GET to `/api/v1/health` reports application availability and whether configuration is present. A successful authenticated create/post test checks database and provider connectivity.

## Vercel

Import the authorised repository with the Next.js preset. Set the root to the repository root, the install command to `npm ci`, the build command to **npm run build** and the Node version to 24.x. The npm build also generates the versioned offline worker. Keep the framework's default output directory. Local Edition can run without credentials. Set the four server environment variables separately for each connected environment, migrate its database and redeploy when changing them. Configure an appropriate connection pool for the deployment's concurrency.

Use a plan that permits commercial operation before accepting business customers. Vercel's Hobby plan restricts use to personal non-commercial projects. Usage pricing, database backups and Auth message delivery are operator responsibilities. A Git push alone does not verify a deployment. [Vercel Hobby terms](https://vercel.com/docs/plans/hobby) · [Vercel Git deployments](https://vercel.com/docs/deployments)

## Self-hosting

Copy `.env.example` to `.env`. `docker compose up --build -d web` starts the web service bound to loopback. Put a TLS reverse proxy in front of it for remote access. For a private bundled database, set a strong `COST_MIGRATION_PASSWORD` in the operator's environment and run:

```sh
docker compose --profile connected up -d db
docker compose exec db psql -U postgres -d cost
```

In the PostgreSQL console create a runtime role with `CREATE ROLE cost_app LOGIN;` and set its password interactively with `\password cost_app`. The DB port is private to the Compose network. Build the web image with `docker compose build web`. From a secure operator shell set `DATABASE_URL` to the migration-owner connection using hostname `db`, then run `docker compose run --rm -e DATABASE_URL web npm run migrate`. Apply the grants with `docker compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d cost < database/runtime-grants.sql` from a POSIX shell. On PowerShell pipe `Get-Content -Raw database/runtime-grants.sql` to the same docker command without the redirection.

Configure the web service with the runtime role's URL on hostname `db`, the public HTTPS app origin and an existing Supabase Auth base URL and public key. The Compose file provisions PostgreSQL and the web service. Self-hosted Auth, SMTP, reverse proxy, TLS certificates and monitoring are additional operator services. The database superuser password must stay out of the web container. Start with `docker compose --profile connected up -d web db`.

## Recovery

**Device.** In Settings choose Export backup and enter a passphrase of 12 or more characters. Move the resulting .costbk file to independent storage. In a fresh browser profile choose Restore backup, inspect the company and counts and confirm. Existing company IDs are protected against replacement. Device mode does not schedule unattended backups while the PWA is closed.

**Connected accounting database.** Use an encrypted backup destination, a dedicated backup account with appropriate read rights, PostgreSQL client tools matching the server and a secrets mechanism such as PGPASSFILE. Set PGHOST, PGUSER, PGDATABASE and the TLS configuration for the source before running `pg_dump --format=custom --file=cost.dump`. Restore into a separately provisioned **empty recovery database** with `pg_restore --exit-on-error --single-transaction --no-owner --no-acl --dbname=cost_recovery cost.dump`. Reapply runtime grants. Verify migrations, tenant counts, ledger balances, inventory and exchanged document references, then perform a read-only business review before any controlled cutover. Revoke copied browser sessions in the recovery database before exposing it.

Back up the identity provider separately and preserve user UUIDs to keep memberships valid. Backups contain sensitive financial information. Document encryption keys, retention, operator access and restore exercises. Connected encrypted exports include accounting commands and their posting audit and can be read in Local Edition. They omit server credentials, permissions, partners and exchange inboxes. Use database and Auth backups for full service recovery.

Local browser recovery has been exercised. Managed Vercel, native database recovery, Docker networking and production SMTP require deployment-specific verification.

