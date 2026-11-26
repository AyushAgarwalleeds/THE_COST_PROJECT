import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
const lock = JSON.parse(await readFile("package-lock.json", "utf8")),
  notices = new Map();
async function gather(dir, recursive = false) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (e) {
    if (e.code === "ENOENT") return;
    throw e;
  }
  for (const f of entries) {
    if (f.name === "node_modules") continue;
    const path = join(dir, f.name);
    if (f.isDirectory() && recursive) {
      await gather(path, true);
      continue;
    }
    if (
      !f.isFile() ||
      !/^(licen[cs]e|copying|notice|third-party-notices)([.-].*)?$/i.test(
        f.name,
      )
    )
      continue;
    const body = (await readFile(path, "utf8")).trim(),
      hash = createHash("sha256").update(body).digest("hex"),
      record = notices.get(hash) || { body, paths: [] };
    record.paths.push(path.replaceAll("\\", "/"));
    notices.set(hash, record);
  }
}
for (const [path, p] of Object.entries(lock.packages))
  if (path && !p.dev) await gather(path);
await gather("node_modules/next/dist/compiled", true);
await gather("node_modules/@img", true);
const text = [...notices.values()]
  .map((n) => n.paths.sort().join("\n") + "\n\n" + n.body)
  .join("\n\n" + "=".repeat(72) + "\n\n");
await writeFile(
  "third-party/runtime-notices.txt",
  "Installed runtime package notices, including Next.js compiled dependencies and available native image libraries. Regenerate on each distribution platform.\n\n" +
    text +
    "\n",
);
console.log(notices.size + " distinct notice texts.");
