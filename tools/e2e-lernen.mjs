// Browser-Test „Lernen lernen“: Ziel-Fenster, Einschätzung, Wiederholen in Abständen, Musterbeispiel,
// Wochenanzeige statt Serie, Tagesziel, Eltern-Tabelle, alter und kaputter Spielstand.
// Aufruf: node tools/e2e-lernen.mjs [Ordner für Screenshots]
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
  fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }), r.end(d))));
}).listen(0);
const url = `http://localhost:${srv.address().port}/`;
const key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return key(d); };

let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: shots ? 2 : 1, serviceWorkers: "block" });
await ctx.addInitScript(() => { window.__EMMA_TEST = Object.assign({ noSW: true, roundLen: 3, noFocus: true, fach: "mathe", forceGen: "runden.auf" }, JSON.parse(sessionStorage.getItem("emmaTest") || "{}")); });
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
p.on("dialog", (d) => d.accept());
const shot = async (n) => { if (shots) await p.screenshot({ path: path.join(shots, n + ".png") }); };
const setTest = (o) => p.evaluate((o) => sessionStorage.setItem("emmaTest", JSON.stringify(o)), o);
const S = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__EMMA.S)));
// Beantwortet die Aufgabe richtig (alle Aufgaben sind „Runden“: ein Zahlenfeld)
const answer = async (ok) => {
  const d = await p.$('[data-act="demoOk"]'); if (d) await d.click(); // Musterbeispiel nach einem Stufenaufstieg
  const ans = await p.evaluate(() => window.__EMMA.P.cur.t.answer);
  await p.fill('.task [data-f="v"]', ok ? ans.replace(/[ \s]/g, "") : "1");
  await p.click('[data-act="check"]');
};

await p.goto(url);
await p.evaluate(() => { window.__EMMA.S.set.theme = "hell"; window.__EMMA.save(); });
await p.reload();
await p.waitForSelector(".acts");

// 1) Wochen-Chip statt Serie
const chip = await p.textContent(".topr .chip");
check(/\d\/7/.test(chip) && !/🔥/.test(chip), "Kopfzeile zeigt die Woche statt der Serie: " + chip);
check(!(await p.$("#plan")), "kein Ziel-Fenster beim Start");

// 2) Ziel-Fenster: erscheint vor der ersten Runde, Wahl wird gespeichert
await p.click('[data-act="mix"]');
await p.waitForSelector("#plan .sheet");
await shot("20-ziel-fenster");
check((await p.$$("#plan .face")).length === 3 && (await p.$$("#plan .gchip")).length === 3, "Ziel-Fenster: 3 Gesichter, 3 Ziele");
await p.click('#plan [data-p="conf"][data-v="2"]');
await p.click('#plan [data-p="goal"][data-v="langsam"]');
check(await p.evaluate(() => document.querySelector('#plan [data-p="conf"].sel').dataset.v === "2"), "Gefühl ist gewählt");
await p.click('#plan [data-p="go"]');
await p.waitForSelector(".task");
check(!(await p.$("#plan")), "Ziel-Fenster ist weg");
check(((await p.textContent(".goalline")) || "").includes("Langsam und genau lesen"), "Ziel steht in der Aufgabe");
let s = await S();
check(s.plan.conf === 2 && s.plan.goal === "langsam" && s.plan.day === plus(0), "Plan gespeichert");

// 3) Üben: dreimal ohne Hilfe richtig; nach zwei richtigen kommt die nächste Stufe mit Musterbeispiel
await answer(true);
await p.click('[data-act="next"]');
await answer(true);
await p.click('[data-act="next"]');
await p.waitForSelector(".task.demo");
await shot("21-musterbeispiel");
check(((await p.textContent(".task.demo")) || "").includes("Lösungsweg"), "Musterbeispiel zeigt den Lösungsweg");
check(!(await p.$('[data-act="check"]')), "beim Musterbeispiel noch kein Prüfen-Knopf");
await p.click('[data-act="demoOk"]');
await p.waitForSelector('[data-act="check"]');
await answer(true);
await p.click('[data-act="next"]');

// 4) Prüfen: Einschätzung gegen Ergebnis, Hilfe fürs nächste Mal, Tipp, Verlauf
await p.waitForSelector(".end");
await shot("22-rundenende");
const calib = (await p.textContent(".calib")) || "";
check(calib.includes("100 %") && calib.includes("geht so"), "Einschätzung gegen Ergebnis: " + calib.slice(0, 80));
check(!!(await p.$(".reflect .gchip")) && !!(await p.$(".tip")), "Hilfe fürs nächste Mal und Lern-Tipp");
await p.click('.reflect [data-act="helpnext"][data-v="pruefen"]');
s = await S();
check(s.next === "pruefen", "Wahl „Mehr nachprüfen“ gespeichert");
check(s.meta.length === 1 && s.meta[0].conf === 2 && s.meta[0].pct === 100 && s.meta[0].hints === 0, "Verlauf gespeichert: " + JSON.stringify(s.meta[0]));
check(!(await p.$(".enough")), "Tagesziel noch nicht erreicht");

// 5) Zweite Runde am selben Tag: kein Ziel-Fenster mehr, keine neue Einschätzung
await p.click('[data-act="again"]');
await p.waitForSelector(".task");
check(!(await p.$("#plan")), "zweite Runde ohne Ziel-Fenster");
check(await p.evaluate(() => window.__EMMA.P.conf === 0), "zweite Runde hat keine Einschätzung");
check(((await p.textContent(".goalline")) || "").includes("Langsam"), "Ziel gilt weiter");
await p.click('[data-act="quit"]');

// 6) Wiederholen: heute nichts fällig, morgen schon
s = await S();
const rep = s.gens["runden.auf"].rep;
check(rep && rep.b === 1 && rep.due === plus(1), "Wiederholung für morgen geplant: " + JSON.stringify(rep));
await p.waitForSelector(".acts");
check(await p.evaluate(() => document.querySelector('[data-act="rep"]').disabled), "heute ist nichts fällig");
await setTest({ today: plus(1) });
await p.reload();
await p.waitForSelector(".acts");
check(!(await p.evaluate(() => document.querySelector('[data-act="rep"]').disabled)), "morgen ist die Wiederholung fällig");
check(((await p.textContent('[data-act="rep"]')) || "").includes("(1)"), "Knopf zeigt, wie viele fällig sind");
await shot("23-wiederholen");
await p.click('[data-act="rep"]');
await p.waitForSelector("#plan .sheet"); // neuer Tag, neues Ziel-Fenster
await p.click('#plan [data-p="skip"]');
await p.waitForSelector(".task");
check(((await p.textContent(".top h1")) || "").includes("Wiederholen"), "Wiederholen-Runde");
s = await S();
check(s.plan.conf === 0 && s.plan.day === plus(1), "„Heute ohne“ merkt sich den Tag");
// Fällig und richtig: nächste Stufe (nach 3 Tagen)
await answer(true);
s = await S();
const rep2 = s.gens["runden.auf"].rep;
check(rep2.b === 2 && rep2.due === plus(4), "richtig am Fälligkeitstag: Stufe 2, nächste Wiederholung in 3 Tagen: " + JSON.stringify(rep2));
// Falsch: zurück auf Stufe 0, morgen wieder
await p.click('[data-act="next"]');
await answer(false);
await p.waitForSelector(".fb.warn");
await answer(false);
await p.waitForSelector(".fb.bad");
s = await S();
check(s.gens["runden.auf"].rep.b === 0 && s.gens["runden.auf"].rep.due === plus(2), "falsch: zurück auf Stufe 0, morgen wieder");
check(s.box.length >= 1, "Fehler landet weiter in der Fehlerkiste");
await p.click('[data-act="quit"]');

// 7) Tagesziel: ruhiger Abschluss, nur einmal pro Tag, blockiert nichts
await setTest({ today: plus(1), fakeMin: 20 });
await p.reload();
await p.waitForSelector(".acts");
await p.click('[data-act="mix"]'); // Ziel-Fenster kommt nicht mehr (heute schon „ohne“)
await p.waitForSelector(".task");
for (let i = 0; i < 3; i++) { await answer(true); await p.click('[data-act="next"]'); const d = await p.$('[data-act="demoOk"]'); if (d) { await d.click(); } }
await p.waitForSelector(".end");
check(!!(await p.$(".enough")), "Tagesziel erreicht: „Das reicht für heute“");
await shot("24-das-reicht");
check(((await p.textContent('.end [data-act="home"]')) || "").includes("fertig"), "Hauptknopf: Für heute fertig");
check(!!(await p.$('.end [data-act="again"]')), "Weitermachen bleibt möglich");
await p.click('[data-act="again"]');
await p.waitForSelector(".task");
for (let i = 0; i < 3; i++) { await answer(true); await p.click('[data-act="next"]'); const d = await p.$('[data-act="demoOk"]'); if (d) { await d.click(); } }
await p.waitForSelector(".end");
check(!(await p.$(".enough")), "ruhiger Abschluss nur einmal pro Tag");

// 8) Eltern: Tagesziel, Verlauf und „Wie wir hier lernen“
await p.click('.end [data-act="home"]');
await p.click('[data-act="settings"]');
await p.waitForSelector(".settings");
check(!!(await p.$('[data-set="goalMin"]')), "Eltern: Tagesziel einstellbar");
await p.selectOption('[data-set="goalMin"]', "0");
check((await S()).set.goalMin === 0, "Tagesziel „aus“ gespeichert");
check((await p.$$(".settings table.tab tr")).length > 3 && ((await p.textContent(".settings")) || "").includes("Einschätzung und Ergebnis"), "Eltern: Tabelle Einschätzung und Ergebnis");
await p.click(".howto summary");
check(((await p.textContent(".howto")) || "").includes("Lerntypen"), "Eltern: Erklärung ohne Lerntypen");
await shot("25-eltern");

// 9) Alter Spielstand (ohne die neuen Felder) und kaputte neue Felder
await setTest({});
await p.evaluate(() => {
  window.__EMMA.skipSave(true); // sonst überschreibt das Neuladen den Spielstand gleich wieder
  const o = JSON.parse(localStorage.getItem("capy-mathe-v1"));
  for (const k of ["mins", "meta", "plan", "next"]) delete o[k];
  delete o.set.goalMin; delete o.gens["runden.auf"].rep; delete o.gens["runden.auf"].demo;
  localStorage.setItem("capy-mathe-v1", JSON.stringify(o)); localStorage.setItem("capy-mathe-v1-bak", JSON.stringify(o));
});
await p.reload();
await p.waitForSelector(".acts");
s = await S();
check(Array.isArray(s.meta) && s.plan && typeof s.mins === "object" && s.set.goalMin === 15, "alter Spielstand bekommt Standardwerte");
await p.evaluate(() => {
  window.__EMMA.skipSave(true);
  const o = JSON.parse(localStorage.getItem("capy-mathe-v1"));
  o.mins = 5; o.meta = [null, 7, { pct: "x" }, { d: "2026-01-01", conf: 1, pct: 50 }]; o.plan = "kaputt"; o.next = "gibtsnicht"; o.set.goalMin = 999; o.gens["runden.auf"].rep = "x";
  localStorage.setItem("capy-mathe-v1", JSON.stringify(o)); localStorage.setItem("capy-mathe-v1-bak", JSON.stringify(o));
});
await p.reload();
await p.waitForSelector(".acts");
s = await S();
check(typeof s.mins === "object" && s.meta.length === 1 && s.plan.day === "" && s.next === "" && s.set.goalMin === 15 && !s.gens["runden.auf"].rep, "kaputte neue Felder werden repariert");
await p.click('[data-act="mix"]');
check(!!(await p.waitForSelector("#plan .sheet", { timeout: 2000 }).catch(() => null)), "nach der Reparatur startet das Ziel-Fenster normal");

check(!errors.length, "keine Fehler in der Konsole: " + errors.join(" | "));
await b.close();
srv.close();
console.log(fails ? `${fails} Fehler` : "e2e-lernen ok");
process.exit(fails ? 1 : 0);
