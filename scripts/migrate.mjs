import pg from "pg";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
if (!process.env.DATABASE_URL)
  throw Error("Set DATABASE_URL before running a migration.");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(19741624)");
  await client.query("CREATE SCHEMA IF NOT EXISTS cost");
  await client.query("REVOKE ALL ON SCHEMA cost FROM PUBLIC");
  await client.query(
    "CREATE TABLE IF NOT EXISTS cost.migrations (name text PRIMARY KEY, digest text NOT NULL)",
  );
  for (const name of [
    "001_books",
    "002_inventory",
    "003_reconciliation",
    "004_exchange_review",
  ]) {
    const sql = await readFile(
      new URL("../database/" + name + ".sql", import.meta.url),
      "utf8",
    );
    const digest = createHash("sha256")
      .update(sql.replaceAll("\r\n", "\n"))
      .digest("hex");
    const { rows } = await client.query(
      "SELECT digest FROM cost.migrations WHERE name=$1",
      [name],
    );
    if (!rows.length) {
      await client.query(sql);
      await client.query("INSERT INTO cost.migrations VALUES ($1,$2)", [
        name,
        digest,
      ]);
    } else if (rows[0].digest !== digest)
      throw Error("Applied migration checksum differs from the source.");
  }
  await client.query("COMMIT");
  console.log("Database schema is current.");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
