# Security and disclosure

Keep production credentials in the deployment secret manager. A suspected vulnerability should be reported privately to the repository owner using GitHub private vulnerability reporting when enabled. Exclude real financial records and tokens from reports.

| Boundary | Implemented control |
| --- | --- |
| Local device | Browser origin isolation and transactional storage. Anyone with access to the same unlocked browser profile can open its books. |
| Backups | AES-256-GCM, random 96-bit IV and 128-bit salt, PBKDF2-SHA256 with 600,000 iterations. The version header is authenticated. |
| Authentication | Supabase verified-email password authentication, opaque HttpOnly SameSite=Strict cookie, Secure and host prefix under HTTPS, session digest in PostgreSQL, maximum one-hour expiry and immediate app logout. |
| API | Exact configured origin on mutations, JSON type and streamed body limit, parameterised queries, active membership on each operation, transaction-local search path. |
| Exchange | Recipient authorises seller ID, sender selects recipient ID, explicit buyer acceptance, SHA-256 over canonical snapshot, expiry, unique sender/invoice and tenant-scoped foreign keys. |
| Storage | Private SQL schema, separate runtime grants, append-only event privileges and financial records created with their postings. |
| Web | Same-origin assets, frame restrictions, private no-store API replies, public-shell service worker allowlist and an authenticated request counter. |

## Findings and release gates

The trusted server can read the private schema. Application-level authorisation, database grants and regressions are essential. Independent RLS defence, step-up authentication for sensitive actions, MFA/passkeys, session device inventory, anonymous IP-based throttling at the edge and professional security review are pending. Configure provider signup/login rate limits, verified email and SMTP before exposing authentication. A platform owner must establish a private disclosure route before launch.

A reviewer can read and retain a complete authorised company's books. Granular report/branch/access masking requires further work. Local books and drafts are plaintext within the operating system profile. External checkpoints and retention controls are needed to detect privileged database tampering. The static Next shell uses inline bootstrap scripts, so its CSP permits inline scripts. No untrusted HTML templates or uploads are accepted. Auth, payments, GST services and production secret rotation require separate integration checks.

