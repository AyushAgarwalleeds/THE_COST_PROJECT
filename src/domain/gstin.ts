// Adapted from DiceCodes' gstinChecksumOk. Full MIT notice in third-party/DiceCodes-MIT.txt.
import { ensure, state } from "./validation.ts";
const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function validateGstin(value: unknown, registrationState?: string) {
  ensure(
    typeof value === "string" &&
      /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value),
    "Enter a standard domestic GSTIN in uppercase.",
  );
  state(value.slice(0, 2));
  if (registrationState)
    ensure(
      value.startsWith(registrationState),
      "GSTIN and registration state differ.",
    );
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const digit = chars.indexOf(value[i]) * (i % 2 ? 2 : 1);
    sum += Math.floor(digit / 36) + (digit % 36);
  }
  ensure(
    chars[(36 - (sum % 36)) % 36] === value[14],
    "GSTIN checksum failed. Check the number.",
  );
}
