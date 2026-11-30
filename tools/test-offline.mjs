// Offline-Test: App einmal laden, Netz trennen, neu laden -> App muss weiter funktionieren.
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.resolve("public");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  const f = path.join(root, q.url === "/" ? "index.html" : q.url.split("?")[0]);
  fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }), r.end(d))));
}).listen(0);
const url = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
await p.goto(url);
await p.evaluate(() => navigator.serviceWorker.ready);
await p.reload();
await p.waitForSelector(".topics");
await ctx.setOffline(true);
await p.reload();
const ok = await p.waitForSelector(".topics", { timeout: 8000 }).then(() => true, () => false);
let practice = false;
if (ok) {
  await p.click('[data-act="mix"]');
  const skip = await p.waitForSelector('#plan [data-p="skip"]', { timeout: 2000 }).catch(() => null); // Ziel-Fenster der ersten Runde des Tages
  if (skip) await skip.click();
  practice = !!(await p.waitForSelector(".task .q", { timeout: 3000 }).catch(() => null));
}
await b.close();
srv.close();
const good = ok && practice && !errors.length;
console.log(good ? "offline ok" : "offline FEHLER " + JSON.stringify({ ok, practice }) + " " + errors.join(" | "));
process.exit(good ? 0 : 1);
