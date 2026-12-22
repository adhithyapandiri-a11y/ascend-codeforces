import { hosted, loadDashboard, saveState, refreshData } from "./storage";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  PanelLeft,
  CalendarDays,
  Timer,
  Map as RoadmapIcon,
  LibraryBig,
  Trophy,
  RotateCcw,
  ChartNoAxesCombined,
  BookOpen,
  Settings,
  RefreshCw,
  ArrowRight,
  Flame,
  Clock3,
  Check,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  CodeXml,
  Play,
  Pause,
  X,
  ExternalLink,
  Swords,
  Bookmark,
  Flag,
  NotebookPen,
  ListChecks,
  Search,
  ArrowUpRight,
  Lightbulb,
  Menu,
  Download,
} from "lucide-react";
import Markdown from "react-markdown";
import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
import cpp from "highlight.js/lib/languages/cpp";
import "highlight.js/styles/github-dark.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import { topics, levels, phases, links } from "./lessons";
import {
  type Day,
  type Data,
  type State,
  type Log,
  type CF,
  type Problem,
  activity,
  includePractice,
  dateKey,
  shift,
  fmt,
  stamp,
  defaults,
  catalog,
  plan,
  stop,
  total,
  rank,
} from "./model";
import Demo from "./demos";
import "./style.css";
hljs.registerLanguage("python", python);
hljs.registerLanguage("cpp", cpp);
const pages = [
  "Dashboard",
  "Daily training",
  "Roadmap",
  "Problem library",
  "Contests",
  "Revision",
  "Analytics",
  "Resources",
  "Settings",
];
const icons = [
  LayoutDashboard,
  Timer,
  RoadmapIcon,
  LibraryBig,
  Trophy,
  RotateCcw,
  ChartNoAxesCombined,
  BookOpen,
  Settings,
];
const routes = [
  "home",
  "training",
  "roadmap",
  "problems",
  "contests",
  "revision",
  "analytics",
  "resources",
  "settings",
];
const go = (n: number) => (location.hash = routes[n]);
const pad = (n: number) => String(n).padStart(2, "0");
const duration = (ms: number) =>
  pad(Math.floor(ms / 60000)) + ":" + pad(Math.floor(ms / 1000) % 60);
const url = (id: string) =>
  "https://codeforces.com/problemset/problem/" +
  id.replace(/^(\d+)([A-Z])/, "$1/$2");
function External({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a className="link" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={15} />
    </a>
  );
}
function Code({ code, lang = "python" }: { code: string; lang?: string }) {
  return (
    <pre>
      <code
        dangerouslySetInnerHTML={{
          __html: hljs.highlight(code, { language: lang }).value,
        }}
      />
    </pre>
  );
}
function Progress({ value }: { value: number }) {
  return (
    <div className="meter">
      <i style={{ width: Math.min(100, value * 100) + "%" }} />
    </div>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Chart({ cf }: { cf: CF }) {
  const list = cf.ratings;
  if (!list.length) return <p>Enter a rated contest to see your progress.</p>;
  const max = Math.max(
    800,
    Math.ceil(Math.max(...list.map((x) => x.newRating)) / 400) * 400,
  );
  const values = [list[0].oldRating, ...list.map((r) => r.newRating)];
  const points = values.map((v, i) => [
    (i * 360) / (values.length - 1),
    136 - (v / max) * 132,
  ]);
  const path = "M" + points.join(" L");
  return (
    <div className="chart">
      {[4, 3, 2, 1, 0].map((i) => (
        <div key={i} className="gridline" style={{ top: 4 + (4 - i) * 33 }}>
          <span>{(max * i) / 4}</span>
        </div>
      ))}
      <svg
        viewBox="0 0 360 140"
        preserveAspectRatio="none"
        aria-label="Contest rating history"
      >
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#ff7335" stopOpacity=".38" />
            <stop offset="1" stopColor="#ff7335" stopOpacity=".01" />
          </linearGradient>
        </defs>
        <path d={path + " V136 H0 Z"} fill="url(#fill)" />
        <path
          d={path}
          stroke="#ff803f"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
      </svg>
      {points.map(([x, y], i) => (
        <React.Fragment key={i}>
          <span
            className="point"
            style={{ top: y, left: x / 3.6 + "%" }}
            title={(i ? list[i - 1].contestName : "Start") + " · " + values[i]}
          />
          {(i % Math.ceil(points.length / 5) === 0 || i === list.length) && (
            <small style={{ left: x / 3.6 + "%" }}>
              {i ? fmt(stamp(list[i - 1].ratingUpdateTimeSeconds)) : "Start"}
            </small>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
function Heat({ days }: { days: Record<string, number> }) {
  const today = dateKey(),
    end = shift(today, (7 - new Date().getDay()) % 7);
  const keys = Array.from({ length: 53 * 7 }, (_, i) => shift(end, i - 370));
  return (
    <section>
      <div className="between">
        <h3>Activity</h3>
        <small>
          {keys.filter((k) => days[k]).length} active days in the past year
        </small>
      </div>
      <div className="heat">
        {keys.map((k, i) => {
          const n = days[k] || 0;
          return (
            <div
              key={k}
              title={fmt(k, true) + " · " + n + " submissions or sessions"}
              style={{
                opacity: k > today ? 0 : 1,
                background:
                  n > 7
                    ? "#ffac68"
                    : n > 3
                      ? "#ff793c"
                      : n > 1
                        ? "#be522a"
                        : n
                          ? "#803c23"
                          : "",
              }}
            >
              {i % 7 === 0 && Number(k.slice(-2)) <= 7 && i < 360 && (
                <small>{fmt(k).split(" ")[1]}</small>
              )}
            </div>
          );
        })}
      </div>
      <div className="end">
        <small>Less</small>
        {["#292b2e", "#803c23", "#be522a", "#ff793c", "#ffac68"].map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
        <small>More</small>
      </div>
    </section>
  );
}
type Patch = (s: Partial<State>) => void;
function Library({
  ids,
  all,
  open,
  archive,
  queue,
}: {
  ids: string[];
  all: Map<string, Problem>;
  open: (id: string) => void;
  archive: Data["archive"];
  queue: State["queue"];
}) {
  const [q, setQ] = useState(""),
    [tag, setTag] = useState(""),
    [r, setR] = useState(""),
    [filter, setFilter] = useState("");
  const rows = ids.map((id) => all.get(id)!);
  const selected = rows.filter(
    (p) =>
      (p.id + " " + p.name).toLowerCase().includes(q.toLowerCase()) &&
      (!tag || p.tags.includes(tag)) &&
      (!r || String(p.rating) === r) &&
      (!filter || (filter === "Revision" ? queue[p.id] : archive[p.id])),
  );
  return (
    <section>
      <div className="filters">
        <label className="search">
          <Search size={17} />
          <input
            placeholder="Search ID or title"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <select
          aria-label="Topic"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        >
          <option value="">All topics</option>
          {[...new Set(rows.flatMap((p) => p.tags))].sort().map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Rating"
          value={r}
          onChange={(e) => setR(e.target.value)}
        >
          <option value="">All ratings</option>
          {[...new Set(rows.map((p) => p.rating).filter(Boolean))]
            .sort((a, b) => a! - b!)
            .map((t) => (
              <option key={t}>{t}</option>
            ))}
        </select>
        <select
          aria-label="Status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All accepted</option>
          <option>Revision</option>
          <option>Local code</option>
        </select>
      </div>
      <p>{selected.length} problems</p>
      {selected.map((p) => (
        <button className="row" key={p.id} onClick={() => open(p.id)}>
          <CheckCircle2 className="mint" />
          <div className="grow">
            <strong>
              {p.id} · {p.name}
            </strong>
            <small>{p.tags.join(" · ")}</small>
          </div>
          {archive[p.id] && <CodeXml />}
          <span className="tag">{p.rating || "Unrated"}</span>
          <ChevronRight />
        </button>
      ))}
    </section>
  );
}
function Lesson({
  i,
  st,
  patch,
  all,
  solved,
  open,
}: {
  i: number;
  st: State;
  patch: Patch;
  all: Map<string, Problem>;
  solved: Map<string, number>;
  open: (id: string) => void;
}) {
  const t = topics[i],
    base = phases[t.phase][2];
  const rows = [...all.values()].filter(
    (p) => p.tags.some((a) => t.tags.includes(a)) && p.rating,
  );
  const exercises = [
    ...rows.filter((p) => solved.has(p.id)).slice(0, 3),
    ...[base, base + 200].flatMap((r) =>
      rows.filter((p) => !solved.has(p.id) && p.rating === r).slice(0, 2),
    ),
  ];
  return (
    <>
      <small>
        Phase {t.phase} · {phases[t.phase][0]}
      </small>
      <p>{t.body}</p>
      <Demo title={t.title} />
      {t.code && <Code code={t.code} />}
      <External href={links[t.ref]}>{t.ref}</External>
      <h3>Check your understanding</h3>
      <p>{t.quiz}</p>
      <label>
        Mastery
        <select
          value={st.mastery[i] || 0}
          onChange={(e) =>
            patch({ mastery: { ...st.mastery, [i]: +e.target.value } })
          }
        >
          {levels.map((l, j) => (
            <option key={l} value={j}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label>
        My notes
        <textarea
          defaultValue={st.notes[i]}
          placeholder="What clicked? What still feels tricky?"
          onBlur={(e) => patch({ notes: { ...st.notes, [i]: e.target.value } })}
        />
      </label>
      <h3>Related problems</h3>
      {exercises.map((p) => (
        <button className="row" key={p.id} onClick={() => open(p.id)}>
          {solved.has(p.id) ? <CheckCircle2 className="mint" /> : <CodeXml />}
          <span className="grow">
            {p.id} · {p.name}
          </span>
          {p.rating}
          <ChevronRight />
        </button>
      ))}
    </>
  );
}
const hints: Record<string, string> = {
  "266A":
    "Compare runs of lengths one, two and four. How many stones of a single run can stay?",
  "677A": "Think about the width contributed by each person separately.",
  "116A":
    "Track how many people are inside after each stop. Which moment matters?",
  "734A": "What two totals determine the result? Remember a tie.",
  "228A": "Compare the number of distinct colors with the number of shoes.",
  "520A": "Can one representation treat uppercase and lowercase equally?",
  "136A":
    "Write down the giver and receiver in two columns. Read the pairs backwards.",
  "41A": "Compare characters at opposite positions. Check lengths first.",
  "791A": "Trace both weights for one year. Does equal weight count?",
  "344A": "What change between neighboring magnets starts a group?",
  "266B": "A child can take part in at most one swap per second.",
  "2295B":
    "Write out the work your inner loop repeats. Could sorting let you skip some of those checks?",
};
function Practice({
  p,
  st,
  patch,
  archive,
  cf,
  review,
  onSave,
  elapsed,
  accepted,
  record,
}: {
  p: Problem;
  st: State;
  patch: Patch;
  archive: Data["archive"];
  cf: CF;
  review: boolean;
  onSave: (l: Log) => void;
  elapsed: number;
  accepted: boolean;
  record: boolean;
}) {
  const today = dateKey(),
    id = p.id,
    old = st.logs[today + id],
    file = archive[id],
    history = cf.submissions.filter((s) => s.pid === id);
  const [show, setShow] = useState(!review && accepted && !record);
  const [form, setForm] = useState(record || review || !accepted);
  const [help, setHelp] = useState(old?.help || ""),
    [level, setLevel] = useState(old?.level || ""),
    [result, setResult] = useState(
      old?.result || (!review && accepted ? "Accepted" : ""),
    ),
    [retry, setRetry] = useState("auto");
  const next =
    result === "Needs work" || help === "Editorial" || help === "Walkthrough"
      ? 1
      : help === "Hint"
        ? 3
        : level === "Easy"
          ? 30
          : 7;
  const [hint, setHint] = useState(false);
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    onSave({
      date: today,
      problem: id,
      rating: p.rating,
      minutes: String(data.get("minutes")),
      help,
      result,
      level,
      idea: String(data.get("idea")),
      mistake: String(data.get("mistake")),
      retry:
        retry === "none" ? "" : shift(today, retry === "auto" ? next : +retry),
    });
  }
  return (
    <>
      <div className="inline">
        <span className="tag">{p.rating || "Unrated"}</span>
        {accepted && <span className="mint">Accepted previously</span>}
        <External href={url(id)}>Open Codeforces</External>
      </div>
      {form && (
        <>
          <button className="link" onClick={() => setHint(!hint)}>
            <Lightbulb />
            {hint ? "Hide hint" : "Show hint"}
          </button>
          {hint && (
            <p>
              {hints[id] ||
                "Work a tiny case by hand. Try a brute force solution first, then find the repeated work. Consider " +
                  (p.tags[0] || "case analysis") +
                  "."}
            </p>
          )}
          <form onSubmit={save}>
            <div className="fields">
              <label>
                Result
                <select
                  required
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                >
                  <option value="">Select result</option>
                  <option>Accepted</option>
                  <option>Needs work</option>
                </select>
              </label>
              <label>
                Help
                <select
                  required
                  value={help}
                  onChange={(e) => setHelp(e.target.value)}
                >
                  <option value="">Select help</option>
                  <option>Independent</option>
                  <option>Hint</option>
                  <option>Editorial</option>
                  <option>Walkthrough</option>
                </select>
              </label>
              <label>
                Difficulty
                <select
                  required
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="">Select difficulty</option>
                  <option>Easy</option>
                  <option>Moderate</option>
                  <option>Hard</option>
                </select>
              </label>
              <label>
                Minutes
                <input
                  name="minutes"
                  type="number"
                  min="0"
                  max="1440"
                  defaultValue={
                    old?.minutes || (elapsed ? Math.ceil(elapsed / 60000) : "")
                  }
                />
              </label>
              <label>
                Mistake
                <select name="mistake" defaultValue={old?.mistake}>
                  <option>None</option>
                  <option>Logic</option>
                  <option>Implementation</option>
                  <option>Complexity</option>
                  <option>Edge case</option>
                </select>
              </label>
              <label>
                Review
                <select
                  value={retry}
                  onChange={(e) => setRetry(e.target.value)}
                >
                  <option value="auto">In {next} days</option>
                  <option value="1">Tomorrow</option>
                  <option value="3">In 3 days</option>
                  <option value="7">In a week</option>
                  <option value="none">Skip revision</option>
                </select>
              </label>
            </div>
            <label>
              Key observation
              <textarea name="idea" defaultValue={old?.idea} />
            </label>
            <button className="primary">Save practice</button>
          </form>
        </>
      )}
      <div className="inline">
        <button
          className="secondary"
          onClick={() => {
            const queue = { ...st.queue };
            if (queue[id]) delete queue[id];
            else queue[id] = today;
            patch({ queue });
          }}
        >
          <Bookmark />
          {st.queue[id] ? "Remove from revision" : "Add to revision"}
        </button>
        {!form && (
          <button className="secondary" onClick={() => setForm(true)}>
            Log practice
          </button>
        )}
        {!show && (
          <button className="secondary" onClick={() => setShow(true)}>
            Reveal history
          </button>
        )}
      </div>
      {show && (
        <>
          <p>{p.tags.join(" · ")}</p>
          {history
            .filter((s) => s.verdict === "OK")
            .slice(0, 1)
            .map((s) => (
              <small key={s.id}>
                Accepted {fmt(stamp(s.t), true)} · {s.lang}
              </small>
            ))}
          {file ? (
            <>
              <Code
                code={file.code}
                lang={file.file.endsWith(".py") ? "python" : "cpp"}
              />
              <div className="notes">
                <Markdown>{file.notes}</Markdown>
              </div>
            </>
          ) : (
            accepted && (
              <p>
                {hosted ? (
                  "Source files and solution notes are available only in your local Mac workspace."
                ) : (
                  <>
                    To archive your solution, send {id} AC and the accepted code
                    in our chat.
                  </>
                )}
              </p>
            )
          )}
          {Object.values(st.logs)
            .filter((l) => l.problem === id)
            .reverse()
            .map((l) => (
              <p key={l.date}>
                {fmt(l.date, true)} · {l.result} · {l.help} · {l.level}{" "}
                {l.minutes && "· " + l.minutes + " min"}
                <br />
                {l.mistake !== "None" && l.mistake + " · "}
                {l.idea}
              </p>
            ))}
        </>
      )}
    </>
  );
}
function Analytics({
  st,
  cf,
  all,
  ids,
}: {
  st: State;
  cf: CF;
  all: Map<string, Problem>;
  ids: string[];
}) {
  const logs = Object.values(st.logs).filter((l) => l.help),
    act = activity(cf, st),
    first = new Map<string, boolean>();
  for (const s of [...cf.submissions].reverse())
    if (!first.has(s.pid)) first.set(s.pid, s.verdict === "OK");
  const timed = Object.values(st.logs).filter((l) => l.minutes !== ""),
    independent = logs.filter(
      (l) => l.result === "Accepted" && l.help === "Independent",
    );
  const rate = (a: number, b: number) =>
    b ? Math.round((a / b) * 100) + "%" : "—";
  const groups = (byTag: boolean) => {
    const counts: Record<string, string[]> = {};
    for (const id of ids) {
      const p = all.get(id)!;
      for (const k of byTag ? p.tags : [String(p.rating || "Unrated")])
        (counts[k] ??= []).push(id);
    }
    return Object.entries(counts)
      .sort(([a, x], [b, y]) => (byTag ? y.length - x.length : +a - +b))
      .map(([k, list]) => {
        const sample = logs.filter((l) => list.includes(l.problem)),
          success = independent.filter((l) => list.includes(l.problem)).length;
        return (
          <div key={k} className="breakdown">
            <div className="between">
              <strong>{k}</strong>
              <small>
                {list.length} solved · {rate(success, sample.length)}{" "}
                independent
              </small>
            </div>
            <Progress value={list.length / ids.length} />
          </div>
        );
      });
  };
  const days = Object.entries(st.days).filter(
    ([k]) => k >= shift(dateKey(), -6),
  );
  const months = [
    ...new Set(Object.keys(st.days).map((k) => k.slice(0, 7))),
  ].reverse();
  return (
    <>
      <section className="metrics">
        {[
          ["Independent solves", rate(independent.length, logs.length)],
          [
            "Average time",
            timed.length
              ? Math.round(
                  timed.reduce((a, l) => a + Number(l.minutes), 0) /
                    timed.length,
                ) + " min"
              : "—",
          ],
          [
            "First submission AC",
            rate([...first.values()].filter(Boolean).length, first.size),
          ],
          ["Longest streak", act.longest + " days"],
          [
            "Last 7 days",
            Math.round(days.reduce((s, [, d]) => s + total(d), 0) / 60000) +
              " min",
          ],
          [
            "Used hints",
            rate(logs.filter((l) => l.help === "Hint").length, logs.length),
          ],
          [
            "Used editorials",
            rate(
              logs.filter((l) => l.help === "Editorial").length,
              logs.length,
            ),
          ],
          [
            "Highest rating",
            Math.max(0, ...cf.ratings.map((r) => r.newRating)),
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <h2>{v}</h2>
          </div>
        ))}
      </section>
      <Heat days={act.days} />
      <div className="split">
        <section>
          <h3>By difficulty</h3>
          {groups(false)}
        </section>
        <section>
          <h3>By topic</h3>
          {groups(true)}
        </section>
      </div>
      <section>
        <h3>Monthly reports</h3>
        <p>
          Help and time metrics use your practice logs. A dash means no data
          yet.
        </p>
        {months.map((m) => {
          const days = Object.entries(st.days).filter(([k]) => k.startsWith(m)),
            sample = logs.filter((l) => l.date.startsWith(m));
          return (
            <div className="row" key={m}>
              <strong>{m}</strong>
              <div>
                {days.filter(([, d]) => d.done.every(Boolean)).length} /{" "}
                {days.length} sessions complete ·{" "}
                {Math.round(days.reduce((a, [, d]) => a + total(d), 0) / 60000)}{" "}
                min
                <small>
                  {sample.length} practice logs ·{" "}
                  {sample.filter((l) => l.mistake !== "None").length} mistakes
                  recorded
                </small>
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
const initialCF: CF = {
  submissions: [],
  ratings: [],
  contests: [],
  problems: [],
  synced: 0,
  errors: [],
};
function App({ data }: { data: Data }) {
  const [page, setPage] = useState(
    Math.max(0, routes.indexOf(location.hash.slice(1))),
  );
  const [st, setSt] = useState<State>(() =>
      includePractice({ ...defaults, ...data.state }, data.practice),
    ),
    latest = useRef(st),
    saves = useRef(Promise.resolve());
  const [cf, setCf] = useState<CF>({ ...initialCF, ...data.cf }),
    [archive, setArchive] = useState(data.archive);
  const blocked = useRef(false);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [now, setNow] = useState(Date.now()),
    [mobile, setMobile] = useState(false),
    [mini, setMini] = useState(false);
  const [modal, setModal] = useState<{
    topic?: number;
    pid?: string;
    review?: boolean;
    record?: boolean;
    reflect?: boolean;
    contest?: number;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const today = dateKey(new Date(now)),
    day = st.days[today];
  const { all, solved } = useMemo(
    () => catalog({ cf, archive, state: st }),
    [cf, archive],
  );
  const ids = [
    ...new Set([
      ...solved.keys(),
      ...Object.values(st.logs)
        .filter((l) => l.result === "Accepted" && all.has(l.problem))
        .map((l) => l.problem),
    ]),
  ].sort((a, b) => (solved.get(b) || 0) - (solved.get(a) || 0));
  const act = activity(cf, st),
    last = cf.ratings.at(-1),
    rating = last?.newRating || 0;
  const contests = cf.contests.filter(
    (c) => (c.startTimeSeconds + c.durationSeconds) * 1000 > now,
  );
  const upcoming = contests.filter((c) => /Div\. [34]/.test(c.name));
  const revisions = Object.keys(st.queue).sort((a, b) =>
    st.queue[a].localeCompare(st.queue[b]),
  );
  const due = revisions.filter((k) => st.queue[k] <= today);
  function patch(part: Partial<State>) {
    if (blocked.current) return;
    const next = {
      ...latest.current,
      ...part,
      version: latest.current.version + 1,
    };
    latest.current = next;
    setSt(next);
    saves.current = saves.current
      .then(async () => {
        if (blocked.current) return;
        await saveState(next);
      })
      .catch((e) => {
        blocked.current = true;
        setError(e.message || "Unable to save changes. Reload the app.");
      });
  }
  function update(d: Day, extra: Partial<State> = {}) {
    patch({ ...extra, days: { ...latest.current.days, [today]: d } });
  }
  async function sync() {
    setBusy(true);
    try {
      const obj = await refreshData(cf);
      if (!obj.cf) throw Error();
      setCf({ ...initialCF, ...obj.cf });
      setArchive(obj.archive);
      const merged = includePractice(latest.current, obj.practice);
      if (
        Object.keys(merged.logs).length !==
        Object.keys(latest.current.logs).length
      )
        patch({ logs: merged.logs, queue: merged.queue });
      setNotice(
        obj.cf.errors.length
          ? "Partial sync. Retained cached data for " + obj.cf.errors.join(", ")
          : "Codeforces synced",
      );
    } catch {
      setNotice("Sync unavailable. Showing cached data.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const onHash = () => {
      setPage(Math.max(0, routes.indexOf(location.hash.slice(1))));
      setModal(null);
      setMobile(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const onFocus = () => {
      if (!busy && Date.now() - cf.synced > 90000) sync();
    };
    window.addEventListener("focus", onFocus);
    const refresh = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        !busy &&
        Date.now() - cf.synced > 600000
      )
        sync();
    }, 600000);
    return () => {
      clearInterval(tick);
      clearInterval(refresh);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("focus", onFocus);
    };
  }, [busy, cf.synced]);
  useEffect(() => {
    if (Date.now() - cf.synced > 600000) sync();
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    if (!cf.problems.length) return;
    const state = latest.current;
    if (!state.days[today]) {
      const days = { ...state.days };
      for (const [k, d] of Object.entries(days))
        if (d.active >= 0)
          days[k] = stop(d, new Date(shift(k, 1) + "T00:00").getTime());
      const d = plan(state, all, solved, today);
      if (d.problems.length === 2) patch({ days: { ...days, [today]: d } });
      return;
    }
    const d = state.days[today];
    if (d.contest) return;
    const done = [...d.done];
    const queue = { ...state.queue };
    let changed = false;
    d.problems.forEach((id, i) => {
      if (
        !done[i + 1] &&
        (state.logs[today + id]?.result === "Accepted" ||
          cf.submissions.some(
            (s) =>
              s.pid === id && s.verdict === "OK" && s.t * 1000 >= d.created,
          ))
      ) {
        done[i + 1] = true;
        if (d.reviews.includes(id) && queue[id] <= today) delete queue[id];
        changed = true;
      }
    });
    if (changed) update({ ...(done[d.active] ? stop(d) : d), done }, { queue });
  }, [today, cf, all]);
  const close = () => setModal(null);
  const open = (pid: string, review = false, record = false) =>
    setModal({ pid, review, record });
  if (!day)
    return (
      <div className="loading">
        <img src="/mark.svg" width="48" />
        <h2>Preparing your training</h2>
        <p>
          {busy
            ? "Syncing with Codeforces…"
            : "Waiting for your Codeforces data."}
        </p>
        <button className="secondary" disabled={busy} onClick={sync}>
          Retry sync
        </button>
        {notice}
      </div>
    );
  const topic = topics[day.topic],
    phase = topic.phase,
    progress = day.done.filter(Boolean).length;
  const times = stop(day, now).times;
  const minutes = (
    day.contest ? [1 / 12, 2 / 3, 1 / 6, 1 / 12] : [0.25, 5 / 12, 0.25, 1 / 12]
  ).map((n) => Math.floor(st.minutes * n));
  minutes[1] += st.minutes - minutes.reduce((a, b) => a + b, 0);
  const contest = cf.contests.find((c) => c.id === day.contest);
  const tasks = day.contest
    ? [
        "Review contest rules",
        "Enter the round",
        "Upsolve one problem",
        "Reflect on the round",
      ]
    : [
        (st.mastery[day.topic] && !day.done[0] ? "Review " : "Learn ") +
          topic.title.toLowerCase(),
        ...day.problems.map(
          (id) =>
            (day.reviews.includes(id) ? "Retry " : "") +
            id +
            " · " +
            all.get(id)?.name,
        ),
        "Daily reflection",
      ];
  function toggle(i: number) {
    const done = day.done.map((b, k) => (k === i ? !b : b));
    const problem = day.problems[i - 1];
    if (
      !day.contest &&
      day.reviews.includes(problem) &&
      done[i] &&
      st.queue[problem] <= today
    ) {
      const queue = { ...st.queue };
      delete queue[problem];
      update({ ...(day.active === i ? stop(day) : day), done }, { queue });
      return;
    }
    update(
      { ...(day.active === i ? stop(day) : day), done },
      i === 0 && done[0] && !day.contest
        ? {
            mastery: {
              ...st.mastery,
              [day.topic]: Math.max(1, st.mastery[day.topic] || 0),
            },
          }
        : {},
    );
  }
  function start(i: number) {
    const d = stop(day);
    update(i === day.active ? d : { ...d, active: i, start: Date.now() });
  }
  function view(i: number) {
    if (i === 3) setModal({ reflect: true });
    else if (day.contest)
      window.open(
        "https://codeforces.com/contest/" + day.contest,
        "_blank",
        "noopener",
      );
    else if (!i) setModal({ topic: day.topic });
    else
      open(
        day.problems[i - 1],
        day.reviews.includes(day.problems[i - 1]),
        true,
      );
  }
  function save(l: Log) {
    const queue = { ...st.queue };
    if (l.retry) queue[l.problem] = l.retry;
    else delete queue[l.problem];
    const logs = { ...st.logs, [today + l.problem]: l },
      i = day.problems.indexOf(l.problem) + 1;
    if (i && !day.contest) {
      const done = [...day.done];
      done[i] = true;
      update(
        { ...(day.active === i ? stop(day) : day), done },
        { logs, queue },
      );
    } else patch({ logs, queue });
    close();
    setNotice("Practice saved");
  }
  const nav = (i: number) => {
    const Icon = icons[i];
    return (
      <a
        key={i}
        title={pages[i]}
        href={"#" + routes[i]}
        onClick={() => setMobile(false)}
        className={"nav " + (page === i ? "selected" : "")}
      >
        <Icon />
        <span>{pages[i]}</span>
        {i === 5 && due.length > 0 && <b>{due.length}</b>}
      </a>
    );
  };
  const taskList = (full = false) => (
    <section className="tasklist">
      <div className="between">
        <h3>{full ? "Session tasks" : "Today’s tasks"}</h3>
        <small>{progress} / 4 completed</small>
      </div>
      {tasks.map((task, i) => {
        const Icon = [BookOpen, CodeXml, CodeXml, NotebookPen][i];
        return (
          <div
            className={
              "task " +
              (day.done[i] ? "finished " : "") +
              (day.active === i ? "active" : "")
            }
            key={i}
          >
            <button
              className="check"
              aria-label={"Toggle " + task}
              aria-pressed={day.done[i]}
              onClick={() => toggle(i)}
            >
              {day.done[i] && <Check />}
            </button>
            <button className="taskname" onClick={() => view(i)}>
              <Icon />
              <span>{task}</span>
            </button>
            <small>{times[i] ? duration(times[i]) : minutes[i] + " min"}</small>
            {full ? (
              <button
                className="icon"
                aria-label={(day.active === i ? "Pause " : "Start ") + task}
                onClick={() => start(i)}
              >
                {day.active === i ? <Pause /> : <Play />}
              </button>
            ) : (
              <button
                className="icon"
                aria-label={"Open " + task}
                onClick={() => view(i)}
              >
                <ChevronRight />
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
  const hero = (
    <section className="hero">
      <div className="eyebrow">
        <span>DAY {pad(day.number)}</span>
        <b />
        PHASE {phase}{" "}
      </div>
      <h2>{day.contest ? "Contest practice" : phases[phase][0]}</h2>
      <div className="meta">
        <Clock3 />
        {st.minutes} min
        <i />
        <ListChecks />4 tasks
        <i />
        <CodeXml />
        {day.contest ? "1 round" : "2 problems"}
      </div>
      <button
        className="primary"
        onClick={() => {
          go(1);
          if (progress < 4 && day.active < 0)
            start(day.done.findIndex((v) => !v));
        }}
      >
        {progress === 4
          ? "Review session"
          : progress || day.active >= 0 || total(day)
            ? "Resume training"
            : "Start training"}
        <ArrowRight />
      </button>
    </section>
  );
  const ratingBox = (
    <section className="rating">
      <div className="between">
        <h3>Rating history</h3>
        <button
          className="icon"
          aria-label="View contests"
          onClick={() => go(4)}
        >
          <ArrowUpRight />
        </button>
      </div>
      <Chart cf={cf} />
    </section>
  );
  const nextRounds = (
    <section>
      <div className="between">
        <h3>Upcoming contests</h3>
        <External href="https://codeforces.com/contests">Codeforces</External>
      </div>
      {(!page ? upcoming : contests).map((c) => (
        <div key={c.id} className="row">
          <CalendarDays />
          <div className="grow">
            <strong>{c.name}</strong>
            <small>
              {new Date(c.startTimeSeconds * 1000).toLocaleString("en-GB", {
                dateStyle: "medium",
                timeStyle: "short",
              })}{" "}
              · {Math.round(c.durationSeconds / 60)} min
            </small>
          </div>
          <External href={"https://codeforces.com/contest/" + c.id}>
            View
          </External>
        </div>
      ))}
      {!(page ? contests : upcoming).length && (
        <p>
          No upcoming {page ? "" : "Div. 3 or 4 "}rounds in the latest sync.
        </p>
      )}
    </section>
  );
  const stats = [
    ["Current rating", rating, rank(rating), Trophy, "orange"],
    ["Problems solved", ids.length, "All time", CheckCircle2, "mint"],
    [
      "Day streak",
      act.streak,
      act.streak === 1 ? "day" : "days",
      Flame,
      "gold",
    ],
    ["Contests", cf.ratings.length, "Rated", Swords, "blue"],
  ] as const;
  const switchContest = upcoming.find(
    (c) => stamp(c.startTimeSeconds) === today,
  );
  const sel = cf.ratings.find((r) => r.contestId === modal?.contest);
  const sub = cf.submissions
    .filter(
      (s) => s.pid.match(/^\d+/)?.[0] === String(modal?.contest) && s.official,
    )
    .reverse();
  const contestIds = [...new Set(sub.map((s) => s.pid))];
  const unsolved = [...all.values()]
    .filter(
      (p) =>
        p.id.match(/^\d+/)?.[0] === String(modal?.contest) && !solved.has(p.id),
    )
    .slice(0, 2);
  const hour = new Date(now).getHours();
  return (
    <div
      className={"shell " + (mobile ? "mobile " : "") + (mini ? "mini" : "")}
    >
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        Skip navigation
      </a>
      {mobile && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside>
        <a href="#home" className="brand" onClick={() => setMobile(false)}>
          <img src="/mark.svg" alt="" /> <span>Ascend</span>
        </a>
        <nav>
          <label>Workspace</label>
          {[0, 1, 2, 3].map(nav)}
          <label>Progress</label>
          {[4, 5, 6].map(nav)}
          <label>Library</label>
          {nav(7)}
        </nav>
        <div className="sidefoot">
          <div className="goal">
            <strong>
              <Flag /> Rating goal
            </strong>
            <div>
              <b>{rating}</b> / {st.goal}
            </div>
            <Progress value={rating / st.goal} />
            <small>{rank(st.goal)} by Aug 2027</small>
          </div>
          {nav(8)}
          <a
            href="https://codeforces.com/profile/adhithyapandiri"
            className="profile"
            target="_blank"
            rel="noreferrer"
          >
            <b>AP</b>
            <div>
              Adhithya Pandiri<small>@adhithyapandiri</small>
            </div>
            <ArrowUpRight />
          </a>
        </div>
      </aside>
      <main id="content" tabIndex={-1}>
        <header>
          <button
            className="icon desktop"
            aria-label="Toggle sidebar"
            onClick={() => setMini(!mini)}
          >
            <PanelLeft />
          </button>
          <button
            className="icon mobilebtn"
            aria-label="Open navigation"
            aria-expanded={mobile}
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <i />
          {pages[page]}
          <div className="spacer" />
          {day.active >= 0 && (
            <button className="link" onClick={() => go(1)}>
              <Timer />
              {duration(times[day.active])}
            </button>
          )}
          <button
            className="sync"
            title={
              cf.synced
                ? "Last full sync " + new Date(cf.synced).toLocaleString()
                : "Refresh Codeforces"
            }
            disabled={busy}
            onClick={sync}
          >
            <RefreshCw className={busy ? "spin" : ""} />
            {busy
              ? "Syncing…"
              : cf.errors.length
                ? "Retry sync"
                : "Sync Codeforces"}
          </button>
        </header>
        <article key={page}>
          {error && (
            <p role="alert" className="alert">
              {error}
            </p>
          )}
          {page === 0 ? (
            <>
              <div className="welcome">
                <h1>
                  Good{" "}
                  {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"},
                  Adhithya<span>.</span>
                </h1>
                <div>
                  <CalendarDays />
                  {new Date(now).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
              {hero}
              <div className="stats">
                {stats.map(([title, value, caption, Icon, color], i) => (
                  <button
                    key={title}
                    className="stat"
                    onClick={() => go([4, 3, 6, 4][i])}
                  >
                    <div>
                      <Icon className={color} />
                      {title}
                    </div>
                    <div>
                      <b>{value}</b>
                      <small>{caption}</small>
                      {i === 0 && last && (
                        <span
                          className={
                            last.newRating >= last.oldRating ? "mint" : "orange"
                          }
                        >
                          {last.newRating >= last.oldRating ? "+" : ""}
                          {last.newRating - last.oldRating}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              <div className="split">
                {taskList()}
                {ratingBox}
              </div>
              <Heat days={act.days} />
              {nextRounds}
            </>
          ) : (
            <div className="welcome">
              <h1>{pages[page]}</h1>
              <small>
                {
                  [
                    "",
                    "Day " + pad(day.number) + " · " + fmt(today, true),
                    "10 phases · " + topics.length + " lessons",
                    ids.length + " accepted problems",
                    cf.ratings.length + " rated rounds",
                    due.length + " due today",
                    "Based on synced submissions and practice logs",
                    st.read.length + " resources completed",
                    hosted ? "Browser workspace" : "Local workspace",
                  ][page]
                }
              </small>
            </div>
          )}
          {page === 1 && (
            <>
              <section className="session">
                <div>
                  <small>
                    Day {pad(day.number)} · {phases[phase][0]}
                  </small>
                  <h2>
                    {progress === 4
                      ? "Session complete"
                      : day.active >= 0
                        ? tasks[day.active]
                        : tasks[day.done.indexOf(false)]}
                  </h2>
                  <p>
                    {duration(total(day))} / {st.minutes} min
                  </p>
                </div>
                <button
                  className="primary"
                  disabled={progress === 4 && day.active < 0}
                  onClick={() =>
                    start(
                      day.active >= 0 ? day.active : day.done.indexOf(false),
                    )
                  }
                >
                  {day.active >= 0 ? <Pause /> : <Play />}
                  {day.active >= 0 ? "Pause timer" : "Start timer"}
                </button>
              </section>
              {taskList(true)}
              {switchContest && !day.contest && !progress && !total(day) && (
                <section>
                  <h3>Contest today</h3>
                  <p>
                    {switchContest.name} · {switchContest.durationSeconds / 60}{" "}
                    min for the full round. You can use your hour for timed
                    practice.
                  </p>
                  <button
                    className="secondary"
                    onClick={() =>
                      update({ ...day, contest: switchContest.id })
                    }
                  >
                    Use today’s round
                  </button>
                </section>
              )}
              {day.contest ? (
                <section>
                  <h3>{contest?.name || "Contest practice"}</h3>
                  <p>
                    Follow the timed blocks above. Save a few minutes to review
                    your first missed problem. The full contest can run longer.
                  </p>
                  <button
                    className="secondary"
                    onClick={() =>
                      update({
                        ...stop(day),
                        contest: undefined,
                        done: [false, false, false, false],
                      })
                    }
                  >
                    Return to regular tasks
                  </button>
                </section>
              ) : (
                <section>
                  <h3>{topic.title}</h3>
                  <p>{topic.body}</p>
                  <button className="link" onClick={() => view(0)}>
                    Open lesson <ArrowRight />
                  </button>
                </section>
              )}
              {day.problems.map(
                (id, i) =>
                  !day.contest && (
                    <section key={id}>
                      <div className="between">
                        <h3>
                          {id} · {all.get(id)?.name}
                        </h3>
                        <span className="tag">
                          {all.get(id)?.rating || "Unrated"}
                        </span>
                      </div>
                      <p>
                        {day.reviews.includes(id)
                          ? "Solve again before revealing notes."
                          : "Work through a small example before coding."}
                      </p>
                      <div className="inline">
                        <External href={url(id)}>Open problem</External>
                        <button
                          className="secondary"
                          onClick={() => view(i + 1)}
                        >
                          Hint or log practice
                        </button>
                      </div>
                    </section>
                  ),
              )}
              {Object.entries(st.days)
                .reverse()
                .map(
                  ([k, d]) =>
                    d.reflection && (
                      <section key={k}>
                        <h3>{fmt(k)} · Reflection</h3>
                        <p>{d.reflection}</p>
                      </section>
                    ),
                )}
            </>
          )}
          {page === 2 && (
            <>
              <section>
                <div className="between">
                  <h3>
                    Phase {phase} · {phases[phase][0]}
                  </h3>
                  <button
                    className="link"
                    onClick={() => setModal({ topic: day.topic })}
                  >
                    Today’s lesson <ArrowRight />
                  </button>
                </div>
                <p>
                  Mark a topic comfortable when you solve straightforward
                  problems alone. Mark it mastered when you recognize it
                  consistently in unfamiliar problems.
                </p>
              </section>
              {phases.map(([name, weeks, base, checkpoint], j) => {
                const group = topics.filter((t) => t.phase === j);
                return (
                  <details key={j} open={j === phase}>
                    <summary>
                      <b>{pad(j)}</b>
                      <div className="grow">
                        <strong>{name}</strong>
                        <small>
                          {weeks ? weeks + " weeks · " : "Self-paced · "}
                          {base}+ practice ·{" "}
                          {
                            group.filter(
                              (t) => st.mastery[topics.indexOf(t)] >= 3,
                            ).length
                          }
                          /{group.length} comfortable
                        </small>
                      </div>
                      <ChevronDown />
                    </summary>
                    <p>{checkpoint}</p>
                    {group.map((t) => {
                      const i = topics.indexOf(t);
                      return (
                        <button
                          className="row"
                          key={i}
                          onClick={() => setModal({ topic: i })}
                        >
                          <BookOpen />
                          <span className="grow">{t.title}</span>
                          <small>{levels[st.mastery[i] || 0]}</small>
                          <ChevronRight />
                        </button>
                      );
                    })}
                  </details>
                );
              })}
              <section>
                <h3>Monthly targets</h3>
                <p>
                  Use these as checkpoints. Give independent solves more weight
                  than a single contest rating.
                </p>
                {[800, 900, 950, 1000, 1050, 1100, 1150, 1200].map((r, i) => (
                  <div className="row" key={r}>
                    <strong className="grow">
                      {
                        [
                          "January",
                          "February",
                          "March",
                          "April",
                          "May",
                          "June",
                          "July",
                          "August",
                        ][i]
                      }{" "}
                      2027
                    </strong>
                    {r} rating · {[55, 80, 105, 130, 155, 175, 195, 215][i]}{" "}
                    solved
                  </div>
                ))}
              </section>
            </>
          )}
          {page === 3 && (
            <Library
              ids={ids}
              all={all}
              archive={archive}
              queue={st.queue}
              open={open}
            />
          )}
          {page === 4 && (
            <>
              {ratingBox}
              <section>
                <h3>Contest history</h3>
                {[...cf.ratings].reverse().map((r) => (
                  <button
                    key={r.contestId}
                    className="row"
                    onClick={() => setModal({ contest: r.contestId })}
                  >
                    <Trophy className="orange" />
                    <div className="grow">
                      <strong>{r.contestName}</strong>
                      <small>
                        {fmt(stamp(r.ratingUpdateTimeSeconds), true)} · Rank{" "}
                        {r.rank}
                      </small>
                    </div>
                    {r.newRating}
                    <span
                      className={r.newRating >= r.oldRating ? "mint" : "orange"}
                    >
                      {r.newRating >= r.oldRating ? "+" : ""}
                      {r.newRating - r.oldRating}
                    </span>
                    <ChevronRight />
                  </button>
                ))}
              </section>
              {nextRounds}
            </>
          )}
          {page === 5 && (
            <>
              <section>
                <div className="between">
                  <h3>Revision queue</h3>
                  <button className="link" onClick={() => go(3)}>
                    Problem library <ArrowRight />
                  </button>
                </div>
                <p>
                  Retry from scratch. Your previous notes and solution stay
                  hidden until you reveal them.
                </p>
                {!revisions.length && (
                  <p>
                    Nothing scheduled. Log practice or bookmark a problem from
                    your library.
                  </p>
                )}
                {revisions.map((id) => (
                  <button
                    key={id}
                    className="row"
                    onClick={() => open(id, true)}
                  >
                    <RotateCcw />
                    <span className="grow">
                      {id} · {all.get(id)?.name}
                    </span>
                    <small>
                      {st.queue[id] <= today ? "Due now" : fmt(st.queue[id])}
                    </small>
                    <ChevronRight />
                  </button>
                ))}
              </section>
              <section>
                <h3>Unsolved problems</h3>
                {[...new Set(cf.submissions.map((s) => s.pid))]
                  .filter((id) => !ids.includes(id))
                  .map((id) => (
                    <button
                      key={id}
                      className="row"
                      onClick={() => open(id, true)}
                    >
                      <span className="grow">
                        {id} · {all.get(id)?.name}
                      </span>
                      <ChevronRight />
                    </button>
                  ))}
              </section>
            </>
          )}
          {page === 6 && <Analytics st={st} cf={cf} ids={ids} all={all} />}
          {page === 7 && (
            <section>
              <h3>Study resources</h3>
              <p>
                Bookmark a resource to pin it here. Check it off once you
                finish.
              </p>
              {Object.entries(links)
                .sort(
                  ([a], [b]) =>
                    Number(st.stars.includes(b)) - Number(st.stars.includes(a)),
                )
                .map(([name, href]) => {
                  const toggleList = (k: "stars" | "read") =>
                    patch({
                      [k]: st[k].includes(name)
                        ? st[k].filter((n) => n !== name)
                        : [...st[k], name],
                    });
                  return (
                    <div className="row" key={name}>
                      <button
                        className="check"
                        aria-label={"Complete " + name}
                        aria-pressed={st.read.includes(name)}
                        onClick={() => toggleList("read")}
                      >
                        {st.read.includes(name) && <Check />}
                      </button>
                      <div className="grow">
                        <External href={href}>{name}</External>
                        <small>{new URL(href).hostname}</small>
                      </div>
                      <button
                        className="icon"
                        aria-label={"Bookmark " + name}
                        aria-pressed={st.stars.includes(name)}
                        onClick={() => toggleList("stars")}
                      >
                        <Bookmark
                          fill={
                            st.stars.includes(name) ? "currentColor" : "none"
                          }
                        />
                      </button>
                    </div>
                  );
                })}
            </section>
          )}
          {page === 8 && (
            <>
              <section>
                <h3>Training goals</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    patch({
                      goal: Number(f.get("goal")),
                      minutes: Number(f.get("minutes")),
                    });
                    setNotice("Goals updated");
                  }}
                >
                  <div className="fields">
                    <label>
                      Target rating by August 2027
                      <input
                        name="goal"
                        type="number"
                        required
                        min="100"
                        max="5000"
                        defaultValue={st.goal}
                      />
                    </label>
                    <label>
                      Daily minutes
                      <input
                        name="minutes"
                        required
                        type="number"
                        min="15"
                        max="240"
                        defaultValue={st.minutes}
                      />
                    </label>
                  </div>
                  <button className="primary">Save goals</button>
                </form>
              </section>
              <section>
                <h3>Local data</h3>
                <p>
                  Sync uses the public Codeforces profile @adhithyapandiri. The
                  last full sync was{" "}
                  {cf.synced
                    ? new Date(cf.synced).toLocaleString()
                    : "unavailable"}
                  .{" "}
                  {hosted
                    ? "Sessions and notes stay in this browser. Clearing site data removes them. The Mac app and hosted app have separate progress."
                    : "Sessions and notes stay on this Mac."}{" "}
                  Timers stop counting after four hours or at midnight.
                </p>
                <button
                  className="secondary"
                  onClick={() => {
                    const a = document.createElement("a");
                    a.download = "ascend-" + today + ".json";
                    a.href = URL.createObjectURL(
                      new Blob([JSON.stringify(st, null, 2)]),
                    );
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                  }}
                >
                  <Download />
                  Export progress
                </button>
              </section>
            </>
          )}
        </article>
      </main>
      {modal?.topic !== undefined && (
        <Modal title={topics[modal.topic].title} close={close}>
          <Lesson
            i={modal.topic}
            st={st}
            patch={patch}
            all={all}
            solved={solved}
            open={open}
          />
        </Modal>
      )}
      {modal?.pid && all.has(modal.pid) && (
        <Modal
          title={modal.pid + " · " + all.get(modal.pid)?.name}
          close={close}
        >
          <Practice
            p={all.get(modal.pid)!}
            st={st}
            patch={patch}
            archive={archive}
            cf={cf}
            review={!!modal.review}
            record={!!modal.record}
            accepted={ids.includes(modal.pid)}
            elapsed={
              day.problems.includes(modal.pid)
                ? times[day.problems.indexOf(modal.pid) + 1]
                : 0
            }
            onSave={save}
          />
        </Modal>
      )}
      {modal?.reflect && (
        <Modal title="Daily reflection" close={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const done = [...day.done];
              done[3] = true;
              update({
                ...stop(day),
                done,
                reflection: String(new FormData(e.currentTarget).get("note")),
              });
              close();
            }}
          >
            <label>
              What did you learn? What will you try next?
              <textarea name="note" required defaultValue={day.reflection} />
            </label>
            <button className="primary">Save reflection</button>
          </form>
        </Modal>
      )}
      {sel && (
        <Modal title={sel.contestName} close={close}>
          <External href={"https://codeforces.com/contest/" + sel.contestId}>
            Open round
          </External>
          <p>
            Rank {sel.rank} · {sel.oldRating} → {sel.newRating}
          </p>
          <h3>Official submissions</h3>
          {contestIds.map((id) => {
            const attempts = sub.filter((s) => s.pid === id),
              ac = attempts.find((s) => s.verdict === "OK");
            return (
              <div key={id} className="row">
                <div>
                  {id} · {all.get(id)?.name}
                  <small>
                    {ac
                      ? "Accepted at " + duration(ac.elapsed * 1000)
                      : "Unsolved"}{" "}
                    · {attempts.filter((s) => s.verdict !== "OK").length} failed
                    submissions
                  </small>
                </div>
              </div>
            );
          })}
          <h3>Upsolve next</h3>
          {unsolved.length ? (
            unsolved.map((p) => (
              <button
                className="row"
                key={p.id}
                onClick={() => open(p.id, true)}
              >
                {p.id} · {p.name}
                <ChevronRight />
              </button>
            ))
          ) : (
            <p>No remaining problems in the catalog.</p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              patch({
                reports: {
                  ...st.reports,
                  [sel.contestId]: String(
                    new FormData(e.currentTarget).get("report"),
                  ),
                },
              });
              close();
            }}
          >
            <label>
              Where did you lose time? What will you change?
              <textarea
                name="report"
                defaultValue={st.reports[sel.contestId]}
              />
            </label>
            <button className="primary">Save analysis</button>
          </form>
        </Modal>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
loadDashboard()
  .then((data) => root.render(<App data={data} />))
  .catch(() =>
    root.render(
      <p>
        {hosted
          ? "Unable to load Ascend. Check site storage permissions and refresh."
          : "Could not reach your local server. Restart Ascend and refresh."}
      </p>,
    ),
  );
