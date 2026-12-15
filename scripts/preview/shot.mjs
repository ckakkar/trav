// Screenshot the preview build in WebKit (Tauri's engine on macOS).
// usage: node shot.mjs <theme> <out-prefix> [steps-json] [WxH]
//   steps: [["key","Meta+K"],["click","sel"],["right","sel"],["hover","sel"],["wait",ms],
//           ["type","text"],["css","rules"],["eval","js"],["shot","name"],["el","sel","name"]]
// env: PORT (default 4181), REDUCED=1 for prefers-reduced-motion, SCHEME=dark|light
import { webkit } from "playwright-core";

const [theme = "ink", out = "/tmp/shot", stepsJson, size = "1440x900"] = process.argv.slice(2);
const steps = stepsJson ? JSON.parse(stepsJson) : [["shot", "main"]];
const [width, height] = size.split("x").map(Number);
const port = process.env.PORT || 4181;

const browser = await webkit.launch();
const page = await browser.newPage({
  viewport: { width, height },
  deviceScaleFactor: Number(process.env.DPR || 1),
  reducedMotion: process.env.REDUCED ? "reduce" : "no-preference",
  colorScheme: process.env.SCHEME || "dark",
});
await page.addInitScript((t) => {
  const prev = JSON.parse(localStorage.getItem("trav.ui.prefs") || "{}");
  localStorage.setItem("trav.ui.prefs", JSON.stringify({ notify: true, confirmRemove: true, scanlines: true, autoUpdate: false, keepAwake: true, menuBarSpeed: true, ...prev, theme: t }));
}, theme);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
await page.waitForTimeout(Number(process.env.LAUNCH || 2600)); // launch sequence
for (const [kind, arg, extra] of steps) {
  if (kind === "key") await page.keyboard.press(arg);
  else if (kind === "click") await page.click(arg);
  else if (kind === "right") await page.click(arg, { button: "right" });
  else if (kind === "hover") await page.hover(arg);
  else if (kind === "wait") await page.waitForTimeout(arg);
  else if (kind === "type") await page.keyboard.type(arg);
  else if (kind === "css") await page.addStyleTag({ content: arg });
  else if (kind === "eval") console.log(JSON.stringify(await page.evaluate(arg)));
  else if (kind === "shot") await page.screenshot({ path: `${out}-${arg}.png` });
  else if (kind === "el") await page.locator(arg).first().screenshot({ path: `${out}-${extra}.png` });
}
if (errors.length) console.log("page errors:", errors.slice(0, 8).join("\n"));
await browser.close();
