// Browser-Test Musik: Reiter mit fünf Themen, jede Aufgabenart richtig/falsch, keine Wiederholungen, Probearbeit mit Note,
// alter Spielstand schaltet einmal auf Musik, Layout auf iPad hoch und Handy.
// Aufruf: node tools/e2e-musik.mjs [Ordner für Screenshots]
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.resolve("public");
const shots = process.argv[2] || null;
if (shots) fs.mkdirSync(shots, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  const f = path.join(root, q.url === "/" ? "index.html" : q.url.split("?")[0]);
  if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }), r.end(d))));
}).listen(0);
const url = `http://localhost:${srv.address().port}/`;
let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } else console.log("ok  ", m); };
const b = await chromium.launch();

async function open(size = { width: 1180, height: 820 }, test = {}, seed = null) {
  const ctx = await b.newContext({ viewport: size, hasTouch: true, serviceWorkers: "block" });
  await ctx.addInitScript(([t, seed]) => {
    window.__EMMA_TEST = Object.assign({ noSW: true, noPlan: true, roundLen: 3, noFocus: true }, t);
    if (seed && !sessionStorage.getItem("seed")) { sessionStorage.setItem("seed", "1"); localStorage.setItem("capy-mathe-v1", seed); }
  }, [test, seed ? JSON.stringify(seed) : null]);
  const p = await ctx.newPage();
  p.errors = [];
  p.on("pageerror", (e) => p.errors.push(String(e)));
  p.on("console", (m) => m.type() === "error" && p.errors.push(m.text()));
  p.on("dialog", (d) => d.accept());
  await p.goto(url);
  await p.waitForSelector(".topics, .card.neu");
  return { ctx, p };
}
const shot = async (p, n) => { if (shots) await p.screenshot({ path: path.join(shots, "musik-" + n + ".png") }); };
const solveIn = (p, sel, idx, wrong) => p.evaluate(([sel, idx, wrong]) => {
  const el = document.querySelectorAll(sel)[idx || 0], E = window.__EMMA;
  let t;
  if (el.dataset.k === "p") t = E.P.cur.t; else { const [ai, ti] = el.dataset.k.split(".").map(Number); t = E.EX.parts[ai].tasks[ti]; }
  const setv = (f, v) => { const x = el.querySelector(`[data-f="${f}"]`); x.value = v; x.dispatchEvent(new Event("input", { bubbles: true })); };
  switch (t.kind) {
    case "num": setv("v", wrong ? "0" : String(t.answer).replace(/\s/g, "")); break;
    case "text": setv("v", wrong ? "xyz" : t.answer); break;
    case "choice": el.querySelector(`.opt[data-i="${wrong ? (t.correct + 1) % t.options.length : t.correct}"]`).click(); break;
  }
  return t.gen + ":" + t.kind;
}, [sel, idx, wrong]);

// 1) Reiter Musik: fünf Themen, Termin 9.12., kein „kommt bald“ mehr
{
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "musik" });
  check(await p.locator('.fachtabs button.on[data-v="musik"]').count() === 1, "Musik ist gewählt");
  check(await p.locator(".card.neu").count() === 0, "kein Hinweis „Stoff kommt bald“ mehr");
  check(await p.locator(".tcard").count() === 5 && await p.locator(".tcard.extra").count() === 0, "5 Themen, alle auf dem Lernzettel");
  const names = (await p.locator(".tcard .tname").allTextContents()).join("|");
  check(/Orchester/.test(names) && /Notennamen/.test(names) && /Notenwerte/.test(names) && /Takt/.test(names) && /Mozart/.test(names), "Themen: Orchester, Notennamen, Notenwerte, Takt, Mozart");
  check(await p.locator(".acts").isVisible() && await p.locator('[data-act="examIntro"]').isVisible() && await p.locator(".goal").count() === 1, "Übungsknöpfe, Probearbeit und Eins-Karte sind da");
  const cd = (await p.textContent(".countdown")).trim();
  check(await p.evaluate(() => window.__EMMA.S.set.dateMusik) === "2026-12-09" && /Musik-Arbeit|geschafft/.test(cd), "Musik-Arbeit am 9.12., Countdown: " + cd);
  await shot(p, "start");
  check(p.errors.length === 0, "Start ohne Fehler " + p.errors.join("|"));
  await ctx.close();
}

// 2) Jede Aufgabenart: richtig wird erkannt, falsch landet in der Fehlerkiste
{
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "musik" });
  const gens = await p.evaluate(() => window.Aufgaben.TOPICS.filter((t) => t.fach === "musik").flatMap((t) => t.gens.map((g) => [t.id, g])));
  check(gens.length >= 28, "Aufgabenarten im Fach: " + gens.length);
  let bad = 0, merke = 0;
  for (const [topic, gen] of gens) {
    await p.evaluate(() => window.__EMMA.go("home"));
    await p.click(`[data-act="topic"][data-v="${topic}"]`);
    if ((await p.textContent(".merke")).trim().length > 60) merke++;
    await p.click(`[data-act="startGen"][data-v="${gen}"]`);
    await p.waitForSelector(".task");
    await solveIn(p, ".task");
    await p.click('[data-act="check"]').catch(() => {});
    const okk = await p.waitForSelector(".fb.ok", { timeout: 2000 }).then(() => true, () => false);
    if (!okk) { bad++; console.log("  nicht erkannt:", gen); }
    if (gen === "mu.orch.platz") await shot(p, "orchester");
    if (gen === "mu.melodie") await shot(p, "melodie");
  }
  check(bad === 0, "richtige Antworten werden bei allen Aufgabenarten erkannt");
  check(merke === gens.length, "Merkkasten mit Text in jedem Thema");
  await p.evaluate(() => window.__EMMA.go("home"));
  await p.click('[data-act="topic"][data-v="mozart"]');
  await p.click('[data-act="startGen"][data-v="mu.mozart.fakt"]');
  await p.waitForSelector(".task");
  for (let i = 0; i < 2; i++) { await solveIn(p, ".task", 0, true); await p.click('[data-act="check"]').catch(() => {}); await p.waitForTimeout(200); }
  check(await p.evaluate(() => window.__EMMA.S.box.some((b) => b.gen === "mu.mozart.fakt")), "Falsche Antwort kommt in die Fehlerkiste");
  check(p.errors.length === 0, "Aufgaben ohne Fehler " + p.errors.join("|"));
  await ctx.close();
}

// 3) Keine Wiederholungen in einer Runde
for (const gen of ["mu.mozart.fakt", "mu.note", "mu.begriff"]) {
  const topic = { "mu.mozart.fakt": "mozart", "mu.note": "noten", "mu.begriff": "takt" }[gen];
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "musik", roundLen: 8 });
  await p.click(`[data-act="topic"][data-v="${topic}"]`);
  await p.click(`[data-act="startGen"][data-v="${gen}"]`);
  const qs = [];
  for (let i = 0; i < 8; i++) {
    await p.waitForSelector(".task");
    qs.push(await p.evaluate(() => window.__EMMA.P.cur.t.q + "|" + window.__EMMA.P.cur.t.answer));
    await solveIn(p, ".task");
    await p.click('[data-act="check"]');
    await p.waitForSelector(".fb.ok");
    await p.click('[data-act="next"]');
  }
  check(new Set(qs).size === 8, `${gen}: 8 verschiedene Fragen in einer Runde (${new Set(qs).size})`);
  await ctx.close();
}

// 4) Probearbeit Musik: alles richtig = Note 1, leer = Note 6
{
  const { ctx, p } = await open({ width: 1180, height: 820 }, { fach: "musik" });
  await p.click('[data-act="examIntro"]');
  const intro = await p.textContent(".exami");
  check(/Orchester/.test(intro) && /Mozart/.test(intro) && /Violinschlüssel/.test(intro) && !/Überschlag/.test(intro), "Probearbeit-Einleitung nennt die Musik-Themen (ohne Mathe-Hinweis)");
  await p.click('[data-act="examStart"]');
  await p.waitForSelector(".etask");
  const nParts = await p.locator(".apart").count(), nTasks = await p.locator(".etask").count();
  check(nParts === 5 && nTasks >= 25, `Probearbeit: ${nParts} Aufgabengruppen, ${nTasks} Aufgaben`);
  await shot(p, "probearbeit");
  for (let i = 0; i < nTasks; i++) await solveIn(p, ".etask", i);
  await p.click('[data-act="examSubmit"]');
  await p.waitForSelector(".note-big");
  const note = (await p.textContent(".note-big b")).trim(), pct = await p.evaluate(() => window.__EMMA.S.exams[0].pct);
  check(note === "1" && pct === 100, `Alles richtig: Note ${note}, ${pct} %`);
  const res = await p.textContent(".result");
  check(/Orchester/.test(res) && /Mozart/.test(res), "Auswertung nach Themen");
  await p.click('[data-act="home"]');
  check(/100 %/.test(await p.textContent(".goal")), "Eins-Karte zeigt die beste Probearbeit");
  await p.click('[data-act="examIntro"]'); await p.click('[data-act="examStart"]');
  await p.waitForSelector(".etask");
  await p.click('[data-act="examSubmit"]');
  await p.waitForSelector(".note-big");
  check((await p.textContent(".note-big b")).trim() === "6", "Nichts abgegeben: Note 6");
  check(await p.evaluate(() => window.__EMMA.S.exams.length === 2 && window.__EMMA.S.exams.every((e) => e.fach === "musik")), "Probearbeiten sind als Musik gemerkt");
  // Ergebnis-Ansicht einer alten Musik-Probearbeit (nach Neuladen) öffnet
  await p.reload(); await p.waitForSelector(".topics");
  await p.evaluate(() => window.__EMMA.go("examResult", { idx: 0 }));
  await p.waitForSelector(".note-big");
  check((await p.textContent(".note-big b")).trim() === "1", "Gespeicherte Musik-Probearbeit lässt sich wieder öffnen");
  await p.evaluate(() => window.__EMMA.go("home"));
  await p.click('.fachtabs button[data-v="bio"]');
  check(!/100 %/.test(await p.textContent(".goal")), "Musik-Probearbeit zählt nicht für Biologie");
  check(p.errors.length === 0, "Probearbeit ohne Fehler " + p.errors.join("|"));
  await ctx.close();
}

// 5) Spielstand aus Version 16 (Biologie gewählt): schaltet einmal auf Musik, alles andere bleibt
{
  const old = { v: 1, xp: 1234, fach: "bio", scene: "onsenschnee", wear: ["bommel"], stickers: ["start"], box: [{ gen: "bio.typ", lvl: 1, seed: 4, st: 0, n: 1, t: 1 }], exams: [{ d: 1, fach: "bio", pct: 91, txt: "1-", got: 40, max: 44, seed: 5, per: [], byTopic: {}, wrong: [] }], gens: { "bio.typ": { lvl: 2, st: 1, ok: 5, n: 6 } }, days: {}, flags: { winter1: true, xpBase: 700, bio1: true, bioDate: true, fach2: true, fach3: true }, set: { season: "winter", date: "2026-12-21", dateNw: "2026-11-23", dateBio: "2026-12-04", dateMusik: "2026-12-09", examMin: 45, key: [92, 80, 65, 50, 25], theme: "auto" }, stats: { tasks: 300, ok: 250, help: 9 }, lastBackup: Date.now() };
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: "block" });
  await ctx.addInitScript((seed) => {
    window.__EMMA_TEST = { noSW: true, noPlan: true, noFocus: true };
    if (!sessionStorage.getItem("seed")) { sessionStorage.setItem("seed", "1"); localStorage.setItem("capy-mathe-v1", seed); }
  }, JSON.stringify(old));
  const p = await ctx.newPage(); p.errors = [];
  p.on("pageerror", (e) => p.errors.push(String(e)));
  await p.goto(url); await p.waitForSelector(".topics");
  const st = await p.evaluate(() => JSON.parse(JSON.stringify(window.__EMMA.S)));
  check(st.fach === "musik" && st.flags.musik1 === true, "Alter Stand: Musik ist vorgewählt");
  check(st.xp === 1234 && st.stats.tasks === 300 && st.exams.length === 1 && st.box.length === 1 && st.gens["bio.typ"].lvl === 2 && st.wear[0] === "bommel" && st.set.dateMusik === "2026-12-09" && st.set.dateBio === "2026-12-04", "Punkte, Fehlerkiste, Probearbeit, Fortschritt, Outfit und Termine bleiben");
  await p.click('.fachtabs button[data-v="bio"]');
  await p.reload(); await p.waitForSelector(".topics");
  check(await p.evaluate(() => window.__EMMA.S.fach) === "bio", "Umschalten auf Musik wird nur einmal erzwungen");
  check(p.errors.length === 0, "ohne Fehler " + p.errors.join("|"));
  await ctx.close();
}

// 6) Layout: iPad hoch und Handy, Zeichnungen passen
for (const [name, size] of [["iPad hoch", { width: 820, height: 1180 }], ["Handy", { width: 390, height: 844 }]]) {
  for (const [topic, gen] of [["orchester", "mu.orch.platz"], ["noten", "mu.melodie"], ["takt", "mu.takt.strich"], ["werte", "mu.pause.name"]]) {
    const { ctx, p } = await open(size, { fach: "musik", forceGen: gen });
    if (gen === "mu.orch.platz") check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: Start ohne seitliches Scrollen`);
    await p.click(`[data-act="topic"][data-v="${topic}"]`);
    await p.click(`[data-act="startGen"][data-v="${gen}"]`);
    await p.waitForSelector(".task svg.musfig");
    const box = await p.locator(".task svg.musfig").first().boundingBox();
    check(box && box.width >= 140 && box.x >= 0 && box.x + box.width <= size.width, `${name}: Zeichnung ${gen} sichtbar (${Math.round(box ? box.width : 0)} px)`);
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: ${gen} ohne seitliches Scrollen`);
    if (name === "Handy" && gen === "mu.melodie") await shot(p, "handy");
    await ctx.close();
  }
}

await b.close(); srv.close();
console.log(fails ? `${fails} Fehler` : "alle Musik-Tests ok");
process.exit(fails ? 1 : 0);
