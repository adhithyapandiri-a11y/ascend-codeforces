import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  existsSync,
  renameSync,
} from "node:fs";
import { join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { sync } from "./sync.mjs";
const root = fileURLToPath(new URL("..", import.meta.url)),
  project = resolve(root, "..");
const dir = process.env.ASCEND_DATA || join(root, "data");
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(join(dir, "ascend.db"));
db.exec(
  "CREATE TABLE IF NOT EXISTS store(key TEXT PRIMARY KEY,value TEXT NOT NULL)",
);
const load = (k, d) =>
  JSON.parse(
    db.prepare("SELECT value FROM store WHERE key=?").get(k)?.value ??
      JSON.stringify(d),
  );
const save = (k, v) =>
  db
    .prepare("INSERT OR REPLACE INTO store VALUES (?,?)")
    .run(k, JSON.stringify(v));
let pending;
function refresh() {
  if (!pending)
    pending = sync(load("cf", {}))
      .then((cf) => {
        save("cf", cf);
        console.log(
          "Synced",
          cf.submissions?.length,
          cf.problems?.length,
          cf.errors,
        );
        return cf;
      })
      .finally(() => (pending = null));
  return pending;
}
const csv = join(process.env.ASCEND_DATA ? dir : project, "practice.csv");
const columns =
  "date,problem,rating,minutes,result,help,key_idea,mistake,retry_date".split(
    ",",
  );
function readPractice() {
  if (!existsSync(csv)) return [];
  return parse(readFileSync(csv), { columns: true, skip_empty_lines: true })
    .map(
      ({
        date,
        problem,
        rating,
        minutes,
        result,
        help,
        key_idea,
        mistake,
        retry_date,
      }) => ({
        date,
        problem,
        rating: rating ? Number(rating) : undefined,
        minutes,
        result,
        help,
        idea: key_idea,
        mistake,
        retry: retry_date,
      }),
    )
    .filter(
      (l) =>
        /^\d{4}-\d\d-\d\d$/.test(l.date) && /^\d+[A-Z]\d*$/.test(l.problem),
    );
}
function practice(state, previous) {
  const rows = existsSync(csv)
    ? parse(readFileSync(csv), { columns: true, skip_empty_lines: true })
    : [];
  for (const [key, item] of Object.entries(state.logs || {})) {
    if (JSON.stringify(item) === JSON.stringify(previous?.[key])) continue;
    const {
      date,
      problem,
      rating,
      minutes,
      result,
      help,
      idea,
      mistake,
      retry,
    } = item;
    const old = rows.find((r) => r.date === date && r.problem === problem);
    const row = {
      date,
      problem,
      rating,
      minutes,
      result,
      help,
      key_idea: idea,
      mistake,
      retry_date: retry,
    };
    if (old) Object.assign(old, row);
    else rows.push(row);
  }
  writeFileSync(
    csv + ".tmp",
    stringify(rows, { header: true, columns, escape_formulas: true }),
  );
  renameSync(csv + ".tmp", csv);
}
const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
function archive() {
  const base = join(project, "solutions"),
    lib = {};
  for (const id of readdirSync(base)) {
    if (!/^\d+[A-Z]\d*$/.test(id)) continue;
    const folder = join(base, id);
    const file = readdirSync(folder).find((f) => /^solution\.\w+$/.test(f));
    if (file)
      lib[id] = {
        file,
        code: read(join(folder, file)),
        notes: read(join(folder, "notes.md")),
      };
  }
  return lib;
}
const port = Number(process.env.PORT || 4317);
createServer(async (req, res) => {
  const send = (data, status = 200, type = "application/json") => {
    res.writeHead(status, {
      "Content-Type": type,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
    });
    res.end(type === "application/json" ? JSON.stringify(data) : data);
  };
  try {
    if (!["127.0.0.1:" + port, "localhost:" + port].includes(req.headers.host))
      return send({}, 403);
    let path = req.url.split("?")[0];
    if (req.method === "POST") {
      if (
        req.headers.origin !== "http://" + req.headers.host ||
        req.headers["content-type"] !== "application/json"
      )
        return send({}, 403);
      if (path === "/api/sync")
        return send({
          cf: await refresh(),
          archive: archive(),
          practice: readPractice(),
        });
      if (path === "/api/state") {
        let raw = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 5000000) return send({}, 413);
        }
        const state = JSON.parse(raw),
          prev = load("state", { version: 0 });
        if (state.version !== prev.version + 1) return send({}, 409);
        if (
          JSON.stringify(prev.logs) !== JSON.stringify(state.logs) &&
          state.logs &&
          Object.keys(state.logs).length
        )
          practice(state, prev.logs);
        save("state", state);
        return send({ ok: true });
      }
    }
    if (path === "/api/data")
      return send({
        state: load("state", { version: 0 }),
        cf: load("cf", {}),
        archive: archive(),
        practice: readPractice(),
      });
    if (path === "/") path = "/index.html";
    if (!/^\/(assets\/)?[\w.-]+$/.test(path) || path.includes(".."))
      return send({}, 404);
    const file = join(root, "dist", path);
    if (!existsSync(file)) return send({}, 404);
    send(
      readFileSync(file),
      200,
      {
        ".js": "text/javascript",
        ".html": "text/html",
        ".css": "text/css",
        ".woff2": "font/woff2",
        ".svg": "image/svg+xml",
        ".png": "image/png",
      }[extname(file)] || "application/octet-stream",
    );
  } catch (e) {
    console.error(e);
    send({}, 500);
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Ascend at http://127.0.0.1:" + port),
);
if (!process.env.ASCEND_DATA && !load("cf", {}).synced) refresh();
