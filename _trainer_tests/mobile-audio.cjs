const { chromium, devices } = require("playwright");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ ...devices["Pixel 5"] });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      process.argv[2] ||
        pathToFileURL(resolve(__dirname, "../trainer/index.html")).href,
    );
    page.setDefaultTimeout(4500);
    await page.fill("#tempo", "45");
    async function signal() {
      await page.tap("#play");
      await page.waitForFunction(
        () => typeof bus !== "undefined" && voices.size > 0,
      );
      await page.evaluate(() => {
        window.meter = audio.createAnalyser();
        bus.connect(window.meter);
      });
      await page.waitForFunction(() => {
        const samples = new Float32Array(window.meter.fftSize);
        window.meter.getFloatTimeDomainData(samples);
        return samples.some((n) => Math.abs(n) > 0.001);
      });
    }
    await signal();
    await page.tap("#stop");
    await page.evaluate(() => audio.suspend());
    await signal();
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await signal();
    await page.tap("#stop");
    await page.evaluate(() => audio.close());
    await signal();
    await page.tap("#stop");
    await page.evaluate(async () => {
      await audio.suspend();
      audio.resume = () => new Promise(() => {});
    });
    await signal();
    await page.tap("#stop");
    await page.evaluate(async () => {
      await audio.suspend();
      audio.resume = () => new Promise(() => {});
    });
    await page.tap("#play");
    await page.tap("#stop");
    await page.waitForTimeout(1000);
    assert(await page.evaluate(() => !bus && !voices.size && !activeRequest));
    await signal();
    await page.evaluate(() => audio.suspend());
    await page.waitForFunction(
      () => !activeRequest && !document.getElementById("play").disabled,
    );
    await signal();
    await page.tap("#stop");
    await page.evaluate(() => {
      releaseContext();
      window.originalAudio = window.AudioContext;
      window.AudioContext = class {
        constructor() {
          throw Error("Simulated failure");
        }
      };
      document.getElementById("limit").selectedIndex = 1;
    });
    await page.tap("#play");
    await page.waitForFunction(
      () =>
        !document.getElementById("play").disabled &&
        document.getElementById("playHint").textContent.includes("retry"),
    );
    await page.evaluate(() => (window.AudioContext = window.originalAudio));
    await signal();
    await page.waitForFunction(() => document.getElementById("play").disabled);
    assert.deepEqual(errors, []);
    console.log(
      "Mobile Chrome emulation: nonzero audio on first tap and recovery, cancellation and One listen retry passed",
    );
  } finally {
    await browser.close();
  }
})();
