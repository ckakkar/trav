// A four-view contact sheet of one theme: main + detail, Settings, context menu, palette.
// usage: CSS=a.css,b.css node tour.mjs <theme> <out.png> [WxH] [extra-steps-json]
import { webkit } from "playwright-core";
import fs from "node:fs";

const [theme, out, size = "1280x800", extra] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const browser = await webkit.launch();
const page = await browser.newPage({ viewport: { width, height }, reducedMotion: process.env.REDUCED ? "reduce" : "no-preference" });
await page.addInitScript((t) => {
  localStorage.setItem("trav.ui.prefs", JSON.stringify({ notify: true, confirmRemove: true, scanlines: true, autoUpdate: false, keepAwake: true, menuBarSpeed: true, theme: t }));
  localStorage.setItem("trav.ui.tab", JSON.stringify("overview"));
}, theme);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(`http://127.0.0.1:${process.env.PORT || 4181}/`, { waitUntil: "load" });
for (const f of (process.env.CSS || "").split(",").filter(Boolean)) await page.addStyleTag({ content: fs.readFileSync(f, "utf8") });
await page.waitForTimeout(2800);
const shots = [];
const snap = async () => shots.push((await page.screenshot()).toString("base64"));
await page.click(".trow >> nth=1");
await page.hover(".brand");
await page.waitForTimeout(700);
if (extra) for (const [k, a] of JSON.parse(extra)) k === "click" ? await page.click(a) : k === "key" ? await page.keyboard.press(a) : await page.waitForTimeout(a);
await snap();
await page.click('[aria-label="Settings"]');
await page.waitForTimeout(700);
if (process.env.SECTION) { await page.click(`.set-nav-item:has-text("${process.env.SECTION}")`); await page.waitForTimeout(300); }
await snap();
await page.keyboard.press("Escape");
await page.waitForTimeout(400);
await page.click(".trow >> nth=0", { button: "right" });
await page.waitForTimeout(500);
await snap();
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await page.click('[aria-label="Command palette"]');
await page.waitForTimeout(400);
await page.keyboard.type("theme");
await page.waitForTimeout(500);
await snap();
const sheet = await browser.newPage({ viewport: { width, height } });
await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:2px;background:#f0f">${shots.map((s) => `<img style="width:100%;display:block" src="data:image/png;base64,${s}">`).join("")}</body>`);
await sheet.screenshot({ path: out });
if (errors.length) console.log("page errors:", errors.slice(0, 5).join("\n"));
await browser.close();
