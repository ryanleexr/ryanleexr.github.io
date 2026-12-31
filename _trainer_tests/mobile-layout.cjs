const { chromium, devices } = require("playwright");
const assert = require("node:assert/strict");
const base = process.argv[2] || "http://127.0.0.1:8743";
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      ...devices["iPhone 13"],
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(6000);
    const session = await p.context().newCDPSession(p);
    async function swipe(selector) {
      const el = p.locator(selector);
      await el.scrollIntoViewIfNeeded();
      const box = await el.boundingBox();
      const y = Math.round(box.y + box.height / 2);
      for (let i = 0; i <= 10; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [{ x: box.x + box.width - 24 - i * 19, y }],
        });
        await p.waitForTimeout(16);
      }
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await p.waitForFunction(
        (s) => document.querySelector(s).scrollLeft > 40,
        selector,
      );
    }
    async function check(label) {
      const result = await p.evaluate(() => [
        innerWidth,
        document.documentElement.scrollWidth,
        document.body.scrollWidth,
        ...Array.from(document.querySelectorAll("dialog[open]")).map(
          (d) => d.scrollWidth - d.clientWidth,
        ),
      ]);
      if (
        result[1] > result[0] + 1 ||
        result[2] > result[0] + 1 ||
        result[3] > 1
      )
        throw Error(label + " " + result);
    }
    await p.goto(
      base + "/trainer/?level=B4J&tiers=all&include=B4J%3ADorian+b2&key=Db",
    );
    await p.tap("#reveal");
    await p.locator("#score").evaluate((e) => (e.scrollLeft = e.scrollWidth));
    const gap = await p
      .locator("#score")
      .evaluate(
        (e) =>
          e.getBoundingClientRect().right -
          [...e.querySelectorAll(".abcjs-bar")].at(-1).getBoundingClientRect()
            .right,
      );
    assert(gap >= 0 && gap < 24, "Last barline inset: " + gap);
    for (const w of [320, 375, 430, 768, 844]) {
      await p.setViewportSize({ width: w, height: w === 844 ? 390 : 760 });
      await p.goto(
        base +
          "/trainer/?level=B1&include=B1%3AChromatic&pattern=Thirds&layout=2",
      );
      await check("start");
      await p.tap("#settings");
      await p.tap("#options summary");
      await check("settings");
      await p.tap("#save");
      await p.tap("#practice");
      await check("library");
      await p.tap("#apply");
      await p.tap("#reveal");
      await check("scale");
      await swipe("#score");
      await p.tap("#staffNext");
      await p.locator("#score").evaluate((e) => (e.scrollLeft = e.scrollWidth));
      await p.waitForFunction(
        () => document.getElementById("staffNext").disabled,
      );
      await p.tap("#staffPrev");
      await p.waitForFunction(
        () => !document.getElementById("staffNext").disabled,
      );
      await p.tap("#next");
      await p.tap("#reveal");
      assert.equal(await p.locator("#score").evaluate((e) => e.scrollLeft), 0);
      for (const [i, id] of [
        [0, "A4J"],
        [2, "C5J"],
        [3, "D4"],
      ]) {
        await p.locator("nav button").nth(i).tap();
        await check(id + " inputs");
        await p.tap("#play");
        await p.tap("#reveal");
        await check(id + " solution");
        if (
          await p
            .locator("#score")
            .evaluate((e) => e.scrollWidth - e.clientWidth > 60)
        )
          await swipe("#score");
        if (
          i === 0 &&
          (await p
            .locator(".piano")
            .evaluate((e) => e.scrollWidth - e.clientWidth > 100))
        )
          await swipe(".piano");
        await p.tap("#next");
      }
      console.log(w, "trainer passed");
    }
    await p.setViewportSize({ width: 375, height: 760 });
    for (const path of [
      "/",
      "/about/",
      "/2016/02/20/placeholder-1.html",
      "/2016/02/19/placeholder-2.html",
      "/2016/02/18/placeholder-3.html",
      "/2016/02/17/placeholder-4.html",
    ]) {
      await p.goto(base + path, { waitUntil: "domcontentloaded" });
      await check(path);
      await p.tap(".navbar-toggle");
      await p.locator('a[href="/trainer/"]').waitFor({ state: "visible" });
      await check(path + " menu");
    }
    console.log("All six main site pages passed", errors);
  } finally {
    await browser.close();
  }
})();
