// Opens the live dashboard like a visitor would. If it's asleep, presses the wake button and waits.
import { chromium } from "playwright";

const APP = process.env.APP_URL ?? "https://dollars-and-devices-abhinav.streamlit.app/";
const LOADED = "What needs attention this quarter?";
const MINUTES = 8;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(APP, { waitUntil: "domcontentloaded", timeout: 90_000 });

let ok = false, woke = false;
const end = Date.now() + MINUTES * 60_000;
while (!ok && Date.now() < end) {
  await page.waitForTimeout(3000);
  const wake = page.getByRole("button", { name: /get this app back up/i });
  if (!woke && await wake.count()) { await wake.first().click(); woke = true; console.log("It was asleep. Waking it up."); }
  // The app sits inside a frame, so look in every frame for its heading.
  for (const f of page.frames()) if (await f.getByText(LOADED).count().catch(() => 0)) ok = true;
}
if (ok) await page.waitForTimeout(10_000);   // stay a moment, so it counts as a visit
await browser.close();
console.log(ok ? `The dashboard is up${woke ? " again" : ""}.` : "The dashboard did not load.");
process.exit(ok ? 0 : 1);
