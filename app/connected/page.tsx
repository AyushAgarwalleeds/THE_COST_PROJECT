import Brand from "../../components/Brand";
import Network from "../../components/Network";
export const metadata = { title: "Connected workspace" };
export default function Page() {
  return (
    <main className="public">
      <header className="site-head">
        <Brand />
        <a className="outline" href="/workspace">
          Local workspace ↗
        </a>
      </header>
      <Network />
    </main>
  );
}
