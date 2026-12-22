import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.on("pageerror", console.error);
  page.on("console", (m) => m.type() === "error" && console.log(m.text()));
  await page.goto("http://127.0.0.1:4317");
  await page.waitForSelector(".hero", { timeout: 7000 });
  for (const [width, height] of [
    [1440, 940],
    [1280, 830],
    [1024, 768],
    [820, 1180],
    [768, 1024],
    [390, 844],
    [320, 780],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(450);
    console.log(width, await page.evaluate(() => document.body.scrollWidth));
    await page.screenshot({ path: "/tmp/dash" + width + ".png" });
  }
} finally {
  await browser.close();
}
