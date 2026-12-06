# Capy & Schule (Mathe und Naturwissenschaften)

Lern-App fürs iPad zum Üben für Klassenarbeiten in Klasse 5 (Mathe ab Kapitel I „Die natürlichen Zahlen“). Mochi, das Capybara, übt mit.

## Sicherheit und Privatsphäre
- Kein Server, kein Konto, keine Werbung, keine Tracker. Die App lädt nichts von fremden Adressen; alles kommt aus diesem Ordner.
- Strenge Inhaltsregeln (Content-Security-Policy in `public/index.html`): nur eigene Skripte, keine Verbindungen nach außen, keine Formulare, kein Referrer.
- Der Spielstand bleibt auf dem Gerät. Beim Laden und beim Einlesen einer Sicherungsdatei wird er gesäubert (kein HTML, Längen- und Größengrenzen), damit eine fremde Datei keinen Code einschleusen kann.
- Veröffentlichung nur aus `main`, Aktionen per Commit-SHA festgelegt, Schreibrechte nur im Veröffentlichungs-Schritt.
- Test: `node tools/test-sicherheit.mjs` (läuft bei jedem Push).
- Ins Repository kommen keine Namen, Noten, Fotos oder Schulangaben.

## Cozy Winter
Die App ist im Winter-Design (Schnee, Eisblau, Tannengrün, dazu Schneefall, der sich ausschalten lässt; in den Einstellungen gibt es auch das Herbst-Design). Mochi hat über 50 Teile: Mützen, Brillen, Schals, Schmuck, Pullover und Jacken, Dinge in der Hand, Flügel und kleine Freunde, nur ein kleiner Startsatz (9 Teile) ist gleich frei, der Rest wird gleichmäßig bis 1450 Schneeflocken freigeschaltet (ein neues Teil alle ca. 30 Punkte), pro Bereich ein Teil. Dazu 15 Orte (4 gleich frei, der Rest gestaffelt) (Onsen im Schnee, Winterwald, Berghütte, Eissee, Weihnachtsmarkt, Iglu, Nordlicht, Weihnachtsbaum, Lebkuchenhaus …). Code in `public/garderobe.js`, Tests `tools/test-garderobe.mjs` und `tools/e2e-winter.mjs`.

Themen-Sets: 5 Sets (Weltraum, Eiszauber, Weihnachtsbäckerei, Polarnacht, Goldener Tag, je 20 Teile und 2 Orte, zusammen 100 Teile und 10 Orte) erscheinen nacheinander (15.11., 17.11., 19.11., 21.11., 23.11.). Ihre Punkte zählen ab dem Stand beim Update (`flags.xpBase`), damit auch bei vielen gesammelten Punkten wieder etwas zum Sammeln da ist. Die Teile sind die Grundteile in neuen Farben (`shiftHue` in `public/garderobe.js`); neue Sets lassen sich in `C.THEMES` ergänzen.

Fragen wiederholen sich nicht: in den Übungsrunden wird eine bereits gestellte Frage (die letzten 60 der Sitzung) übersprungen, und „Gradnetz: Zahlen“ hat jetzt viele verschiedene Fragen.

Der Fortschritt geht nicht verloren: Er wird zweifach im Browser und zusätzlich in IndexedDB gespeichert (und beim Schließen noch einmal), ein beschädigter Stand wird aus der Kopie wiederhergestellt. In den Einstellungen gibt es „Sicherung speichern“ (Datei `capy-sicherung-Datum.json`) und „Sicherung laden“. Die Versionsanzeige oben zeigt „gesichert ✓“ oder wird amber, wenn die letzte Sicherungsdatei älter als 3 Tage ist; Antippen speichert eine Sicherung. Test: `tools/e2e-sicherung.mjs`.

## Naturwissenschaften (Klasse 5, Erde im Weltall)
Oben auf der Startseite wählt man das Fach. Themen nach den Heftseiten und Arbeitsblättern: Sonnensystem und Planeten (Merksatz, innere und äußere Planeten, Steckbriefe), Sterne, Planeten und Monde, ein Tag auf der ISS, Gradnetz der Erde (mit Zeichnungen zum Beschriften). Fehlerkiste und Probearbeit mit Notenschätzung gibt es auch hier (`public/nw.js`, Tests `tools/test-nw.mjs` und `tools/e2e-nw.mjs`).

Fächer: Biologie, Naturwissenschaften (NW), Mathe und Musik. Der Mathe-Stoff der Klassenarbeit vom 9.11. steht im **Archiv** und bleibt zum Üben; neue Mathe-Themen folgen für die Mathe-LZK am 21.12. (Termine in den Einstellungen änderbar, `tools/e2e-faecher.mjs`).

Das Fach **Biologie** (Hund) hat zehn Themen nach den Arbeitsblättern, Heftseiten und dem Buch (S. 20 bis 27), darunter Körpersprache (mit eigenen Wolf-Bildern A, B, C), Geruchssinn (Zahlen aus dem Buch) sowie Bedürfnisse und Hundehaltung, Polarwolf und Grauwolf: der Hund als Säugetier (Nasentier, Ohrentier, Zehengänger, Hetzjäger), das Hundeskelett (12 Teile wie auf dem Arbeitsblatt, dazu Knie und Oberarm) und das Raubtiergebiss mit Zahnformel (beide mit eigenen Zeichnungen zum Beschriften), Hunderassen und Hundearbeit, ein Welpe wird geboren, vom Wolf zum Hund (Domestizierung, Züchtung, Rudel, Körpersprache) und Hund und Katze im Vergleich (Tabelle aus dem Heft: Körperbau, Krallen, Sinne, Jagd, Lebensweise, Abstammung; Katze steht jetzt auf dem Lernzettel und in der Probearbeit). Alle Fragen und Bilder sind selbst gemacht, Fehlerkiste und Probearbeit mit Notenschätzung wie in den anderen Fächern. Die Bio-Arbeit ist am 4.12.2026 (Standardtermin, in den Einstellungen änderbar; ohne Termin gibt es keinen Countdown). Code in `public/bio.js`, Tests `tools/test-bio.mjs` und `tools/e2e-bio.mjs`; beim ersten Start mit Version 9 wird einmal auf Biologie umgeschaltet.

## Musik (Klasse 5)
Fünf Themen nach den Arbeitsblättern: das Orchester (Instrumentengruppen, Aufstellung mit eigener Zeichnung, Partitur), Notennamen im Violinschlüssel (Linien e – g – h – d – f, Zwischenräume f – a – c – e, Hilfslinien für c1 und a2, Melodien aus „Erste Stücke“ lesen), Notenwerte und Pausen, Puls, Takt und Rhythmus (Taktarten 2/4, 3/4, 4/4, Taktstriche setzen) sowie Wolfgang Amadeus Mozart. Notenzeilen, Noten, Pausen und Orchester sind eigene Zeichnungen. Fehlerkiste und Probearbeit (5 Aufgabengruppen) wie in den anderen Fächern. Die Musik-Arbeit ist am 9.12.2026 (in den Einstellungen änderbar); beim ersten Start mit Version 17 wird einmal auf Musik umgeschaltet. Code in `public/musik.js`, Tests `tools/test-musik.mjs` und `tools/e2e-musik.mjs`.

## Mathe
- **Alle Themen vom Lernzettel einzeln üben:**
  - Zahlenstrahl
  - Stellentafel und Zahlwörter
  - Runden
  - schriftlich plus, minus, mal und geteilt
  - Fachbegriffe
  - Platzhalter, Zahlenmauern und Rechenketten
  - Sachaufgaben
  - Zweiersystem
  - römische Zahlen
  - Diagramme
  - als Extra: Längen
  - Die Aufgaben werden jedes Mal neu erzeugt, ähnlich wie im Buch (S. 6–37) und im Arbeitsheft, aber nicht genau dieselben.
- **Hilfe in Stufen:** erst ein Tipp, dann der nächste Schritt, dann der ganze Lösungsweg.
- **Fehlerkiste:** Falsche Aufgaben kommen wieder, bis sie zweimal hintereinander richtig sind.
- **Probearbeit mit Zeit (Standard 45 Minuten):**
  - aufgebaut wie der Buch-Test S. 37
  - Punkte pro Aufgabe, beim schriftlichen Rechnen auch für den Überschlag
  - am Ende eine Note mit Tendenz
  - Der Notenschlüssel ist änderbar und als Schätzung beschriftet.
- **Gemütlich:**
  - Herbst-Farben, abends dunkel
  - Mochi mit Outfits zum Freischalten
  - Orte (Onsen, Herbstwald, …)
  - Sticker-Album, Sprüche, Witze und Capybara-Fakten
  - Lo-fi-Musik, die in der App erzeugt wird (keine Dateien)
- Funktioniert **offline**. Der Fortschritt bleibt auf dem Gerät (localStorage `capy-mathe-v1`).

## Aufs iPad
1. In Safari die Adresse öffnen: `https://jonathanbasler-a11y.github.io/Schule-emma/`
2. Teilen → „Zum Home-Bildschirm“

## Entwicklung
- `public/aufgaben.js`: Aufgaben-Generatoren (laufen im Browser und in Node)
- `public/capy.js`: Mochi, Orte, Sprüche, Klänge, Musik
- `public/app.js`: Oberfläche
- `public/style.css`: Gestaltung
- Tests:
  - `node tools/test-aufgaben.mjs`
  - `node tools/e2e.mjs [screenshot-ordner]`
  - `node tools/test-offline.mjs`
  - Für die Browser-Tests wird Playwright mit Chromium gebraucht.
- Bei jedem Push auf `main` laufen die Tests. Danach wird mit GitHub Pages veröffentlicht. Dafür muss in den Repo-Einstellungen unter Pages einmal „GitHub Actions“ als Quelle gewählt sein.
