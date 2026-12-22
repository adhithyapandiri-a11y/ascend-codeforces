import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  defaults,
  plan,
  catalog,
  shift,
  activity,
  stop,
} from "../src/model.ts";
import { phases, topics, links } from "../src/lessons.ts";
const db = new DatabaseSync("data/ascend.db", { readOnly: true });
const cf = JSON.parse(
  db.prepare("select value from store where key='cf'").get().value,
);
db.close();
const { all, solved } = catalog({ cf, archive: {}, state: defaults });
test("34 weeks and advanced track produce distinct, unsolved daily pairs", () => {
  const copy = structuredClone(defaults);
  let today = "2026-12-22";
  const seen = new Set();
  for (let day = 1; day <= 252; day++) {
    const d = plan(copy, all, solved, today);
    assert.equal(d.number, day);
    assert.equal(d.problems.length, 2);
    for (const id of d.problems) {
      assert.ok(!solved.has(id));
      assert.ok(!seen.has(id));
      seen.add(id);
    }
    assert.ok(links[topics[d.topic].ref]);
    d.done.fill(true);
    copy.days[today] = d;
    today = shift(today, 1);
  }
  assert.equal(topics[Object.values(copy.days).at(-1).topic].phase, 9);
  for (const t of topics) assert.ok(links[t.ref]);
});
test("missed days preserve tasks, reviews are included, timers pause", () => {
  const today = "2026-12-22",
    d = plan(defaults, all, solved, today);
  const copy = { ...defaults, days: { [today]: d } };
  const next = plan(copy, all, solved, shift(today, 3));
  assert.deepEqual(next.problems, d.problems);
  assert.equal(next.number, 1);
  d.done.fill(true);
  const id = [...solved.keys()][0];
  const revision = plan(
    { ...copy, queue: { [id]: today } },
    all,
    solved,
    shift(today, 1),
  );
  assert.ok(revision.reviews.includes(id));
  assert.equal(stop({ ...d, active: 2, start: 8000 }, 11000).times[2], 3000);
});
