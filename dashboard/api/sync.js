// Read-only fallback for browsers that cannot reach the Codeforces API.
import { sync } from "../server/sync.mjs";
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const cf = await sync();
  if (!cf.errors.length)
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=120",
    );
  res.json(cf);
}
