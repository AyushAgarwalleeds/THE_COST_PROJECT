import Brand, { Mark } from "../components/Brand";
import { calculateInvoice } from "../src/domain/index";
export default function Home() {
  const example = calculateInvoice(
    [
      {
        description: "Editorial design",
        quantityMilli: 1000,
        unitPrice: 4800000,
        gstBps: 1800,
      },
    ],
    "27",
    "27",
  );
  const rupees = (v: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(v / 100);
  return (
    <main className="public">
      <header className="site-head">
        <Brand />
        <nav>
          <a href="#workflow">Workflow</a>
          <a href="#editions">Editions</a>
          <a href="/guide">Guide</a>
        </nav>
        <a className="btn small" href="/workspace">
          Open workspace <span>↗</span>
        </a>
      </header>
      <section className="hero">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> THE BUSINESS OPERATING SYSTEM
          </div>
          <h1>
            Business.
            <br />
            <em>Beautifully</em>
            <br />
            simplified.
          </h1>
          <p>
            A calmer place to run your books. Bring invoices, payments and
            financial reports together in one workspace, online or on your
            device.
          </p>
          <div className="row">
            <a className="btn" href="/workspace">
              Create a workspace <b>↗</b>
            </a>
            <a className="textlink" href="/workspace?demo=1">
              Explore sample books →
            </a>
          </div>
        </div>
        <div className="folio">
          <div className="folio-label">COST &nbsp;/&nbsp; SALES REGISTER</div>
          <div className="paper-shadow" />
          <div className="sample-paper">
            <div className="paper-top">
              <Mark />
              <span>
                SALES DOCUMENT
                <br />
                INV-00001
              </span>
            </div>
            <div className="paper-title">
              Invoice<span>.</span>
            </div>
            <hr />
            <small>ISSUED TO</small>
            <h3>Morrow House</h3>
            <div className="paper-line">
              Editorial design <strong>{rupees(example.taxable)}</strong>
            </div>
            <div className="paper-line">
              GST at 18% <strong>{rupees(example.cgst + example.sgst)}</strong>
            </div>
            <div className="paper-total">
              <small>TOTAL</small>
              {rupees(example.total)}
            </div>
          </div>
          <div className="folio-foot">
            <i /> SAMPLE DOCUMENT
          </div>
        </div>
      </section>
      <section className="home-section" id="workflow">
        <div className="eyebrow">THE WORKFLOW</div>
        <h2>One entry. Connected books.</h2>
        <div className="tiles">
          {[
            [
              "01",
              "Issue a document",
              "Record a sale or purchase with line discounts and domestic GST.",
            ],
            [
              "02",
              "Track the payment",
              "Allocate money to open invoices and see the remaining balance.",
            ],
            [
              "03",
              "Read your reports",
              "Follow a balance from the trial balance to the underlying journal.",
            ],
          ].map(([n, t, d]) => (
            <article key={n}>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="home-section">
        <h2>Inside the workspace</h2>
        <a href="/workspace?demo=1">
          <img
            className="workspace-image"
            src="/workspace-preview.webp"
            width="1440"
            height="980"
            loading="lazy"
            alt="Open the sample company shown here, with its income, expenses and recent invoices"
          />
        </a>
      </section>
      <section className="home-section" id="editions">
        <div className="eyebrow">EDITIONS</div>
        <h2>Your books, where you need them.</h2>
        <div className="tiles two">
          <article>
            <h3>Local Edition</h3>
            <p>
              Private device storage, encrypted manual backups and offline
              bookkeeping after installation.
            </p>
            <a className="textlink" href="/workspace">
              Open local books →
            </a>
          </article>
          <article>
            <h3>Connected Edition</h3>
            <p>
              Configured installations support shared books, time-limited access
              and invoice exchange.
            </p>
            <a className="textlink" href="/connected">
              Connected account →
            </a>
          </article>
        </div>
      </section>
      <footer>
        <Brand />
        <a href="/guide">Installation & product guide ↗</a>
      </footer>
    </main>
  );
}
