---
name: emma-inhalte
description: Aufgaben, Themen, Probearbeiten und Zeichnungen für die App „Capy & Schule“ (Klasse 5; Biologie, Naturwissenschaften, Mathe, Musik) aus Fotos von Arbeitsblättern, Heft- oder Buchseiten erstellen oder ändern. Nutzen, wenn Fotos mit Unterrichtsstoff kommen, ein neues Fach oder Thema angelegt wird, ein Lernzettel abgeglichen werden soll („fehlt etwas?“, „hast du alles drin?“) oder Fragen sich wiederholen.
---

# Inhalte für Capy & Schule

## Aufbau
- **Fächer:** `FACH` in `public/app.js` (Symbol, Name, Reiter, `arb` = Name der Arbeit im Countdown, `head`, optional `neu`). Die Reiter-Liste steht in `vHome` (`["bio", "nw", "mathe", "musik"]`).
- **Ein Fach, eine Datei:** `public/bio.js`, `public/nw.js` und `public/musik.js` als Vorbild, Mathe in `public/aufgaben.js`. Die Datei enthält:
  - Datenlisten (Fakten, Wahr/Falsch, Lückentexte),
  - Erzeuger `gen(id, topic, name, (r) => …)` mit Aufgabenarten wie `textTask` und Auswahl,
  - Themen (`{ id, name, icon, lern: true, fach }`; ohne `lern: true` erscheint ein Thema als Extra, nicht auf dem Lernzettel),
  - `MERKE`-Texte je Thema,
  - `probearbeit(seed)` mit Gruppen wie in der echten Arbeit.
- **Zeichnungen** sind eigene SVGs (`skelettSvg`, `gebissSvg`, `wolfSvg`, in Musik `staffSvg`, `rhythmSvg`, `orchesterSvg`) mit Beschriftungsfeldern. Koordinaten als Zahlen-Arrays, keine zusammengesetzten Pfad-Strings (Vorfall: kaputte Ohren „M0+22“).
- Neue Datei: `index.html`, `sw.js` (`FILES`), Version, siehe Skill `emma-release`.

## Aus Fotos arbeiten
1. Alles lesen und den Stoff als Liste ordnen (Thema → Fakten → typische Fragen der Arbeit).
2. **Was unsicher ist, dem Vater als kurze Liste zurückgeben** (unleserlich, widersprüchlich, fehlt auf dem Foto). Nicht raten.
3. Material der Lehrkraft darf benutzt werden. Fragen, Texte und Bilder trotzdem **selbst formulieren und zeichnen**, nichts abschreiben oder abfotografieren. Keine Fotos, Namen oder Noten ins Repository.
4. Was die Lehrkraft genau so verlangt (Fachbegriffe, Zahlen wie die Zahnformel, Rassen mit Aufgabe), wird wörtlich übernommen und als richtige Antwort akzeptiert. Varianten kommen in `accept`, die Normalform steht vorn.

## Qualitätsregeln
- **Keine Wiederholungen:** Pro Erzeuger genug Varianten, mindestens etwa 8 verschiedene Fragen. Die App überspringt die letzten 60 Fragen der Sitzung (`seenQ`). Das hilft aber nur, wenn es genug gibt. Vorfall: „Gradnetz: Zahlen“ kam 8-mal gleich.
- **Lückentexte und Tabellen immer gemischt:** Reihenfolge der Zeilen, Sätze und Lücken bei jeder Aufgabe neu mischen, nie die Reihenfolge vom Arbeitsblatt oder Heft übernehmen. Sonst verrät die Position die Antwort (Vorfall: „Haus der Vierecke“ stand immer von oben nach unten). Ein Test prüft, dass die Reihenfolge wechselt.
- **Grammatik darf die Lösung nicht verraten:** Bei Auswahl und Lückentext passen alle falschen Antworten grammatisch genauso in die Lücke wie die richtige: gleicher Artikel (der/die/das, ein/eine), gleiche Zahl (Einzahl/Mehrzahl), gleiche Wortart (Nomen, Adjektiv, Verb). Nie ein einzelnes Adjektiv zwischen Nomen oder ein einziges weibliches Wort neben männlichen. Mindestens eine weitere grammatisch passende, aber fachlich falsche Antwort muss dabei sein. Ein Test prüft Wortart, Geschlecht und Zahl (Muster: `tools/test-vierecke.mjs`).
- **Wahr/Falsch ausgewogen:** ungefähr gleich viele wahre und falsche Aussagen, falsche Aussagen plausibel und nicht albern.
- Antworten eindeutig: Bei Auswahlfragen darf keine zweite Antwort auch stimmen. `tools/test-<fach>.mjs` prüft das.
- Kurze Merksätze und Hilfen in Stufen (Tipp, nächster Schritt, Lösung). Der Ton ist ermutigend.
- Freischalten neuer Teile oder Orte bleibt langsam, siehe `emma-release`.

## Tests
- `tools/test-<fach>.mjs`: Datenlisten vollständig, jede Aufgabe lösbar, akzeptierte Antworten eindeutig, Zeichnungen enthalten alle Teile. Wo es geht, die Antwort **aus der Zeichnung zurücklesen** (Musik: Notenname aus der Höhe des Notenkopfs, Schläge aus den Notenköpfen), statt nur die Daten mit sich selbst zu vergleichen.
- Abwechslung so messen wie die App: Frage **und** Antwort (`q + "|" + answer`), nicht nur die Frage.
- `tools/e2e-<fach>.mjs`: Themen sichtbar, eine Runde spielen, Probearbeit, Handy-Breite ohne seitliches Scrollen, alter Spielstand.
- Neues Thema oder Fach: feste Zählungen anpassen (`.tcard`-Anzahl, Reiter in `e2e-bio`, `e2e-faecher`, `e2e-nw`) und in `pages.yml` eintragen.
- Einmaliges Umschalten auf ein neues Fach (`S.flags.<fach>1`, in `fresh()` schon `true`): Tests mit alten Spielständen, die ein anderes Fach erwarten, brauchen dann dieses Flag im Stand (Beispiel `e2e-bio`, Abschnitt 5).
