# Working on COST

Read PRODUCT_SPEC.md for the owner's full brief and IMPLEMENTATION_STATUS.md before starting a slice. The repository uses Node 24, TypeScript and Next.js. The root is the Vercel project directory.

Business operations go through src/domain/index.ts. Apply each command, its projections and audit records in one transaction. Local operations use IndexedDB. Connected operations require the request's verified session, membership and capability. Keep tenant relationships explicit when adding SQL. A correction to a posted document creates another event.

Use the exact upstream revision in FEATURE_MATRIX.md when evaluating inherited behaviour. Preserve every applicable notice. Never store production secrets or customer books in this repository. Sample books must remain visibly identified.

For a change to accounting, storage, access or an integration, run the domain and service tests, production build and corresponding browser scenario. Keep status, deployment and accounting notes consistent with what runs. Only push to origin. Government integrations and professional sign-off require independent validation.

