import { createHash, randomBytes } from "node:crypto";
import { service, ServiceError, type Db } from "./service.ts";
export interface Config {
  origin: string;
  auth: string;
  key: string;
}
export type Transaction = <T>(job: (db: Db) => Promise<T>) => Promise<T>;
const reply = (
  data: unknown,
  status = 200,
  headers: Record<string, string> = {},
) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
const digest = (v: string) => createHash("sha256").update(v).digest("hex");
async function readBody(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    throw new ServiceError(415, "Use a JSON request.");
  const reader = req.body?.getReader(),
    parts: Uint8Array<ArrayBufferLike>[] = [];
  if (!reader) throw new ServiceError(400, "Missing request body.");
  let size = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.length;
    if (size > 256000) {
      await reader.cancel();
      throw new ServiceError(413, "Request exceeds 256 KB.");
    }
    parts.push(part.value);
  }
  try {
    const v = JSON.parse(Buffer.concat(parts).toString("utf8"));
    if (!v || typeof v !== "object" || Array.isArray(v)) throw Error();
    return v;
  } catch {
    throw new ServiceError(400, "Enter a valid JSON object.");
  }
}
export async function handle(
  request: Request,
  op: string,
  config: Config | null,
  transaction: Transaction,
  provider: typeof fetch = fetch,
) {
  try {
    if (op === "health")
      return reply({
        service: "cost",
        local: true,
        connectedConfigured: !!config,
      });
    if (!config)
      throw new ServiceError(
        503,
        "Connected Edition needs a database, application origin and authentication provider. Local Edition is available.",
      );
    const get = request.method === "GET";
    if (
      (get && !["me", "books"].includes(op)) ||
      (!get && request.method !== "POST")
    )
      throw new ServiceError(405, "Unsupported request method.");
    if (!get && request.headers.get("origin") !== config.origin)
      throw new ServiceError(403, "Request origin was rejected.");
    const body = get ? {} : await readBody(request);
    const secure = config.origin.startsWith("https://"),
      cookieName = secure ? "__Host-cost_session" : "cost_session";
    const cookie = (value: string, max: number) =>
      cookieName +
      "=" +
      value +
      "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
      max +
      (secure ? "; Secure" : "");
    if (op === "login" || op === "signup") {
      if (
        typeof body.email !== "string" ||
        body.email.length > 254 ||
        typeof body.password !== "string" ||
        body.password.length > 1024 ||
        body.password.length < 1
      )
        throw new ServiceError(400, "Enter an email and password.");
      const res = await provider(
        config.auth +
          "/auth/v1/" +
          (op === "login" ? "token?grant_type=password" : "signup"),
        {
          method: "POST",
          headers: { apikey: config.key, "content-type": "application/json" },
          body: JSON.stringify({ email: body.email, password: body.password }),
          redirect: "error",
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!res.ok)
        throw new ServiceError(
          res.status === 429 ? 429 : 401,
          res.status === 429
            ? "Too many attempts. Try again later."
            : "The provider could not complete authentication. Check your details and email verification.",
        );
      if (op === "signup")
        return reply({
          message: "Check your inbox to verify your email, then sign in.",
        });
      const auth = await res.json();
      if (!auth.user?.email_confirmed_at || !auth.access_token)
        throw new ServiceError(403, "Verify your email before signing in.");
      const token = randomBytes(32).toString("hex"),
        age = Math.min(3600, Number(auth.expires_in) || 3600);
      await transaction((db) =>
        db.query(
          "INSERT INTO sessions VALUES ($1,$2,now()+make_interval(secs=>$3))",
          [digest(token), auth.user.id, age],
        ),
      );
      return reply({ id: auth.user.id }, 200, {
        "Set-Cookie": cookie(token, age),
      });
    }
    const token = (request.headers.get("cookie") || "")
      .split(/;\s*/)
      .find((x) => x.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1);
    if (!token || !/^[a-f0-9]{64}$/.test(token))
      throw new ServiceError(401, "Sign in to your connected account.");
    const key = digest(token);
    if (op === "logout") {
      await transaction((db) =>
        db.query("DELETE FROM sessions WHERE token_hash=$1", [key]),
      );
      return reply({ ok: true }, 200, { "Set-Cookie": cookie("", 0) });
    }
    const result = await transaction(async (db) => {
      const sess = (
        await db.query<{ user_id: string }>(
          "SELECT user_id FROM sessions WHERE token_hash=$1 AND expires_at>clock_timestamp() FOR SHARE",
          [key],
        )
      ).rows[0];
      if (!sess)
        throw new ServiceError(401, "Your session has expired. Sign in again.");
      const limit = await db.query<{ hits: number }>(
        "INSERT INTO usage_windows VALUES ($1,date_trunc('minute',now()),1) ON CONFLICT(actor) DO UPDATE SET hits=CASE WHEN usage_windows.window_start=excluded.window_start THEN usage_windows.hits+1 ELSE 1 END,window_start=excluded.window_start RETURNING hits",
        [sess.user_id],
      );
      if (limit.rows[0].hits > 180)
        throw new ServiceError(
          429,
          "Request limit reached. Try again next minute.",
        );
      return service(db, sess.user_id, op, body);
    });
    return reply(result);
  } catch (e) {
    if (e instanceof ServiceError) return reply({ error: e.message }, e.status);
    if (e instanceof Error && e.name === "DomainError")
      return reply({ error: e.message }, 422);
    console.error("COST request failed", {
      op,
      error: e instanceof Error ? e.name : "unknown",
    });
    return reply(
      {
        error:
          "The operation could not be completed. Check the service configuration or try again.",
      },
      503,
    );
  }
}
