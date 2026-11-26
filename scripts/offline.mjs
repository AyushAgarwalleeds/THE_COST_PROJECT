import { readFile, writeFile, readdir } from "node:fs/promises";
const id = (await readFile(".next/BUILD_ID", "utf8")).trim();
const statics = await readdir(".next/static", { recursive: true });
const assets = statics
  .filter((p) => /\.(?:js|css|woff2)$/.test(p))
  .map((p) => "/_next/static/" + p.replaceAll("\\", "/"));
const shell = [
  "/workspace",
  "/",
  "/guide",
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/workspace-preview.webp",
  ...assets,
];
const source = await readFile("scripts/worker.js", "utf8");
await writeFile(
  "public/sw.js",
  "const VERSION=" +
    JSON.stringify("cost-shell-" + id) +
    ", FILES=" +
    JSON.stringify(shell) +
    ";\n" +
    source,
);
console.log(
  "Prepared offline shell with " + shell.length + " public resources.",
);
