// Browser-Test Fächer Musik und Mathe: Musik ist angelegt (Termin 9.12., Inhalt kommt), der alte Mathe-Stoff steht im Archiv,
// neue Termine (Mathe-LZK 21.12., Musik 9.12.) werden einmal gesetzt und bleiben danach änderbar.
// Aufruf: node tools/e2e-faecher.mjs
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
let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } else console.log("ok  ", m); };
const b = await chromium.launch();
async function open(size, test, seed) {
  const ctx = await b.newContext({ viewport: size || { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block" });
  await ctx.addInitScript(([t, seed]) => {
    window.__EMMA_TEST = Object.assign({ noSW: true, noPlan: true, noFocus: true }, t);
    if (seed && !sessionStorage.getItem("seed")) { sessionStorage.setItem("seed", "1"); localStorage.setItem("capy-mathe-v1", JSON.stringify(seed)); }
  }, [test || {}, seed || null]);
  const p = await ctx.newPage(); p.errors = [];
  p.on("pageerror", (e) => p.errors.push(String(e)));
  await p.goto(url); await p.waitForSelector(".topics, .card.neu");
  return { ctx, p };
}
const S = (p) => p.evaluate(() => JSON.parse(JSON.stringify(window.__EMMA.S)));

// 1) Musik: angelegt, ohne Inhalt, mit Termin
{
  const { ctx, p } = await open();
  check(await p.locator(".fachtabs button").count() === 4 && await p.locator('.fachtabs button[data-v="musik"]').count() === 1, "Reiter Musik ist da (vier Fächer)");
  await p.click('.fachtabs button[data-v="musik"]');
  check(/Musik-Arbeit|geschafft/.test(await p.textContent(".countdown")), "Musik: Countdown nennt die Musik-Arbeit (oder, nach dem Termin, „geschafft“): " + (await p.textContent(".countdown")).trim());
  check((await S(p)).set.dateMusik === "2026-12-09", "Musik-Termin ist der 9.12.");
  check(/kommt bald/.test(await p.textContent(".card.neu")) && /9\.12\./.test(await p.textContent(".card.neu")), "Musik: Hinweis, dass der Stoff bald kommt");
  check(await p.locator(".acts").isVisible() === false && await p.locator(".topics").isVisible() === false && await p.locator(".goal").count() === 0, "Musik: keine leeren Knöpfe, Themen oder Eins-Karte");
  check(await p.locator(".foot").isVisible(), "Orte & Outfits und Einstellungen bleiben erreichbar");
  await p.reload(); await p.waitForSelector(".card.neu");
  check(await p.locator('.fachtabs button.on[data-v="musik"]').count() === 1, "Musik bleibt nach dem Neuladen gewählt");
  check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Musik: kein seitliches Scrollen auf dem Handy");
  check(p.errors.length === 0, "Musik ohne Fehler " + p.errors.join("|"));
  await ctx.close();
}

// 2) Mathe: Archiv, Termine
{
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "mathe" });
  const cdM = await p.textContent(".countdown");
  check((/Mathe-LZK/.test(cdM) && /Tage|Morgen|Heute/.test(cdM)) || /geschafft/.test(cdM), "Mathe: Countdown nennt die Mathe-LZK (oder, nach dem Termin, „geschafft“): " + (await p.textContent(".countdown")).trim());
  const st = await S(p);
  check(st.set.date === "2026-12-21" && st.set.dateLzk === undefined && st.set.dateMusik === "2026-12-09", "Mathe-LZK 21.12. (kein zweiter Termin), Musik 9.12.");
  check(/Archiv/.test(await p.textContent(".sec")) && /21\.12\./.test(await p.textContent(".card.neu")) && !/9\.12\./.test(await p.textContent(".card.neu")), "Mathe: Archiv-Überschrift und Hinweis auf neue Themen zur LZK am 21.12.");
  check(await p.locator(".tcard").count() === 13 && await p.locator(".tcard").first().isVisible(), "Alter Mathe-Stoff (13 Themen) bleibt im Archiv zum Üben");
  check(await p.locator('[data-act="examIntro"]').isVisible() && await p.locator('[data-act="mix"]').isVisible(), "Mathe: Probearbeit und gemischte Runde gehen weiter");
  // Einstellungen: Termine änderbar, auch leer
  await p.click('[data-act="settings"]'); await p.waitForSelector(".settings");
  check(await p.locator('[data-set="dateLzk"]').count() === 0, "Einstellungen: kein zweiter Mathe-Termin mehr");
  await p.fill('[data-set="date"]', ""); await p.dispatchEvent('[data-set="date"]', "change");
  await p.fill('[data-set="dateMusik"]', "2026-12-10"); await p.dispatchEvent('[data-set="dateMusik"]', "change");
  const s2 = await S(p);
  check(s2.set.dateMusik === "2026-12-10" && s2.set.date !== "", "Musik-Termin änderbar; Mathe-Termin lässt sich nicht leeren, bleibt 21.12.");
  await p.fill('[data-set="date"]', "2026-12-22"); await p.dispatchEvent('[data-set="date"]', "change");
  await p.reload(); await p.waitForSelector(".tcard");
  const s3 = await S(p);
  check(s3.set.date === "2026-12-22" && s3.set.dateMusik === "2026-12-10", "Geänderte Termine bleiben nach dem Neuladen (Vorgabe wird nicht wieder gesetzt)");
  check(p.errors.length === 0, "Mathe ohne Fehler " + p.errors.join("|"));
  await ctx.close();
}

// 3) Alter Spielstand: Mathe-Termin vom 9.11. wird auf den 9.12. gesetzt, Punkte und Mathe-Fortschritt bleiben
{
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "mathe" }, { v: 1, xp: 900, fach: "mathe", scene: "onsenschnee", wear: ["bommel"], stickers: ["start"], box: [], exams: [{ d: 1, fach: "mathe", pct: 80, txt: "2", got: 40, max: 50, seed: 3, per: [], byTopic: [], wrong: [] }], gens: { "zahl.runden": { lvl: 2, st: 1, ok: 5, n: 6 } }, days: {}, flags: { winter1: true, xpBase: 900, bio1: true, bioDate: true }, set: { date: "2026-11-09", dateNw: "2026-11-23", dateBio: "2026-12-04", season: "winter", snow: true, examMin: 45, key: [92, 80, 65, 50, 25], theme: "auto" }, stats: { tasks: 60, ok: 50, help: 3 } });
  const st = await S(p);
  check(st.set.date === "2026-12-21" && st.set.dateLzk === undefined && st.set.dateMusik === "2026-12-09" && st.flags.fach2 === true && st.flags.fach3 === true, "Alter Stand: Mathe-LZK 21.12., Musik 9.12.");
  check(st.xp === 900 && st.stats.tasks === 60 && st.exams.length === 1 && Object.keys(st.gens).length === 1, "Punkte, Probearbeit und Mathe-Fortschritt bleiben");
  await ctx.close();
}
// Stand aus Version 13 (Mathe versehentlich am 9.12. mit eigenem LZK-Termin): wird auf den 21.12. korrigiert
{
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "mathe" }, { v: 1, xp: 50, fach: "mathe", scene: "onsenschnee", wear: [], stickers: [], box: [], exams: [], gens: {}, days: {}, flags: { winter1: true, xpBase: 50, bio1: true, bioDate: true, fach2: true }, set: { date: "2026-12-09", dateLzk: "2026-12-21", dateMusik: "2026-12-09", season: "winter", snow: true, examMin: 45, key: [92, 80, 65, 50, 25], theme: "auto" }, stats: { tasks: 0, ok: 0, help: 0 } });
  const st = await S(p);
  check(st.set.date === "2026-12-21" && st.set.dateLzk === undefined && st.set.dateMusik === "2026-12-09", "Stand aus Version 13: Mathe auf den 21.12. korrigiert, Musik bleibt 9.12.");
  await ctx.close();
}
// Alter Stand mit selbst gesetztem Mathe-Termin: bleibt
{
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "mathe" }, { v: 1, xp: 10, fach: "mathe", scene: "onsenschnee", wear: [], stickers: [], box: [], exams: [], gens: {}, days: {}, flags: { winter1: true, xpBase: 10, bio1: true, bioDate: true }, set: { date: "2027-01-15", season: "winter", snow: true, examMin: 45, key: [92, 80, 65, 50, 25], theme: "auto" }, stats: { tasks: 0, ok: 0, help: 0 } });
  check((await S(p)).set.date === "2027-01-15", "Ein selbst gesetzter Mathe-Termin bleibt erhalten");
  await ctx.close();
}

await b.close(); srv.close();
console.log(fails ? `${fails} Fehler` : "alle Fächer-Tests ok");
process.exit(fails ? 1 : 0);
