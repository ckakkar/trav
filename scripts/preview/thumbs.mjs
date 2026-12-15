// The pictures in Settings' theme gallery: the window in each theme, with a
// download selected. Writes trav-gui/public/themes/<id>.jpg.
// usage: (cd trav-gui && npm run build) && node thumbs.mjs [theme ...]
import { webkit } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../trav-gui/public/themes");
const themeTs = fs.readFileSync(path.resolve(here, "../../trav-gui/src/components/theme.ts"), "utf8");
const all = [...themeTs.matchAll(/\{ id: "([a-z]+)", label:/g)].map((m) => m[1]);
const themes = process.argv.slice(2).length ? process.argv.slice(2) : all;
const port = 4190 + Math.floor(Math.random() * 50);
const server = await serve(port);
fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "trav-thumbs-"));
const browser = await webkit.launch();
for (const theme of themes) {
  const page = await browser.newPage({ viewport: { width: 1040, height: 650 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
  await page.addInitScript((t) => localStorage.setItem("trav.ui.prefs", JSON.stringify({ theme: t, scanlines: true, autoUpdate: false })), theme);
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
  await page.waitForTimeout(2800);
  await page.click(".trow >> nth=1");
  await page.mouse.move(2, 640);
  await page.waitForTimeout(900);
  const png = path.join(tmp, `${theme}.png`);
  await page.screenshot({ path: png });
  await page.close();
  // 520 × 325, JPEG: sharp enough for a 2× card, small in the app bundle.
  execFileSync("sips", ["-Z", "520", "-s", "format", "jpeg", "-s", "formatOptions", "78", png, "--out", path.join(out, `${theme}.jpg`)], { stdio: "ignore" });
  console.log(theme, fs.statSync(path.join(out, `${theme}.jpg`)).size);
}
await browser.close();
server.close();
fs.rmSync(tmp, { recursive: true, force: true });
