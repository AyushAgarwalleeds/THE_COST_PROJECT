import { readFile, writeFile } from "node:fs/promises";
const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
const rows = Object.entries(lock.packages)
  .filter(([path]) => path)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, p]) => {
    const name = path.slice(path.lastIndexOf("node_modules/") + 13);
    return (
      "| " +
      name +
      " | " +
      p.version +
      " | " +
      (p.license || "Review required") +
      " | " +
      (p.dev ? "Development" : p.optional ? "Optional" : "Runtime") +
      " | " +
      (p.integrity || "Review required") +
      " |"
    );
  });
await writeFile(
  "docs/dependency-licenses.md",
  "# Locked dependency licence register\n\nLockfile declarations as of this engineering release. Bundled third-party code and container layers need their own distribution review.\n\n| Package | Version | Declared licence | Scope | Registry integrity |\n| --- | --- | --- | --- | --- |\n" +
    rows.join("\n") +
    "\n",
);
