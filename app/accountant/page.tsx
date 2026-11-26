import Brand from "../../components/Brand";
import Network from "../../components/Network";
export const metadata = { title: "Accountant workspace" };
export default function Accountant() {
  return (
    <main className="public">
      <header className="site-head">
        <Brand />
        <a className="outline" href="/connected">
          Connected account ↗
        </a>
      </header>
      <Network reviewerOnly />
    </main>
  );
}
