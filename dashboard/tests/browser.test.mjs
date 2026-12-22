import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { mkdtempSync, copyFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";

test("local training, persistence, archive, revision, contests, settings and responsive pages", async () => {
  const dir = mkdtempSync(join(tmpdir(), "ascend-"));
  const seed = new DatabaseSync("data/ascend.db", { readOnly: true });
  const cf = JSON.parse(
    seed.prepare("select value from store where key='cf'").get().value,
  );
  seed.close();
  cf.synced = Date.now();
  const db = new DatabaseSync(join(dir, "ascend.db"));
  db.exec("create table store(key TEXT PRIMARY KEY,value TEXT NOT NULL)");
  db.prepare("insert into store values('cf',?)").run(JSON.stringify(cf));
  db.close();
  const url = "http://127.0.0.1:4349";
  const server = spawn(process.execPath, ["server/main.mjs"], {
    env: { ...process.env, PORT: 4349, ASCEND_DATA: dir },
  });
  await once(server.stdout, "data");
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
    const page = await browser.newPage();
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const btn = (name) => page.getByRole("button", { name, exact: true });
    const text = (name) => page.getByText(name, { exact: true }).first();
    const wait = (ms) => page.waitForTimeout(ms);
    const state = async () =>
      (await (await fetch(url + "/api/data")).json()).state;
    await page.goto(url);
    await btn("Start training").click();
    await wait(1100);
    await btn("Pause timer").click();
    await btn("Learn time complexity").click();
    await page.getByLabel("Mastery").selectOption("2");
    await page
      .getByPlaceholder("What clicked?", { exact: false })
      .fill("test note");
    await btn("Close").click();
    await btn("Toggle Review time complexity").click();
    const id = Object.values((await state()).days)[0].problems[0];
    await page.locator(".taskname").nth(1).click();
    await btn("Show hint").click();
    await page
      .getByRole("combobox", { name: "Result", exact: true })
      .selectOption("Needs work");
    await page
      .getByRole("combobox", { name: "Help", exact: true })
      .selectOption("Hint");
    await page
      .getByRole("combobox", { name: "Difficulty", exact: true })
      .selectOption("Hard");
    await page.getByLabel("Key observation").fill("example, two");
    await btn("Save practice").click();
    await btn("Daily reflection").click();
    await page.locator("textarea").fill("test reflection");
    await btn("Save reflection").click();
    await wait(250);
    await page.reload();
    await text("test reflection").waitFor();
    const saved = await state();
    assert.equal(saved.notes[0], "test note");
    assert.equal(saved.mastery[0], 2);
    assert.ok(saved.queue[id]);
    assert.ok(Object.values(saved.days)[0].times[0] >= 1000);
    assert.match(
      readFileSync(join(dir, "practice.csv"), "utf8"),
      /example, two/,
    );
    await page.goto(url + "/#revision");
    await page.locator("button.row").first().click();
    await btn("Reveal history").click();
    await btn("Close").click();
    await page.goto(url + "/#problems");
    await page.locator("input").fill("4A Watermelon");
    await page.locator("button.row").first().click();
    await btn("Add to revision").click();
    await btn("Close").click();
    await page.goto(url + "/#contests");
    await page.locator("button.row").first().click();
    await page.locator("textarea").fill("contest note");
    await btn("Save analysis").click();
    await page.goto(url + "/#resources");
    await btn("Bookmark Python collections").click();
    await btn("Complete Python collections").click();
    await page.goto(url + "/#settings");
    await page.getByLabel("Daily minutes").fill("75");
    await btn("Save goals").click();
    await wait(300);
    const end = await state();
    assert.equal(end.minutes, 75);
    assert.ok(end.read.includes("Python collections"));
    assert.ok(end.stars.includes("Python collections"));
    assert.ok(Object.values(end.reports).includes("contest note"));
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      for (const route of [
        "home",
        "training",
        "roadmap",
        "problems",
        "contests",
        "revision",
        "analytics",
        "resources",
        "settings",
      ]) {
        await page.goto(url + "/#" + route);
        await wait(80);
        assert.equal(
          await page.evaluate(() => document.body.scrollWidth),
          width,
          route + " overflow at " + width,
        );
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server.kill();
    rmSync(dir, { recursive: true, force: true });
  }
});
