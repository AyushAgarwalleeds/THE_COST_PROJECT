# Third-party register

The accounting, application shell, styles and brand mark in this repository are original COST work except for the adaptations below. The owner must choose the commercial distribution licence and approve redistribution notices before launch.

| Source | Use | Licence |
| --- | --- | --- |
| DiceCodes Free GST Billing Software, a550d9e | UTC-safe report period boundaries, GSTIN checksum and stricter CSV parsing adapted from src/utils/period.js, src/utils.js and src/utils/bulkCsv.js | MIT. Full original notice in [third-party/DiceCodes-MIT.txt](third-party/DiceCodes-MIT.txt). |
| Next.js, React, React DOM, node-postgres | Web runtime and PostgreSQL adapter | MIT per package metadata |
| TypeScript, Playwright | Build and verification | Apache-2.0 |
| PGlite | Development-only PostgreSQL integration tests | Apache-2.0 package with embedded PostgreSQL and other upstream notices |
| fake-indexeddb | Device database tests | Apache-2.0 |
| axe-core and Playwright integration | Development-only accessibility checking | See exact MPL-2.0 and integration package notices in installed packages |
| Prettier | Development-only formatting | MIT |
| sharp, bundled native libraries, optional platform packages | Next.js optional image toolchain | Mixed licences require platform-specific redistribution review |
| System fonts | Rendered from the user's operating system | Font binaries are not redistributed |

The [CycloneDX SBOM](docs/sbom.cdx.json) captures the installed lockfile graph, including optional platform dependencies and development tools. [Package licence register](docs/dependency-licenses.md) lists locked versions, integrity values and declared licences. The [runtime notices](third-party/runtime-notices.txt) collect 116 distinct licence and attribution texts from the installed platform, including bundled Next.js dependencies. A zero-vulnerability advisory scan is separate from licence clearance. Review native SWC, sharp/libvips, Docker base image notices and actual production bundles for each release. No ERPNext, Odoo or proprietary competitor code was imported.

