// Musik Klasse 5: Das Orchester (Instrumentengruppen, Aufstellung, Partitur), Notennamen im Violinschlüssel mit Hilfslinien,
// Notenwerte und Pausen, Puls, Takt und Rhythmus (Taktarten, Taktstriche), Wolfgang Amadeus Mozart.
// Inhalt nach den Arbeitsblättern aus dem Unterricht, alle Fragen und Zeichnungen (Notenzeilen, Noten, Pausen, Orchester) sind selbst gemacht.
// Meldet sich bei Aufgaben (aufgaben.js) an. Jede Aufgabe ist aus (Generator, Stufe, Zufallszahl) reproduzierbar.
(function (root) {
  "use strict";
  const A = typeof module !== "undefined" && module.exports ? require("./aufgaben.js") : root.Aufgaben;
  const { G, TOPICS, R } = A;

  // ---------- Bausteine ----------
  const norm = (s) => String(s == null ? "" : s).toLowerCase().replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/[^a-z0-9]/g, "");
  const T = (o) => Object.assign({ kind: "text", pts: 1, hints: [], unit: "" }, o);
  const textTask = (o) => T(Object.assign({ kind: "text", check: (s) => ({ ok: o.accept.some((a) => norm(a) === norm(s)) }), answer: o.accept[0] }, o));
  const choiceTask = (o) => T(Object.assign({ kind: "choice", check: (i) => ({ ok: Number(i) === o.correct }), answer: o.options[o.correct] }, o));
  const numTask = (o) => T(Object.assign({ kind: "num", check: (s) => ({ ok: A.parseNum(s) === o.ans }), answer: String(o.ans) }, o));
  const gen = (id, topic, name, f, o) => { G[id] = Object.assign({ id, topic, name, f, lvls: [1, 2, 3] }, o || {}); };
  function opts(r, right, pool, n) {
    const others = r.shuffle(Array.from(new Set(pool)).filter((x) => x !== right)).slice(0, (n || 4) - 1);
    const all = r.shuffle([right].concat(others));
    return { options: all, correct: all.indexOf(right) };
  }
  const stimmtTask = (r, list, hint) => {
    const [s, ok] = r.pick(list);
    return choiceTask({ q: `Stimmt die Aussage? <span class="nwsatz">${s}</span>`, options: ["stimmt", "stimmt nicht"], correct: ok ? 0 : 1, hints: [hint, ok ? "Diese Aussage passt zu deinem Arbeitsblatt." : "Tipp: Hier ist etwas verdreht. Was müsste richtig heißen?"], solution: ok ? "stimmt" : "stimmt nicht" });
  };
  const faktTask = (r, list, hints) => {
    const [q, right, wrong] = r.pick(list);
    return choiceTask(Object.assign({ q, hints, solution: right }, opts(r, right, [right].concat(wrong))));
  };
  const lueckeTask = (r, list, lvl, hint) => {
    const [s, ans, box] = r.pick(list);
    return textTask({ q: `Ergänze: <span class="nwsatz">${s.replace("___", '<span class="kbx">?</span>')}</span>${lvl === 1 ? `<br><small>Wortkasten: ${box}</small>` : ""}`, accept: ans, hints: [`Wortkasten: ${box}`, hint || "Das Wort beginnt mit " + ans[0][0].toUpperCase() + "."], solution: ans[0] });
  };

  // ---------- Zeichnen (eigene SVGs) ----------
  const INK = "#3b2f2a", RED = "#e0364d", PINK = "#ffd6dc", PAPER = "#fffdf8", GREY = "#b9aea4";
  // Notenzeile: unterste Linie (e1) bei y = 80, Linienabstand 10. Stufe p: e1 = 0, f1 = 1, g1 = 2 … f2 = 8; d1 = -1, c1 = -2, g2 = 9, a2 = 10.
  const BOT = 80, GAP = 10, yOf = (p) => BOT - (p * GAP) / 2;
  const staffLines = (x0, x1) => [0, 1, 2, 3, 4].map((i) => `<line x1="${x0}" y1="${BOT - i * GAP}" x2="${x1}" y2="${BOT - i * GAP}" stroke="${INK}" stroke-width="1.3"/>`).join("");
  // Violinschlüssel, eigene vereinfachte Zeichnung: Schnecke um die g-Linie, Bogen nach oben, Strich nach unten mit Haken
  const clef = (x) => `<g transform="translate(0 8)"><path d="M${x + 13} ${BOT - 18} C${x + 7} ${BOT - 18} ${x + 6} ${BOT - 26} ${x + 12} ${BOT - 28} C${x + 20} ${BOT - 30} ${x + 23} ${BOT - 20} ${x + 17} ${BOT - 14} C${x + 10} ${BOT - 8} ${x} ${BOT - 14} ${x + 1} ${BOT - 24} C${x + 2} ${BOT - 34} ${x + 15} ${BOT - 40} ${x + 19} ${BOT - 50} C${x + 22} ${BOT - 58} ${x + 19} ${BOT - 66} ${x + 15} ${BOT - 64} C${x + 10} ${BOT - 61} ${x + 9} ${BOT - 50} ${x + 12} ${BOT - 36} L${x + 16} ${BOT + 6} C${x + 17} ${BOT + 12} ${x + 11} ${BOT + 14} ${x + 8} ${BOT + 10}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x + 9}" cy="${BOT + 8}" r="2.8" fill="${INK}"/></g>`;
  const head = (x, y, filled, col) => `<ellipse cx="${x}" cy="${y}" rx="6.4" ry="4.6" transform="rotate(-20 ${x} ${y})" fill="${filled ? col : PAPER}" stroke="${col}" stroke-width="${filled ? 1 : 2}"/>`;
  const ledgers = (x, p, col) => {
    let s = "";
    for (let q = -2; q >= p; q -= 2) s += `<line x1="${x - 10}" y1="${yOf(q)}" x2="${x + 10}" y2="${yOf(q)}" stroke="${col || INK}" stroke-width="1.3"/>`;
    for (let q = 10; q <= p; q += 2) s += `<line x1="${x - 10}" y1="${yOf(q)}" x2="${x + 10}" y2="${yOf(q)}" stroke="${col || INK}" stroke-width="1.3"/>`;
    return s;
  };
  // Noten im Violinschlüssel (ganze Noten wie auf den Arbeitsblättern); hl = Index der rot markierten Note, nums = Nummern darunter
  function staffSvg(ps, o) {
    o = o || {};
    const step = o.step || 40, x0 = 52, w = x0 + ps.length * step + 12;
    let s = `<rect x="0" y="0" width="${w}" height="112" rx="10" fill="${PAPER}"/>` + staffLines(6, w - 6) + clef(10);
    ps.forEach((p, i) => {
      const x = x0 + i * step + step / 2, col = o.hl === i ? RED : INK;
      s += ledgers(x, p, col) + head(x, yOf(p), false, col);
      if (o.nums) s += `<text x="${x}" y="106" text-anchor="middle" font-size="12" fill="${INK}">${i + 1}</text>`;
    });
    return `<svg class="nwfig musfig" viewBox="0 0 ${w} 112" style="max-width:${Math.min(460, w * 2.2)}px" role="img" aria-label="Notenzeile mit Violinschlüssel und ${ps.length} Noten">${s}</svg>`;
  }

  // Notenwerte und Pausen (ohne Tonhöhe, auf einer Linie)
  const VAL_KEYS = ["ganze", "halbe", "viertel", "achtel"];
  function noteGlyph(k, x, y, col) {
    col = col || INK;
    const stem = `<line x1="${x + 5.8}" y1="${y - 1}" x2="${x + 5.8}" y2="${y - 30}" stroke="${col}" stroke-width="1.6"/>`;
    if (k === "ganze") return head(x, y, false, col);
    if (k === "halbe") return head(x, y, false, col) + stem;
    if (k === "viertel") return head(x, y, true, col) + stem;
    return head(x, y, true, col) + stem + `<path d="M${x + 5.8} ${y - 30} C${x + 9} ${y - 24} ${x + 16} ${y - 22} ${x + 13} ${y - 11}" fill="none" stroke="${col}" stroke-width="2"/>`;
  }
  function restGlyph(k, x, col) {
    col = col || INK;
    // Fünf Linien: 40, 50, 60, 70, 80 (wie die Notenzeile)
    if (k === "ganze") return `<rect x="${x - 7}" y="50" width="14" height="6" fill="${col}"/>`; // hängt unter der 4. Linie
    if (k === "halbe") return `<rect x="${x - 7}" y="54" width="14" height="6" fill="${col}"/>`; // sitzt auf der Mittellinie
    if (k === "viertel") return `<path d="M${x - 3} 44 L${x + 4} 53 L${x - 2} 60 L${x + 4} 68 C${x - 3} 65 ${x - 6} 70 ${x - 1} 75" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    return `<circle cx="${x - 3}" cy="53" r="3" fill="${col}"/><path d="M${x - 3} 55 C${x} 57 ${x + 4} 55 ${x + 6} 51 L${x} 72" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  function valueSvg(k, rest) {
    const w = 120;
    const body = rest ? staffLines(10, w - 10) + restGlyph(k, w / 2) : `<line x1="16" y1="70" x2="${w - 16}" y2="70" stroke="${GREY}" stroke-width="1.2"/>` + noteGlyph(k, w / 2 - 3, 70);
    return `<svg class="nwfig musfig" viewBox="0 0 ${w} 100" style="max-width:150px" role="img" aria-label="${rest ? "eine Pause" : "eine Note"}"><rect x="0" y="0" width="${w}" height="100" rx="10" fill="${PAPER}"/>${body}</svg>`;
  }
  // Rhythmus auf einer Linie: Werte in Schlägen (4, 2, 1, 0.5 – Achtel immer als Paar mit Balken), mit Taktangabe und Taktstrichen
  function rhythmSvg(vals, o) {
    o = o || {};
    const y = 64, xs = [];
    let x = o.sig ? 46 : 22, s = "", i = 0, sum = 0;
    const bars = o.bars || [];
    while (i < vals.length) {
      const v = vals[i], col = INK;
      if (v === 0.5 && vals[i + 1] === 0.5) {
        s += head(x, y, true, col) + head(x + 22, y, true, col)
          + `<line x1="${x + 5.8}" y1="${y - 1}" x2="${x + 5.8}" y2="${y - 32}" stroke="${col}" stroke-width="1.6"/><line x1="${x + 27.8}" y1="${y - 1}" x2="${x + 27.8}" y2="${y - 32}" stroke="${col}" stroke-width="1.6"/><path d="M${x + 5} ${y - 34} L${x + 28.6} ${y - 34} L${x + 28.6} ${y - 29} L${x + 5} ${y - 29} Z" fill="${col}"/>`;
        xs.push(x, x + 22); x += 52; i += 2; sum += 1;
      } else {
        s += noteGlyph(v === 4 ? "ganze" : v === 2 ? "halbe" : v === 1 ? "viertel" : "achtel", x, y, col);
        xs.push(x); x += v === 4 ? 56 : v === 2 ? 44 : 34; i += 1; sum += v;
      }
      if (bars.includes(sum) && i < vals.length) { s += `<line x1="${x - 10}" y1="${y - 34}" x2="${x - 10}" y2="${y + 10}" stroke="${INK}" stroke-width="1.6"/>`; x += 8; }
    }
    const w = x + 14;
    let head0 = `<line x1="8" y1="${y}" x2="${w - 8}" y2="${y}" stroke="${GREY}" stroke-width="1.2"/>`;
    if (o.sig) head0 += `<text x="24" y="${y - 6}" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">${o.sig[0]}</text><text x="24" y="${y + 14}" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">${o.sig[1]}</text>`;
    if (o.ends) head0 += `<line x1="${(o.sig ? 40 : 14)}" y1="${y - 34}" x2="${(o.sig ? 40 : 14)}" y2="${y + 10}" stroke="${INK}" stroke-width="1.6"/><line x1="${w - 12}" y1="${y - 34}" x2="${w - 12}" y2="${y + 10}" stroke="${INK}" stroke-width="1.6"/>`;
    if (o.nums) xs.forEach((nx, k) => { s += `<text x="${nx}" y="${y + 28}" text-anchor="middle" font-size="12" fill="${INK}">${k + 1}</text>`; });
    return `<svg class="nwfig musfig" viewBox="0 0 ${w} 100" style="max-width:${Math.min(460, w * 1.5)}px" role="img" aria-label="Rhythmus mit ${vals.length} Noten"><rect x="0" y="0" width="${w}" height="100" rx="10" fill="${PAPER}"/>${head0}${s}</svg>`;
  }
  // Aufstellung des Orchesters von oben (Dirigent unten), eine Gruppe rot markiert
  const ring = (cx, cy, r0, r1, a0, a1) => {
    const p = (r, a) => [Math.round((cx + r * Math.cos((a * Math.PI) / 180)) * 10) / 10, Math.round((cy - r * Math.sin((a * Math.PI) / 180)) * 10) / 10];
    const [x1, y1] = p(r1, a0), [x2, y2] = p(r1, a1), [x3, y3] = p(r0, a1), [x4, y4] = p(r0, a0), big = Math.abs(a1 - a0) > 180 ? 1 : 0;
    return `M${x1} ${y1} A${r1} ${r1} 0 ${big} 0 ${x2} ${y2} L${x3} ${y3} A${r0} ${r0} 0 ${big} 1 ${x4} ${y4} Z`;
  };
  const SITZ = [
    ["streicher", [[40, 130, 118, 180], [40, 130, 0, 62], [130, 236, 0, 32]]], // vorne links und rechts, Kontrabässe hinten rechts
    ["holz", [[56, 130, 62, 118]]], // Mitte, direkt vor dem Dirigenten
    ["blech", [[130, 186, 32, 160]]],
    ["schlag", [[186, 236, 40, 140]]],
  ];
  function orchesterSvg(hl) {
    const cx = 250, cy = 262;
    let s = `<rect x="0" y="0" width="500" height="330" rx="12" fill="${PAPER}"/>`;
    for (const [k, parts] of SITZ) for (const [r0, r1, a0, a1] of parts) s += `<path d="${ring(cx, cy, r0, r1, a0, a1)}" fill="${hl === k ? PINK : "#efe7dd"}" stroke="${hl === k ? RED : "#8a7a6a"}" stroke-width="${hl === k ? 3 : 1.4}" data-gruppe="${k}"/>`;
    s += `<circle cx="${cx}" cy="${cy + 12}" r="12" fill="#fff" stroke="${INK}" stroke-width="1.6"/><line x1="${cx + 8}" y1="${cy + 4}" x2="${cx + 26}" y2="${cy - 16}" stroke="${INK}" stroke-width="2"/><text x="${cx}" y="${cy + 38}" text-anchor="middle" font-size="13" fill="${INK}">Dirigent</text>`;
    s += `<text x="14" y="22" font-size="13" fill="#8a7a6a">hinten</text><text x="486" y="320" text-anchor="end" font-size="13" fill="#8a7a6a">vorne: Publikum</text>`;
    return `<svg class="nwfig musfig" viewBox="0 0 500 330" role="img" aria-label="Aufstellung des Orchesters von oben, eine Instrumentengruppe ist rot markiert">${s}</svg>`;
  }

  // ---------- Daten: Notennamen ----------
  // Stufe p → Name und Lage (Linie oder Zwischenraum); c1 und a2 stehen auf Hilfslinien
  const TONE = { "-2": ["c", "c1"], "-1": ["d", "d1"], 0: ["e", "e1"], 1: ["f", "f1"], 2: ["g", "g1"], 3: ["a", "a1"], 4: ["h", "h1"], 5: ["c", "c2"], 6: ["d", "d2"], 7: ["e", "e2"], 8: ["f", "f2"], 9: ["g", "g2"], 10: ["a", "a2"] };
  const nameOf = (p) => TONE[p][0];
  const LETTERS = ["c", "d", "e", "f", "g", "a", "h"];
  const LINIEN = ["e", "g", "h", "d", "f"], RAEUME = ["f", "a", "c", "e"];
  // Melodien aus „Erste Stücke“ (Tonhöhen als Stufen), dazu zufällige kurze Folgen
  const MELODIEN = [
    ["Meine Tante", [0, 0, 1, 1, 2, 1, 0, -1, -2, -2]],
    ["Spiel die Melodie", [-1, -1, 0, 1, 2, 3, 3, 2, 1, 0]],
    ["Ist der Teller leer", [-2, -1, 0, 1, -1, -1, 0, 1, 2, 0]],
    ["Novembermorgen", [3, 3, 3, 3, 4, 4, 4, 4, 5, 4, 3, 2, 3, 3, 3]],
    ["Gleich und gleich", [5, 5, 4, 3, 2, 2, 2, 2, 1, 0, -1, -2, -2]],
  ];
  const NOTEN_FAKTEN = [
    ["Wie heißen die Noten auf den fünf Linien, von unten nach oben?", "e – g – h – d – f", ["f – a – c – e – g", "c – d – e – f – g", "e – f – g – a – h"]],
    ["Wie heißen die Noten in den vier Zwischenräumen, von unten nach oben?", "f – a – c – e", ["e – g – h – d", "c – e – g – h", "f – g – a – h"]],
    ["Welcher Merksatz hilft bei den Noten auf den Linien (e, g, h, d, f)?", "Eine Giraffe hat Durchfall.", ["Faule Affen chillen eben.", "Alle Kinder lernen Noten.", "Cola, dann essen, fertig."]],
    ["Wie heißt im Deutschen der Ton zwischen a und c?", "h", ["b", "g", "d"]],
    ["Welche Tonreihe ist richtig (aufsteigend)?", "c – d – e – f – g – a – h – c", ["c – d – e – f – g – a – b – c", "a – b – c – d – e – f – g – a", "c – e – g – h – d – f – a – c"]],
    ["Was sind Hilfslinien?", "Kurze Linien für Noten, die über oder unter den fünf Notenlinien stehen", ["Die fünf langen Linien des Notensystems", "Striche, die einen Takt beenden", "Linien, an denen man die Lautstärke abliest"]],
    ["Auf welcher Linie liegt das h?", "auf der Mittellinie (3. Linie)", ["auf der untersten Linie", "auf der obersten Linie", "auf einer Hilfslinie"]],
    ["Auf welcher Linie liegt das e1?", "auf der untersten Linie", ["auf der Mittellinie", "auf der obersten Linie", "im ersten Zwischenraum"]],
    ["Welcher Ton steht auf der ersten Hilfslinie unter dem Notensystem?", "c", ["d", "a", "h"]],
    ["Welcher Ton hängt direkt unter der untersten Linie?", "d", ["c", "e", "f"]],
    ["Welcher Ton sitzt direkt über der obersten Linie?", "g", ["f", "a", "e"]],
    ["Welcher Ton steht auf der ersten Hilfslinie über dem Notensystem?", "a", ["g", "h", "c"]],
    ["Wofür ist der Notenschlüssel vorne auf der Notenzeile?", "Er legt fest, wie die Noten heißen (Violinschlüssel: die g-Linie).", ["Er zeigt, wie schnell man spielt.", "Er zeigt, wie viele Schläge ein Takt hat.", "Er sagt, wie laut man spielt."]],
    ["Was ist entscheidend dafür, wie eine Note heißt?", "Wo der Notenkopf liegt (auf einer Linie oder im Zwischenraum)", ["Ob der Notenhals nach oben oder unten zeigt", "Ob die Note hohl oder ausgefüllt ist", "Wie lang die Note ist"]],
  ];
  const NOTEN_STIMMT = [
    ["Noten können auf den Linien oder in den Zwischenräumen liegen.", true], ["Das Notensystem hat fünf Linien.", true],
    ["Das Notensystem hat vier Linien und fünf Zwischenräume.", false], ["Im Deutschen heißt der Ton nach a nicht b, sondern h.", true],
    ["Die Noten auf den Linien heißen von unten: e, g, h, d, f.", true], ["Die Noten in den Zwischenräumen heißen von unten: f, a, c, e.", true],
    ["Die Linien zählt man von oben nach unten.", false], ["Der Violinschlüssel beginnt auf der g-Linie (2. Linie von unten).", true],
    ["Das c1 steht im untersten Zwischenraum.", false], ["Je höher eine Note im Notensystem steht, desto höher klingt sie.", true],
    ["Noten außerhalb der fünf Linien stehen auf Hilfslinien.", true], ["Das f liegt immer auf einer Linie.", false],
    ["Die Tonreihe heißt c, d, e, f, g, a, h, c.", true], ["Auf der obersten Linie liegt das e.", false],
  ];

  // ---------- Daten: Notenwerte und Pausen ----------
  const WERTE = [["ganze", "Ganze Note", 4, "Ganze Pause", "4 Schläge"], ["halbe", "Halbe Note", 2, "Halbe Pause", "2 Schläge"], ["viertel", "Viertelnote", 1, "Viertelpause", "1 Schlag"], ["achtel", "Achtelnote", 0.5, "Achtelpause", "einen halben Schlag"]];
  const WERT_ACC = { ganze: ["Ganze Note", "Ganze", "ganze Noten"], halbe: ["Halbe Note", "Halbe", "halbe Noten"], viertel: ["Viertelnote", "Viertel", "Viertelnoten"], achtel: ["Achtelnote", "Achtel", "Achtelnoten"] };
  const PAUSE_ACC = { ganze: ["Ganze Pause", "Ganzepause"], halbe: ["Halbe Pause", "Halbepause"], viertel: ["Viertelpause", "Viertel Pause"], achtel: ["Achtelpause", "Achtel Pause"] };
  const WERT_FAKTEN = [
    ["Wie viele Viertelnoten dauern so lange wie eine Ganze Note?", "4", ["2", "8", "3"]],
    ["Wie viele Achtelnoten dauern so lange wie eine Viertelnote?", "2", ["1", "4", "3"]],
    ["Welche Pause hängt unter der Linie?", "die Ganze Pause", ["die Halbe Pause", "die Viertelpause", "die Achtelpause"]],
    ["Welche Pause sitzt auf der Linie?", "die Halbe Pause", ["die Ganze Pause", "die Viertelpause", "die Achtelpause"]],
    ["Woran erkennt man eine Achtelnote?", "Ausgefüllter Kopf, Hals und ein Fähnchen", ["Hohler Kopf ohne Hals", "Hohler Kopf mit Hals", "Ausgefüllter Kopf mit Hals, ohne Fähnchen"]],
    ["Woran erkennt man eine Halbe Note?", "Hohler Kopf mit Hals", ["Hohler Kopf ohne Hals", "Ausgefüllter Kopf mit Hals", "Ausgefüllter Kopf mit Fähnchen"]],
    ["Woran erkennt man eine Ganze Note?", "Hohler Kopf ohne Hals", ["Hohler Kopf mit Hals", "Ausgefüllter Kopf mit Hals", "Ausgefüllter Kopf mit Fähnchen"]],
    ["Woran erkennt man eine Viertelnote?", "Ausgefüllter Kopf mit Hals, ohne Fähnchen", ["Hohler Kopf mit Hals", "Hohler Kopf ohne Hals", "Ausgefüllter Kopf mit Fähnchen"]],
    ["Wie werden zwei Achtelnoten nebeneinander oft geschrieben?", "mit einem Balken verbunden", ["mit einem Bogen darüber", "als Ganze Note", "ohne Hals"]],
    ["Was zeigt eine Pause in der Musik?", "Hier wird nicht gespielt, die Zeit läuft weiter.", ["Hier wird besonders laut gespielt.", "Hier hört das Stück auf.", "Hier wird schneller gespielt."]],
  ];
  const WERT_STIMMT = [
    ["Eine Ganze Note dauert vier Schläge.", true], ["Eine Halbe Note dauert zwei Schläge.", true], ["Eine Viertelnote dauert einen Schlag.", true],
    ["Eine Achtelnote dauert einen halben Schlag.", true], ["Eine Achtelnote dauert zwei Schläge.", false], ["Eine Halbe Note dauert so lange wie zwei Viertelnoten.", true],
    ["Eine Ganze Note dauert so lange wie zwei Halbe Noten.", true], ["Eine Viertelnote dauert länger als eine Halbe Note.", false],
    ["Die Ganze Pause sitzt auf der Linie.", false], ["Die Halbe Pause hängt unter der Linie.", false], ["Zu jedem Notenwert gibt es eine passende Pause.", true],
    ["Eine Viertelpause dauert so lange wie eine Viertelnote.", true], ["Zwei Achtelnoten dauern zusammen vier Schläge.", false], ["Die Ganze Note hat einen Hals.", false],
  ];

  // ---------- Daten: Puls, Takt, Rhythmus ----------
  const BEGRIFFE = [
    ["Puls (Grundschlag)", ["gleichmäßig aufeinanderfolgende Schläge", "Er gibt das Tempo an.", "Man klopft ihn beim Musikhören mit, weil er deutlich wahrnehmbar ist.", "Schläge im immer gleichen Abstand, wie ein Herzschlag"], ["Puls", "Grundschlag", "Puls Grundschlag"]],
    ["Takt", ["Bestimmte Schläge werden regelmäßig betont, so wird der Grundschlag in Gruppen gegliedert.", "Durch Betonung entstehen leichte und schwere Schläge, die regelmäßig aufeinanderfolgen.", "Der erste Schlag ist immer betont.", "Er wird durch Taktstriche in gleich lange Abschnitte eingeteilt."], ["Takt"]],
    ["Rhythmus", ["Die gespielten Töne fallen nicht immer mit dem Grundschlag zusammen.", "Lange und kurze Töne wechseln sich ab, zum Beispiel Achtel, Viertel und Halbe.", "Er entsteht, wenn Töne zwischen oder über mehrere Grundschläge hinweg gespielt werden.", "Er entsteht aus verschieden langen Tönen, zum Beispiel ta ta ti-ti ta."], ["Rhythmus", "Rythmus"]],
  ];
  const TAKT_LUECKEN = [
    ["Der Grundschlag ist in der Regel als ___ der Musik deutlich wahrnehmbar.", ["Puls"], "Puls, Rhythmus, Takt"],
    ["Wenn wir Musik hören, klopfen wir den ___ mit.", ["Grundschlag", "Puls"], "Grundschlag, Rhythmus, Notenschlüssel"],
    ["Durch Betonung entstehen leichte und ___ Schläge.", ["schwere"], "schwere, laute, lange"],
    ["Wenn leichte und schwere Schläge regelmäßig aufeinanderfolgen, nennt man das ___.", ["Takt"], "Takt, Rhythmus, Tempo"],
    ["Der erste Schlag im Takt ist immer ___.", ["betont", "der betonte", "schwer"], "betont, leise, kurz"],
    ["Die obere Zahl der Taktangabe steht für die Anzahl der ___.", ["Grundschläge", "Grundschlaege", "Schläge"], "Grundschläge, Takte, Noten"],
    ["Die untere Zahl der Taktangabe steht für den ___ des Grundschlags.", ["Notenwert"], "Notenwert, Tempo, Namen"],
    ["Ein ___ entsteht, wenn die gespielten Töne nicht immer mit dem Grundschlag zusammenfallen.", ["Rhythmus"], "Rhythmus, Takt, Puls"],
    ["Der Puls gibt das ___ an.", ["Tempo"], "Tempo, Notenwert, Instrument"],
    ["Der Takt wird durch ___ in gleich lange Abschnitte eingeteilt.", ["Taktstriche", "Taktstrichen", "Taktstrich"], "Taktstriche, Hilfslinien, Pausen"],
  ];
  const TAKT_FAKTEN = [
    ["Was bedeutet die obere Zahl beim 3/4-Takt?", "Ein Takt hat 3 Grundschläge.", ["Ein Takt hat 4 Grundschläge.", "Man spielt 3-mal so schnell.", "Das Stück hat 3 Strophen."]],
    ["Was bedeutet die untere Zahl 4 beim 3/4-Takt?", "Der Grundschlag ist eine Viertelnote.", ["Der Grundschlag ist eine Ganze Note.", "Der Takt hat 4 Schläge.", "Man wiederholt 4-mal."]],
    ["Wie viele Viertelnoten passen in einen 4/4-Takt?", "4", ["3", "2", "8"]],
    ["Wie viele Viertelnoten passen in einen 3/4-Takt?", "3", ["4", "2", "6"]],
    ["Wie viele Viertelnoten passen in einen 2/4-Takt?", "2", ["3", "4", "1"]],
    ["Welcher Schlag im Takt ist immer betont?", "der erste", ["der letzte", "der zweite", "keiner"]],
    ["Was zeigen ein Gepard und eine Schnecke beim Puls?", "das Tempo: schnell oder langsam", ["die Lautstärke: laut oder leise", "die Tonhöhe: hoch oder tief", "die Taktart"]],
    ["Wie viele Achtelnoten passen in einen 2/4-Takt?", "4", ["2", "8", "3"]],
    ["Welche Taktart passt gut zu einem Walzer (EINS zwei drei)?", "3/4-Takt", ["2/4-Takt", "4/4-Takt", "gar keine"]],
    ["Was steht ganz am Ende eines Stücks?", "ein doppelter Taktstrich (Schlussstrich)", ["eine Hilfslinie", "ein Violinschlüssel", "eine Taktangabe"]],
  ];
  const TAKT_STIMMT = [
    ["Der Puls besteht aus gleichmäßig aufeinanderfolgenden Schlägen.", true], ["Der Puls gibt das Tempo an.", true], ["Beim Rhythmus fallen die Töne immer genau auf den Grundschlag.", false],
    ["Beim Takt werden bestimmte Schläge regelmäßig betont.", true], ["Der letzte Schlag im Takt ist immer betont.", false], ["Im 3/4-Takt hat jeder Takt drei Viertelschläge.", true],
    ["Im 2/4-Takt hat jeder Takt vier Viertelschläge.", false], ["Die obere Zahl der Taktangabe gibt die Anzahl der Grundschläge an.", true],
    ["Die untere Zahl der Taktangabe gibt das Tempo an.", false], ["Ein Takt entsteht, wenn die Töne nicht mit dem Grundschlag zusammenfallen.", false],
    ["Takt, Puls und Rhythmus bedeuten genau dasselbe.", false], ["Taktstriche teilen die Musik in Takte ein.", true],
  ];

  // ---------- Daten: Orchester ----------
  const GRUPPEN = ["Streicher", "Holzbläser", "Blechbläser", "Schlagwerk"];
  const GRUPPE_KEY = { Streicher: "streicher", Holzbläser: "holz", Blechbläser: "blech", Schlagwerk: "schlag" };
  const FARBE = { Streicher: "gelb", Holzbläser: "grün", Blechbläser: "blau", Schlagwerk: "pink/rot" };
  const INSTR = [
    ["Violine (Geige)", "Streicher", ["Violine", "Geige", "Violinen", "Geigen"]], ["Bratsche (Viola)", "Streicher", ["Bratsche", "Viola"]], ["Violoncello (Cello)", "Streicher", ["Cello", "Violoncello", "Celli"]], ["Kontrabass", "Streicher", ["Kontrabass", "Kontrabässe"]],
    ["Querflöte", "Holzbläser", ["Querflöte", "Flöte", "Floete", "Piccoloflöte"]], ["Oboe", "Holzbläser", ["Oboe"]], ["Klarinette", "Holzbläser", ["Klarinette"]], ["Fagott", "Holzbläser", ["Fagott", "Fagot"]],
    ["Trompete", "Blechbläser", ["Trompete"]], ["Horn", "Blechbläser", ["Horn", "Waldhorn"]], ["Posaune", "Blechbläser", ["Posaune"]], ["Tuba", "Blechbläser", ["Tuba"]],
    ["Pauke", "Schlagwerk", ["Pauke", "Pauken"]], ["Becken", "Schlagwerk", ["Becken"]], ["Große Trommel", "Schlagwerk", ["Trommel", "Trommeln", "Große Trommel", "Kleine Trommel"]], ["Triangel", "Schlagwerk", ["Triangel"]], ["Gong", "Schlagwerk", ["Gong"]], ["Xylophon", "Schlagwerk", ["Xylophon", "Xylofon"]],
  ];
  const ORCH_FAKTEN = [
    ["Was ist eine Partitur?", "Ein Notenbuch, in dem die Stimmen aller Instrumente untereinander stehen – man sieht, wer wann was spielt.", ["Ein Holzblasinstrument", "Der Platz des Dirigenten vor dem Orchester", "Ein kurzes Stück nur für Trommeln"]],
    ["Wer leitet das Orchester und liest dabei in der Partitur?", "der Dirigent (die Dirigentin)", ["der erste Geiger", "der Paukist", "das Publikum"]],
    ["Welche Gruppe sitzt vorne links und vorne rechts vom Dirigenten?", "Streicher", ["Blechbläser", "Schlagwerk", "Holzbläser"]],
    ["Welche Gruppe sitzt ganz hinten?", "Schlagwerk", ["Streicher", "Holzbläser", "Violinen"]],
    ["Welche Gruppe sitzt in der Mitte, direkt vor dem Dirigenten zwischen den Streichern?", "Holzbläser", ["Schlagwerk", "Blechbläser", "Kontrabässe"]],
    ["Welche Gruppe sitzt zwischen den Holzbläsern und dem Schlagwerk?", "Blechbläser", ["Streicher", "Violinen", "Dirigent"]],
    ["Welches Streichinstrument ist das größte und klingt am tiefsten?", "Kontrabass", ["Violine", "Bratsche", "Cello"]],
    ["Welches Instrument gehört nicht zu den Holzbläsern?", "Trompete", ["Oboe", "Fagott", "Klarinette"]],
    ["Welches Instrument gehört nicht zu den Streichern?", "Posaune", ["Violine", "Cello", "Kontrabass"]],
    ["Welches Instrument gehört nicht zum Schlagwerk?", "Fagott", ["Pauke", "Becken", "Triangel"]],
    ["Welche Farbe bekommen die Streicher auf dem Arbeitsblatt?", "gelb", ["grün", "blau", "pink/rot"]],
    ["Welche Farbe bekommen die Holzbläser auf dem Arbeitsblatt?", "grün", ["gelb", "blau", "pink/rot"]],
    ["Welche Farbe bekommen die Blechbläser auf dem Arbeitsblatt?", "blau", ["gelb", "grün", "pink/rot"]],
    ["Welche Farbe bekommt das Schlagwerk auf dem Arbeitsblatt?", "pink/rot", ["gelb", "grün", "blau"]],
  ];
  const ORCH_STIMMT = [
    ["Die Streicher sitzen ganz vorne beim Dirigenten.", true], ["Das Schlagwerk sitzt ganz vorne.", false], ["Die Pauken gehören zum Schlagwerk.", true],
    ["Die Posaune ist ein Holzblasinstrument.", false], ["Das Fagott gehört zu den Holzbläsern.", true], ["Das Cello gehört zu den Blechbläsern.", false],
    ["In der Partitur stehen die Stimmen aller Instrumente untereinander.", true], ["Der Dirigent spielt im Orchester die Pauke.", false],
    ["Das Horn gehört zu den Blechbläsern.", true], ["Der Kontrabass ist das kleinste Streichinstrument.", false], ["Die Oboe gehört zu den Holzbläsern.", true], ["Die Trompete ist ein Streichinstrument.", false],
    ["Die Holzbläser sitzen in der Mitte, direkt vor dem Dirigenten.", true], ["Die Kontrabässe sitzen ganz vorne in der Mitte.", false],
  ];

  // ---------- Daten: Wolfgang Amadeus Mozart ----------
  const MOZART_FAKTEN = [
    ["Wann wurde Mozart geboren?", "am 27. Januar 1756", ["am 5. Dezember 1791", "am 27. Januar 1765", "am 10. August 1756"]],
    ["In welcher Stadt wurde Mozart geboren?", "Salzburg", ["Wien", "Bonn", "Paris"]],
    ["Wann starb Mozart?", "am 5. Dezember 1791", ["am 27. Januar 1756", "am 5. Dezember 1781", "am 10. August 1787"]],
    ["Wo starb Mozart und wurde begraben?", "in Wien (auf dem Armenfriedhof)", ["in Salzburg", "in London", "in Neapel"]],
    ["Wie heißt Mozarts Vater?", "Leopold", ["Joseph", "Johannes", "Ludwig"]],
    ["Wie heißt Mozarts Mutter?", "Anna Maria", ["Constanze", "Maria Theresia", "Aloysia"]],
    ["Wie heißt Mozarts Schwester?", "Maria Anna, genannt Nannerl", ["Constanze", "Aloysia", "Maria Theresia"]],
    ["Wie heißt Mozarts Frau?", "Constanze", ["Aloysia", "Nannerl", "Anna Maria"]],
    ["Was bedeutet der Name Amadeus?", "Gottlieb (amare = lieben, deus = Gott)", ["kleiner Wolfgang", "Wunderkind", "großer Musiker"]],
    ["Wie wurde Wolfgang als Kind genannt?", "Wolferl", ["Nannerl", "Amadeus", "Wolfi"]],
    ["Warum konnte Mozart nicht zur Schule gehen?", "Er war mit seiner Familie sehr oft auf Reisen.", ["Es gab damals noch keine Schulen.", "Er war zu jung.", "Er wollte nur Musik machen."]],
    ["Wer brachte Wolfgang Lesen, Schreiben und Rechnen bei?", "sein Vater", ["seine Schwester", "Joseph Haydn", "ein Lehrer in Wien"]],
    ["Welche Fremdsprachen lernte Mozart?", "Englisch, Französisch und Italienisch", ["Spanisch und Russisch", "nur Latein", "keine"]],
    ["Was hatte Mozart, sodass er die kleinsten Fehler in der Tonhöhe hörte?", "ein absolutes Gehör", ["eine Hörtrompete", "eine Brille", "ein Klavier mit Lupe"]],
    ["In welche Länder reiste Mozart als Kind?", "Holland, Belgien, Frankreich und England", ["Spanien, Portugal und Griechenland", "Amerika und Kanada", "nur durch Österreich"]],
    ["In welchen großen Städten gaben die Mozarts Konzerte?", "in Paris und London", ["in Rom und Madrid", "in Berlin und Moskau", "in New York und Tokio"]],
    ["Vor wem spielte Mozart in Österreich und sprang danach auf ihren Schoß?", "vor Kaiserin Maria Theresia", ["vor seiner Mutter", "vor Constanze", "vor der Königin von England"]],
    ["Welche schweren Krankheiten hatten Wolfgang und Nannerl auf der Heimreise?", "Typhus und später noch Pocken", ["Masern und Mumps", "Schnupfen und Husten", "keine"]],
    ["Wie reisten die Mozarts?", "in einer unbequemen, ungeheizten Postkutsche", ["mit der Eisenbahn", "mit dem Flugzeug", "in einer bequemen, geheizten Kutsche"]],
    ["Welcher Komponist war Mozarts bester Freund?", "Joseph Haydn", ["Ludwig van Beethoven", "Johann Sebastian Bach", "Leopold Mozart"]],
    ["Welcher junge Komponist besuchte Mozart 1787, um bei ihm zu lernen?", "Ludwig van Beethoven", ["Joseph Haydn", "Leopold Mozart", "Kaiser Joseph II."]],
    ["Welches berühmte Stück schrieb Mozart 1787?", "die Kleine Nachtmusik", ["das Weihnachtsoratorium", "die Mondscheinsonate", "Alle meine Entchen"]],
    ["Welche Oper von Mozart steht auf dem Arbeitsblatt?", "Die Zauberflöte", ["Hänsel und Gretel", "Carmen", "Die Kleine Nachtmusik"]],
    ["Was ist ein Requiem?", "eine Totenmesse", ["ein Tanz", "eine lustige Oper", "ein Kinderlied"]],
    ["Was geschah mit Mozarts Requiem?", "Es blieb unvollendet.", ["Es wurde sein erstes Stück.", "Er schrieb es mit fünf Jahren.", "Haydn hat es bestellt."]],
    ["Wer gab Mozart den Auftrag für das Requiem?", "Graf Walsegg", ["Kaiser Joseph II.", "sein Vater", "Beethoven"]],
    ["Was wurde Mozart beim Kaiser Joseph II. – und warum war er enttäuscht?", "nur „Kaiserlicher Kammermusikus“, er hatte auf die Stelle als Hofkapellmeister gehofft", ["Hofkapellmeister, aber ohne Geld", "Bürgermeister von Wien", "Lehrer von Beethoven"]],
    ["In welcher Stadt lebte Mozart mit Constanze?", "Wien", ["Salzburg", "Bonn", "Mailand"]],
    ["Welche Musik komponierte Mozart?", "Volkslieder, Tänze (Menuette), Märsche, Sinfonien, Opern, Arien und Messen", ["nur Kinderlieder", "nur Musik für Trommeln", "Popmusik"]],
    ["Wohin führten Mozarts drei Reisen nach Italien?", "über Mailand und Florenz bis nach Rom und Neapel", ["nach London und Paris", "nach Bonn", "nach Amerika"]],
  ];
  const MOZART_ZAHLEN = [
    ["In welchem Jahr wurde Mozart geboren?", 1756, "Er wurde am 27. Januar in Salzburg geboren."],
    ["In welchem Jahr starb Mozart?", 1791, "Er starb am 5. Dezember in Wien."],
    ["Wie alt wurde Mozart (in Jahren)?", 35, "Geboren im Januar 1756, gestorben im Dezember 1791."],
    ["Wie viele Kinder bekamen Mozarts Eltern?", 7, "Es waren sieben Kinder, aber nur zwei blieben am Leben."],
    ["Wie viele Geschwister von Wolfgang Amadeus sind gestorben?", 5, "Sieben Kinder, nur zwei (Wolfgang und Nannerl) blieben am Leben: 7 − 2."],
    ["Wie viele Jahre war Nannerl älter als Wolfgang?", 5, "Nannerl wurde 1751 geboren, Wolfgang 1756."],
    ["Wie viele Vornamen hatte Mozart?", 4, "Johannes, Chrysostomus, Wolfgang und Gottlieb."],
    ["Mit wie vielen Jahren fing Wolfgang an, Klavier zu spielen?", 3, "Klavier mit drei, Geige mit vier Jahren."],
    ["Mit wie vielen Jahren lernte Wolfgang Geige?", 4, "Klavier mit drei, Geige mit vier Jahren."],
    ["Wie alt war Wolfgang, als die große Reise mit Vater und Nannerl begann?", 8, "Mit acht Jahren ging es los, durch viele Städte bis nach England."],
    ["Wie viele Kilometer fuhr die Postkutsche höchstens an einem Tag?", 50, "Die Post fuhr pro Tag höchstens 50 Kilometer."],
    ["Wie alt war Beethoven, als er Mozart besuchte?", 16, "Der 16-jährige Beethoven kam aus Bonn nach Wien."],
    ["In welchem Jahr heirateten Mozart und Constanze?", 1782, "Sie heirateten 1782, gegen den Willen des Vaters."],
    ["Wie viele Reisen nach Italien machte Mozart?", 3, "Drei Reisen führten ihn bis nach Neapel."],
  ];
  const MOZART_STIMMT = [
    ["Mozart wurde in Salzburg geboren.", true], ["Mozart wurde in Wien geboren.", false], ["Mozarts Vater hieß Leopold.", true],
    ["Nannerl war Mozarts jüngere Schwester.", false], ["Mozart ging jeden Tag zur Schule.", false], ["Mozarts Vater brachte ihm Lesen, Schreiben und Rechnen bei.", true],
    ["Mozart hatte ein absolutes Gehör.", true], ["Mozart konnte ein Musikstück nach einmaligem Hören nachspielen.", true], ["Als Kind spielte Mozart vor Kaiserin Maria Theresia.", true],
    ["Mozart heiratete Aloysia Weber.", false], ["Mozart heiratete Constanze.", true], ["Joseph Haydn war Mozarts bester Freund.", true],
    ["Beethoven war Mozarts Vater.", false], ["Mozarts Requiem blieb unvollendet.", true], ["Mozart starb in Salzburg.", false], ["Mozart wurde nur 35 Jahre alt.", true],
    ["Die Zauberflöte ist eine Oper von Mozart.", true], ["Die Postkutsche schaffte über 200 Kilometer am Tag.", false], ["Die Reisen in der Kutsche waren bequem und warm.", false], ["Auf der Heimreise waren Wolfgang und Nannerl todkrank.", true], ["Mozart wurde Hofkapellmeister beim Kaiser.", false], ["Der Name Amadeus bedeutet Gottlieb.", true],
  ];
  const MOZART_STECKBRIEF = [
    ["Wie heißt Mozarts Vater mit Vornamen?", ["Leopold"]],
    ["Wie heißt Mozarts Mutter mit Vornamen?", ["Anna Maria", "Anna-Maria"]],
    ["Wie heißt Mozarts Frau mit Vornamen?", ["Constanze", "Konstanze"]],
    ["Wie heißt Mozarts Schwester mit Spitznamen?", ["Nannerl"]],
    ["In welcher Stadt wurde Mozart geboren?", ["Salzburg"]],
    ["In welcher Stadt lebte Mozart mit seiner Frau?", ["Wien"]],
    ["Wie heißt Mozarts Freund, ein Komponist?", ["Joseph Haydn", "Haydn", "Josef Haydn"]],
    ["Welcher Komponist wollte von Mozart lernen?", ["Beethoven", "Ludwig van Beethoven"]],
    ["Nenne eine Oper von Mozart.", ["Die Zauberflöte", "Zauberflöte"]],
    ["Was bedeutet Amadeus auf Deutsch?", ["Gottlieb"]],
    ["Wie heißt Mozarts berühmte Musik aus dem Jahr 1787 (… Nachtmusik)?", ["Kleine Nachtmusik", "Eine kleine Nachtmusik"]],
    ["Wie nennt man eine Totenmesse mit einem Fremdwort?", ["Requiem"]],
    ["„Kennst du das Haus?“ In Salzburg kann man ein besonderes Haus von Mozart besuchen. Was für ein Haus ist das?", ["Geburtshaus", "Mozarts Geburtshaus", "Mozart Geburtshaus", "das Geburtshaus", "das Geburtshaus von Mozart", "Geburtshaus von Mozart", "Mozarts Geburtshaus in Salzburg"], "Mozarts Geburtshaus in Salzburg"],
    ["Nenne ein Land, in das Mozart reiste.", ["Holland", "Niederlande", "die Niederlande", "Belgien", "Frankreich", "England", "Italien", "Österreich"], "Holland (Niederlande), Belgien, Frankreich, England, Italien oder Österreich"],
    ["Nenne ein Werk (Musikstück) von Mozart.", ["Eine kleine Nachtmusik", "Kleine Nachtmusik", "Die Zauberflöte", "Zauberflöte", "Requiem", "das Requiem"], "Eine kleine Nachtmusik, Die Zauberflöte oder das Requiem"],
  ];
  const MOZART_LUECKEN = [
    ["Mozart wurde am 27. Januar 1756 in ___ geboren.", ["Salzburg"], "Salzburg, Wien, Bonn"],
    ["Seine Schwester Maria Anna wurde ___ genannt.", ["Nannerl"], "Nannerl, Wolferl, Constanze"],
    ["amare heißt lieben, deus heißt ___.", ["Gott"], "Gott, Musik, Kind"],
    ["Mozart war ein ___, er spielte schon als kleines Kind öffentliche Konzerte.", ["Wunderkind"], "Wunderkind, Dirigent, Kaiser"],
    ["Wegen der vielen Reisen konnte Mozart keine ___ besuchen.", ["Schule"], "Schule, Oper, Kirche"],
    ["Mozart heiratete 1782 ___, gegen den Willen seines Vaters.", ["Constanze", "Konstanze"], "Constanze, Aloysia, Nannerl"],
    ["Sein bester Freund war der Komponist Joseph ___.", ["Haydn"], "Haydn, Beethoven, Bach"],
    ["Graf Walsegg bestellte bei Mozart ein ___ (Totenmesse).", ["Requiem"], "Requiem, Menuett, Sinfonie"],
    ["Mozart starb am 5. Dezember 1791 in ___.", ["Wien"], "Wien, Salzburg, Paris"],
    ["Seine bekannte Oper heißt „Die ___“.", ["Zauberflöte", "Zauberfloete"], "Zauberflöte, Nachtmusik, Totenmesse"],
  ];

  // ---------- Generatoren: Notennamen ----------
  const range = (lvl) => (lvl === 1 ? [0, 8] : lvl === 2 ? [-1, 9] : [-2, 10]);
  const NOTE_HINTS = ["Linien von unten: e – g – h – d – f („Eine Giraffe hat Durchfall“, in „Durchfall“ stecken d und f). Zwischenräume von unten: f – a – c – e.", "Unter der untersten Linie hängt das d, auf der ersten Hilfslinie unten steht das c. Über der obersten Linie sitzt das g, auf der Hilfslinie oben steht das a."];
  gen("mu.note", "noten", "Wie heißt die Note?", (r, lvl) => {
    const [lo, hi] = range(lvl), p = r.int(lo, hi), name = nameOf(p);
    const q = `<div class="nwfigw">${staffSvg([p])}</div>Wie heißt die Note im Violinschlüssel?`;
    if (lvl === 3) return textTask({ q, accept: [name, TONE[p][1]], hints: NOTE_HINTS, solution: `${name} (${p % 2 === 0 ? "auf einer Linie" : "im Zwischenraum"}${p === -2 || p === 10 ? ", auf einer Hilfslinie" : ""})` });
    const o = opts(r, name, LETTERS);
    return choiceTask(Object.assign({ q, hints: NOTE_HINTS, solution: name }, o));
  });
  gen("mu.note.rot", "noten", "Die rote Note in der Reihe", (r, lvl) => {
    const [lo, hi] = range(lvl), n = 5, ps = Array.from({ length: n }, () => r.int(lo, hi)), k = r.int(0, n - 1), name = nameOf(ps[k]);
    const q = `<div class="nwfigw">${staffSvg(ps, { hl: k, step: 34 })}</div>Wie heißt die <b>rote</b> Note?`;
    if (lvl === 3) return textTask({ q, accept: [name, TONE[ps[k]][1]], hints: NOTE_HINTS, solution: name });
    return choiceTask(Object.assign({ q, hints: NOTE_HINTS, solution: name }, opts(r, name, LETTERS)));
  });
  gen("mu.melodie", "noten", "Melodie lesen: Wie heißen die Töne?", (r, lvl) => {
    let ps, title = "";
    if (lvl >= 2 && r.chance(0.6)) { const [t, all] = r.pick(MELODIEN), n = lvl === 2 ? 4 : 5, st = r.int(0, all.length - n); ps = all.slice(st, st + n); title = ` aus „${t}“`; }
    else { const [lo, hi] = range(lvl); ps = Array.from({ length: lvl === 1 ? 3 : 4 }, () => r.int(lo, hi)); }
    const names = ps.map(nameOf), ans = names.join(" ");
    return textTask({ q: `<div class="nwfigw">${staffSvg(ps, { nums: true, step: 34 })}</div>Schreibe die Notennamen der Melodie${title} von links nach rechts (z. B. „c d e“).`, accept: [ans, names.join(""), names.join(", ")], hints: NOTE_HINTS.concat(["Nimm dir eine Note nach der anderen vor und zähle von einer Note, die du sicher kennst."]), solution: ans, pts: lvl === 3 ? 2 : 1 });
  });
  gen("mu.noten.fakt", "noten", "Notenlinien und Hilfslinien: Fragen", (r) => faktTask(r, NOTEN_FAKTEN, NOTE_HINTS));
  gen("mu.noten.stimmt", "noten", "Notennamen: Stimmt das?", (r) => stimmtTask(r, NOTEN_STIMMT, NOTE_HINTS[0]));
  gen("mu.noten.lage", "noten", "Linie oder Zwischenraum?", (r, lvl) => {
    const [lo, hi] = range(Math.max(lvl, 2)), p = r.int(lo, hi), name = nameOf(p);
    const lage = p === -2 || p === 10 ? "auf einer Hilfslinie" : p === -1 ? "unter der untersten Linie" : p === 9 ? "über der obersten Linie" : p % 2 === 0 ? "auf einer Linie" : "in einem Zwischenraum";
    // Eine Hilfslinie ist auch eine Linie: dann steht „auf einer Linie“ nicht zur Wahl
    const o = opts(r, lage, ["auf einer Linie", "in einem Zwischenraum", "auf einer Hilfslinie", "unter der untersten Linie", "über der obersten Linie"].filter((x) => !(lage === "auf einer Hilfslinie" && x === "auf einer Linie")));
    return choiceTask(Object.assign({ q: `<div class="nwfigw">${staffSvg([p])}</div>Wo liegt der Kopf dieser Note (${name})?`, hints: ["Geht eine Linie mitten durch den Notenkopf, liegt die Note auf der Linie. Liegt sie zwischen zwei Linien, liegt sie im Zwischenraum.", "Die kurzen Linien über oder unter dem Notensystem sind Hilfslinien."], solution: lage }, o));
  });

  // ---------- Generatoren: Notenwerte und Pausen ----------
  const WERT_HINTS = ["Ganze Note: hohler Kopf ohne Hals (4 Schläge). Halbe Note: hohler Kopf mit Hals (2). Viertelnote: ausgefüllter Kopf mit Hals (1). Achtelnote: mit Fähnchen (½).", "Die Ganze Pause hängt unter der Linie, die Halbe Pause sitzt auf der Linie. Die Viertelpause sieht aus wie ein Zickzack, die Achtelpause wie eine kleine 7."];
  gen("mu.wert.name", "werte", "Wie heißt dieser Notenwert?", (r, lvl) => {
    const [k, name] = r.pick(WERTE);
    const q = `<div class="nwfigw">${valueSvg(k, false)}</div>Wie heißt diese Note?`;
    if (lvl === 3) return textTask({ q, accept: WERT_ACC[k], hints: WERT_HINTS, solution: name });
    return choiceTask(Object.assign({ q, hints: WERT_HINTS, solution: name }, opts(r, name, WERTE.map((x) => x[1]))));
  });
  gen("mu.wert.schlag", "werte", "Wie lange dauert die Note?", (r, lvl) => {
    const art = r.int(0, lvl === 1 ? 1 : 2);
    if (art === 2) {
      // Wie viele kleine Noten passen in eine große? (nur ganzzahlige Verhältnisse)
      const [gi, ki] = r.pick([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]), g = WERTE[gi], k = WERTE[ki], n = g[2] / k[2];
      const pl = { halbe: "Halbe Noten", viertel: "Viertelnoten", achtel: "Achtelnoten" }[k[0]];
      return choiceTask(Object.assign({ q: `Wie viele <b>${pl}</b> dauern zusammen so lange wie eine <b>${g[1]}</b>?`, hints: WERT_HINTS.slice(0, 1).concat([`${g[1]} = ${g[4]}, ${k[1]} = ${k[4]}.`]), solution: `${n} ${pl}` }, opts(r, String(n), ["1", "2", "3", "4", "6", "8"])));
    }
    const [k, name, , , dauer] = r.pick(WERTE);
    if (art === 1) return choiceTask(Object.assign({ q: `Welche Note dauert <b>${dauer}</b>?`, hints: WERT_HINTS, solution: `${name}: ${dauer}` }, opts(r, name, WERTE.map((x) => x[1]))));
    const q = lvl === 1 ? `Wie lange dauert eine <b>${name}</b>?` : `<div class="nwfigw">${valueSvg(k, false)}</div>Wie viele Schläge dauert diese Note?`;
    return choiceTask(Object.assign({ q, hints: WERT_HINTS, solution: `${name}: ${dauer}` }, opts(r, dauer, WERTE.map((x) => x[4]))));
  });
  gen("mu.pause.name", "werte", "Wie heißt diese Pause?", (r, lvl) => {
    const [k, , , pname] = r.pick(WERTE);
    const q = `<div class="nwfigw">${valueSvg(k, true)}</div>Wie heißt diese Pause?`;
    if (lvl === 3) return textTask({ q, accept: PAUSE_ACC[k], hints: WERT_HINTS.slice().reverse(), solution: pname });
    return choiceTask(Object.assign({ q, hints: WERT_HINTS.slice().reverse(), solution: pname }, opts(r, pname, WERTE.map((x) => x[3]))));
  });
  gen("mu.wert.rechnen", "werte", "Notenwerte zusammenzählen", (r, lvl) => {
    // Summe immer ganzzahlig: Achtel kommen paarweise
    const pool = lvl === 1 ? [2, 1] : [4, 2, 1, 0.5];
    let vals = [], sum = 0;
    const n = lvl === 1 ? 2 : lvl === 2 ? 3 : 4;
    for (let i = 0; i < n; i++) { const v = r.pick(pool); if (v === 0.5) { vals.push(0.5, 0.5); sum += 1; } else { vals.push(v); sum += v; } }
    const nm = { 4: "Ganze Note", 2: "Halbe Note", 1: "Viertelnote", 0.5: "Achtelnote" };
    return numTask({ q: `<div class="nwfigw">${rhythmSvg(vals)}</div>Wie viele Schläge dauern diese Noten <b>zusammen</b>?`, ans: sum, hints: WERT_HINTS.slice(0, 1).concat([`Zähle der Reihe nach: ${vals.map((v) => nm[v]).join(" + ")}.`]), solution: `${vals.map((v) => (v === 0.5 ? "½" : v)).join(" + ")} = ${sum} Schläge`, unit: "Schläge" });
  });
  gen("mu.wert.fakt", "werte", "Notenwerte und Pausen: Fragen", (r) => faktTask(r, WERT_FAKTEN, WERT_HINTS));
  gen("mu.wert.stimmt", "werte", "Notenwerte: Stimmt das?", (r) => stimmtTask(r, WERT_STIMMT, WERT_HINTS[0]));

  // ---------- Generatoren: Puls, Takt, Rhythmus ----------
  const TAKT_HINTS = ["Puls (Grundschlag): gleichmäßige Schläge, gibt das Tempo an. Takt: regelmäßig betonte Schläge gliedern den Grundschlag in Gruppen. Rhythmus: die gespielten Töne fallen nicht immer mit dem Grundschlag zusammen.", "Taktangabe: oben die Anzahl der Grundschläge, unten der Notenwert des Grundschlags (4 = Viertel)."];
  gen("mu.begriff", "takt", "Puls, Takt oder Rhythmus?", (r, lvl) => {
    const [name, saetze, acc] = r.pick(BEGRIFFE), s = r.pick(saetze);
    const q = `Welcher Begriff passt? <span class="nwsatz">${s}</span>`;
    if (lvl === 3) return textTask({ q, accept: acc, hints: TAKT_HINTS, solution: name });
    return choiceTask(Object.assign({ q, hints: TAKT_HINTS, solution: name }, opts(r, name, BEGRIFFE.map((x) => x[0]), 3)));
  });
  gen("mu.takt.luecke", "takt", "Musik im Takt: Lückentext", (r, lvl) => lueckeTask(r, TAKT_LUECKEN, lvl));
  gen("mu.takt.fakt", "takt", "Taktarten: Fragen", (r) => faktTask(r, TAKT_FAKTEN, TAKT_HINTS.slice().reverse()));
  gen("mu.takt.stimmt", "takt", "Puls, Takt, Rhythmus: Stimmt das?", (r) => stimmtTask(r, TAKT_STIMMT, TAKT_HINTS[0]));
  // einen Takt mit n Schlägen füllen (Achtel als Paar = 1 Schlag)
  function fillBar(r, n, allowWhole) {
    const out = [];
    let left = n;
    while (left > 0) {
      const c = [1, 1, 2, "pair"].concat(allowWhole && left === 4 ? [4] : []).filter((v) => (v === "pair" ? 1 : v) <= left);
      const v = r.pick(c);
      if (v === "pair") { out.push(0.5, 0.5); left -= 1; } else { out.push(v); left -= v; }
    }
    return out;
  }
  gen("mu.takt.art", "takt", "Welche Taktart passt?", (r, lvl) => {
    const n = r.pick([2, 3, 4]), bars = lvl === 1 ? 1 : 2;
    let vals = [];
    for (let b = 0; b < bars; b++) vals = vals.concat(fillBar(r, n, false));
    const right = `${n}/4-Takt`;
    return choiceTask(Object.assign({ q: `<div class="nwfigw">${rhythmSvg(vals, { ends: true, bars: Array.from({ length: bars }, (_, i) => (i + 1) * n) })}</div>Welche Taktart passt zu ${bars === 1 ? "diesem Takt" : "diesen Takten"}?`, hints: ["Zähle in einem Takt die Schläge: Viertel = 1, Halbe = 2, zwei Achtel mit Balken = 1.", "2 Schläge = 2/4-Takt, 3 Schläge = 3/4-Takt, 4 Schläge = 4/4-Takt."], solution: `${n} Schläge pro Takt: ${right}` }, opts(r, right, ["2/4-Takt", "3/4-Takt", "4/4-Takt"], 3)));
  });
  gen("mu.takt.strich", "takt", "Wo ist der Taktstrich?", (r, lvl) => {
    const n = r.pick(lvl === 1 ? [2, 4] : [2, 3, 4]), first = fillBar(r, n, lvl === 3), rest = fillBar(r, n, false);
    const vals = first.concat(rest);
    return numTask({ q: `<div class="nwfigw">${rhythmSvg(vals, { sig: [n, 4], nums: true })}</div>Hier fehlen die Taktstriche. <b>Nach der wievielten Note</b> kommt der erste Taktstrich?`, ans: first.length, hints: [`Im ${n}/4-Takt hat jeder Takt ${n} Viertelschläge. Zähle mit: Viertel = 1, Halbe = 2, Ganze = 4, Achtel = ½.`, "Zähle die Schläge Note für Note, bis du genau " + n + " erreichst."], solution: `Nach Note ${first.length}: ${first.map((v) => (v === 0.5 ? "½" : v)).join(" + ")} = ${n} Schläge`, unit: "" });
  });
  gen("mu.takt.fehlt", "takt", "Welche Note fehlt im Takt?", (r, lvl) => {
    const n = r.pick(lvl === 1 ? [4] : [3, 4]), miss = r.pick(lvl === 1 ? [1, 2] : [0.5, 1, 2]);
    // vorhandene Noten: zusammen n - miss Schläge
    let left = n - miss, have = [];
    if (miss === 0.5) { have.push(0.5); left -= 0.5; }
    while (left > 0) { const v = left >= 2 && r.chance(0.5) ? 2 : 1; have.push(v); left -= v; }
    have = miss === 0.5 ? have : r.shuffle(have);
    const nm = { 2: "Halbe Note", 1: "Viertelnote", 0.5: "Achtelnote" }, right = nm[miss];
    return choiceTask(Object.assign({ q: `Im <b>${n}/4-Takt</b> stehen schon: <b>${have.map((v) => nm[v]).join(" + ")}</b>. Welche <b>eine</b> Note fehlt noch, damit der Takt voll ist?`, hints: [`Ein ${n}/4-Takt hat ${n} Schläge. Halbe = 2, Viertel = 1, Achtel = ½.`, `Schon da: ${have.map((v) => (v === 0.5 ? "½" : v)).join(" + ")} = ${n - miss} Schläge.`], solution: `Es fehlt ${miss === 0.5 ? "ein halber Schlag" : miss === 1 ? "1 Schlag" : "2 Schläge"}: ${right}` }, opts(r, right, ["Ganze Note", "Halbe Note", "Viertelnote", "Achtelnote"])));
  });

  // ---------- Generatoren: Orchester ----------
  const ORCH_HINTS = ["Streicher: Violine, Bratsche, Cello, Kontrabass. Holzbläser: Flöte, Oboe, Klarinette, Fagott. Blechbläser: Trompete, Horn, Posaune, Tuba. Schlagwerk: Pauken, Becken, Trommeln, Triangel.", "Aufstellung: vorne links und rechts die Streicher (die Kontrabässe hinten rechts), in der Mitte direkt vor dem Dirigenten die Holzbläser, dahinter die Blechbläser, ganz hinten das Schlagwerk."];
  gen("mu.orch.gruppe", "orchester", "Zu welcher Gruppe gehört das Instrument?", (r, lvl) => {
    const [ins, gr, acc] = r.pick(INSTR);
    const q = `Zu welcher Instrumentengruppe gehört <b>${ins}</b>?`;
    if (lvl === 3) return textTask({ q, accept: [gr, gr.replace("ä", "ae"), gr === "Schlagwerk" ? "Schlaginstrumente" : gr], hints: ORCH_HINTS, solution: gr });
    return choiceTask(Object.assign({ q, hints: ORCH_HINTS, solution: `${ins}: ${gr}` }, opts(r, gr, GRUPPEN)));
  });
  gen("mu.orch.instr", "orchester", "Welches Instrument gehört dazu?", (r, lvl) => {
    const gr = r.pick(GRUPPEN), mine = INSTR.filter((x) => x[1] === gr), [ins] = r.pick(mine), others = INSTR.filter((x) => x[1] !== gr).map((x) => x[0]);
    if (lvl === 3) {
      const acc = Array.from(new Set(mine.flatMap((x) => x[2])));
      return textTask({ q: `Nenne ein Instrument der <b>${gr}</b>.`, accept: acc, hints: ORCH_HINTS, solution: mine.map((x) => x[0]).join(", ") });
    }
    const o = opts(r, ins, [ins].concat(others));
    return choiceTask(Object.assign({ q: `Welches Instrument gehört zu den <b>${gr}</b>?`, hints: ORCH_HINTS, solution: `${ins} (${gr}: ${mine.map((x) => x[0]).join(", ")})` }, o));
  });
  gen("mu.orch.platz", "orchester", "Aufstellung des Orchesters", (r, lvl) => {
    const gr = r.pick(GRUPPEN), q = `<div class="nwfigw">${orchesterSvg(GRUPPE_KEY[gr])}</div>Welche Instrumentengruppe sitzt an der <b>rot markierten</b> Stelle?`;
    if (lvl === 3) return textTask({ q, accept: [gr, gr.replace("ä", "ae")], hints: ORCH_HINTS.slice().reverse(), solution: `${gr} (auf dem Arbeitsblatt ${FARBE[gr]})` });
    return choiceTask(Object.assign({ q, hints: ORCH_HINTS.slice().reverse(), solution: `${gr} (auf dem Arbeitsblatt ${FARBE[gr]})` }, opts(r, gr, GRUPPEN)));
  });
  gen("mu.orch.fakt", "orchester", "Orchester und Partitur: Fragen", (r) => faktTask(r, ORCH_FAKTEN, ORCH_HINTS.slice().reverse()));
  gen("mu.orch.stimmt", "orchester", "Orchester: Stimmt das?", (r) => stimmtTask(r, ORCH_STIMMT, ORCH_HINTS[0]));
  gen("mu.partitur", "orchester", "Orchester-Wörter schreiben", (r, lvl) => {
    const v = r.pick([
      ["Wie heißt das Notenbuch, in dem die Stimmen aller Instrumente untereinander stehen?", ["Partitur"]],
      ["Wie heißt die Person, die das Orchester leitet?", ["Dirigent", "Dirigentin"]],
      ["Wie heißt die Instrumentengruppe mit Pauken, Becken und Trommeln?", ["Schlagwerk", "Schlaginstrumente"]],
      ["Wie heißt das größte Streichinstrument?", ["Kontrabass"]],
      ["Wie heißt die Gruppe mit Flöte, Oboe, Klarinette und Fagott?", ["Holzbläser", "Holzblasinstrumente"]],
      ["Wie heißt die Gruppe mit Trompete, Horn, Posaune und Tuba?", ["Blechbläser", "Blechblasinstrumente"]],
      ["Wie heißt die Gruppe mit Violine, Bratsche, Cello und Kontrabass?", ["Streicher", "Streichinstrumente"]],
      ["Welche Instrumentengruppe sitzt vorne links und rechts vom Dirigenten?", ["Streicher", "Streichinstrumente"]],
      ["Welche Instrumentengruppe sitzt in der Mitte, direkt vor dem Dirigenten?", ["Holzbläser", "Holzblasinstrumente"]],
      ["Welche Instrumentengruppe sitzt ganz hinten im Orchester?", ["Schlagwerk", "Schlaginstrumente"]],
      ["Wie heißt das Streichinstrument, das man zwischen den Knien hält und das tiefer klingt als die Bratsche?", ["Cello", "Violoncello"]],
    ]);
    return textTask({ q: v[0], accept: v[1], hints: [ORCH_HINTS[lvl === 1 ? 1 : 0], "Das Wort beginnt mit " + v[1][0][0] + "."], solution: v[1][0] });
  });

  // ---------- Generatoren: Mozart ----------
  const MOZ_HINTS = ["Lies auf deinen zwei Arbeitsblättern über Mozart nach (rot markierte Stellen).", "Geboren 27.1.1756 in Salzburg, gestorben 5.12.1791 in Wien. Vater Leopold, Mutter Anna Maria, Schwester Nannerl, Frau Constanze, Freund Joseph Haydn."];
  gen("mu.mozart.fakt", "mozart", "Mozart: Fragen", (r) => faktTask(r, MOZART_FAKTEN, MOZ_HINTS));
  gen("mu.mozart.zahl", "mozart", "Mozart: Zahlen und Jahre", (r) => {
    const [q, ans, hint] = r.pick(MOZART_ZAHLEN);
    return numTask({ q, ans, hints: [hint, MOZ_HINTS[1]], solution: String(ans) });
  });
  gen("mu.mozart.stimmt", "mozart", "Mozart: Stimmt das?", (r) => stimmtTask(r, MOZART_STIMMT, MOZ_HINTS[0]));
  gen("mu.mozart.steckbrief", "mozart", "Mozart-Steckbrief (wie in der Probe)", (r) => {
    const [q, acc, sol] = r.pick(MOZART_STECKBRIEF);
    return textTask({ q, accept: acc, hints: [MOZ_HINTS[1], sol ? "Zum Beispiel: " + acc[0][0].toUpperCase() + "…" : "Das Wort beginnt mit " + acc[0][0].toUpperCase() + "."], solution: sol || acc[0] });
  });
  gen("mu.mozart.luecke", "mozart", "Mozart: Lückentext", (r, lvl) => lueckeTask(r, MOZART_LUECKEN, lvl));

  // ---------- Themen ----------
  const MUT = [
    { id: "orchester", name: "Das Orchester", icon: "🎻", lern: true, fach: "musik" },
    { id: "noten", name: "Notennamen im Violinschlüssel", icon: "🎼", lern: true, fach: "musik" },
    { id: "werte", name: "Notenwerte und Pausen", icon: "🎵", lern: true, fach: "musik" },
    { id: "takt", name: "Puls, Takt und Rhythmus", icon: "🥁", lern: true, fach: "musik" },
    { id: "mozart", name: "Wolfgang Amadeus Mozart", icon: "🎹", lern: true, fach: "musik" },
  ];
  MUT.forEach((t) => { t.gens = Object.values(G).filter((g) => g.topic === t.id).map((g) => g.id); TOPICS.push(t); });
  const MERKE = {
    orchester: "Vier Instrumentengruppen: Streicher (Violine, Bratsche, Cello, Kontrabass), Holzbläser (Flöte, Oboe, Klarinette, Fagott), Blechbläser (Trompete, Horn, Posaune, Tuba), Schlagwerk (Pauken, Becken, Trommeln, Triangel). Aufstellung: vorne links und rechts die Streicher (die Kontrabässe hinten rechts), in der Mitte direkt vor dem Dirigenten die Holzbläser, dahinter die Blechbläser, ganz hinten das Schlagwerk. Auf dem Arbeitsblatt: Streicher gelb, Holzbläser grün, Blechbläser blau, Schlagwerk pink/rot. Die Partitur ist das Notenbuch, in dem alle Stimmen untereinander stehen: Man sieht, wer wann was spielt.",
    noten: "Noten liegen auf den Linien oder in den Zwischenräumen, entscheidend ist der Notenkopf. Linien von unten: e – g – h – d – f („Eine Giraffe hat Durchfall“, in „Durchfall“ stecken d und f). Zwischenräume von unten: f – a – c – e. Unter der untersten Linie hängt das d, auf der Hilfslinie darunter steht das c. Über der obersten Linie sitzt das g, auf der Hilfslinie darüber steht das a. Tonreihe: c – d – e – f – g – a – h – c (im Deutschen h, nicht b).",
    werte: "Ganze Note = 4 Schläge (hohler Kopf, kein Hals). Halbe Note = 2 Schläge (hohler Kopf mit Hals). Viertelnote = 1 Schlag (ausgefüllt mit Hals). Achtelnote = ½ Schlag (mit Fähnchen; zwei Achtel oft mit Balken). Zu jeder Note gibt es eine Pause gleicher Länge: Die Ganze Pause hängt unter der Linie, die Halbe Pause sitzt auf der Linie.",
    takt: "Puls (Grundschlag): gleichmäßig aufeinanderfolgende Schläge, er gibt das Tempo an (schnell wie ein Gepard, langsam wie eine Schnecke). Takt: Bestimmte Schläge werden regelmäßig betont (leichte und schwere Schläge), so wird der Grundschlag in Gruppen gegliedert; der erste Schlag ist betont. Rhythmus: Die gespielten Töne fallen nicht immer mit dem Grundschlag zusammen. Taktangabe: oben die Anzahl der Grundschläge, unten der Notenwert (2/4, 3/4, 4/4).",
    mozart: "Wolfgang Amadeus Mozart: geboren am 27. Januar 1756 in Salzburg, gestorben am 5. Dezember 1791 in Wien (35 Jahre). Vater Leopold, Mutter Anna Maria, Schwester Maria Anna (Nannerl, 5 Jahre älter). Von 7 Kindern überlebten nur 2. Amadeus = Gottlieb (amare = lieben, deus = Gott). Wunderkind: Klavier mit 3, Geige mit 4, absolutes Gehör. Mit 8 Jahren große Reise (Holland, Belgien, Frankreich, England, Konzerte in Paris und London, Kaiserin Maria Theresia), später drei Reisen nach Italien. Gereist wurde in einer unbequemen, ungeheizten Postkutsche (höchstens 50 km am Tag); auf der Heimreise waren Wolfgang und Nannerl todkrank (Typhus, später noch Pocken). Sein Geburtshaus steht in Salzburg. Keine Schule, der Vater unterrichtete ihn. Frau: Constanze (Heirat 1782), lebte in Wien. Freund: Joseph Haydn. 1787 besuchte ihn der 16-jährige Beethoven. Werke: Kleine Nachtmusik, Die Zauberflöte, Requiem (Totenmesse, unvollendet).",
  };

  // ---------- Probearbeit Musik ----------
  function probearbeit(seed) {
    const r = R(seed), s = () => r.int(1, 2 ** 31 - 1);
    const mk = (g, l) => A.make(g, l, s());
    const parts = [
      ["Das Orchester", [["mu.orch.platz", 2], ["mu.orch.platz", 3], ["mu.orch.gruppe", 2], ["mu.orch.instr", 3], ["mu.orch.instr", 3], ["mu.orch.fakt", 2]]],
      ["Notennamen", [["mu.note", 2], ["mu.note", 3], ["mu.note.rot", 3], ["mu.melodie", 2], ["mu.noten.fakt", 2]]],
      ["Notenwerte und Pausen", [["mu.wert.name", 2], ["mu.wert.schlag", 2], ["mu.pause.name", 2], ["mu.pause.name", 3], ["mu.wert.rechnen", 2]]],
      ["Puls, Takt und Rhythmus", [["mu.begriff", 2], ["mu.begriff", 3], ["mu.takt.luecke", 2], ["mu.takt.art", 2], ["mu.takt.strich", 2], ["mu.takt.fehlt", 2]]],
      ["Wolfgang Amadeus Mozart", [["mu.mozart.fakt", 2], ["mu.mozart.fakt", 2], ["mu.mozart.zahl", 2], ["mu.mozart.stimmt", 1], ["mu.mozart.steckbrief", 3], ["mu.mozart.steckbrief", 3]]],
    ];
    const seen = new Set(); // keine Frage doppelt in der Probearbeit
    return parts.map(([title, ts], i) => ({ nr: i + 1, title, tasks: ts.map(([g, l]) => {
      let t = mk(g, l);
      for (let k = 0; k < 30 && seen.has(t.q); k++) t = mk(g, l);
      seen.add(t.q);
      if (t.kind === "text") t.pts = Math.max(t.pts, 2);
      return t;
    }) }));
  }

  const api = { norm, TONE, nameOf, LETTERS, LINIEN, RAEUME, MELODIEN, NOTEN_FAKTEN, NOTEN_STIMMT, WERTE, WERT_ACC, PAUSE_ACC, WERT_FAKTEN, WERT_STIMMT, BEGRIFFE, TAKT_LUECKEN, TAKT_FAKTEN, TAKT_STIMMT, GRUPPEN, INSTR, ORCH_FAKTEN, ORCH_STIMMT, MOZART_FAKTEN, MOZART_ZAHLEN, MOZART_STIMMT, MOZART_STECKBRIEF, MOZART_LUECKEN, staffSvg, valueSvg, rhythmSvg, orchesterSvg, yOf, MERKE, probearbeit, TOPICS: MUT };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MUSIK = api;
})(typeof self !== "undefined" ? self : this);
