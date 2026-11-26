import Brand from "../../components/Brand";
export default function Guide() {
  return (
    <main className="public">
      <header className="site-head">
        <Brand />
        <a href="/workspace" className="btn small">
          Open workspace ↗
        </a>
      </header>
      <article className="guide">
        <div className="eyebrow">PRODUCT GUIDE</div>
        <h1>Using COST</h1>
        <h2>Set up a company</h2>
        <p>
          Open the workspace and enter a company name and the two-digit state or
          union territory code for its registration. A new company starts with
          an empty ledger. Sample books use a separate company.
        </p>
        <h2>Post and settle a sale</h2>
        <p>
          Choose New invoice. Enter the customer, place of supply, date, items
          and applicable tax rates. Review the amounts before posting. Open the
          invoice to record a receipt or print a copy. Reports show the
          resulting journals immediately.
        </p>
        <h2>Install and work offline</h2>
        <p>
          Open the production site online once and visit the workspace. Use
          Install from your browser menu, or Share → Add to Home Screen in iOS
          Safari. In supported browsers the service worker stores the
          application shell. Local postings work on this device offline.
          Connected books require a network connection.
        </p>
        <h2>Back up a device</h2>
        <p>
          In Settings, export a backup using a passphrase of at least 12
          characters. Store the file and passphrase securely in separate places.
          Test restoration in a fresh browser profile. Clearing site data or
          losing this device can remove all local books. COST cannot recover a
          forgotten passphrase.
        </p>
        <h2>Review access</h2>
        <p>
          A connected owner can grant a bookkeeper posting access or a reviewer
          access to all financial records and review notes until an expiry date.
          Use the recipient’s account ID obtained directly from them. Revocation
          applies to subsequent requests. Previously downloaded copies remain
          with the recipient.
        </p>
        <h2>Exchange an invoice</h2>
        <p>
          The buyer authorises the seller’s company ID in Connected Edition. The
          seller addresses the sale to the buyer’s exact company name and
          registration state, then sends the invoice to the buyer’s ID. Review
          the snapshot and input tax credit eligibility before accepting.
          Acceptance creates a separate purchase entry in the buyer’s books.
        </p>
        <h2>Tax review</h2>
        <p>
          This release supports domestic INR bookkeeping. Rates, place of supply
          and input credit eligibility require review. Filing, IRN generation
          and e-way bills are pending. Printed documents require statutory-field
          review before business use.
        </p>
      </article>
    </main>
  );
}
