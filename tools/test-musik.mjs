// Prüft den Bereich Musik: richtige Antwort wird angenommen, falsche nicht, Notennamen und Schläge werden unabhängig nachgerechnet,
// die Zeichnungen (Notenzeile, Notenwerte, Pausen, Orchester) stimmen, und die Aufgaben wiederholen sich nicht zu schnell.
// Aufruf: node tools/test-musik.mjs [Anzahl Zufallswerte je Generator und Stufe]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const A = req("../public/aufgaben.js");
const M = req("../public/musik.js");
const COUNT = Number(process.argv[2] || 150);
let n = 0;
const ok = (c, m) => { n++; assert.ok(c, m); };

// ---- Notennamen: unabhängig nachgerechnet ----
// Stufe 0 = e1 auf der untersten Linie; jede Stufe ist ein Ton weiter in der Reihe c d e f g a h.
const REIHE = ["c", "d", "e", "f", "g", "a", "h"];
const name = (p) => REIHE[(((p + 2) % 7) + 7) % 7];
for (let p = -2; p <= 10; p++) ok(M.nameOf(p) === name(p), `Stufe ${p} heißt ${name(p)}`);
ok([0, 2, 4, 6, 8].map(M.nameOf).join("") === "eghdf" && M.LINIEN.join("") === "eghdf", "Linien von unten: e g h d f");
ok([1, 3, 5, 7].map(M.nameOf).join("") === "face" && M.RAEUME.join("") === "face", "Zwischenräume von unten: f a c e");
ok(M.nameOf(-2) === "c" && M.nameOf(-1) === "d" && M.nameOf(9) === "g" && M.nameOf(10) === "a", "c1 und a2 auf Hilfslinien, d1 darunter, g2 darüber");
ok(M.TONE[-2][1] === "c1" && M.TONE[5][1] === "c2" && M.TONE[10][1] === "a2", "Oktavlagen c1, c2, a2");
ok(!M.LETTERS.includes("b") && M.LETTERS.includes("h"), "Im Deutschen h statt b");
// Melodien wie auf dem Blatt „Erste Stücke“ (Buchstabenfolge unabhängig abgeschrieben)
const MEL = {
  "Meine Tante": "e e f f g f e d c c",
  "Spiel die Melodie": "d d e f g a a g f e",
  "Ist der Teller leer": "c d e f d d e f g e",
  Novembermorgen: "a a a a h h h h c h a g a a a",
  "Gleich und gleich": "c c h a g g g g f e d c c",
};
ok(M.MELODIEN.length === 5, "fünf Melodien");
for (const [t, ps] of M.MELODIEN) ok(ps.map(M.nameOf).join(" ") === MEL[t], "Melodie stimmt: " + t);

// ---- Zeichnung der Notenzeile: Notenkopf und Hilfslinien an der richtigen Stelle ----
for (let p = -2; p <= 10; p++) {
  const svg = M.staffSvg([p]);
  const cy = Number((svg.match(/<ellipse cx="[\d.]+" cy="([\d.]+)"/) || [])[1]);
  ok(cy === 80 - p * 5, `Notenkopf Stufe ${p} bei y=${80 - p * 5} (ist ${cy})`);
  const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  const ledger = lines.filter(([x1, y1, x2, y2]) => y1 === y2 && x2 - x1 === 20);
  ok(ledger.length === (p === -2 || p === 10 ? 1 : 0), `Hilfslinie nur bei c1 und a2 (Stufe ${p}: ${ledger.length})`);
  if (ledger.length) ok(ledger[0][1] === cy, "Hilfslinie geht durch den Notenkopf");
  ok(lines.filter(([x1, y1, x2, y2]) => y1 === y2 && x2 - x1 > 40).length === 5, "fünf Notenlinien");
}
ok([...M.staffSvg([0, 1, 2], { hl: 1 }).matchAll(/<ellipse[^>]*stroke="([^"]+)"/g)].map((m) => m[1]).join(",") === "#3b2f2a,#e0364d,#3b2f2a", "nur die zweite Note ist rot markiert");

// ---- Notenwerte und Pausen ----
ok(M.WERTE.map((w) => w[2]).join(",") === "4,2,1,0.5", "Ganze 4, Halbe 2, Viertel 1, Achtel ½ Schlag");
ok(M.valueSvg("ganze", false).indexOf("<line x1=\"53.8\"") < 0 && /<line x1="62.8"/.test(M.valueSvg("halbe", false)), "Ganze Note ohne Hals, Halbe mit Hals");
ok(/fill="#fffdf8" stroke/.test(M.valueSvg("halbe", false)) && !/fill="#fffdf8" stroke/.test(M.valueSvg("viertel", false)), "Halbe hohl, Viertel ausgefüllt");
ok(/<path/.test(M.valueSvg("achtel", false)) && !/<path/.test(M.valueSvg("viertel", false)), "Achtelnote mit Fähnchen");
// Ganze Pause hängt unter der 4. Linie (y=50), Halbe Pause sitzt auf der Mittellinie (y=60)
ok(/<rect x="[\d.]+" y="50" width="14" height="6"/.test(M.valueSvg("ganze", true)), "Ganze Pause hängt unter der Linie");
ok(/<rect x="[\d.]+" y="54" width="14" height="6"/.test(M.valueSvg("halbe", true)), "Halbe Pause sitzt auf der Linie");
// Schläge einer Rhythmus-Zeichnung aus dem Bild zurückgelesen: Ganze (hohl, ohne Hals) 4, Halbe (hohl) 2, Viertel 1, Achtel ½
function beatsOf(svg) {
  const heads = [...svg.matchAll(/<ellipse cx="([\d.]+)" cy="[\d.]+" rx="6.4" ry="4.6" transform="[^"]+" fill="([^"]+)"/g)].map((m) => [Number(m[1]), m[2] !== "#fffdf8"]);
  const stems = new Set([...svg.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="[\d.]+" y2="[\d.]+" stroke="#3b2f2a" stroke-width="1.6"/g)].map((m) => Math.round(Number(m[1]) - 5.8)));
  const flags = new Set([...svg.matchAll(/<path d="M([\d.]+) [\d.]+ C/g)].map((m) => Math.round(Number(m[1]) - 5.8)));
  const beams = [...svg.matchAll(/<path d="M([\d.]+) [\d.]+ L/g)].map((m) => Math.round(Number(m[1]) - 5));
  let sum = 0;
  for (const [x, filled] of heads) {
    const xr = Math.round(x);
    if (!filled) sum += stems.has(xr) ? 2 : 4;
    else if (flags.has(xr) || beams.includes(xr) || beams.includes(xr - 22)) sum += 0.5;
    else sum += 1;
  }
  return sum;
}
ok(beatsOf(M.rhythmSvg([4])) === 4 && beatsOf(M.rhythmSvg([2, 1, 0.5, 0.5])) === 4 && beatsOf(M.rhythmSvg([1, 1, 1])) === 3, "Schläge aus der Zeichnung zurückgelesen");

// ---- Orchester ----
ok(M.GRUPPEN.join(",") === "Streicher,Holzbläser,Blechbläser,Schlagwerk", "vier Instrumentengruppen");
for (const g of M.GRUPPEN) ok(M.INSTR.filter((x) => x[1] === g).length >= 4, "mindestens 4 Instrumente: " + g);
const inGr = (i, g) => M.INSTR.some(([n, gr]) => gr === g && n.startsWith(i));
ok(inGr("Violine", "Streicher") && inGr("Bratsche", "Streicher") && inGr("Violoncello", "Streicher") && inGr("Kontrabass", "Streicher"), "Streicher: Violine, Bratsche, Cello, Kontrabass");
ok(inGr("Querflöte", "Holzbläser") && inGr("Oboe", "Holzbläser") && inGr("Klarinette", "Holzbläser") && inGr("Fagott", "Holzbläser"), "Holzbläser: Flöte, Oboe, Klarinette, Fagott");
ok(inGr("Trompete", "Blechbläser") && inGr("Horn", "Blechbläser") && inGr("Posaune", "Blechbläser") && inGr("Tuba", "Blechbläser"), "Blechbläser: Trompete, Horn, Posaune, Tuba");
ok(inGr("Pauke", "Schlagwerk") && inGr("Becken", "Schlagwerk") && inGr("Triangel", "Schlagwerk"), "Schlagwerk: Pauken, Becken, Triangel");
const accAll = M.INSTR.flatMap(([, g, acc]) => acc.map((a) => [M.norm(a), g]));
ok(accAll.every(([a, g]) => accAll.filter(([b]) => b === a).every(([, h]) => h === g)), "jeder Instrumentenname gehört zu genau einer Gruppe");
for (const k of ["streicher", "holz", "blech", "schlag"]) {
  const svg = M.orchesterSvg(k), hl = [...svg.matchAll(/fill="#ffd6dc"[^>]*data-gruppe="([a-z]+)"/g)].map((m) => m[1]);
  ok(hl.length >= 1 && hl.every((g) => g === k), "Orchester-Bild markiert nur " + k);
}
// Aufstellung wie auf dem Arbeitsblatt, je Gruppe aus der Zeichnung zurückgelesen:
// Streicher vorne links und rechts, Holzbläser in der Mitte direkt vor dem Dirigenten, dahinter Blech, ganz hinten Schlagwerk
const segs = (k) => [...M.orchesterSvg(null).matchAll(/<path d="([^"]+)"[^>]*data-gruppe="([a-z]+)"/g)].filter((m) => m[2] === k).map((m) => {
  const n = m[1].match(/-?\d+(\.\d+)?/g).map(Number); // M x1 y1 A r1 r1 0 b 0 x2 y2 L x3 y3 A r0 r0 0 b 1 x4 y4
  return { r0: n[11], r1: n[2], pts: [[n[0], n[1]], [n[7], n[8]], [n[9], n[10]], [n[16], n[17]]] };
});
const rmin = (k) => Math.min(...segs(k).map((g) => g.r0)), xs = (k) => segs(k).flatMap((g) => g.pts.map((p) => p[0]));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
ok(segs("streicher").length >= 2 && Math.min(...xs("streicher")) < 125 && Math.max(...xs("streicher")) > 380 && rmin("streicher") === 40, "Streicher vorne links und rechts");
ok(rmin("holz") < 100 && Math.abs(mean(xs("holz")) - 250) < 5 && Math.min(...xs("holz")) > 150 && Math.max(...xs("holz")) < 350, "Holzbläser in der Mitte, direkt vor dem Dirigenten");
ok(rmin("holz") < rmin("blech") && rmin("blech") < rmin("schlag") && rmin("schlag") >= Math.max(...["holz", "blech"].map((k) => Math.max(...segs(k).map((g) => g.r1)))), "von vorne nach hinten: Holz, Blech, Schlagwerk ganz hinten");
// keine zwei Flächen überdecken sich (Winkelbereich und Radius)
const flat = ["streicher", "holz", "blech", "schlag"].flatMap((k) => segs(k).map((g) => ({ k, r0: g.r0, r1: g.r1, a: g.pts.map(([x, y]) => (Math.atan2(262 - y, x - 250) * 180) / Math.PI) })));
const span = (g) => [Math.min(...g.a), Math.max(...g.a)];
ok(flat.every((g, i) => flat.every((h, j) => j <= i || g.r1 <= h.r0 || h.r1 <= g.r0 || span(g)[1] <= span(h)[0] + 0.5 || span(h)[1] <= span(g)[0] + 0.5)), "Orchester-Flächen überdecken sich nicht");
ok(M.NOTEN_FAKTEN.some(([, a]) => a === "Eine Giraffe hat Durchfall.") && /Durchfall/.test(M.MERKE.noten), "Merksatz wie auf dem Blatt: Eine Giraffe hat Durchfall");

// ---- Wahr/Falsch ausgewogen, Antworten verschieden ----
for (const [nm, list] of [["Noten", M.NOTEN_STIMMT], ["Werte", M.WERT_STIMMT], ["Takt", M.TAKT_STIMMT], ["Orchester", M.ORCH_STIMMT], ["Mozart", M.MOZART_STIMMT]]) {
  const t = list.filter((x) => x[1]).length;
  ok(list.length >= 12 && t / list.length >= 0.35 && t / list.length <= 0.65, `Wahr/Falsch ausgewogen (${nm}: ${t} von ${list.length})`);
  ok(new Set(list.map((x) => x[0])).size === list.length, "keine doppelte Aussage: " + nm);
}
for (const [q, right, wrong] of [].concat(M.NOTEN_FAKTEN, M.WERT_FAKTEN, M.TAKT_FAKTEN, M.ORCH_FAKTEN, M.MOZART_FAKTEN)) ok(wrong.length >= 3 && !wrong.includes(right) && new Set([right, ...wrong]).size === wrong.length + 1, "Antworten verschieden: " + q);

// ---- Mozart: Zahlen passen zusammen ----
const Z = Object.fromEntries(M.MOZART_ZAHLEN.map(([q, a]) => [q, a]));
ok(Z["In welchem Jahr starb Mozart?"] - Z["In welchem Jahr wurde Mozart geboren?"] === Z["Wie alt wurde Mozart (in Jahren)?"], "1791 − 1756 = 35 (geboren im Januar, gestorben im Dezember)");
ok(Z["Wie viele Kinder bekamen Mozarts Eltern?"] - 2 === Z["Wie viele Geschwister von Wolfgang Amadeus sind gestorben?"], "7 Kinder, 2 überleben, 5 gestorben");
ok(M.MOZART_FAKTEN.some(([q, r]) => /geboren/.test(q) && r === "am 27. Januar 1756") && M.MOZART_FAKTEN.some(([q, r]) => /Stadt.*geboren/.test(q) && r === "Salzburg"), "geboren am 27.1.1756 in Salzburg");
ok(M.MOZART_FAKTEN.some(([, r]) => r === "am 5. Dezember 1791"), "gestorben am 5.12.1791");

// ---- Alle Aufgaben: lösbar, falsche Antwort nicht, Hinweise vorhanden ----
const ids = Object.keys(A.G).filter((k) => k.startsWith("mu."));
ok(ids.length >= 28, "Aufgabenarten Musik: " + ids.length);
for (const id of ids) for (const lvl of A.G[id].lvls) for (let i = 1; i <= COUNT; i++) {
  const seed = i * 7919 + lvl, t = A.make(id, lvl, seed), where = `${id} Stufe ${lvl} seed ${seed}`;
  ok(t.q && t.hints.length >= 1 && t.solution && t.pts >= 1, "vollständig: " + where);
  ok(!/undefined|NaN/.test(t.q + t.solution + t.hints.join("")), "kein undefined/NaN: " + where);
  if (t.kind === "choice") {
    ok(new Set(t.options).size === t.options.length && t.options.length >= 2, "Antworten verschieden: " + where);
    ok(t.options.filter((_, k) => t.check(k).ok).length === 1, "genau eine richtige Antwort: " + where);
  } else {
    ok(t.check(t.answer).ok, "Lösung wird angenommen: " + where + " " + t.answer);
    ok(!t.check("xyz").ok && !t.check("").ok, "Unsinn wird abgelehnt: " + where);
    if (t.kind === "num") ok(!t.check(String(Number(t.answer) + 1)).ok, "Nachbarwert wird abgelehnt: " + where);
  }
  ok(JSON.stringify(A.make(id, lvl, seed).q) === JSON.stringify(t.q), "reproduzierbar: " + where);
  // Notennamen: die Antwort ist der Name der (roten) Note, unabhängig nachgerechnet
  if (id === "mu.note" || id === "mu.note.rot") {
    const svg = t.q, ys = [...svg.matchAll(/<ellipse cx="[\d.]+" cy="([\d.]+)"[^>]*stroke="(#[0-9a-f]+)"/g)].map((m) => [Number(m[1]), m[2]]);
    const y = (ys.find((x) => x[1] === "#e0364d") || ys[0])[0];
    ok(M.norm(t.answer) === name((80 - y) / 5), "Notenname aus der Zeichnung: " + where);
  }
  if (id === "mu.melodie") {
    const ys = [...t.q.matchAll(/<ellipse cx="[\d.]+" cy="([\d.]+)"/g)].map((m) => Number(m[1]));
    ok(t.answer === ys.map((y) => name((80 - y) / 5)).join(" "), "Melodie aus der Zeichnung: " + where);
  }
  if (id === "mu.wert.rechnen") ok(beatsOf(t.q) === t.ans, `Schläge aus der Zeichnung = ${t.ans}: ` + where);
  if (id === "mu.takt.strich") {
    const sig = Number((t.q.match(/font-weight="700" fill="#3b2f2a">(\d)</) || [])[1]);
    const terms = t.solution.split(":")[1].split("=")[0].split("+").map((x) => (x.trim() === "½" ? 0.5 : Number(x)));
    ok(terms.reduce((a, b) => a + b, 0) === sig && terms.length === t.ans, "erster Takt ist voll: " + where);
  }
  if (id === "mu.takt.art") {
    const sum = beatsOf(t.q), takte = lvl === 1 ? 1 : 2;
    ok(/^(2|3|4)\/4-Takt$/.test(t.answer) && sum === takte * Number(t.answer[0]), "Taktart passt zu den Schlägen: " + where);
  }
}
ok(!A.make("mu.note", 2, 3).check("b").ok || A.make("mu.note", 2, 3).answer === "b", "„b“ ist kein deutscher Notenname");
// Steckbrief und Instrumente: Varianten werden angenommen
const findT = (id, lvl, pred) => { for (let i = 1; i < 3000; i++) { const t = A.make(id, lvl, i); if (pred(t)) return t; } return null; };
const tv = findT("mu.mozart.steckbrief", 2, (t) => /Freund/.test(t.q));
ok(tv && tv.check("Haydn").ok && tv.check("Joseph Haydn").ok && !tv.check("Beethoven").ok, "Steckbrief: Haydn oder Joseph Haydn");
const tl = findT("mu.mozart.steckbrief", 3, (t) => /Land/.test(t.q));
ok(tl && ["Frankreich", "niederlande", "Holland", "England", "Belgien", "Italien", "oesterreich"].every((a) => tl.check(a).ok) && !tl.check("Spanien").ok && /England/.test(tl.solution), "Probe: ein Land, in das Mozart reiste");
const tw = findT("mu.mozart.steckbrief", 3, (t) => /Werk/.test(t.q));
ok(tw && ["Requiem", "Zauberflöte", "Eine kleine Nachtmusik", "kleine nachtmusik"].every((a) => tw.check(a).ok) && !tw.check("Mondscheinsonate").ok, "Probe: ein Werk von Mozart");
const th = findT("mu.mozart.steckbrief", 3, (t) => /Haus/.test(t.q));
ok(th && th.check("Geburtshaus").ok && th.check("Mozarts Geburtshaus").ok && !th.check("Wohnhaus").ok && /Salzburg/.test(th.solution), "Probe: Kennst du das Haus? (Geburtshaus)");
const tk = findT("mu.mozart.fakt", 2, (t) => /Heimreise/.test(t.q));
ok(tk && tk.answer === "Typhus und später noch Pocken", "Heimreise: Typhus und später noch Pocken");
const ti = findT("mu.orch.instr", 3, (t) => /Holzbläser/.test(t.q));
ok(ti && ti.check("Fagott").ok && ti.check("Klarinette").ok && ti.check("floete").ok && !ti.check("Trompete").ok, "Instrument der Holzbläser frei eingeben");
const tn = findT("mu.note", 3, (t) => t.answer === "c");
ok(tn && tn.check("c").ok && tn.check("C").ok && (tn.check("c1").ok || tn.check("c2").ok) && !tn.check("d").ok, "Notenname mit oder ohne Oktave");
const tb = findT("mu.begriff", 3, (t) => t.answer === "Rhythmus");
ok(tb && tb.check("rhythmus").ok && !tb.check("Takt").ok, "Rhythmus ist nicht Takt");

// ---- Abwechslung: genug verschiedene Fragen je Aufgabenart ----
const KLEIN = { "mu.wert.name": 4, "mu.pause.name": 4, "mu.orch.platz": 4 }; // nur vier Dinge zum Erkennen
for (const id of ids) {
  const q = new Set(); for (let i = 1; i <= 300; i++) { const t = A.make(id, 2, i); q.add(t.q + "|" + t.answer); } // wie die App (Frage und Antwort)
  ok(q.size >= (KLEIN[id] || 8), `genug verschiedene Fragen: ${id} (${q.size})`);
}
const topics = A.TOPICS.filter((t) => t.fach === "musik");
for (const t of topics) {
  const q = new Set(); for (const id of t.gens) for (const l of [1, 2, 3]) for (let i = 1; i <= 60; i++) { const x = A.make(id, l, i); q.add(x.q + "|" + x.answer); }
  ok(q.size >= 40, `Thema ${t.name}: ${q.size} verschiedene Fragen`);
}

// ---- Probearbeit ----
for (let seed = 1; seed <= 60; seed++) {
  const parts = M.probearbeit(seed);
  ok(parts.length === 5 && parts.every((p) => p.tasks.length >= 5), "fünf Aufgabengruppen");
  ok(parts.map((p) => p.title).join("|") === "Das Orchester|Notennamen|Notenwerte und Pausen|Puls, Takt und Rhythmus|Wolfgang Amadeus Mozart", "Gruppen wie der Stoff der Arbeit");
  const pts = parts.reduce((a, p) => a + p.tasks.reduce((b, t) => b + t.pts, 0), 0);
  ok(pts >= 30 && pts <= 50, "Punktzahl: " + pts);
  ok(parts.every((p) => p.tasks.every((t) => t.kind !== "text" || t.pts >= 2)), "Schreibaufgaben zählen 2 Punkte");
  ok(new Set(parts.flatMap((p) => p.tasks.map((t) => t.q))).size === parts.reduce((a, p) => a + p.tasks.length, 0), "keine doppelte Frage in der Probearbeit");
  ok(JSON.stringify(M.probearbeit(seed).map((p) => p.tasks.map((t) => t.q))) === JSON.stringify(parts.map((p) => p.tasks.map((t) => t.q))), "Probearbeit reproduzierbar");
}

// ---- Themen ----
ok(topics.length === 5 && topics.every((t) => t.lern && t.gens.length >= 4 && t.name && t.icon && M.MERKE[t.id]), "fünf Themen mit Aufgaben und Merkkasten, alle auf dem Lernzettel");
ok(topics.map((t) => t.id).join(",") === "orchester,noten,werte,takt,mozart", "Themen: Orchester, Notennamen, Notenwerte, Takt, Mozart");
ok(topics.every((t) => t.gens.every((g) => A.G[g])), "Themen verweisen auf vorhandene Aufgabenarten");
ok(A.TOPICS.filter((t) => !t.fach).length >= 13, "Mathe-Themen bleiben unverändert");
console.log(`Musik ok (${n} Prüfungen)`);
