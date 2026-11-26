import pg from "pg";
import {
  handle,
  type Config,
  type Transaction,
} from "../../../../src/server/http.ts";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
let pool: pg.Pool | undefined;
function configuration(): Config | null {
  const { APP_ORIGIN, DATABASE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } =
    process.env;
  if (
    !APP_ORIGIN ||
    !DATABASE_URL ||
    !SUPABASE_URL ||
    !SUPABASE_PUBLISHABLE_KEY
  )
    return null;
  try {
    const origin = new URL(APP_ORIGIN),
      auth = new URL(SUPABASE_URL);
    if (
      [origin, auth].some(
        (u) =>
          u.protocol !== "https:" &&
          !(
            u.protocol === "http:" &&
            ["localhost", "127.0.0.1", "auth"].includes(u.hostname)
          ),
      )
    )
      return null;
    return {
      origin: origin.origin,
      auth: auth.origin,
      key: SUPABASE_PUBLISHABLE_KEY,
    };
  } catch {
    return null;
  }
}
const tx: Transaction = async (job) => {
  pool ??= new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 4,
    connectionTimeoutMillis: 5000,
  });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL search_path TO cost, pg_catalog");
    await client.query("SET LOCAL statement_timeout = '15s'");
    const result = await job(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
};
async function route(
  req: Request,
  context: { params: Promise<{ op: string }> },
) {
  return handle(req, (await context.params).op, configuration(), tx);
}
export { route as GET, route as POST };
