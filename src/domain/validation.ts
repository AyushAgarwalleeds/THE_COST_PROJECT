export function ensure(condition: unknown, message: string): asserts condition {
  if (!condition) {
    const error = new Error(message);
    error.name = "DomainError";
    throw error;
  }
}

export function record(
  value: unknown,
): asserts value is Record<string, unknown> {
  ensure(
    value && typeof value === "object" && !Array.isArray(value),
    "Expected a record.",
  );
}

export function fields(value: unknown, allowed: string[]): void {
  record(value);
  ensure(
    Object.keys(value).every((key) => allowed.includes(key)),
    "Record contains unrecognised fields.",
  );
}

export function word(
  value: unknown,
  name: string,
  limit = 160,
): asserts value is string {
  ensure(
    typeof value === "string" &&
      value.trim() === value &&
      value.length > 0 &&
      value.length <= limit &&
      !/[\x00-\x1f\x7f]/.test(value),
    `Enter a valid ${name} (up to ${limit} characters).`,
  );
}

export function id(value: unknown): asserts value is string {
  ensure(
    typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(value),
    "Invalid record identifier.",
  );
}

export function date(value: unknown): asserts value is string {
  ensure(
    typeof value === "string" && /^(19|20|21)\d{2}-\d{2}-\d{2}$/.test(value),
    "Use a date between 1900 and 2199 in YYYY-MM-DD format.",
  );
  const parsed = new Date(value + "T00:00:00Z");
  ensure(
    Number.isFinite(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value,
    "Invalid calendar date.",
  );
}

// Current domestic jurisdictions only. Historical registrations require a versioned tax master.
export function state(value: unknown): asserts value is string {
  ensure(
    typeof value === "string" &&
      /^(0[1-9]|1[0-9]|2[0-479]|3[0-8]|26)$/.test(value),
    "Enter a supported two-digit Indian state or UT code.",
  );
}

export function integer(
  value: unknown,
  name: string,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
): asserts value is number {
  ensure(
    typeof value === "number" &&
      Number.isSafeInteger(value) &&
      value >= min &&
      value <= max,
    `Invalid ${name}.`,
  );
}

export function small(value: bigint): number {
  ensure(
    value <= BigInt(Number.MAX_SAFE_INTEGER) &&
      value >= -BigInt(Number.MAX_SAFE_INTEGER),
    "Amount exceeds the supported reporting range.",
  );
  return Number(value);
}

export function add(a: number, b: number): number {
  return small(BigInt(a) + BigInt(b));
}

export function canonical(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return (
      "{" +
      Object.entries(value)
        .filter(([, v]) => v !== undefined)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => JSON.stringify(k) + ":" + canonical(v))
        .join(",") +
      "}"
    );
  }
  return JSON.stringify(value);
}
