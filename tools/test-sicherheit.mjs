// Sicherheits-Test: Inhaltsregeln (CSP) der Seite, keine fremden Adressen, kein eingeschleuster Code
// aus einem manipulierten Spielstand oder einer fremden Sicherungsdatei.
// Aufruf: node tools/test-sicherheit.mjs
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.resolve("public");
let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } else console.log("ok  ", m); };

// ---------- 1) Statisch: Inhaltsregeln und keine fremden Adressen ----------
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || "";
const dir = (n) => (csp.split(";").map((s) => s.trim()).find((s) => s.startsWith(n + " ")) || "");
check(!!csp, "index.html hat eine Content-Security-Policy");
check(dir("default-src") === "default-src 'self'", "CSP: default-src nur 'self'");
check(dir("script-src") === "script-src 'self'", "CSP: Skripte nur aus der App selbst (kein inline, kein eval): " + dir("script-src"));
check(/object-src 'none'/.test(csp) && /base-uri 'none'/.test(csp) && /form-action 'none'/.test(csp), "CSP: object-src, base-uri und form-action gesperrt");
check(dir("connect-src") === "connect-src 'self'", "CSP: Verbindungen nur zur App selbst");
check(html.indexOf("Content-Security-Policy") < html.indexOf("<script"), "CSP steht vor dem ersten Skript");
check(/<meta name="referrer" content="no-referrer">/.test(html), "Referrer wird nicht weitergegeben");
check(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html) && !/\son[a-z]+="/i.test(html), "index.html ohne Inline-Skripte und ohne on…-Attribute");

const files = fs.readdirSync(root).filter((f) => /\.(js|html|css|webmanifest)$/.test(f));
const ext = [], risky = [];
for (const f of files) {
  const t = fs.readFileSync(path.join(root, f), "utf8");
  for (const m of t.matchAll(/https?:\/\/[^\s"'`)<>]+/g)) if (!/^http:\/\/www\.w3\.org\//.test(m[0])) ext.push(f + ": " + m[0]);
  if (/\beval\s*\(|\bFunction\s*\(|document\.write\s*\(|setTimeout\s*\(\s*["'`]|setInterval\s*\(\s*["'`]/.test(t)) risky.push(f);
}
check(ext.length === 0, "keine fremden Adressen in public/ " + ext.join(" | "));
check(risky.length === 0, "kein eval/Function/document.write/Text-Timer (die CSP würde sie im Browser blockieren) " + risky.join(" | "));

// ---------- 2) Im Browser ----------
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  const f = path.join(root, q.url === "/" ? "index.html" : q.url.split("?")[0]);
  if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }), r.end(d))));
}).listen(0);
const url = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch();

const PAY = '<img src=x onerror="window.__pwn=(window.__pwn||0)+1">';
const ATT = '"><img src=x onerror="window.__pwn=(window.__pwn||0)+1">';
const evil = {
  v: 1, xp: 400, fach: "mathe", scene: PAY, wear: [PAY, "bommel"], stickers: [PAY, "start"], box: [{ gen: PAY, lvl: 1, seed: 1, st: 0, n: 0, t: 1 }],
  gens: { [PAY]: { lvl: 1 }, "zahl.runden": { lvl: 2, st: 1, ok: 5, n: 6, rep: { due: PAY } } }, days: { [PAY]: 1 }, mins: { [PAY]: 3 },
  meta: [{ d: PAY, conf: 1, pct: 50, hints: PAY, n: PAY }], plan: { day: PAY, conf: 1, goal: PAY }, next: PAY, streak: PAY, lastDay: PAY,
  music: { on: false, vol: ATT }, sound: true, lastBackup: Date.now(),
  flags: { winter1: true, xpBase: 0, bio1: true, bioDate: true, fach2: true, fach3: true, [ATT]: true },
  set: { date: ATT, dateNw: ATT, dateBio: ATT, dateMusik: ATT, season: ATT, snow: true, examMin: ATT, goalMin: ATT, key: [ATT, 80, 65, 50, 25], theme: ATT },
  stats: { tasks: PAY, ok: PAY, help: PAY },
  exams: [{ d: 1, fach: "mathe", seed: 3, got: 40, max: 50, pct: PAY, n: 2, txt: PAY, per: [], byTopic: {}, wrong: [], answers: { "0.0": PAY, "0.1": ATT } }],
};

async function open(seed) {
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: "block", acceptDownloads: true });
  await ctx.addInitScript((seed) => {
    window.__EMMA_TEST = { noSW: true, noPlan: true, noFocus: true };
    if (seed && !sessionStorage.getItem("seed")) { sessionStorage.setItem("seed", "1"); localStorage.setItem("capy-mathe-v1", seed); }
    window.__csp = 0;
    document.addEventListener("securitypolicyviolation", () => { window.__csp++; });
  }, seed ? JSON.stringify(seed) : null);
  const p = await ctx.newPage();
  p.errors = []; p.reqs = []; p.blocked = [];
  p.on("pageerror", (e) => p.errors.push(String(e)));
  p.on("request", (r) => p.reqs.push(r.url()));
  p.on("requestfailed", (r) => { if (/csp/i.test((r.failure() || {}).errorText || "")) p.blocked.push(r.url()); });
  p.on("dialog", (d) => d.accept());
  await p.goto(url); await p.waitForSelector(".topics, .card.neu");
  return { ctx, p };
}
const pwned = (p) => p.evaluate(() => [window.__pwn || 0, document.querySelectorAll('img[src="x"], [onerror]').length]);
const stored = (p) => p.evaluate(() => [localStorage.getItem("capy-mathe-v1") || "", localStorage.getItem("capy-mathe-v1-bak") || ""].join(""));
const foreign = (p) => p.reqs.filter((u) => !u.startsWith(url) && !/^(data|blob):/.test(u));

// 2a) Manipulierter Spielstand im Speicher: nichts wird ausgeführt, alle Ansichten öffnen
{
  const { ctx, p } = await open(evil);
  for (const [name, extra] of [["home"], ["settings"], ["album"], ["cozy"], ["examResult", { idx: 0 }], ["examIntro"], ["home"]]) {
    await p.evaluate(([n, e]) => window.__EMMA.go(n, e), [name, extra || null]);
    await p.waitForTimeout(120);
  }
  for (const f of ["bio", "nw", "musik", "mathe"]) { const t = p.locator(`[data-act="fach"][data-v="${f}"]`); if (await t.count()) { await t.first().click(); await p.waitForTimeout(80); } }
  const [n, el] = await pwned(p);
  check(n === 0 && el === 0, `Manipulierter Spielstand: kein Code ausgeführt, kein eingeschleustes Element (${n}/${el})`);
  await p.evaluate(() => window.__EMMA.save());
  check(!/[<>`]/.test(await stored(p)), "Manipulierter Spielstand: gespeichert wird er ohne < > `");
  const S = await p.evaluate(() => window.__EMMA.S);
  check(S.xp === 400, "… Punkte bleiben erhalten (400)");
  check(S.set.examMin === 45 && S.set.goalMin === 15 && S.set.theme === "auto" && S.music.vol === 0.5 && Array.isArray(S.set.key) && S.set.key.every((x) => typeof x === "number"), "… unsinnige Einstellungen auf Standard zurückgesetzt");
  check(p.errors.length === 0, "… ohne Absturz " + p.errors.slice(0, 3).join(" | "));
  check(foreign(p).length === 0, "… keine Anfrage an fremde Adressen " + foreign(p).slice(0, 3).join(" | "));
  await ctx.close();
}

// 2b) Fremde Sicherungsdatei mit eingeschleustem HTML und __proto__
{
  const { ctx, p } = await open(null);
  await p.click('[data-act="settings"]'); await p.waitForSelector(".settings");
  const file = path.join(os.tmpdir(), "capy-sicherheit.json");
  const txt = JSON.stringify(Object.assign({}, evil, { xp: 321 })).replace('"v":1', '"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":2}},"v":1');
  fs.writeFileSync(file, txt);
  await Promise.all([p.waitForNavigation(), p.setInputFiles("#bkfile", file)]);
  await p.waitForSelector(".topics");
  check(await p.evaluate(() => window.__EMMA.S.xp) === 321, "Fremde Sicherung: Punkte übernommen (321)");
  check(!/[<>`]/.test(await stored(p)), "Fremde Sicherung: gespeichert ohne < > `");
  check(await p.evaluate(() => ({}).polluted === undefined && Object.prototype.polluted === undefined && window.__EMMA.S.polluted === undefined), "Fremde Sicherung: __proto__/constructor werden nicht übernommen");
  await p.evaluate(() => window.__EMMA.go("settings")); await p.waitForTimeout(100);
  await p.evaluate(() => window.__EMMA.go("examResult", { idx: 0 })); await p.waitForTimeout(100);
  const [n, el] = await pwned(p);
  check(n === 0 && el === 0, `Fremde Sicherung: kein Code ausgeführt (${n}/${el})`);

  // zu große Datei wird abgelehnt, Stand bleibt
  await p.evaluate(() => window.__EMMA.go("settings")); await p.waitForSelector(".settings");
  const big = path.join(os.tmpdir(), "capy-gross.json");
  fs.writeFileSync(big, JSON.stringify({ xp: 1, gens: {}, pad: "x".repeat(5.5e6) }));
  await p.setInputFiles("#bkfile", big);
  const said = await p.waitForSelector('.toast:has-text("keine Sicherung")', { timeout: 20000 }).then(() => true, () => false);
  check(said && await p.evaluate(() => window.__EMMA.S.xp) === 321, "Zu große Datei: abgelehnt, Stand bleibt");
  check(p.errors.length === 0, "… ohne Absturz " + p.errors.slice(0, 3).join(" | "));
  fs.rmSync(file); fs.rmSync(big);
  await ctx.close();
}

// 2b2) Normale Benutzung verletzt die Inhaltsregeln nicht (Vorfall Version 16: der Überschlag rechnete mit Function(), die CSP
// blockierte das im Browser, „20000 + 10000“ galt als falsch). Aufruf aus einem Zeitgeber der Seite, nicht aus dem Test heraus.
{
  const { ctx, p } = await open(null);
  for (const f of ["mathe", "bio", "nw", "musik"]) { await p.click(`[data-act="fach"][data-v="${f}"]`); await p.click(".tcard"); await p.click('[data-act="startGen"]'); await p.waitForSelector(".task"); await p.evaluate(() => window.__EMMA.go("home")); }
  await p.evaluate(() => setTimeout(() => { window.__ue = [window.Aufgaben.ueOk("20000 + 10000", 31406), window.Aufgaben.ueOk("200 · 300 = 60000", 179 * 314)]; }, 10));
  await p.waitForTimeout(200);
  check(JSON.stringify(await p.evaluate(() => window.__ue)) === "[true,true]", "Überschlag mit Rechnung wird im Browser (mit CSP) geprüft");
  check(await p.evaluate(() => window.__csp) === 0, "Normale Benutzung: keine Verstöße gegen die Inhaltsregeln (" + (await p.evaluate(() => window.__csp)) + ")");
  check(p.errors.length === 0, "… ohne Absturz " + p.errors.slice(0, 3).join(" | "));
  await ctx.close();
}

// 2c) Die Inhaltsregeln greifen wirklich: eingeschleustes HTML führt nichts aus
{
  const { ctx, p } = await open(null);
  await p.evaluate(() => {
    document.getElementById("app").insertAdjacentHTML("beforeend", '<img id="t1" src="data:," onerror="window.__pwn=1"><div onclick="window.__pwn=2" id="t2">x</div>');
    const s = document.createElement("script"); s.textContent = "window.__pwn = 3"; document.body.appendChild(s);
    const e = document.createElement("script"); e.src = "https://example.invalid/x.js"; document.body.appendChild(e);
  });
  await p.click("#t2").catch(() => {});
  await p.waitForTimeout(400);
  check(await p.evaluate(() => window.__pwn) === undefined, "CSP: Inline-Code aus eingeschleustem HTML läuft nicht");
  check(await p.evaluate(() => window.__csp) > 0, "CSP: Verstöße werden blockiert und gemeldet");
  check(p.blocked.some((u) => u.includes("example.invalid")), "CSP: fremdes Skript wird vom Browser blockiert");
  await ctx.close();
}

await b.close(); srv.close();
console.log(fails ? `\n${fails} Prüfung(en) fehlgeschlagen` : "\nAlles in Ordnung");
process.exit(fails ? 1 : 0);
