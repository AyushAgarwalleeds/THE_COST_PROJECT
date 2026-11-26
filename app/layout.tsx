import type { Metadata, Viewport } from "next";
import Platform from "../components/Platform";
import "./style.css";
export const metadata: Metadata = {
  title: {
    default: "COST · Business. Beautifully simplified.",
    template: "%s · COST",
  },
  description:
    "A local-first workspace for invoices, payments and double-entry accounting.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icons/icon-192.png" },
};
export const viewport: Viewport = { themeColor: "#153e34" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Platform />
      </body>
    </html>
  );
}
