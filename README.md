# Lern-Board

Interaktive Lernskripte für das Studium, mit Lernstatus pro Thema.

**Öffnen:** `docs/index.html` im Browser (oder über GitHub Pages). Links wählst du das Modul, in der Mitte siehst du Wochen und Themen. Bei jedem Thema markierst du mit drei Farben, wie gut du es kannst: Noch nicht, Teilweise, Sitzt.

## Dein Status bleibt bei Updates erhalten

Der Status wird nur in deinem Browser gespeichert (localStorage), nicht in den Dateien. Wenn du eine neue Version herunterlädst oder per `git pull` aktualisierst, bleiben deine Markierungen bestehen. Jedes Thema hat eine feste ID (`modul/woche/thema`).

Gleicher Stand auf mehreren Geräten: unten rechts mit der E-Mail anmelden (**Lernstand speichern**, ohne Passwort). Der Stand liegt dann zusätzlich in Supabase (`quelle/sync.js`).

Hinweis: Der Status gilt pro Browser und Adresse. Öffnest du das Board einmal lokal und einmal über GitHub Pages, sind das zwei getrennte Speicher. Mit Export/Import überträgst du ihn.

## Neue Woche oder neues Modul

    quelle/module/<modul>/modul.txt     Name, Farbe, Wochenliste
    quelle/module/<modul>/SWxx.md       Inhalt einer Woche

Optional in `modul.txt`: `theme:` (CSS-Variablen wie `--bg:#171012;--panel:...`, nur Bildschirm) und `grafik:` (`bg=... ink=... grid=...` für die Grafikfarben). Damit bekommt ein Modul seinen eigenen Hintergrund, siehe `mathe/modul.txt`. `druck:` (CSS-Variablen, nur PDF/Druck) färbt das helle PDF in der Modulfarbe, siehe `erp/modul.txt`. `reihenfolge:` (Zahl) legt fest, an welcher Stelle das Modul auf dem Board steht (kleinste Zahl zuerst und beim Öffnen angezeigt; ohne Angabe nach Ordnername).

Dann bauen:

    pip install markdown matplotlib pandas pygments seaborn scikit-learn scipy sympy
    npm i katex@0.16.9                  # Pfad als KATEX_DIR setzen (nur für neue Formeln nötig)
    python3 quelle/build.py

Ergebnis in `docs/`: Board und eine Seite pro Woche. Jede Seite ist eigenständig (CSS, Bilder, Formeln eingebettet) und funktioniert offline. PDF: im Browser „Als PDF speichern“ (Lösungen werden automatisch ausgeklappt) oder `build.py --pdf`.

## Blöcke im Inhalt

Jeder Block endet mit `:::`.

| Block | Wofür |
|---|---|
| `# Thema {#id}` | neues Thema, die ID hält den Status fest |
| `::: hook` | Situation, die das Thema nötig macht |
| `::: begriffe` | Fachbegriffe, Zeilen `Begriff :: Erklärung` |
| `::: formel Titel` | Hauptformel, dann Zeilen `=> Fall \| $math$ \| Erklärung` |
| `::: python` | Code wird ausgeführt, Zeilen `## \`code\` :: Erklärung` |
| `::: figur Bildtext` | Grafik (matplotlib, Farben `INK C1 C2 C3 C4 F1 F2 F3`) |
| `::: warum` | erklärt, was passiert und warum es so aussieht |
| `::: merke`, `::: falle`, `::: ki`, `::: erklaer`, `::: bm` | Merksatz, Prüfungsfalle, KI-Prompt, 30-Sekunden-Erklärung, BM-Brücke |
| `::: zahlen` | Kacheln, Zeilen `Wert \| Beschriftung \| a/l/m` |
| `::: aufgabe Stufe` | Aufgabe, `---`, Lösung |
| `::: karten` | Lernkarten, Zeilen `Frage :: Antwort`. Erscheinen in der Woche zum Aufklappen und im Trainer `docs/<modul>/lernkarten.html` |
| `::: video Titel` | optionales YouTube-Video als Link-Karte, Zeilen `url:`, `kanal:`, `dauer:`, optional `hinweis:` |
| `::: lerngeruest Titel` | Checkliste oben auf der Seite, Zeilen `(a) Frage :: #anker`. Hinweistext und Etikett pro Modul mit `lerngeruest_hinweis:` und `lerngeruest_tag:` in `modul.txt` |
| `::: quiz Titel` | Übungsfragen mit Auswertung, siehe unten. Ein Thema mit Fragen bekommt seinen Status automatisch (Teilweise ab 75 %, Sitzt bei 100 %) |
| `::: probe 90 60` | Probeprüfung: Minuten und Bestehensgrenze in Prozent (ohne Angabe 55). Die Quiz-Blöcke darunter erscheinen erst nach dem Start im Prüfungsmodus (Uhr, keine Lösungen) oder Lernmodus. Jeder Versuch bleibt gespeichert (`quelle/probe.js`) |

### Quizfragen

Jede Frage beginnt mit `? typ (Lernziel) [Stufe] {Punkte} | Frage`, `(…)`, `[…]` und `{…}` sind optional. Danach `> Erklärung`. Zeilen mit `|` direkt unter der Frage werden zur Tabelle (bei `luecke` auch mit Lücken in den Zellen). Mit `{Punkte}` zeigt die Frage ihre Punktzahl, und eine Probeprüfung, deren Fragen Punkte haben, wertet in Punkten aus (Teilpunkte bei `mcx` und `kprim`, „teilweise“ bei `text` = halbe Punkte, Note etwa 1 + 5 × Anteil).

| Typ | Format |
|---|---|
| `sc`, `mc` | Optionen `+ richtig`, `- falsch` |
| `mcx` | Multiple Choice A–E wie an der ERP-Prüfung: genau vier Optionen `+`/`-`, dazu automatisch E „Keine der genannten Antworten“. Jede Option ±0,5, min. 0, Standard 2 Punkte. Die Reihenfolge wird pro Frage fest gemischt |
| `kprim` | K-Prim: genau vier Aussagen `+ richtig`, `- falsch`. 4 von 4 = 2 P, 3 von 4 = 1 P |
| `zahl` | `? zahl \| Frage \| Lösung \| Toleranz \| Einheit` |
| `luecke` | Lücken im Fragetext als `[[Antwort\|Alternative]]` |
| `zuordnung` | Zeilen `= links :: rechts`. Eine Zeile ohne linke Seite (`= :: Text`) ist eine Antwort, die übrig bleibt |
| `text` | Freitext, selbst bewertet: `> ` Musterlösung, `* ` Bewertungspunkte. Zählt als gelöst, wenn man sich mit „richtig“ bewertet. In der Probeprüfung nach dem Abgeben bewerten |

## Lernkarten-Trainer

Hat ein Modul `::: karten`-Blöcke, baut `build.py` zusätzlich `docs/<modul>/lernkarten.html`: Wochen auswählen, neue Karten lernen (zweimal „Gut“, dann in die Wiederholung), danach Wiederholung in Fächern mit 1, 3, 7, 14, 30 und 60 Tagen Abstand, gedeckelt auf den Tag vor der Prüfung. „Frei üben“ und „Nur schwierige“ ändern den Plan nicht. Liegt neben einer Woche eine `SWxx.kurz.md` (Abschnitte mit `##`, Tabellen und Boxen wie `merke`/`falle`, oben optional `kern:`), erscheint sie auf derselben Seite oben als „Theorie kompakt“. Der Kartenstand liegt im Browser (`lernboard-karten-v1`) und wird nach der Anmeldung mit den anderen Geräten abgeglichen. Die Karten-ID hängt am Fragetext: Wird eine Frage umformuliert, gilt sie als neue Karte.

## GitHub Pages

Settings → Pages → Branch `main`, Ordner `/docs`.
