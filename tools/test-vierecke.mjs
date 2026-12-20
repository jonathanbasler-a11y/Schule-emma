// Haus der Vierecke: Figuren stimmen geometrisch, jede Aufgabe ist lösbar, Lücken eindeutig.
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../public/aufgaben.js");
let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } else console.log("ok  ", m); };

// Eigenschaften aus den Eckpunkten berechnen
const sub = (p, q) => [q[0] - p[0], q[1] - p[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0], dot = (a, b) => a[0] * b[0] + a[1] * b[1], len2 = (a) => dot(a, a);
const eq = (x, y) => Math.abs(x - y) < 1e-9;
function namen(P) {
  const s = [0, 1, 2, 3].map((i) => sub(P[i], P[(i + 1) % 4]));
  const par = (i, j) => eq(cross(s[i], s[j]), 0);
  const L = s.map(len2), rechts = [0, 1, 2, 3].every((i) => eq(dot(s[i], s[(i + 1) % 4]), 0));
  const trapez = par(0, 2) || par(1, 3), pgramm = par(0, 2) && par(1, 3), alle = L.every((x) => eq(x, L[0]));
  const out = [];
  if (pgramm && rechts && alle) out.push("Quadrat");
  if (pgramm && rechts) out.push("Rechteck");
  if (pgramm && alle) out.push("Raute");
  if (pgramm) out.push("Parallelogramm");
  if (trapez) out.push("Trapez");
  return out;
}
let bad = [];
for (const art of Object.keys(A.FORMEN)) for (let sd = 1; sd <= 300; sd++) {
  const P = A.formPts(A.R(sd * 13 + art.length), art);
  const got = namen(P).sort().join(","), want = A.FORMEN[art].slice().sort().join(",");
  if (got !== want) bad.push(`${art} ${JSON.stringify(P)}: ${got}`);
}
check(bad.length === 0, "Figuren passen zu den Kärtchen (5 Arten × 300)" + (bad.length ? "\n  " + bad.slice(0, 5).join("\n  ") : ""));

const qs = new Set(); let ok = true;
for (let sd = 1; sd <= 300; sd++) for (const l of [1, 2, 3]) {
  const k = A.make("vier.karten", l, sd);
  qs.add(k.q);
  if (!k.check(k.correct.slice()).ok || k.check(k.correct.slice(1)).ok || (k.correct.length < 5 && k.check([0, 1, 2, 3, 4]).ok)) ok = false;
  const h = A.make("vier.haus", l, sd);
  if (!h.check(h.cells.map((c) => c.ans)).ok || h.check(h.cells.map(() => "Viereck")).ok && h.cells.length > 1) ok = false;
  if (h.cells.length !== (l === 1 ? 3 : l === 2 ? 4 : 7)) ok = false;
  const g = A.make("vier.luecke", l, sd);
  if (g.kind === "choice" ? !g.check(g.correct).ok || new Set(g.options).size !== g.options.length : !g.check(g.answer).ok || !g.check(" " + g.answer.toLowerCase()).ok) ok = false;
}
check(ok, "alle Vierecke-Aufgaben lösbar, Teilantworten zählen nicht (900 je Art)");
{ const firsts = new Set(), orders = new Set(), blanks = new Set();
  for (let sd = 1; sd <= 200; sd++) { const h = A.make("vier.haus", 3, sd); orders.add(h.vrows.map((x) => x.e).join("|")); firsts.add(h.cells[0].ans); const h1 = A.make("vier.haus", 1, sd); blanks.add(h1.vrows.findIndex((x) => x.f)); }
  check(orders.size >= 150 && firsts.size === 7 && blanks.size >= 4, `Haus: Reihenfolge der Zeilen gemischt (${orders.size} Reihenfolgen, erste Lücke ${firsts.size} verschiedene)`); }
check(qs.size >= 40, `Abwechslung bei „Welche Bezeichnungen passen?“: ${qs.size} verschiedene Figuren`);
const T = A.TOPICS.find((t) => t.id === "vierecke");
check(T && T.lern && T.neu && T.gens.length === 3, "Thema Haus der Vierecke mit 3 Aufgabenarten");
console.log(fails ? `\n${fails} FEHLER` : "\nAlle Vierecke-Tests bestanden.");
process.exit(fails ? 1 : 0);
