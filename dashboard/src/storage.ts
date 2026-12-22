import { sync } from "../server/sync.mjs";
import type { Data, State, CF } from "./model";
export const hosted = import.meta.env.MODE === "hosted";
const key = "ascend:v1:state",
  cache = "ascend:v1:public";
function readState() {
  return JSON.parse(localStorage.getItem(key) ?? '{"version":0}');
}
async function json(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  if (!response.ok) throw Error("Could not load " + url);
  return response.json();
}
export async function loadDashboard(): Promise<Data> {
  if (!hosted) return json("/api/data");
  const cached = localStorage.getItem(cache);
  return {
    state: readState(),
    cf: cached ? JSON.parse(cached) : await json("/codeforces.json"),
    archive: {},
  };
}
export async function saveState(next: State) {
  const conflict =
    "Another tab updated this workspace. Reload to see saved changes.";
  if (hosted) {
    if (next.version !== readState().version + 1) throw Error(conflict);
    localStorage.setItem(key, JSON.stringify(next));
    return;
  }
  const body = JSON.stringify(next);
  const response = await fetch("/api/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: body.length < 50000,
  });
  if (!response.ok)
    throw Error(
      response.status === 409
        ? conflict
        : "Could not save. Check the local server and reload.",
    );
}
export async function refreshData(previous: CF) {
  if (!hosted)
    return json("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
  const cf: CF = (await sync(previous)) as CF;
  if (cf.errors.length) {
    try {
      const fallback = await json("/api/sync");
      cf.errors = cf.errors.filter((k) => {
        if (!Array.isArray(fallback[k])) return true;
        Object.assign(cf, { [k]: fallback[k] });
        if (k === "problems") cf.catalogAt = fallback.catalogAt;
        return false;
      });
      if (!cf.errors.length) cf.synced = Date.now();
    } catch {
      /* Preserve the last good response for unavailable endpoints. */
    }
  }
  try {
    localStorage.setItem(cache, JSON.stringify(cf));
  } catch {
    localStorage.removeItem(cache);
  }
  return { cf, archive: {} };
}
