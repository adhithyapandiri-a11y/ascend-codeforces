// Snapshot public Codeforces data only, without reading the training database.
import { writeFile } from "node:fs/promises";
import { sync } from "./sync.mjs";
const data = await sync();
if (data.errors.length) throw new Error("Could not refresh all public data");
await writeFile(
  new URL("../public/codeforces.json", import.meta.url),
  JSON.stringify(data) + "\n",
);
