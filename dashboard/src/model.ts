import { topics, phases } from "./lessons.ts";
export type Problem = {
  id: string;
  name: string;
  rating?: number;
  tags: string[];
};
type Submission = {
  pid: string;
  id: number;
  t: number;
  lang: string;
  verdict: string;
  official: boolean;
  elapsed: number;
  name: string;
  tags: string[];
  rating?: number;
};
export type CF = {
  submissions: Submission[];
  problems: Problem[];
  ratings: {
    contestId: number;
    contestName: string;
    newRating: number;
    oldRating: number;
    rank: number;
    ratingUpdateTimeSeconds: number;
  }[];
  contests: {
    name: string;
    id: number;
    startTimeSeconds: number;
    durationSeconds: number;
  }[];
  synced: number;
  catalogAt?: number;
  errors: string[];
};
export type Log = {
  date: string;
  problem: string;
  rating?: number;
  minutes: number | string;
  help: string;
  result: string;
  idea: string;
  mistake: string;
  level: string;
  retry: string;
};
export type Day = {
  number: number;
  topic: number;
  problems: string[];
  reviews: string[];
  done: boolean[];
  times: number[];
  active: number;
  start: number;
  reflection: string;
  contest?: number;
  created: number;
};
export type State = {
  version: number;
  days: Record<string, Day>;
  logs: Record<string, Log>;
  mastery: Record<number, number>;
  stars: string[];
  read: string[];
  notes: Record<string, string>;
  queue: Record<string, string>;
  reports: Record<string, string>;
  goal: number;
  minutes: number;
};
export type Data = {
  practice?: Log[];
  state: State;
  cf: CF;
  archive: Record<string, { file: string; notes: string; code: string }>;
};
export const defaults: State = {
  version: 0,
  days: {},
  logs: {},
  mastery: {},
  stars: [],
  read: [],
  notes: {},
  queue: {},
  reports: {},
  goal: 1200,
  minutes: 60,
};
export const dateKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
export function shift(key: string, n: number) {
  const d = new Date(key + "T12:00");
  d.setDate(d.getDate() + n);
  return dateKey(d);
}
export const stamp = (t: number) => dateKey(new Date(t * 1000));
export const fmt = (s: string, year = false) =>
  new Date(s + "T12:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: year ? "numeric" : undefined,
  });
export function catalog({ cf, archive }: Data) {
  const all = new Map<string, Problem>(cf.problems.map((p) => [p.id, p]));
  const solved = new Map<string, number>();
  for (const s of cf.submissions) {
    if (!all.has(s.pid)) all.set(s.pid, { ...s, id: s.pid });
    if (s.verdict === "OK")
      solved.set(s.pid, Math.min(s.t, solved.get(s.pid) ?? Infinity));
  }
  for (const id in archive) {
    if (!all.has(id)) all.set(id, { id, name: id, tags: [] });
    if (!solved.has(id)) solved.set(id, 0);
  }
  return { all, solved };
}
export const week = [
  ["266A", "677A"],
  ["116A", "734A"],
  ["228A", "520A"],
  ["136A", "41A"],
  ["2295B", "443A"],
  ["791A", "344A"],
  ["266B", "110A"],
];
export function plan(
  state: State,
  all: Map<string, Problem>,
  solved: Map<string, number>,
  today: string,
) {
  const past = Object.entries(state.days)
    .filter(([k]) => k < today)
    .sort(([a], [b]) => b.localeCompare(a));
  const previous = past[0]?.[1];
  const attempted =
    previous &&
    (previous.done.some(Boolean) || total(previous) > 0 || previous.reflection);
  const number = previous ? previous.number + Number(!!attempted) : 1;
  let offset = number - 1,
    phase = 0;
  while (phase < 9 && offset >= phases[phase][1] * 7) {
    offset -= phases[phase][1] * 7;
    phase++;
  }
  const group = topics.filter((t) => t.phase === phase);
  const current =
    group[
      phase === 0
        ? [0, 1, 2, 3, 0, 1, 2][offset]
        : Math.floor(
            (offset * group.length) /
              (phases[phase][1] * 7 || group.length * 7),
          ) % group.length
    ];
  let topic = topics.indexOf(current);
  const due = Object.keys(state.queue)
    .filter((id) => state.queue[id] <= today)
    .sort((a, b) => state.queue[a].localeCompare(state.queue[b]));
  const problems: string[] = [],
    reviews: string[] = [];
  const add = (id: string, review = false) => {
    if (
      id &&
      all.has(id) &&
      !problems.includes(id) &&
      (review ||
        !Object.values(state.logs).some(
          (l) => l.problem === id && l.result === "Accepted",
        )) &&
      problems.length < 2 &&
      (review || !solved.has(id))
    ) {
      problems.push(id);
      if (review) reviews.push(id);
    }
  };
  if (previous && !previous.contest && !previous.done.every(Boolean)) {
    if (!previous.done[0]) topic = previous.topic;
    previous.problems.forEach((id, i) => {
      if (!previous.done[i + 1]) add(id, previous.reviews.includes(id));
    });
  }
  if (due.length) add(due[0], true);
  if (number % 7 === 0 && due.length > 1) add(due[1], true);
  for (const id of week[number - 1] || []) add(id);
  const recent = Object.values(state.logs)
    .filter((l) => l.help)
    .slice(-8);
  const score = recent.filter(
    (l) => l.help === "Independent" && l.result === "Accepted",
  ).length;
  const base = phases[phase][2];
  const target =
    recent.length < 4
      ? base
      : Math.max(
          800,
          base +
            (score / recent.length >= 0.75
              ? 100
              : score / recent.length < 0.4
                ? -100
                : 0),
        );
  const used = new Set([
    ...past.flatMap(([, d]) => d.problems),
    ...Object.values(state.logs).map((l) => l.problem),
  ]);
  const pool = [...all.values()].filter(
    (p) =>
      p.rating &&
      !used.has(p.id) &&
      !solved.has(p.id) &&
      !p.tags.includes("*special"),
  );
  const misses = recent.filter(
    (l) => l.result === "Needs work" || l.help !== "Independent",
  );
  const weakTags = misses.flatMap((l) => all.get(l.problem)?.tags || []);
  const weakness = weakTags.find(
    (t) => weakTags.filter((v) => v === t).length >= 2,
  );
  const tags = topics[topic].tags;
  const rated = (t: number) => pool.filter((p) => p.rating === t);
  const match = pool
    .filter(
      (p) =>
        Math.abs(p.rating! - target) <= 100 &&
        p.tags.some((t) => tags.includes(t)),
    )
    .sort(
      (a, b) => Math.abs(a.rating! - target) - Math.abs(b.rating! - target),
    );
  if (number % 7 !== 6 && number % 7 !== 0 && problems.length < 2 && match[0])
    add(match[0].id);
  if (weakness && number % 7 !== 6) {
    const retry = rated(Math.max(800, target - 100)).find((p) =>
      p.tags.includes(weakness),
    );
    if (retry) add(retry.id);
  }
  const mix = rated(target);
  if (mix.length) add(mix[(number * 37) % mix.length].id);
  for (const p of [...mix, ...pool]) {
    if (problems.length === 2) break;
    add(p.id);
  }
  return {
    number,
    topic,
    problems,
    reviews,
    done: [false, false, false, false],
    times: [0, 0, 0, 0],
    active: -1,
    start: 0,
    reflection: "",
    created: Date.now(),
  } as Day;
}
export function stop(d: Day, now = Date.now()) {
  const times = [...d.times];
  if (d.active >= 0)
    times[d.active] += Math.max(0, Math.min(now - d.start, 4 * 3600000));
  return { ...d, times, active: -1, start: 0 };
}
export const total = (d: Day) => stop(d).times.reduce((a, b) => a + b, 0);
export function activity(cf: CF, st: State) {
  const days: Record<string, number> = {};
  for (const s of cf.submissions) {
    const key = stamp(s.t);
    days[key] = (days[key] || 0) + 1;
  }
  for (const [key, d] of Object.entries(st.days))
    if (d.done.some(Boolean) || total(d) >= 60000)
      days[key] = (days[key] || 0) + 1;
  let longest = 0,
    run = 0,
    last = "";
  for (const key of Object.keys(days).sort()) {
    run = last && shift(last, 1) === key ? run + 1 : 1;
    longest = Math.max(longest, run);
    last = key;
  }
  return { days, longest, streak: last >= shift(dateKey(), -1) ? run : 0 };
}
export function rank(n: number) {
  return n < 1200
    ? "Newbie"
    : n < 1400
      ? "Pupil"
      : n < 1600
        ? "Specialist"
        : n < 1900
          ? "Expert"
          : n < 2100
            ? "Candidate Master"
            : n < 2300
              ? "Master"
              : n < 2400
                ? "International Master"
                : n < 2600
                  ? "Grandmaster"
                  : n < 3000
                    ? "International Grandmaster"
                    : "Legendary Grandmaster";
}

export function includePractice(st: State, practice: Log[] = []) {
  const logs = { ...st.logs },
    queue = { ...st.queue };
  for (const row of practice) {
    const key = row.date + row.problem;
    if (!logs[key]) {
      logs[key] = row;
      if (row.retry && !queue[row.problem]) queue[row.problem] = row.retry;
    }
  }
  return { ...st, logs, queue };
}
