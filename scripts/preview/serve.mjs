// Serve trav-gui/out (the static UI build) with the fake engine in mock.js
// injected first, so the real UI runs in a plain browser. Scratch tooling for
// looking at the UI; not part of the app.
// usage: node serve.mjs [port]   (build first: cd trav-gui && npm run build)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../trav-gui/out");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon" };

export function serve(port = 4181) {
  if (!fs.existsSync(path.join(root, "index.html"))) throw new Error(`no UI build at ${root}: run npm run build in trav-gui first`);
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (url === "/mock.js") {
      res.writeHead(200, { "content-type": "text/javascript" });
      return res.end(fs.readFileSync(path.join(here, "mock.js")));
    }
    let file = path.join(root, url);
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    let body = fs.readFileSync(file);
    if (file.endsWith(".html")) body = body.toString().replace("<head>", '<head><script src="/mock.js"></script>');
    res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
    res.end(body);
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 4181);
  await serve(port);
  console.log(`http://127.0.0.1:${port}/`);
}
