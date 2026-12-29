titel: Probeprüfung: zweimal die ganze MEP am Stück
untertitel: Zwei komplette Prüfungen wie am 18. Januar: je 9 Aufgaben aus den Serien 1 bis 11, 90 Minuten, alle Aufgaben gleich gewichtet. Nach dem Abgeben siehst du deine Punktzahl und alle Lösungen.
---

::: warum
Die Wochen-Trainings prüfen ein Thema nach dem anderen. An der Prüfung kommt alles gemischt, unter Zeitdruck und ohne Lösungen zum Nachschauen. Genau das übst du hier. Mach Probeprüfung A, wenn du alle Wochen einmal durch hast. Schau dir danach die Fehler an, wiederhole die schwachen Wochen und mach ein paar Tage später Probeprüfung B.
:::

::: merke
**So läuft es wie an der MEP:** 9 Aufgaben, rund 10 Minuten pro Aufgabe. Jede Aufgabe zählt gleich viel, Teilaufgaben geben Teilpunkte. Bestanden ist ab rund **55 %**. Erlaubt ist nur deine Zusammenfassung (2 A4-Blätter mit Rückseite), Handy und Laptop liegen nicht in Griffnähe. Python musst du lesen, aber nicht schreiben. Am besten nimmst du genau das Blatt, das du an die Prüfung mitnimmst.
:::

# Probeprüfung A {#a}

::: probe 90
**Probeprüfung A**: 9 Aufgaben, 90 Minuten. Die Aufgaben erscheinen, sobald du startest. Lösungen siehst du erst nach dem Abgeben. Die Uhr läuft weiter, auch wenn du die Seite schliesst.
:::

### Aufgabe 1 · Segmente, Simulation und pandas

Spontix vergleicht zwei Buchungskanäle. Neukunden: App 30 von 300 Buchungen abgeschlossen, Web 120 von 800. Stammkunden: App 160 von 200, Web 90 von 100.

::: quiz A1 · Segmente, Simulation und pandas
? zahl | Buchungskanal Web: Neukunden 120 von 800 Buchungen abgeschlossen, Stammkunden 90 von 100. Wie gross ist die **Gesamtquote** des Webs (abgeschlossene Buchungen von allen Web-Buchungen) in Prozent? (1 Nachkommastelle) | 23.3 | 0.05 | %
> $(120 + 90) / (800 + 100) = 210 / 900 = 23.3\,\%$. Die App hat $190 / 500 = 38\,\%$.
? sc | Abgeschlossene Buchungen. App: Neukunden 30 von 300, Stammkunden 160 von 200. Web: Neukunden 120 von 800, Stammkunden 90 von 100. Welche Aussage stimmt?
+ Das Web ist in beiden Segmenten besser, insgesamt aber schlechter: ein Simpson-Paradoxon.
- Die App ist in beiden Segmenten besser und liegt darum auch insgesamt vorne.
- Das Web ist in beiden Segmenten schlechter und darum auch insgesamt.
- Die Kanäle lassen sich nicht vergleichen, weil sie verschieden viele Buchungen haben.
> Neukunden: 15 % gegen 10 %. Stammkunden: 90 % gegen 80 %. Das Web hat aber fast nur Neukunden mit tiefer Quote.
? zahl | Der Code simuliert 100 000 Würfe mit zwei Würfeln (Augen 1 bis 6). Was gibt er ungefähr aus? (3 Nachkommastellen) | 0.167 | 0.005
```
rng = np.random.default_rng(1)
wuerfe = rng.integers(1, 7, (100000, 2))
print(np.mean(wuerfe.sum(axis=1) == 7))
```
> Simuliert die Wahrscheinlichkeit für die Augensumme 7 mit zwei Würfeln. Exakt $6 / 36 = 1/6 = 0.167$.
? zahl | Der DataFrame enthält fünf Events mit Kategorie und Ticketpreis in CHF. Was gibt dieser Code aus? | 40 | 0
```
df = pd.DataFrame({"Kategorie": ["Party", "Sport", "Party", "Kultur", "Party"],
                   "Preis":     [35, 20, 45, 30, 40]})
print(df.loc[df["Kategorie"] == "Party", "Preis"].mean())
```
> Party-Preise 35, 45, 40. Mittelwert 40.
:::

### Aufgabe 2 · Kennzahlen

Wartezeiten am Spontix-Einlass in Minuten (8 Gäste): 3, 5, 4, 6, 5, 21, 4, 5.

::: quiz A2 · Kennzahlen
? zahl | Wartezeiten am Einlass in Minuten: 3, 5, 4, 6, 5, 21, 4, 5. Wie gross ist der Mittelwert in Minuten? (3 Nachkommastellen) | 6.625 | 0.001 | min
> Summe 53, geteilt durch 8.
? zahl | Gleiche 8 Wartezeiten (3, 5, 4, 6, 5, 21, 4, 5 Minuten). Wie gross ist der Median nach der Kursmethode (erster Wert mit $H \geq 0.5$)? | 5 | 0 | min
> Sortiert: 3, 4, 4, 5, 5, 5, 6, 21. Position 4 erreicht $H = 0.5$, also 5.
? zahl | Für die gleichen Wartezeiten gilt: 25 %-Quantil $x_{25} = 4$ Minuten, 75 %-Quantil $x_{75} = 5$ Minuten. Wie gross ist der Quartilsabstand $Q$ in Minuten? | 1 | 0 | min
> $5 - 4 = 1$.
? sc | Bei den Wartezeiten ist die Standardabweichung 5.5 Minuten, der Quartilsabstand $Q$ nur 1 Minute. Was schliesst du?
+ Ein extremer Wert (21) bläht $s$ auf. Die mittlere Hälfte liegt eng beieinander.
- Die Wartezeiten streuen stark, auch in der mittleren Hälfte.
- Es liegt daran, dass $s$ mit `ddof=1` berechnet wurde.
- Eines der Masse ist falsch, denn $s$ und $Q$ müssten ähnlich gross sein.
> $s$ ist nicht robust, $Q$ schon.
? zuordnung | Welches Lagemass ist für welches Merkmal sinnvoll?
= Lieblingsgenre (Rock, Jazz, Pop) :: Modus
= Zufriedenheit (1 bis 5 Sterne) :: Median
= Wartezeit in Minuten ohne Ausreisser :: Mittelwert
> Nominal: Modus. Ordinal: Median. Metrisch: Mittelwert, bei Ausreissern Median.
:::

### Aufgabe 3 · Grafiken lesen

::: figur Ticketpreise (CHF) von je 12 Events in Luzern und Zürich
import numpy as np
lu = [22, 25, 26, 27, 28, 28, 29, 30, 31, 33, 35, 52]
zh = [18, 20, 24, 26, 30, 34, 38, 40, 44, 47, 50, 55]
fig, ax = plt.subplots(figsize=(8, 3.4))
bp = ax.boxplot([lu, zh], vert=False, widths=.5, patch_artist=True, tick_labels=["Luzern", "Zürich"],
                medianprops=dict(color=INK, lw=2), flierprops=dict(marker="o", markerfacecolor=C1, markeredgecolor=C1))
for b, c in zip(bp["boxes"], [C2, C3]): b.set_facecolor(c); b.set_alpha(.75)
ax.set_xlabel("Ticketpreis in CHF"); ax.set_xlim(10, 60)
:::

::: quiz A3 · Grafiken lesen
? sc | Boxplot der Ticketpreise in CHF von je 12 Events in Luzern und Zürich. In welcher Stadt ist der **typische** Preis (Median) höher?
+ Zürich
- Luzern
- Gleich hoch
- Das kann man im Boxplot nicht ablesen
> Die Medianlinie liegt in Zürich deutlich weiter rechts.
? sc | Gleicher Boxplot (Ticketpreise in CHF, Luzern und Zürich). Welche Stadt hat die grössere Streuung der mittleren 50 % der Preise?
+ Zürich
- Luzern
- Beide gleich
- Das zeigt ein Boxplot nicht
> Die Box (Quartilsabstand) ist in Zürich etwa viermal so breit.
? zahl | Gleicher Boxplot der Ticketpreise. Wie viele Ausreisser (einzelne Punkte ausserhalb der Whisker) zeigt er insgesamt? | 1 | 0
> Nur in Luzern ein Punkt bei 52 CHF. Er liegt mehr als $1.5\,Q$ über dem oberen Quartil.
? sc | Die Preise liegen in einem DataFrame df mit den Spalten Stadt (LU oder ZH) und Preis (in CHF). Mit welchem Code zeichnet man diesen Boxplot-Vergleich?
+ `sns.boxplot(data=df, x="Preis", y="Stadt")`
- `sns.histplot(data=df, x="Preis", hue="Stadt")`
- `plt.pie(df["Preis"], labels=df["Stadt"])`
- `sns.countplot(data=df, x="Stadt", hue="Preis")`
> Eine Box pro Gruppe. Mit `sns.stripplot` darüber würde daraus ein Regenwolken-Plot.
? zuordnung | Welche Grafik passt?
= Anteile der Zahlungsarten :: Kreisdiagramm
= Verteilung der Preise, ungleich breite Klassen :: Dichtediagramm
= Preise in zwei Städten vergleichen :: Boxplots nebeneinander
> Ungleich breite Klassen brauchen ein Dichtediagramm, sonst wirken breite Klassen zu gross.
:::

### Aufgabe 4 · Stichprobe und Bootstrap

Spontix befragt 100 zufällig gezogene Kunden nach ihren Jahresausgaben. Die Grafik zeigt 2000 Bootstrap-Mittelwerte.

::: figur 2000 Bootstrap-Mittelwerte der Jahresausgaben (CHF) mit den Grenzen des 95 %-Intervalls
r = np.random.default_rng(4)
boot = r.normal(156, 7.4, 2000)
fig, ax = plt.subplots(figsize=(8, 3.2))
ax.hist(boot, bins=40, color=C2, alpha=.85)
for v, txt in [(142, "142"), (171, "171")]:
    ax.axvline(v, color=C1, lw=2, ls="--"); ax.text(v, ax.get_ylim()[1]*.92, txt, color=C1, ha="center", fontsize=10, backgroundcolor=F1)
ax.set_xlabel("Bootstrap-Mittelwert (CHF)"); ax.set_ylabel("Häufigkeit")
:::

::: quiz A4 · Stichprobe und Bootstrap
? zahl | 100 Kunden, Jahresausgaben in CHF. Das 95 %-Bootstrap-Intervall für den Mittelwert ist [142; 171] CHF. Wie gross ist der Stichprobenfehler $\delta_n$ (halbe Breite des Intervalls) in CHF? | 14.5 | 0.01 | CHF
> $(171 - 142) / 2 = 14.5$ CHF.
? mc | Das Intervall [142; 171] CHF wurde per Bootstrap aus den Jahresausgaben von 100 Kunden berechnet. Welche Aussagen dazu sind richtig?
+ Das Verfahren liefert Intervalle, die den wahren Mittelwert in 95 % der Fälle überdecken.
+ Mit viermal so vielen Befragten wäre es etwa halb so breit.
- Rund 95 % der befragten Kunden geben pro Jahr zwischen 142 und 171 CHF aus.
- Es gleicht auch Verzerrungen durch eine schlechte Auswahl der Kunden aus.
> Das Intervall betrifft den Mittelwert, nicht einzelne Kunden. Gegen Verzerrung hilft nur ein gutes Stichprobenverfahren.
? sc | Die Jahresausgaben der 100 Kunden liegen im Array ausgaben. Welche Zeile erzeugt einen Bootstrap-Mittelwert?
+ `np.mean(rng.choice(x, size=len(x), replace=True))`
- `np.mean(rng.choice(x, size=len(x), replace=False))`
- `np.mean(rng.permutation(x))`
- `np.quantile(rng.choice(x, size=len(x), replace=True), 0.975)`
> Ohne Zurücklegen wäre jedes Resample identisch mit der Stichprobe.
? zuordnung | Welche Verzerrung liegt vor?
= Nur App-Nutzer werden befragt, viele buchen per Website :: Stichprobenverzerrung
= Kunden entscheiden selbst, ob sie mitmachen :: Selbstselektion
= Bericht zeigt nur die Monate mit gutem Umsatz :: Auswahlverzerrung
> Mehr Daten aus demselben Verfahren helfen bei keiner davon.
? sc | Spontix hat 5 % Kunden vom Land und will deren Ausgaben verlässlich schätzen. Was empfiehlst du?
+ Eine geschichtete Stichprobe, bei der das Land bewusst überrepräsentiert und danach gewichtet wird
- Eine einfache Zufallsstichprobe aus allen Kunden, dort sind genügend Landkunden dabei
- Nur Landkunden befragen und das Resultat danach auf alle Kunden von Spontix übertragen
- Eine Online-Umfrage mit offenem Link, an der möglichst viele Kunden freiwillig teilnehmen
> Bei einer einfachen Zufallsstichprobe wären zu wenige Landkunden dabei.
:::

### Aufgabe 5 · Verteilungen

Bei einem Spontix-Workshop mit 20 Anmeldungen erscheint jede angemeldete Person mit 15 % Wahrscheinlichkeit nicht (unabhängig).

::: quiz A5 · Verteilungen
? zahl | Ein Workshop hat 20 Anmeldungen. Jede Person erscheint unabhängig mit 15 % Wahrscheinlichkeit nicht (No-Show). Wie viele No-Shows erwartest du? | 3 | 0
> $n \cdot p = 20 \cdot 0.15 = 3$. Die Anzahl ist $\mathsf{Bin}(20, 0.15)$-verteilt.
? zahl | Gleicher Workshop: 20 Anmeldungen, No-Show-Wahrscheinlichkeit 15 % pro Person. Wie gross ist die Wahrscheinlichkeit, dass **alle** 20 erscheinen? (3 Nachkommastellen) | 0.039 | 0.001
> $0.85^{20} = 0.039$, in scipy `binom(20, 0.15).pmf(0)`.
? sc | Gleicher Workshop: X = Anzahl No-Shows bei 20 Anmeldungen mit je 15 %. Was berechnet `1 - binom(n=20, p=0.15).cdf(5)`?
+ Die Wahrscheinlichkeit für mehr als 5 No-Shows
- Die Wahrscheinlichkeit für genau 5 No-Shows
- Die Wahrscheinlichkeit für höchstens 5 No-Shows
- Die erwartete Anzahl No-Shows
> `cdf(5)` = höchstens 5. Eins minus das ist mindestens 6.
? zahl | Workshop-Dauer: Mittelwert $\mu = 90$ Minuten, Standardabweichung $\sigma = 30$ Minuten. Wie gross ist der Standardfehler des Mittelwerts von 36 Workshops (in Minuten)? | 5 | 0 | min
> $30 / \sqrt{36} = 5$. Nach dem ZGS ist dieser Mittelwert annähernd normalverteilt.
? zuordnung | Was bedeutet welcher Parameter?
= `loc` in `norm(loc=90, scale=30)` :: Mittelwert, Lage des Gipfels
= `scale` in `norm(loc=90, scale=30)` :: Standardabweichung, Breite
= `p` in `binom(n=20, p=0.15)` :: Wahrscheinlichkeit pro Person
> `n` ist die Anzahl Versuche, hier 20 Anmeldungen.
:::

### Aufgabe 6 · Hypothesentest

Spontix testet zwei Startseiten. Die mittlere Verweildauer ist bei B 9.5 Sekunden länger. Ein Permutationstest mit 1000 Permutationen ergibt die Grafik. 18 permutierte Unterschiede haben einen Betrag von mindestens 9.5.

::: figur Nullverteilung: 1000 permutierte Unterschiede B − A (Sekunden), beobachtet ±9.5
d = np.random.default_rng(6).normal(0, 4, 1000)
fig, ax = plt.subplots(figsize=(8, 3.1))
ax.hist(d, bins=40, color=C3, alpha=.85)
ax.axvline(9.5, color=C1, lw=2.2); ax.axvline(-9.5, color=C1, lw=2.2, ls="--")
ax.set_xlabel("Unterschied der Mittelwerte bei zufälliger Aufteilung (s)"); ax.set_ylabel("Häufigkeit")
:::

::: quiz A6 · Hypothesentest
? sc | A/B-Test zweier Startseiten: Auf Seite B bleiben Besucher im Mittel 9.5 Sekunden länger als auf Seite A. Wie lautet die Nullhypothese?
+ Die Startseite hat keinen Einfluss auf die mittlere Verweildauer.
- Besucher bleiben auf Seite B im Mittel länger als auf Seite A.
- Der Unterschied der mittleren Verweildauer beträgt genau 9.5 Sekunden.
- Die Verweildauer ist auf beiden Startseiten normalverteilt.
> $H_A$: Die mittleren Verweildauern unterscheiden sich (zweiseitig).
? zahl | Ein Permutationstest mischt die Gruppen 1000-mal. In 18 Durchläufen ist die Differenz $|\Delta|$ mindestens 9.5 Sekunden. Wie gross ist der p-Wert? | 0.018 | 0.0005
> $18 / 1000 = 0.018$.
? sc | Der Permutationstest für die Startseiten ergibt einen p-Wert von 0.018. Entscheid bei $\alpha = 0.05$?
+ $H_0$ verwerfen
- $H_0$ beibehalten
- Keine Entscheidung möglich
- $H_A$ verwerfen
> $0.018 \leq 0.05$.
? sc | Man hat die Nullhypothese (beide Startseiten gleich gut) verworfen. Angenommen, die Seiten sind in Wahrheit gleich gut. Welchen Fehler macht man dann mit diesem Entscheid?
+ Fehler 1. Art
- Fehler 2. Art
- Keinen Fehler
- Einen Stichprobenfehler
> $H_0$ verworfen, obwohl sie stimmt.
? mc | Spontix will die zwei Startseiten fair vergleichen. Was braucht ein sauberer A/B-Test?
+ Zufällige Zuteilung der Besucher zu A oder B
+ Gleichzeitige Durchführung beider Varianten
- Vergleich der neuen Variante mit den Zahlen vom letzten Monat
- Dass alle Besucher wissen, welche Variante sie sehen
> Die gleichzeitige Kontrollgruppe stellt sicher, dass sich nur die Variante unterscheidet.
:::

### Aufgabe 7 · Zusammenhänge

Ausgabe von `events.corr().round(2)` für 80 Spontix-Events:

::: quiz A7 · Zusammenhänge
? zahl | Korrelationsmatrix von 80 Events: Preis–Werbung 0.12, Preis–Gäste −0.48, Werbung–Gäste 0.71. Wie gross ist die Korrelation zwischen Werbung und Gäste? | 0.71 | 0
```
           Preis  Werbung  Gäste
Preis       1.00     0.12  -0.48
Werbung     0.12     1.00   0.71
Gäste      -0.48     0.71   1.00
```
> Zeile Werbung, Spalte Gäste. Die Matrix ist symmetrisch.
? sc | In der gleichen Matrix (80 Events) ist $r(\text{Preis}, \text{Gäste}) = -0.48$. Wie deutest du diesen Wert?
+ Mittlerer negativer linearer Zusammenhang: teurere Events haben tendenziell weniger Gäste.
- Mittlere Steigung: Pro Franken höherem Preis kommen im Mittel 0.48 Gäste weniger.
- Mittlerer Rückgang: Teure Events haben im Schnitt 48 % weniger Gäste als günstige.
- Kein linearer Zusammenhang: Ein negativer Wert zeigt, dass Preis und Gäste nichts miteinander zu tun haben.
> $r$ sagt nichts über die Steigung und ist kein Prozentsatz.
? sc | Die Zufriedenheit (sehr unzufrieden bis sehr zufrieden) soll mit der Anzahl Besuche verglichen werden. Welches Mass?
+ Spearman, `df.corr(method="spearman")`
- Pearson, `df.corr(method="pearson")`
- Korrigierter Kontingenzkoeffizient mit Kontingenztafel
- Kovarianz, `df.cov(ddof=1)`
> Zufriedenheit ist ordinal, Spearman braucht nur die Reihenfolge.
? sc | Bei Spontix-Gästen ist die Pearson-Korrelation zwischen Alter (in Jahren) und Zufriedenheit (Punkte) $r = 0.03$. Was folgt daraus?
+ Kein **linearer** Zusammenhang. Eine U-Form wäre trotzdem möglich.
- Alter und Zufriedenheit sind unabhängig, auch eine U-Form ist ausgeschlossen.
- Ältere Gäste sind im Mittel etwas zufriedener, aber nur um 3 %.
- Die Daten sind fehlerhaft, denn $r$ müsste deutlich von 0 abweichen.
> Immer zuerst das Streudiagramm anschauen.
? sc | Aus der Matrix (Werbung–Gäste $r = 0.71$) folgert jemand: „Events mit mehr Werbung haben mehr Gäste, also bringt Werbung Gäste.“ Was ist das Problem?
+ Korrelation ist keine Kausalität. Vielleicht wird für ohnehin beliebte Events mehr geworben.
- $r = 0.71$ ist zu schwach. Erst ab einem Wert von 0.9 darf man auf eine Wirkung schliessen.
- Die Aussage ist korrekt, weil eine Korrelation über 0.5 eine Wirkung belegt.
- Werbung ist ein nominales Merkmal, darum darf man hier gar kein $r$ berechnen.
> Kausalität prüft man mit einem kontrollierten Experiment.
:::

### Aufgabe 8 · Regression

::: figur Werbebudget (in 100 CHF) und Gäste von 40 Events mit der Regressionsgeraden
r = np.random.default_rng(8)
xx = r.uniform(5, 30, 40); yy = 2.1*xx + 35 + r.normal(0, 12, 40)
fig, ax = plt.subplots(figsize=(8, 3.4))
ax.scatter(xx, yy, color=C2, s=28, alpha=.9)
gx = np.array([5, 30]); ax.plot(gx, 2.1*gx + 35, color=C1, lw=2.5)
ax.set_xlabel("Werbebudget (in 100 CHF)"); ax.set_ylabel("Gäste")
:::

Die Regression liefert: $\hat{a} = 2.1$, $\hat{b} = 35$, $R^2 = 0.64$, RSE $= 12$, Permutationstest für $a$: $p < 0.001$.

::: quiz A8 · Regression
? zahl | Regressionsmodell: Gäste = 2.1 · Budget + 35, Budget in 100 CHF. Wie viele Gäste sagt das Modell bei einem Budget von 2 000 CHF voraus? | 77 | 0
> $x = 20$ (in 100 CHF): $2.1 \cdot 20 + 35 = 77$.
? zahl | Gleiches Modell (Gäste = 2.1 · Budget + 35, Budget in 100 CHF). Ein Event mit Budget 2 000 CHF hatte 70 Gäste. Wie gross ist das Residuum? | -7 | 0
> Beobachtet minus Prognose: $70 - 77 = -7$.
? zuordnung | Regression Gäste auf Budget (in 100 CHF): Steigung 2.1, Achsenabschnitt 35, $R^2 = 0.64$, RSE = 12 Gäste. Was bedeutet welcher Wert?
= a = 2.1 :: pro 100 CHF mehr Budget im Mittel 2.1 Gäste mehr
= R² = 0.64 :: das Budget erklärt 64 % der Unterschiede in den Gästezahlen
= RSE = 12 :: Prognosen weichen typischerweise etwa 12 Gäste ab
= p < 0.001 :: der Einfluss des Budgets ist nicht durch Zufall erklärbar
> Zielgrösse: Gäste. Prädiktor: Budget.
? sc | Das Gäste-Modell wurde mit Budgets bis 3 000 CHF geschätzt. Wie vertrauenswürdig ist eine Prognose für ein Budget von 10 000 CHF?
+ Wenig: Das ist eine Extrapolation weit ausserhalb der Daten (bis 3 000 CHF).
- Sehr, denn $R^2 = 0.64$ gilt auch ausserhalb der Daten.
- Genau so gut wie im Datenbereich, weil der RSE überall 12 Gäste beträgt.
- Gar nicht: Die Formel liefert für Werte über 3 000 CHF kein Ergebnis.
> Ob die Wirkung linear weitergeht, zeigen die Daten nicht.
? sc | Gäste-Modell, Budget $x = 20$ (also 2 000 CHF). Was ist breiter: das 95 %-Konfidenzintervall für die mittlere Gästezahl oder das 95 %-Vorhersageintervall für ein einzelnes Event?
+ Das Vorhersageintervall
- Das Konfidenzintervall
- Beide sind gleich breit
- Das hängt nur von $R^2$ ab
> Es enthält zusätzlich die Streuung einzelner Events um die Gerade.
:::

### Aufgabe 9 · Clustering und Zeitreihen

::: quiz A9 · Clustering und Zeitreihen
? zahl | Zwei Kunden mit standardisierten Merkmalen (Besuche, Ausgaben): A = (1, 5), B = (4, 1). Wie gross ist die euklidische Distanz zwischen A und B? | 5 | 0.001
> $\sqrt{3^2 + 4^2} = 5$. Die Manhattan-Distanz wäre 7.
? zuordnung | Was passiert in welchem Schritt von K-Means?
= Initialisierung :: K Startzentren zufällig wählen
= Zuordnung :: jeden Punkt dem nächsten Zentrum zuteilen
= Update :: Zentren auf den Mittelwert ihrer Punkte setzen
> Zuordnung und Update wechseln sich ab, bis sich nichts mehr ändert.
? zahl | K-Means auf Kundendaten. WCSS (Summe der quadrierten Abstände zu den Zentren) für $K = 1$ bis 5: 640, 300, 140, 125, 115. Welches $K$ wählst du nach der Elbow-Methode? | 3 | 0
> Differenzen −340, −160, −15, −10. Nach $K = 3$ bringt ein weiteres Cluster kaum noch etwas.
? zahl | Gästezahlen pro Woche, exponentielle Glättung mit $\alpha = 0.4$: bisheriger geglätteter Wert $S_{t-1} = 70$, neue Beobachtung $y_t = 80$. Wie gross ist $S_t$? | 74 | 0.001
> $0.4 \cdot 80 + 0.6 \cdot 70 = 32 + 42 = 74$.
? sc | Monatliche Umsätze mit einem Muster, das sich jedes Jahr wiederholt. Mit welchem zentrierten gleitenden Durchschnitt verschwindet die Saison?
+ Über 12 Monate (als 2×12 mit halben Randwerten)
- Über 3 Monate (ein Quartal, alle Werte voll gezählt)
- Über 4 Monate (als 2×4 mit halben Randwerten)
- Über 6 Monate (als 2×6 mit halben Randwerten)
> Fensterbreite gleich Periodenlänge: Jeder Monat kommt genau einmal vor.
? sc | Fluggäste pro Monat an Berliner Flughäfen 2011 bis 2017: $R^2$ des linearen Trends 0.4622, mit Potenzfunktion 0.4639, linearer Trend plus mittlere Monatsresiduen 0.9748. Welche Aussage stimmt?
+ Linear reicht für den Trend. Erst die Saison macht das Modell gut.
- Die Potenzfunktion ist klar besser und muss gewählt werden.
- Die Saison verschlechtert das Modell, weil es dadurch komplizierter wird.
- Mit $R^2 = 0.46$ ist keine Zeitreihenanalyse möglich.
> Ein winziger $R^2$-Gewinn rechtfertigt kein komplizierteres Modell. Die Saison erklärt den grössten Teil der Streuung.
:::

# Probeprüfung B {#b}

::: probe 90
**Probeprüfung B**: 9 Aufgaben, 90 Minuten. Andere Aufgaben, gleicher Aufbau. Mach sie erst, wenn du die Fehler aus A angeschaut hast.
:::

### Aufgabe 1 · Simulation und Merkmale

::: quiz B1 · Simulation und Merkmale
? zahl | Ein fairer Würfel wird zweimal geworfen. Wie gross ist die Wahrscheinlichkeit, mindestens eine Sechs zu werfen? (3 Nachkommastellen) | 0.306 | 0.001
> $1 - (5/6)^2 = 1 - 0.694 = 0.306$.
? sc | Was gibt dieser Code ungefähr aus?
```
gewinn = 0
for _ in range(100000):
    random.shuffle(tueren)
    wahl = random.randint(0, 2)
    if tueren[wahl] == "Auto":
        gewinn += 1
print(gewinn / 100000)
```
+ ungefähr 0.333, die Gewinnquote beim Bleiben
- ungefähr 0.667, die Gewinnquote beim Wechseln
- ungefähr 0.5, weil am Schluss zwei Türen übrig bleiben
- genau 1, weil das Auto immer hinter einer Tür steht
> Bleiben gewinnt nur, wenn die erste Wahl das Auto war.
? zuordnung | Welcher Merkmalstyp?
= Ticketkategorie (Standard, Premium, VIP) :: ordinal
= Postleitzahl :: nominal
= Anzahl gekaufter Tickets :: metrisch
= Zahlungsart :: nominal
> Die PLZ besteht aus Ziffern, rechnen damit ist aber sinnlos.
? sc | Eine Tabelle hat eine Zeile pro Event mit Datum, Stadt und Gästezahl. Was ist die statistische Einheit?
+ das Event
- die Stadt
- das Datum
- die Gästezahl
> Die Einheit ist das, wofür eine Zeile steht.
:::

### Aufgabe 2 · pandas und Kennzahlen

::: quiz B2 · pandas und Kennzahlen
? zahl | Der DataFrame enthält sechs Events mit Stadt (LU, ZH, BE) und Gästezahl. Was gibt dieser Code aus? | 3 | 0
```
df = pd.DataFrame({"Stadt": ["LU", "ZH", "LU", "BE", "ZH", "LU"],
                   "Gäste": [120, 300, 80, 150, 260, 100]})
print(df.groupby("Stadt")["Gäste"].size()["LU"])
```
> `size()` zählt die Zeilen pro Gruppe. Luzern kommt dreimal vor.
? zahl | Gleicher DataFrame: Gäste 120 (LU), 300 (ZH), 80 (LU), 150 (BE), 260 (ZH), 100 (LU). Was gibt `df[df["Gäste"] > 110]["Gäste"].mean()` aus? | 207.5 | 0.01
> Werte über 110: 120, 300, 150, 260. Mittelwert $830 / 4 = 207.5$.
? zahl | Gästezahlen einer Stichprobe von 5 Events: 12, 15, 9, 14, 10. Wie gross ist die geschätzte Varianz mit `ddof=1`? | 6.5 | 0.001
> $\bar{x} = 12$, Quadrate 0, 9, 9, 4, 4, Summe 26, geteilt durch 4. Mit `ddof=0` wären es 5.2.
? zahl | Kundenbewertungen eines Events (Anteile der Gäste): genügend 10 %, gut 20 %, sehr gut 40 %, ausgezeichnet 30 %. Wie gross ist die Diversität $D$? (2 Nachkommastellen) | 0.68 | 0.005
> $H$ = 0.1, 0.3, 0.7, 1. $D = \frac{4}{3}(0.09 + 0.21 + 0.21 + 0) = 0.68$.
? sc | Gleiche Bewertungen: genügend 10 %, gut 20 %, sehr gut 40 %, ausgezeichnet 30 %. Was ist der Median?
+ sehr gut
- gut
- ausgezeichnet
- 2.9
> Erster Wert mit $H \geq 0.5$: $H(\text{sehr gut}) = 0.7$.
:::

### Aufgabe 3 · Histogramm und Dichtediagramm

::: figur Dichtediagramm der Ticketpreise (CHF) von 400 Events mit ungleich breiten Klassen
import numpy as np
gr = [0, 20, 40, 100]; dichte = [0.015, 0.025, 0.0033]
fig, ax = plt.subplots(figsize=(8, 3.2))
ax.bar(gr[:-1], dichte, width=np.diff(gr), align="edge", color=[C2, C1, C3], edgecolor=F1, lw=2)
for x0, w, d in zip(gr[:-1], np.diff(gr), dichte): ax.text(x0 + w/2, d + .0008, f"{d}", ha="center", color=INK, fontsize=10)
ax.set_xlabel("Ticketpreis (CHF)"); ax.set_ylabel("Dichte"); ax.set_ylim(0, .03)
:::

::: quiz B3 · Histogramm und Dichtediagramm
? zahl | Dichtediagramm der Ticketpreise von 400 Events. Klasse 20 bis 40 CHF hat die Dichte 0.025. Welcher Anteil der Events (in %) liegt in dieser Klasse? | 50 | 0.5 | %
> Fläche = Dichte mal Breite: $0.025 \cdot 20 = 0.5$.
? zahl | Gleiches Dichtediagramm (400 Events). Klasse 40 bis 100 CHF hat die Dichte 0.0033. Wie viele Events liegen in dieser Klasse? | 80 | 1
> $0.0033 \cdot 60 = 0.2$, also $0.2 \cdot 400 = 80$ Events.
? sc | Die Preisklassen sind 0 bis 20, 20 bis 40 und 40 bis 100 CHF. Warum wird hier ein Dichtediagramm und kein Histogramm gezeichnet?
+ Die Klassen sind ungleich breit. Im Histogramm würde die breite Klasse zu wichtig wirken.
- Es sind mehr als 100 Events, dafür ist ein Histogramm nicht geeignet.
- Ticketpreise sind ordinal. Ein Histogramm ist nur für metrische Merkmale erlaubt.
- Ein Dichtediagramm zeigt die absoluten Häufigkeiten genauer als ein Histogramm.
> Im Dichtediagramm entspricht die Fläche dem Anteil, die Gesamtfläche ist 1.
? sc | Dichten der Preisklassen: 0 bis 20 CHF 0.015, 20 bis 40 CHF 0.025, 40 bis 100 CHF 0.0033. Welche Form hat die Preisverteilung vermutlich?
+ rechtsschief: viele günstige Events, ein langer Ausläufer zu teuren
- linksschief: viele teure Events, ein langer Ausläufer zu den günstigen
- symmetrisch: gleich viele günstige und teure Events um die Mitte
- zweigipflig: je eine Häufung bei den günstigen und bei den teuren Events
> Die Dichte fällt nach rechts flach und lang ab.
? sc | df enthält die Ticketpreise der 400 Events in der Spalte Preis (CHF). Was zeichnet `sns.histplot(data=df, x="Preis", bins=[0, 20, 40, 100], stat="density")`?
+ Genau ein solches Dichtediagramm
- Ein Histogramm mit absoluten Häufigkeiten
- Ein Kreisdiagramm mit drei Preisklassen
- Drei Boxplots, einen pro Preisklasse
> `stat="density"` teilt durch die Klassenbreite.
:::

### Aufgabe 4 · Stichproben und Schätzer

::: quiz B4 · Stichproben und Schätzer
? mc | Welche Gründe führten 1936 zum Literary-Digest-Debakel?
+ Adressen aus Telefon- und Autoregistern
+ Tiefer Rücklauf und Selbstselektion
- Zu kleine Stichprobe mit nur wenigen Tausend Antworten
- Ein Rechenfehler beim Zusammenzählen der Antworten
> 2 Millionen verzerrte Antworten waren schlechter als die kleine, repräsentative Stichprobe von Gallup.
? zuordnung | Welche Eigenschaft hat welcher Schätzer?
= Stichprobenmittelwert :: erwartungstreu und konsistent
= MQD mit 1/n :: im Mittel zu klein, nur konsistent
= Varianz mit 1/(n − 1) :: erwartungstreu
> Konsistent: mit wachsendem $n$ immer näher am wahren Wert.
? zuordnung | Punkt- oder Intervallschätzung?
= Im Mittel warten Gäste 4.2 Minuten :: Punktschätzung
= 95 %-KI für die Wartezeit: [3.8; 4.6] Minuten :: Intervallschätzung
> Das Intervall zeigt die Unsicherheit der Schätzung.
? zahl | Kundenausgaben: Standardabweichung $s = 80$ CHF, Stichprobe $n = 64$ Kunden. Wie gross ist der Standardfehler des Mittelwerts in CHF? | 10 | 0 | CHF
> $80 / \sqrt{64} = 10$.
? mc | Welche Datenprobleme verzerren eine Schätzung?
+ Ein Teil der Beträge steht in Euro, ein Teil in CHF.
+ Gelegenheitskunden haben besonders oft keinen Wert.
+ Kunden sind doppelt erfasst.
- Die Zeilen sind nach Datum statt nach Kundennummer sortiert.
> Vollständigkeit, konsistentes Format und Sauberkeit sind Bedingungen fürs Schätzen.
:::

### Aufgabe 5 · Zentraler Grenzwertsatz

::: figur Links: Jahresausgaben einzelner Kunden. Rechts: Mittelwerte von je 50 Kunden
r = np.random.default_rng(5)
pop = r.gamma(2, 75, 50000)
mittel = [r.choice(pop, 50).mean() for _ in range(3000)]
fig, axs = plt.subplots(1, 2, figsize=(8.5, 3.0))
axs[0].hist(pop, bins=60, color=C3, alpha=.85); axs[0].set_xlabel("Ausgaben eines Kunden (CHF)"); axs[0].set_xlim(0, 700)
axs[1].hist(mittel, bins=40, color=C1, alpha=.85); axs[1].set_xlabel("Mittelwert von 50 Kunden (CHF)"); axs[1].set_xlim(0, 700)
for a in axs: a.set_yticks([])
:::

::: quiz B5 · Zentraler Grenzwertsatz
? sc | Links die Ausgaben einzelner Kunden (rechtsschief), rechts die Mittelwerte vieler Stichproben von je 50 Kunden. Warum ist das rechte Histogramm eine schmale Glocke?
+ Mittelwerte vieler Zufallswerte sind nach dem ZGS annähernd normalverteilt und streuen mit $\sigma / \sqrt{n}$.
- Die Mittelwerte wurden der Grösse nach sortiert, dadurch entsteht in der Mitte immer eine schmale Glocke.
- Die grössten Ausgaben wurden vor dem Ziehen gelöscht, darum fehlt rechts der lange Ausläufer.
- Die Ausgaben einzelner Kunden sind selbst normalverteilt, sobald man 50 oder mehr Kunden befragt.
> Extremwerte werden im Mittelwert durch normale Werte „verdünnt“.
? zahl | Die Ausgaben einzelner Kunden haben $\sigma = 106$ CHF. Wie gross ist der Standardfehler des Mittelwerts für Stichproben von $n = 50$ Kunden (in CHF)? (1 Nachkommastelle) | 15 | 0.1 | CHF
> $106 / \sqrt{50} = 14.99$, rund 15 CHF.
? zahl | Bisher je 50 Kunden pro Stichprobe. Mit wie vielen Kunden pro Stichprobe wird die Glocke der Mittelwerte halb so breit? | 200 | 0
> Halbe Breite braucht viermal so viele Daten: $4 \cdot 50 = 200$.
? zahl | Eine Grösse ist normalverteilt mit Mittelwert 100 und Standardabweichung 15, also `norm(loc=100, scale=15)`. Wie gross ist `1 - norm(100, 15).cdf(130)`? (3 Nachkommastellen) | 0.023 | 0.001
> 130 liegt 2 Standardabweichungen über dem Mittelwert. Rechts davon liegen etwa 2.3 %.
:::

### Aufgabe 6 · Bootstrap-Test und Fehlerarten

Der Ticket-Scanner soll im Mittel 1.5 Sekunden brauchen. 60 Messungen nach einem Update ergeben $\bar{x} = 1.62$ s. Ein Bootstrap-Test mit 2000 Resamples (verschoben auf 1.5) ergibt 37 Werte ≥ 1.62 und 41 Werte ≤ 1.38.

::: quiz B6 · Bootstrap-Test und Fehlerarten
? zahl | Scanner-Test: 2000 Bootstrap-Mittelwerte (verschoben auf 1.5 s), davon 37 ≥ 1.62 s und 41 ≤ 1.38 s. Wie gross ist der zweiseitige p-Wert? | 0.039 | 0.0005
> $(37 + 41) / 2000 = 0.039$.
? sc | Der Bootstrap-Test zur Scanner-Zeit (Soll 1.5 s, gemessen 1.62 s) ergibt p = 0.039. Entscheid bei $\alpha = 0.01$?
+ $H_0$ beibehalten
- $H_0$ verwerfen
- $H_A$ beweisen
- Keine Entscheidung möglich
> $0.039 > 0.01$. Bei $\alpha = 0.05$ würde man verwerfen.
? sc | Gemessen wurde $\bar{x} = 1.62$ s, getestet wird das Soll 1.5 s. Warum wird die Bootstrap-Verteilung auf 1.5 verschoben?
+ Sie soll zeigen, wie die Mittelwerte schwanken, wenn $H_0$ stimmt.
- Der p-Wert wird dadurch kleiner, und der Test findet eher einen Effekt.
- Der Bootstrap zieht ohne Zurücklegen und trifft den Sollwert sonst nicht.
- Die Messfehler des Scanners werden so aus den Daten entfernt.
> Ohne Verschieben liegt sie um den beobachteten Wert 1.62.
? zuordnung | Welche Folge hat welche Wahl?
= kleineres α :: weniger Fehler 1. Art, mehr Fehler 2. Art
= grössere Stichprobe :: weniger Fehler beider Arten
= einseitig nach Blick in die Daten :: verbotener Trick, erhöht Fehler 1. Art
> Die Richtung des Tests wird vorher festgelegt.
? sc | Ein Doppelblindversuch bedeutet …
+ weder Probanden noch Betreuende wissen, wer welche Variante bekommt.
- nur die Probanden wissen nicht, wer welche Variante bekommt.
- zwei Personen werten die Daten unabhängig voneinander aus und vergleichen.
- es gibt zwei Kontrollgruppen, die nichts voneinander wissen.
> So kann niemand das Ergebnis unbewusst beeinflussen.
:::

### Aufgabe 7 · Kontingenz und Rangkorrelation

100 Gäste: Newsletter ja: 40 wieder gebucht, 10 nicht. Newsletter nein: 20 wieder gebucht, 30 nicht.

::: quiz B7 · Kontingenz und Rangkorrelation
? zahl | 100 Gäste: 50 mit Newsletter (40 wieder gebucht), 50 ohne (20 wieder gebucht), insgesamt 60 Wiederbuchungen. Wie viele Abonnenten mit Wiederbuchung erwartest du bei Unabhängigkeit? | 30 | 0
> Randhäufigkeiten 50/100 und 60/100: $0.5 \cdot 0.6 \cdot 100 = 30$. Beobachtet sind 40.
? sc | Für die Tabelle Newsletter (ja/nein) gegen Wiederbuchung (ja/nein) liefert Python $C_{\text{korr}} = 0.53$. Wie formulierst du das richtig?
+ Es besteht ein deutlicher Zusammenhang zwischen Newsletter und Wiederbuchung.
- Es besteht eine starke positive Korrelation: mehr Newsletter, mehr Wiederbuchungen.
- 53 % der Gäste buchen wieder, weil sie den Newsletter erhalten haben.
- Newsletter und Wiederbuchung sind unabhängig, weil der Wert unter 1 liegt.
> $C_{\text{korr}}$ misst nur die Stärke, keine Richtung und keine Ursache.
? sc | df enthält die Spalten Bewertung (Rang 1 bis 5) und Besuche (Anzahl). Welche Zeile berechnet die Rangkorrelation nach Spearman?
+ `df.rank(method="average").corr()`
- `df.corr(method="pearson")`
- `df.rank(method="average").mean()`
- `df.rank(method="average").cov()`
> Pearson auf den Rängen ist Spearman. Gleich: `df.corr(method="spearman")`.
? luecke | Die Werte 8, 3, 3, 10 erhalten die Ränge [[3]], [[1.5]], [[1.5]], [[4]].
> Die beiden 3er teilen sich die Ränge 1 und 2.
? sc | Zwei Merkmale von Events: Spearman ist 1, Pearson nur 0.8. Was zeigt das?
+ Der Zusammenhang ist perfekt monoton, aber nicht linear.
- Die Daten enthalten einen Fehler, denn beide Werte müssten gleich sein.
- Spearman ist immer grösser als Pearson, das sagt nichts über die Daten aus.
- Der Zusammenhang ist perfekt linear, aber nicht monoton.
> Pearson misst nur, wie gut eine Gerade passt.
:::

### Aufgabe 8 · Regression und kNN

::: quiz B8 · Regression und kNN
? zahl | Modell $\texttt{predict}(x) = 3.2 \cdot x + 20$ ($x$ = Temperatur in °C, $y$ = verkaufte Glace). Prognose bei 15 °C? | 68 | 0
> $3.2 \cdot 15 + 20 = 68$.
? zahl | Gleiches Modell ($3.2 \cdot x + 20$, $x$ = Temperatur in °C, $y$ = verkaufte Glace). Bei 15 °C wurden 70 Glace verkauft. Wie gross ist das Residuum? | 2 | 0
> $70 - 68 = 2$.
? sc | Was minimiert die Methode der kleinsten Quadrate?
+ Die Summe der quadrierten Residuen (RSS)
- Die Summe der Residuen mit ihrem Vorzeichen
- Das Bestimmtheitsmass $R^2$ der Geraden
- Den Abstand der Geraden zum Nullpunkt
> Ohne Quadrat würden sich positive und negative Residuen aufheben.
? zahl | Trainingspunkte P1 (1, 1) A, P2 (2, 2) A, P3 (6, 5) B, P4 (7, 7) B, P5 (2, 1) B. Neuer Punkt (3, 2). Welcher Punkt ist der nächste Nachbar? (Nummer) | 2 | 0
> Distanzen: P2 1, P5 1.41, P1 2.24, P3 4.24, P4 6.4. Mit $k = 1$: Klasse A.
? sc | Gleiche Trainingspunkte (P1, P2 Klasse A, P3, P4, P5 Klasse B), neuer Punkt (3, 2), $k = 3$ nächste Nachbarn. Welche Klasse bekommt der neue Punkt?
+ A (P2, P5, P1: zweimal A, einmal B)
- B (P2, P5, P3: zweimal B, einmal A)
- Unentschieden (je ein Punkt aus A und B)
- Keine (der Punkt liegt zu weit weg von allen)
> Mehrheitsentscheid unter den 3 nächsten Nachbarn.
? sc | Berliner 5-Raum-Wohnungen: Wert (1000 €) = 2.2387 · Fläche (m²) + 18.57. Für 200 m² liefert Python das Konfidenzintervall [457.1; 475.5] und das Vorhersageintervall [405.5; 527.1]. Was gibt das Vorhersageintervall an?
+ Den Bereich, in dem der Wert einer einzelnen 200-m²-Wohnung mit 95 % Sicherheit liegt
- Den Bereich, in dem der mittlere Wert aller 200-m²-Wohnungen mit 95 % Sicherheit liegt
- Den Bereich, in dem die wahre Steigung der Geraden mit 95 % Sicherheit liegt
- Den Bereich, in dem 95 % aller Wohnungen in Berlin liegen
> Das Konfidenzintervall betrifft den Mittelwert und ist darum schmaler.
:::

### Aufgabe 9 · Zeitreihe

::: figur Spontix-Umsatz pro Monat (in 1000 CHF), 2024 bis 2026
r = np.random.default_rng(9)
m = np.arange(1, 37)
saison = np.tile([-18, -15, -5, 0, 8, 15, 25, 22, 5, -5, -12, -20], 3)
y = 120 + 1.2*m + saison + r.normal(0, 4, 36)
fig, ax = plt.subplots(figsize=(8.5, 3.3))
ax.plot(m, y, color=C2, lw=1.8, marker="o", ms=3.5)
ax.plot(m, 120 + 1.2*m, color=C1, lw=2.2, ls="--")
for j in range(3): ax.axvspan(12*j + 0.5, 12*j + 12.5, color=F1 if j % 2 else F2, zorder=0)
ax.set_xticks(range(1, 37, 3)); ax.set_xlabel("Monat t"); ax.set_ylabel("Umsatz (in 1000 CHF)")
:::

::: quiz B9 · Zeitreihe
? zahl | Spontix-Umsatz pro Monat (in 1000 CHF), 36 Monate von 2024 bis 2026. Wie gross ist die Periodenlänge des Saisonmusters (in Monaten)? | 12 | 0
> Der Gipfel kommt jedes Jahr im Juli, das Tief im Dezember und Januar.
? sc | Im Umsatz-Diagramm (in 1000 CHF, $t$ = Monat 1 bis 36) zeigt die gestrichelte Linie $g_t = 1.2\,t + 120$. Was ist sie?
+ die glatte Komponente (Trend)
- die saisonale Komponente
- der Rest
- der gleitende Durchschnitt über 3 Monate
> Pro Monat steigt der Umsatz langfristig um rund 1 200 CHF.
? zahl | Juli-Umsätze lagen in drei Jahren um +23, +27 und +25 (in 1000 CHF) über dem Trend. Wie gross ist die Saisonkomponente für Juli? | 25 | 0
> Mittelwert der Abweichungen derselben Position: $75 / 3 = 25$.
? zahl | Prognose für Juli 2027 ($t = 43$): Trend $g_t = 1.2\,t + 120$ plus Juli-Saison 25 (alles in 1000 CHF). Wie gross ist die Prognose? (1 Nachkommastelle) | 196.6 | 0.05
> $1.2 \cdot 43 + 120 + 25 = 51.6 + 145 = 196.6$.
? zahl | Umsätze 120, 150 und 180 (in 1000 CHF) in drei aufeinanderfolgenden Monaten. Wie gross ist der zentrierte gleitende Durchschnitt (k = 3) beim mittleren Monat? | 150 | 0
> $(120 + 150 + 180) / 3 = 150$.
? zahl | Monatsdaten mit Jahresmuster, geglättet mit dem zentrierten gleitenden Durchschnitt bei Periodenlänge $L = 12$ (Randwerte halb gezählt). Wie viele Monatswerte stehen in einem Fenster? | 13 | 0
> Bei geradem $L$ sind es $L + 1$ Werte: 11 voll und zwei halbe Randwerte.
? zahl | Die Zeitspalte `decimal date` stellt jeden Monat durch seine Mitte dar: Jahr $+ \frac{1}{24} + \frac{m-1}{12}$. Welcher Wert steht für Juli 2026? (4 Nachkommastellen) | 2026.5417 | 0.0001
> $2026 + 0.0417 + 6/12 = 2026.5417$.
:::
