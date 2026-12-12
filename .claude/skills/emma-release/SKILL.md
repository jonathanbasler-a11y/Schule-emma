---
name: emma-release
description: Änderungen an der Lern-App „Capy & Schule“ (Mochi, das Capybara; Fächer Biologie, NW, Mathe, Musik) liefern, testen und veröffentlichen. Nutzen bei jeder Änderung an public/ oder tools/ in diesem Repository, beim Anheben der Versionsnummer, bei neuen Terminen, bei rotem CI und vor jedem Merge. Gilt nur für dieses Repository.
---

# Capy & Schule liefern

Vanilla-JS-PWA ohne Build (Ordner `public/`), veröffentlicht über GitHub Pages (Workflow „Veröffentlichen“, `.github/workflows/pages.yml`). Der Vater hat erlaubt: **nach grünem CI selbst mergen.**

Offene Wünsche des Vaters stehen in `BACKLOG.md` im Repo-Stamm. Neue Wünsche, die nicht sofort gebaut werden, dort eintragen; Erledigtes abhaken.

## Ablauf
1. **Neuer Branch von `origin/main`** (`claude/<thema>`). Nach einem Squash-Merge nie auf dem alten Branch weiterarbeiten.
2. **Ändern, dann Version und Cache gemeinsam erhöhen:** `public/version.js` (`CAPY_VERSION.n`, `date`) und `CACHE = "capy-mathe-v<n>"` in `public/sw.js`. Neue Dateien in `public/index.html` **und** in `FILES` in `sw.js` eintragen (`tools/test-version.mjs`, `tools/test-offline.mjs` prüfen das).
3. **Lokal alle Suiten aus `pages.yml`** (ca. 5 Minuten):
   ```
   grep -E "run: node" .github/workflows/pages.yml | sed 's/.*run: //'
   ```
   Jede Zeile ausführen. Schnell zuerst: `test-aufgaben.mjs 300`, `test-nw`, `test-bio`, `test-garderobe`, `test-lernen`. Danach die `e2e-*`-Suiten, `test-version` und `test-offline`.
4. **Commit** mit den Attributionszeilen aus der Sitzung, **Push** (`git -c push.negotiate=true push -u origin <branch>`).
5. **Draft-PR** per `gh api repos/jonathanbasler-a11y/schule-emma/pulls -f title=… -f head=… -f base=main -F draft=true -F body=@datei`. Danach PR-Aktivität abonnieren.
6. **CI grün**: `gh api -X POST …/pulls/<n>/ccr/ready_for_review`, dann Squash-Merge mit `gh api -X PUT …/pulls/<n>/merge -f merge_method=squash -f sha=$(git rev-parse HEAD)`. Ein geratener SHA führt zu 409.
7. **Veröffentlichung prüfen**: Der Workflow-Lauf zum Merge-Commit (`gh api "…/actions/runs?head_sha=<sha>"`) muss in `test` und `deploy` grün sein. Die Pages-Seite selbst ist aus der Sitzung gesperrt (Proxy 403). Den Vater bitten, oben in der App die Versionsnummer anzusehen.

## Spielstand nie verlieren
- `KEY = "capy-mathe-v1"` bleibt unverändert. Es gibt eine zweite Kopie, einen IndexedDB-Spiegel (`capy-save`) und die Sicherungsdatei (Einstellungen, Versions-Anzeige antippen). Test: `tools/e2e-sicherung.mjs`.
- Neue Felder bekommen Standardwerte. Einmalige Umstellungen laufen über `S.flags.<name>` (Beispiele in `app.js`: `bio1`, `bioDate`, `fach2`, `fach3`, `ohneYuzu`). Jede Umstellung braucht einen Test mit altem Spielstand (Muster: `tools/e2e-faecher.mjs`, Abschnitt „Alter Stand“).
- Neue Teile oder Sets zum Freischalten zählen ab `flags.xpBase` (`C.rebase`), damit nicht sofort alles frei ist. Freischalten bewusst langsam halten. Das Kind hat sich gewünscht, „dass es länger dauert, damit ich meine Energie behalte“.

## Termine (Countdown)
- Die Standardtermine stehen in der Migration (`set.date`, `dateNw`, `dateBio`, `dateMusik`), die Namen in `FACH[f].arb`. Korrekturen laufen über ein neues Flag, damit alte Stände mitkommen (Beispiel `fach3`).
- **Tests dürfen nie an „heute“ hängen.** Nach dem Termin zeigt die App „Die Arbeit ist geschafft“. Countdown-Prüfungen mit Standardtermin akzeptieren deshalb `…-Arbeit|geschafft`. Für eine strenge Prüfung einen Termin weit in der Zukunft eintragen (z. B. `2099-01-10`). Vorfall: Seit dem 4.12. war `e2e-bio` rot, ohne dass die App kaputt war.

## Fallen
- Repository und Pages-Seite sind **öffentlich**: keine Namen, keine Noten, keine Schule oder Klasse, keine Fotos von Arbeiten oder Heften. Die Fotos zeigen oft den vollen Namen des Kindes. Sie werden nur gelesen, nie committet. Das gilt auch für **Commit-Nachrichten, PR-Titel und PR-Texte** (sie sind genauso öffentlich): „das Kind“ statt eines Namens.
- **Sicherheit:** `tools/test-sicherheit.mjs` muss grün bleiben. Keine Skripte, Schriften, Bilder oder Daten von fremden Adressen, kein `eval`, keine `on…=`-Attribute in HTML. Werte aus dem Spielstand in HTML immer mit `esc()` ausgeben. Die Content-Security-Policy in `index.html` nicht lockern. Neue Felder im Spielstand bekommen in `load()` eine Typprüfung (Muster: `examMin`, `theme`, Probearbeiten). **Node-Tests sehen die CSP nicht:** `Function()`/`eval` laufen dort, im Browser werden sie blockiert (Vorfall Version 16: der Überschlag „20000 + 10000“ galt als falsch). Deshalb prüft `test-sicherheit`, dass normale Benutzung keine CSP-Verstöße auslöst.
- Workflow: Aktionen bleiben per Commit-SHA festgelegt (Kommentar mit Versions-Tag dahinter). Neue SHA per `git ls-remote https://github.com/actions/<name> refs/tags/<tag>` prüfen.
- Der Sicherheits-Check blockiert gelegentlich `sed` oder Heredoc-Befehle als Fehlalarm. Dann das Edit-Werkzeug nehmen und nichts umgehen.
- Bei rotem CI: Log per `gh api …/actions/jobs/<job_id>/logs | grep FAIL`. Einmal wiederholen ist erlaubt, ein zweiter Fehlschlag ist echt. Nie einen Test abschalten.
- **Nur `deploy` rot, `test` grün:** Meldet `deploy-pages` „No artifacts named github-pages“ oder „Multiple artifacts named github-pages“, hat GitHub das Paket zu spät gemeldet (Vorfall Version 17). Dann **nicht** `rerun-failed-jobs` nutzen: Der Neustart lädt ein zweites Paket mit gleichem Namen hoch und scheitert an „Multiple artifacts“. Stattdessen einen frischen Lauf starten mit `gh api -X POST repos/jonathanbasler-a11y/Schule-emma/actions/workflows/pages.yml/dispatches -f ref=main`, dann `test` und `deploy` dieses Laufs prüfen.
- Neues Fach oder neues Thema: feste Zählungen in `e2e-bio.mjs`, `e2e-faecher.mjs` und `e2e-nw.mjs` (Reiter, `.tcard`) mit anpassen.
