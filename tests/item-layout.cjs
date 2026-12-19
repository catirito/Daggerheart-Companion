const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const assert = require("node:assert/strict");
const d = require("../app/local/data.json");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all(
      [390, 420, 397, 320, 1366].map(async (width) => {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
          reducedMotion: "reduce",
        });
        await page.goto(process.env.APP_URL || "http://127.0.0.1:48114/");
        await page.locator("h1").waitFor();
        await page.evaluate((classes) => {
          for (const job of ["Seraph", "Assassin", "Wizard", "Warlock"]) {
            const c = classes[job],
              id = crypto.randomUUID();
            const sheet = {
              job,
              sub: c.sub[0],
              patron: "Test",
              sphere: "Sky",
              number: "1",
              traits: c.traits,
            };
            const draft = { ...sheet, gear: c.gear };
            localStorage.setItem(
              "dh.v1." + id,
              JSON.stringify({
                id,
                version: 1,
                sheet,
                draft,
                step: 5,
                finished: false,
                updated: Date.now(),
              }),
            );
          }
        }, d.classes);
        await page.reload();
        for (const job of ["Seraph", "Assassin", "Wizard", "Warlock"]) {
          await page
            .locator(".entry")
            .filter({ hasText: job + " · Equipment" })
            .click();
          const pair = page
            .locator(".pair")
            .filter({ has: page.locator("input[name=item]") });
          for (const index of [0, 1]) {
            await pair.locator("label").nth(index).click();
            assert(await pair.locator("input").nth(index).isChecked());
            const overlap = await page
              .locator(".pair label")
              .evaluateAll((labels) =>
                labels.some((label) => {
                  const radio = label
                    .querySelector("input")
                    .getBoundingClientRect();
                  const walker = document.createTreeWalker(
                    label,
                    NodeFilter.SHOW_TEXT,
                  );
                  const range = document.createRange();
                  while (walker.nextNode()) {
                    range.selectNodeContents(walker.currentNode);
                    for (const rect of range.getClientRects())
                      if (
                        rect.bottom > radio.top &&
                        rect.top < radio.bottom &&
                        rect.right > radio.left - 4
                      )
                        return true;
                  }
                  return label.scrollWidth > label.clientWidth;
                }),
              );
            assert(!overlap, job + " text overlaps at " + width);
            if (
              process.env.SHOTS &&
              index === 0 &&
              ["Seraph", "Assassin"].includes(job)
            )
              await pair.screenshot({
                path: process.env.SHOTS + "/" + width + "-" + job + ".png",
              });
          }
          await page.locator("[data-action=home]").click();
        }
        console.log(width, "passed");
        await page.close();
      }),
    );
  } finally {
    await browser.close();
  }
})();
