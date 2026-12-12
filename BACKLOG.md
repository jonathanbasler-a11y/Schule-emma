# Backlog

Offene Punkte, die noch nicht gebaut sind. Neueste oben. Erledigtes mit Version und PR abhaken oder entfernen.

## Versionsnummer nicht überall sichtbar (gemeldet 12.12.2026)

**Problem:** Die Versionsnummer (Knopf `#ver`, unten rechts) ist nicht auf jeder Seite zu sehen. Eltern können so nicht sicher prüfen, ob die neue Version schon geladen ist.

**Vermutete Ursachen:**
- `public/style.css` (`#ver`): `z-index: 6`. Inhalte und Leisten mit höherem z-index (z. B. `.top` 10, `.toast` 40, `.sheetwrap` 60) liegen darüber.
- Unten rechts sitzt er auf Inhalten, die beim Scrollen darunter durchlaufen. Es gibt kein `env(safe-area-inset-bottom)`, deshalb liegt er auf dem iPad an der Home-Leiste.
- Die Schrift ist sehr klein (11 px).

**Ziel:** Die Versionsnummer ist auf jeder Hauptseite (Start, jedes Fach, Runde, Ergebnis, Probearbeit, Eltern-Bereich) lesbar, ohne etwas zu verdecken. Zusätzlich steht sie fest im Eltern-Bereich neben der Sicherung.

**Umsetzungsidee:**
- `bottom: max(6px, env(safe-area-inset-bottom))`, z-index über Inhalt, aber unter Dialogen.
- `showVersion()` (`public/app.js`) auch im Eltern-Bereich anzeigen.

**Test:** In einem e2e-Test für jede Hauptansicht auf iPad (820×1180) und Handy (375×740) prüfen, dass `#ver` sichtbar ist und `document.elementFromPoint` auf seine Mitte den Knopf selbst trifft.
