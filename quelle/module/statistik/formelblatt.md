titel: Formelblatt Statistik
untertitel: Alle Formeln aus SW01 bis SW11 nach Themen geordnet. Zu jeder Grundformel die Varianten, Sonderfälle und typischen Fehler, mit einem kurzen Beispiel.
suche: Suchen, z. B. Median, Bootstrap, p-Wert
---

# Kursregeln, die von der BM abweichen {#kursregeln}
sw: BM SW03 SW05

::: merke
**Drei Regeln, die an der Prüfung zählen:** Quantile nach der Kursmethode sind immer ein echter Datenwert („erster Wert mit $H(w) \geq p$“, `method="inverted_cdf"`). Die Standardabweichung gegebener Daten teilt durch $n$ (`ddof=0`), nicht durch $n - 1$ wie in der BM. Signifikanz prüft der Kurs mit Simulation (Permutation und Bootstrap), nicht mit Tabellen.
:::

| Was | Kurs | BM oder andere Tools |
|---|---|---|
| Median, Quartile | erster Wert mit $H(w) \geq p$ | Mittelwert der zwei mittleren Werte, Index $(n+1)p$ |
| Varianz gegebener Daten | $\frac{1}{n}\sum (x_i - \bar{x})^2$ | $\frac{1}{n-1}\sum (x_i - \bar{x})^2$ |
| Schätzer für $\sigma$ aus einer Stichprobe | $n - 1$ (erwartungstreu) | gleich |
| Konfidenzintervall | Bootstrap, 2.5 %- und 97.5 %-Quantil | Formel mit $z$ oder $t$ |
| p-Wert | Anteil simulierter Werte | Tabelle oder Software |

# Wahrscheinlichkeit und Simulation {#wahrscheinlichkeit}
sw: SW01

::: formel Gesamtquote = gewichteter Durchschnitt
$$p_{\text{gesamt}} = \frac{\text{Erfolge}_1 + \text{Erfolge}_2}{n_1 + n_2} = \frac{n_1 p_1 + n_2 p_2}{n_1 + n_2}$$
Die Gesamtquote ist **kein** einfacher Durchschnitt der Segmentquoten. Jedes Segment zählt so stark, wie es gross ist.
=> Kampagne A | $\frac{90 + 10}{100 + 1000} = 9.1\,\%$ | A hat viele Kontakte im starken Segment B2B (100 von 1 100).
=> Kampagne B | $\frac{19 + 800}{20 + 20000} = 4.1\,\%$ | B hat fast alle Kontakte im schwachen Segment B2C (20 000 von 20 020).
=> Falsch gerechnet | $\frac{95\,\% + 4\,\%}{2} = 49.5\,\%$ | Ungewichtet mitteln ignoriert die Gruppengrössen. Das ist immer falsch.
:::

::: formel Komplementregel: „mindestens einmal“
$$P(\text{mindestens einmal}) = 1 - P(\text{keinmal}) = 1 - q^n$$
$q$ = Wahrscheinlichkeit, dass es bei einem Versuch **nicht** passiert, $n$ = Anzahl unabhängiger Versuche.
=> Spiel 1 | $1 - \left(\frac{5}{6}\right)^4 = 0.518$ | Leicht über 50 %: das Casino verliert langfristig.
=> Spiel 2 | $1 - \left(\frac{35}{36}\right)^{24} = 0.491$ | Leicht unter 50 %: das Casino gewinnt langfristig.
=> Falscher Ansatz | $4 \cdot \frac{1}{6} = 0.67$ | Chancen einfach addieren zählt doppelt. Mit 6 Würfen käme 100 % heraus, was offensichtlich falsch ist.
:::

::: formel Alle Geburtstage verschieden
$$P(\text{alle verschieden}) = \frac{365}{365} \cdot \frac{364}{365} \cdot \frac{363}{365} \cdots \frac{365 - n + 1}{365}$$
Die erste Person hat freie Wahl, die zweite muss einen der 364 übrigen Tage treffen, die dritte einen der 363 usw.
=> Gesucht | $P(\text{mind. ein Paar}) = 1 - P(\text{alle verschieden})$ | Wieder die Komplementregel.
=> 23 Personen | $1 - 0.493 = 0.507$ | Ab hier ist ein gemeinsamer Geburtstag wahrscheinlicher als keiner.
=> 50 Personen | $\approx 0.97$ | Fast sicher.
:::

::: falle
Eine Simulation liefert eine **Schätzung**, keinen exakten Wert. Mit 1000 Wiederholungen schwankt das Resultat noch in der zweiten Nachkommastelle. Mehr Wiederholungen machen es genauer, aber nie exakt.
:::

# Merkmale und Datenzugriff {#daten}
sw: SW02

| Typ | Vergleich | Beispiel | Sinnvolle Lage | Sinnvolle Streuung |
|---|---|---|---|---|
| Nominal | $=$, $\neq$ | Kategorie, Zahlungsart | Modus | Dispersionsindex |
| Ordinal | zusätzlich $<$, $>$ | Bewertung, Schulnote | Median, Quantile | Diversität |
| Metrisch | zusätzlich rechnen | Preis, Teilnehmerzahl | Mittelwert, Median | Varianz, $s$, Quartilsabstand |

::: formel Zugriff mit Index und Slicing
$$\texttt{A[zeile, spalte]}$$
Immer **erst Zeile, dann Spalte**. Gezählt wird ab 0.
=> Ein Element | `Noten[0, 2]` → 5.5 | Zeile 1, Spalte 3 (in Excel wäre das C1).
=> Ganze Zeile | `Noten[1, :]` | Der Doppelpunkt heisst „alles“.
=> Ganze Spalte | `Noten[:, 2]` | Alle Zeilen, nur Spalte 3.
=> Ausschnitt | `Noten[0:2, 1:3]` | Zeilen 0 und 1, Spalten 1 und 2. Das Ende (2 bzw. 3) ist **nicht** dabei.
:::

::: formel loc und iloc
$$\texttt{df.loc[Zeilennamen, Spaltennamen]} \qquad \texttt{df.iloc[Zeilennummern, Spaltennummern]}$$
Beide: erst Zeilen, dann Spalten. Der Unterschied liegt in **Namen gegen Nummern**.
=> Eine Zelle | `loc["Jazz", "preis"]` = `iloc[2, 2]` | Gleiche Zelle, einmal über Namen, einmal über Positionen.
=> Bereich mit loc | `loc["Velotour":"Techno"]` | Velotour, Jazz **und** Techno: Ende inklusive.
=> Bereich mit iloc | `iloc[1:3]` | Positionen 1 und 2: Ende **exklusiv**, wie bei NumPy.
=> Einzelne Klammer | `df.loc["Jazz"]` → Series | Ein einzelnes Label gibt eine Spalte zurück (eindimensional).
=> Doppelte Klammer | `df.loc[["Jazz"]]` → DataFrame | Eine Liste von Labels gibt immer eine Tabelle zurück.
:::

::: falle
Postleitzahlen und Kundennummern sind Zahlen, aber **nominal**: Ein Mittelwert von Postleitzahlen ist sinnlos. Entscheidend ist, was man mit den Werten sinnvoll tun kann, nicht wie sie aussehen.
:::

# Häufigkeiten und Lagemasse {#lage}
sw: SW03

::: formel Absolute und relative Häufigkeit
$$h(w) = \frac{n(w)}{n}$$
$n(w)$ = wie oft der Wert $w$ vorkommt, $n$ = Anzahl aller Daten.
=> Beispiel | $h(\text{Party}) = \frac{5}{10} = 0.5$ | 5 von 10 Events sind Partys, also 50 %.
=> Kontrolle | $h(w_1) + \ldots + h(w_m) = 1$ | Alle Anteile zusammen ergeben immer 100 %.
=> Welche Typen? | nominal, ordinal, metrisch | Zählen geht bei jedem Merkmal.
:::

::: formel Summenhäufigkeit
$$H(w) = h(w_1) + h(w_2) + \ldots + h(w)$$
Alle Anteile **bis und mit** $w$ zusammengezählt. Antwortet auf „wie viele sind höchstens so gross?“
=> Beispiel | $H(\text{gut}) = 0.1 + 0.3 = 0.4$ | 40 % der Events wurden höchstens *gut* bewertet.
=> Umkehrung | $1 - H(\text{gut}) = 0.6$ | 60 % wurden mindestens *sehr gut* bewertet.
=> Nur mit Reihenfolge | ordinal, metrisch | Bei nominal gibt es kein „bis und mit“. $H(\text{Party})$ ergibt keinen Sinn.
:::

::: formel Modus
$$\bar{x}_D = \text{häufigster Wert}$$
=> Beispiel | $\bar{x}_D = \text{Party}$ | Kommt 5-mal vor, öfter als alles andere.
=> Gleichstand | mehrere Modi | `df["x"].mode()` gibt dann alle zurück. Mit `[0]` nimmst du nur den ersten.
:::

::: formel p-Quantil und Median
$$x_p = \text{erster Wert } w \text{ mit } H(w) \geq p$$
Sortieren, dann dort ablesen, wo die Summenhäufigkeit zum ersten Mal $p$ erreicht.
=> Median | $p = 0.5 \Rightarrow x_{50}$ | Die Hälfte liegt darunter, die Hälfte darüber.
=> Unteres Quartil | $p = 0.25 \Rightarrow x_{25}$ | Ein Viertel ist kleiner oder gleich.
=> Oberes Quartil | $p = 0.75 \Rightarrow x_{75}$ | Drei Viertel sind kleiner oder gleich.
=> Ordinal | $x_{50} = \text{sehr gut}$ | $H(\text{gut}) = 0.4 < 0.5$, $H(\text{sehr gut}) = 0.8 \geq 0.5$.
=> Metrisch | $x_{50} = 27$ | $H(26)=0.3$, $H(27)=0.6$: bei 27 wird 0.5 erstmals erreicht.
:::

::: formel Arithmetisches Mittel
$$\bar{x} = \frac{1}{n}(x_1 + x_2 + \ldots + x_n)$$
Die Summe wird gleichmässig auf alle verteilt. Genau wie in der BM.
=> Mit Häufigkeiten | $\bar{x} = h(w_1) \cdot w_1 + \ldots + h(w_m) \cdot w_m$ | Gleiches Resultat, praktisch wenn Werte mehrfach vorkommen: $0.3 \cdot 27$ statt $27+27+27$.
=> Beispiel | $\bar{x} = \frac{319}{10} = 31.9$ | Der Firmenanlass mit 69 zieht den Wert hoch.
=> Ohne Ausreisser | $\bar{x} = \frac{250}{9} = 27.8$ | Springt um 4 Personen. Der Median bleibt bei 27.
:::

# Streumasse {#streuung}
sw: SW03

::: formel Dispersionsindex (nominal)
$$P = \frac{m}{m-1}\Big(h(w_1)(1-h(w_1)) + \ldots + h(w_m)(1-h(w_m))\Big)$$
$m$ = Anzahl verschiedener Werte. $P$ liegt immer zwischen 0 und 1.
=> Nur ein Wert | $P = 0$ | Alle Events sind Partys: keine Streuung.
=> Alle gleich häufig | $P = 1$ | Je ein Drittel Sport, Party, Kultur: maximale Unterschiedlichkeit.
=> Beispiel | $P = \frac{3}{2}(0.25 + 0.21 + 0.16) = 0.93$ | Mit 0.5 / 0.3 / 0.2 ist das starke Dispersion.
=> Deutung | $P > 0.9$ stark, $P < 0.8$ gering | Die Schwellen aus dem Kurs.
:::

::: formel Diversität (ordinal)
$$D = \frac{4}{m-1}\Big(H(w_1)(1-H(w_1)) + \ldots + H(w_m)(1-H(w_m))\Big)$$
Gleiche Idee wie $P$, aber mit den **Summenhäufigkeiten** $H$, weil die Reihenfolge zählt.
=> Alles in einer Kategorie | $D = 0$ | Jedes Event wurde *gut* bewertet.
=> Hälfte ganz unten, Hälfte ganz oben | $D = 1$ | Polarisiert: 50 % *genügend*, 50 % *ausgezeichnet*.
=> Beispiel | $D = \frac{4}{3}(0.09 + 0.24 + 0.16 + 0) = 0.65$ | Mittlere Diversität.
=> Deutung | $D > 0.8$ stark, $D < 0.6$ gering | Die Schwellen aus dem Kurs.
:::

::: formel Quartilsabstand (metrisch, robust)
$$Q = x_{75} - x_{25}$$
Breite des Bereichs, in dem die **mittleren 50 %** der Daten liegen.
=> Beispiel | $Q = 31 - 26 = 5$ | Die mittlere Hälfte der Events hat 26 bis 31 Teilnehmer.
=> Robust | 69 durch 690 ersetzen: $Q$ bleibt 5 | Extreme liegen ausserhalb der Quartile.
=> Ausblick SW04 | Box im Boxplot | Die Box ist genau $Q$ breit.
:::

::: formel Mittlere Abweichung, Varianz, Standardabweichung
$$s = \sqrt{MQD} = \sqrt{\frac{1}{n}\Big((x_1-\bar{x})^2 + \ldots + (x_n-\bar{x})^2\Big)}$$
Typischer Abstand eines Werts zum Mittelwert.
=> Mittlere Abweichung | $MD = \frac{1}{n}\big(\lvert x_1-\bar{x}\rvert + \ldots + \lvert x_n-\bar{x}\rvert\big)$ | Mit Beträgen statt Quadraten. Beispiel: $MD = 7.84$.
=> MQD (Varianz) | $MQD = 160.7$ | Einheit Personen², darum schwer zu deuten.
=> Standardabweichung | $s = \sqrt{160.7} = 12.68$ | Gegebene Daten im Kurs: durch $n$ teilen.
=> BM / Stichprobe | $\frac{1}{n-1}$ statt $\frac{1}{n}$ ergibt $13.36$ | Kommt in SW05: Schätzen aus einer Stichprobe.
=> Nicht robust | ohne 69: $s = 2.94$ | Ein Ausreisser bläht $s$ massiv auf.
:::

::: falle
Mittelwert und Standardabweichung reagieren stark auf Ausreisser. Median und Quartilsabstand sind **robust**. Bei schiefen Daten mit Ausreissern (Ausgaben, Einkommen) gehören Median und Quartilsabstand in die Antwort.
:::

# Grafiken {#grafiken}
sw: SW04

| Frage | Grafik | seaborn |
|---|---|---|
| Wie oft kommt jede Kategorie vor? | Balkendiagramm | `sns.countplot` |
| Anteile am Ganzen (wenige Kategorien) | Kreisdiagramm | `plt.pie` |
| Wie sind metrische Werte verteilt? | Histogramm, Dichtediagramm | `sns.histplot` |
| Lage, Streuung und Ausreisser auf einen Blick | Boxplot | `sns.boxplot` |
| Jeder einzelne Wert sichtbar | Stripplot, Regenwolke (Boxplot plus Stripplot) | `sns.stripplot` |
| Zusammenhang zweier metrischer Merkmale | Streudiagramm | `sns.scatterplot` |

::: formel Dichte einer Klasse
$$\text{Dichte} = \frac{h(\text{Klasse})}{\text{Klassenbreite}} \qquad \text{Fläche} = \text{Dichte} \cdot \text{Breite} = h$$
Im Dichtediagramm ist die **Fläche** eines Rechtecks gleich dem Anteil der Daten in dieser Klasse.
=> Gesamtfläche | $h_1 + h_2 + \ldots = 1$ | Alle Rechtecke zusammen haben immer Fläche 1 (100 %).
=> Klasse 20 bis 30 | $\frac{0.7}{10} = 0.07$ | 7 von 10 Events, Breite 10.
=> Klasse 30 bis 40 | $\frac{0.2}{10} = 0.02$ | 2 Events.
=> Klasse 40 bis 70 | $\frac{0.1}{30} = 0.0033$ | 1 Event in einer **dreimal so breiten** Klasse: niedrige Dichte.
=> Gleich breite Klassen | Dichte ∝ Häufigkeit | Histogramm und Dichtediagramm haben die gleiche Form, nur andere y-Achse.
:::

::: formel Ausreisser-Regel
$$\text{Ausreisser, wenn } x < x_{25} - 1.5\,Q \quad \text{oder} \quad x > x_{75} + 1.5\,Q$$
$Q = x_{75} - x_{25}$ ist die Breite der Box.
=> Spontix (seaborn) | $x_{25} = 26.25$, $x_{75} = 30.5$, $Q = 4.25$ | Seaborn interpoliert die Quartile (siehe Falle).
=> Oberer Zaun | $30.5 + 1.5 \cdot 4.25 = 36.875$ | 69 liegt darüber: Ausreisser.
=> Unterer Zaun | $26.25 - 1.5 \cdot 4.25 = 19.875$ | Kein Wert darunter: keine Ausreisser unten.
=> Whisker-Enden | 24 und 34 | Kleinster und grösster Wert innerhalb der Zäune.
=> Robust | 69 → 690 | Box und Whisker bleiben gleich, nur der Punkt wandert.
:::

::: merke
**Formen lesen:** Rechtsschief heisst langer Schwanz rechts, dann gilt meist Mittelwert > Median. Linksschief umgekehrt. Symmetrisch: Mittelwert ≈ Median. Zwei Gipfel (bimodal) deuten auf zwei Gruppen in den Daten hin.
:::

::: formel Format-String für Zahlen
$$\texttt{\%[Breite].[Nachkommastellen][Typ]}$$
Bauplan, wie eine Zahl als Text erscheint.
=> Eine Nachkommastelle | `"%0.1f%%"` → 33.3% | `f` = Kommazahl, `%%` = echtes Prozentzeichen.
=> Ganze Prozent | `"%1.0f%%"` → 33% | Null Nachkommastellen.
=> Ganzzahl | `"%d"` → 33 | `d` = integer.
=> Exponential | `"%.2e"` → 3.33e+01 | Für sehr grosse oder kleine Zahlen.
:::

# Stichproben und Schätzen {#schaetzen}
sw: SW05

::: formel Mit oder ohne Zurücklegen
$$\text{Anzahl mögliche Stichproben (geordnet):}\quad \text{mit: } N^n \qquad \text{ohne: } N \cdot (N-1) \cdots (N-n+1)$$
=> Kurs-Beispiel | $N = 5$, $n = 2$: mit 25, ohne 20 | Ohne Zurücklegen fallen AA, BB, CC, DD, EE weg.
=> Grosse Grundgesamtheit | $N = 50\,000$, $n = 128$ | Fast kein Unterschied: Die Chance, jemanden doppelt zu ziehen, ist winzig.
=> Bootstrap (später) | immer **mit** Zurücklegen | Sonst wäre jedes Resample identisch mit der Stichprobe.
:::

::: formel Geschichtete Stichprobe
$$\bar{x}_{\text{gesamt}} = w_1 \bar{x}_1 + w_2 \bar{x}_2 + \ldots + w_k \bar{x}_k \qquad w_j = \text{Anteil der Schicht } j \text{ an der Grundgesamtheit}$$
Die Grundgesamtheit wird in **Schichten** geteilt (z. B. Stadt, Agglomeration, Land). Aus **jeder** Schicht wird zufällig gezogen. So ist auch eine kleine Gruppe sicher genügend oft vertreten. Für den Gesamtwert gewichtet man die Schichtmittelwerte wieder mit ihrem echten Anteil.
=> Spontix | 80 % Stadt, 15 % Agglo, 5 % Land | Einfache Zufallsstichprobe mit 400: nur etwa 20 vom Land, zu wenig für eine Aussage.
=> Geschichtet | 160 Stadt, 120 Agglo, 120 Land | Jede Gruppe hat genug Antworten. Das Land ist bewusst **überrepräsentiert**.
=> Gesamtwert | $0.80\,\bar{x}_1 + 0.15\,\bar{x}_2 + 0.05\,\bar{x}_3$ | Ohne Gewichtung hätte das Land viel zu viel Einfluss.
:::

::: formel Warum „lange suchen“ fast sicher etwas findet
$$P(\text{mindestens eine Person mit 10× Kopf}) = 1 - \Big(1 - \tfrac{1}{2^{10}}\Big)^{N}$$
Eine Person: $P(10\times \text{Kopf}) = \frac{1}{1024} \approx 0.001$. Wirklich beeindruckend.
=> Eine Person, angekündigt | $0.001$ | Behauptung vorher, dann Test: ein echtes Experiment.
=> 20 000 Zuschauer im Stadion | $1 - (1023/1024)^{20000} > 0.99$ | Fast sicher meldet sich jemand. Nichts Besonderes.
=> Datenanalyse | 200 Merkmale testen | Einige zeigen rein zufällig ein „auffälliges“ Muster.
:::

::: formel Erwartungstreue Punktschätzer
$$\hat{\mu} = \bar{x} = \frac{1}{n}(x_1 + \ldots + x_n) \qquad \hat{\sigma}^2 = \frac{1}{n-1}\Big((x_1-\bar{x})^2 + \ldots + (x_n-\bar{x})^2\Big)$$
Das Dach $\hat{\ }$ heisst „geschätzt“. Diese beiden Schätzer sind erwartungstreu.
=> Anteil | $\hat{p} = \frac{\text{Anzahl Treffer}}{n}$ | Relative Häufigkeit in der Stichprobe, erwartungstreu.
=> Mit $\frac{1}{n}$ (MQD) | im Mittel zu klein | Nur konsistent, nicht erwartungstreu.
=> Python | `std(ddof=1)` | Schätzen aus Stichprobe: $n-1$. Gegebene Daten beschreiben (SW03): `ddof=0`.
=> Median | nicht erwartungstreu, aber konsistent | Wird bei grossem $n$ trotzdem gut.
:::

::: formel Bootstrap-Konfidenzintervall
$$K = \big[\ q_{(1-\alpha)/2}\ ,\ q_{(1+\alpha)/2}\ \big] \text{ der sortierten Resample-Schätzungen}$$
An beiden Enden je $\frac{100 - \alpha}{2}$ % der sortierten Bootstrap-Werte abschneiden.
=> 95 % | links 2.5 %, rechts 2.5 % abschneiden | `np.quantile(boot, [0.025, 0.975])`
=> 99 % | links 0.5 %, rechts 0.5 % | Breiter: mehr Sicherheit kostet Genauigkeit.
=> Grösseres $n$ | schmaleres Intervall | Breite schrumpft etwa mit $\frac{1}{\sqrt{n}}$.
=> Funktioniert für | Mittelwert, Median, $s$, Anteile, … | Jede Kennzahl, die man ausrechnen kann.
:::

::: falle
Ein 95 %-Konfidenzintervall heisst **nicht**, dass 95 % der Werte darin liegen. Es sagt: Mit diesem Verfahren erwischt das Intervall den wahren Parameter in etwa 95 von 100 Stichproben. Ein grösseres $n$ macht das Intervall schmaler, eine verzerrte Stichprobe macht es nicht richtiger.
:::

# Verteilungen und Zentraler Grenzwertsatz {#verteilungen}
sw: SW06

::: formel Bernoulli-Verteilung
$$X = \begin{cases} 1 & \text{mit Wahrscheinlichkeit } p \\ 0 & \text{mit Wahrscheinlichkeit } 1-p \end{cases}$$
Der einfachste Zufallsprozess: ein Versuch, zwei Ausgänge.
=> Faire Münze | $p = 0.5$ | Kopf und Zahl gleich wahrscheinlich.
=> Klick auf Werbung | $p = 0.33$ | Ein Drittel der Besucher klickt auf ein Element.
=> Server-Ausfall pro Tag | $p = 0.02$ | Selten, aber möglich.
=> Python | `X = bernoulli(p=0.5)` dann `X.rvs(size=10)` | Erst Verteilung definieren, dann Werte ziehen.
:::

::: formel Binomialverteilung
$$P(k \text{ Erfolge}) = \binom{n}{k} \cdot p^k \cdot (1-p)^{n-k}$$
Anzahl Anordnungen × Wahrscheinlichkeit einer bestimmten Anordnung.
=> 8-mal Kopf, faire Münze | $\binom{10}{8} \cdot 0.5^8 \cdot 0.5^2 = 45 \cdot \frac{1}{1024} = 0.044$ | Etwa 4.4 %: selten, aber nicht unmöglich.
=> Gezinkte Münze $p = 0.65$ | $\binom{10}{8} \cdot 0.65^8 \cdot 0.35^2 = 0.176$ | Unter diesem Modell ist 8-mal Kopf ganz normal.
=> Erwartungswert | $E = n \cdot p$ | 10 Würfe: 5 Köpfe. 20 Elemente, $p = 0.33$: 6.6 Klicks.
=> Streuung | $\sigma = \sqrt{n \cdot p \cdot (1-p)}$ | Faire Münze, 10 Würfe: $\sqrt{2.5} = 1.58$.
=> Python | `binom(n=10, p=0.5).pmf(8)` | Kein Ausrechnen von Hand nötig.
:::

::: formel Normalverteilung
$$\text{Dichte}(x) = \frac{1}{\sigma\sqrt{2\pi}} \cdot e^{-\frac{(x-\mu)^2}{2\sigma^2}}$$
Die Formel musst du nicht auswendig können. Wichtig ist, was $\mu$ und $\sigma$ bewirken.
=> $\mu$ grösser | Glocke verschiebt sich nach rechts | Form bleibt gleich.
=> $\sigma$ grösser | Glocke wird breiter und flacher | Fläche bleibt immer 1.
=> 68-Regel | $P(\mu - \sigma \leq X \leq \mu + \sigma) \approx 68\,\%$ | Rund zwei Drittel liegen innerhalb einer Standardabweichung.
=> 95-Regel | $P(\mu - 2\sigma \leq X \leq \mu + 2\sigma) \approx 95\,\%$ | Genauer: $\pm 1.96\,\sigma$.
=> 99.7-Regel | $\pm 3\sigma$ | Werte ausserhalb sind sehr selten.
=> Python | `norm(loc=3, scale=1.5).pdf(x)` | Dichte, `cdf(x)` für Flächen.
:::

::: formel Zentraler Grenzwertsatz
$$\bar{x} \;\sim\; \mathsf{Norm}\Big(\text{loc} = \mu,\ \text{scale} = \frac{\sigma}{\sqrt{n}}\Big) \quad \text{für grosses } n$$
Drei Aussagen in einer Zeile: Form, Lage und Streuung der Stichprobenmittelwerte.
=> Form | glockenförmig (normal) | Auch wenn die Daten selbst schief sind.
=> Lage | um $\mu$ zentriert | Der Mittelwert ist erwartungstreu (SW05).
=> Streuung | $\frac{\sigma}{\sqrt{n}}$ | Je grösser $n$, desto schmaler.
=> Beispiel | $\sigma = 89$, $n = 128$: $\frac{89}{\sqrt{128}} = 7.9$ CHF | Passt zu den 8 CHF aus der Simulation in SW05.
=> $n$ vervierfachen | Standardfehler halbiert | Doppelte Genauigkeit kostet vierfache Stichprobe.
:::

# Hypothesentests {#tests}
sw: SW07 SW09

| Situation | Test | Was wird vertauscht oder gezogen? |
|---|---|---|
| Zwei Gruppen, Mittelwert vergleichen | Permutationstest | Gruppenlabels zufällig neu verteilen |
| Eine Stichprobe gegen einen Sollwert | Bootstrap-Test | Resamples mit Zurücklegen, auf $\mu_0$ verschoben |
| Steigung einer Regression | Permutationstest für das Gewicht | $y$-Werte gegenüber $x$ mischen |

::: formel Permutationstest (zweiseitig)
$$p = \frac{\text{Anzahl Permutationen mit } |\Delta_{\text{perm}}| \geq |\Delta_{\text{beob}}|}{\text{Anzahl Permutationen}}$$
Der p-Wert ist der Anteil der Zufalls-Unterschiede, die **mindestens so extrem** sind wie der beobachtete.
=> Schritt 1 | $\Delta_{\text{beob}} = \bar{x}_B - \bar{x}_A$ | Unterschied in den echten Daten.
=> Schritt 2 | Werte zusammenlegen, zufällig neu in Gruppen der Grösse $n_A$ und $n_B$ teilen | Simuliert die Welt von $H_0$.
=> Schritt 3 | 1000-mal wiederholen, jedes Mal $\Delta_{\text{perm}}$ speichern | Ergibt die Nullverteilung.
=> Schritt 4 | Anteil mit $|\Delta_{\text{perm}}| \geq |\Delta_{\text{beob}}|$ | Das ist der p-Wert.
=> Einseitig ($H_A$: B > A) | Anteil mit $\Delta_{\text{perm}} \geq \Delta_{\text{beob}}$ | Nur eine Seite zählt, ohne Betrag.
:::

::: formel Testentscheid
$$p \leq \alpha \;\Rightarrow\; H_0 \text{ verwerfen} \qquad\qquad p > \alpha \;\Rightarrow\; H_0 \text{ beibehalten}$$
$\alpha$ wird **vor** dem Test festgelegt.
=> p nahe 0 | Ergebnis wäre unter $H_0$ sehr ungewöhnlich | Starker Hinweis auf einen echten Effekt.
=> p nahe 1 | Ergebnis ist mit Zufall gut erklärbar | Kein Hinweis auf einen Effekt.
=> $\alpha = 0.05$ | 1 von 20 Tests ohne Effekt wird trotzdem signifikant | Das ist der Fehler 1. Art.
=> $\alpha = 0.01$ | strenger | Weniger Fehler 1. Art, aber mehr Fehler 2. Art.
=> Nicht signifikant | heisst **nicht** „$H_0$ ist wahr“ | Nur: Die Daten widersprechen $H_0$ nicht stark genug.
:::

::: formel Bootstrap-Test gegen einen Sollwert
$$p = \text{Anteil der verschobenen Bootstrap-Mittelwerte mit } |\bar{x}^*_{\text{shift}} - \mu_0| \geq |\bar{x}_{\text{beob}} - \mu_0|$$
Für eine Stichprobe ohne zweite Gruppe: Es gibt keine Labels zum Vertauschen.
=> Schritt 1 | $\bar{x}_{\text{beob}}$ berechnen | Beobachteter Mittelwert.
=> Schritt 2 | 1000 Resamples mit Zurücklegen, je $\bar{x}^*$ | Wie in SW05.
=> Schritt 3 | $\bar{x}^*_{\text{shift}} = \bar{x}^* - \text{mean}(\bar{x}^*) + \mu_0$ | Verteilung so verschieben, dass sie um $\mu_0$ liegt: die Welt von $H_0$.
=> Schritt 4 | Anteil mit Abstand zu $\mu_0$ mindestens so gross wie beobachtet | Das ist der p-Wert.
:::

::: merke
**Die Hypothesen immer zuerst formulieren:** $H_0$ ist die langweilige Welt (kein Unterschied, kein Effekt, Wert gleich dem Sollwert). $H_A$ ist das, was man zeigen möchte. Zweiseitig heisst „ungleich“, einseitig „grösser“ oder „kleiner“.
:::

# Zusammenhang: Kontingenz und Korrelation {#korrelation}
sw: SW08

| Merkmale | Kennzahl | Bereich |
|---|---|---|
| Zwei nominale | korrigierter Kontingenzkoeffizient $C_{\text{korr}}$ | 0 bis 1 |
| Zwei ordinale oder nicht linear, aber monoton | Spearman $r_{Sp}$ | −1 bis 1 |
| Zwei metrische, linearer Zusammenhang | Pearson $r$ | −1 bis 1 |

::: formel Unabhängigkeit
$$h(a_i, b_j) = h(a_i) \cdot h(b_j) \quad \text{für alle Zellen}$$
Zwei Merkmale sind unabhängig, wenn jede gemeinsame relative Häufigkeit das **Produkt der Randhäufigkeiten** ist.
=> Gleichwertig | $\frac{n(a_i, b_j)}{n(b_j)} = \frac{n(a_i)}{n}$ | In jeder Spalte die gleiche Verteilung wie am Rand.
=> Erwartet bei Unabhängigkeit | $0.5 \cdot 0.54 = 0.27$ | 27 Abonnenten würden wieder buchen, beobachtet sind 33.
=> Kurs-Beispiel unabhängig | 16/40 = 4/10 = 20/50 = … = 0.4 | Jede Spalte hat dieselbe Verteilung von A.
=> Extrem abhängig | aus B folgt A eindeutig | Tafel `[[40, 0, 0], [0, 40, 20]]`: kennt man $d_1$, kennt man $c_1$.
:::

::: formel Korrigierter Kontingenzkoeffizient
$$\chi^2 = \sum_{i,j} \frac{\big(h(a_i, b_j) - h(a_i)\,h(b_j)\big)^2}{h(a_i)\,h(b_j)} \qquad C_{\text{korr}} = \sqrt{1 + \tfrac{1}{C_{\max}}} \cdot \sqrt{\frac{\chi^2}{1 + \chi^2}}$$
Im Kurs mit **relativen** Häufigkeiten $h$ gerechnet.
=> Unabhängig | $\chi^2 = 0 \Rightarrow C_{\text{korr}} = 0$ | Jede Zelle entspricht genau dem Produkt der Ränder.
=> Maximal abhängig | $C_{\text{korr}} = 1$ | Aus einem Merkmal folgt das andere eindeutig.
=> Newsletter-Beispiel | $C_{\text{korr}} = 0.331$ | Schwacher bis mittlerer Zusammenhang.
=> Keine Richtung | nur Stärke | Nominale Merkmale haben keine Reihenfolge, also gibt es kein „positiv“ oder „negativ“.
:::

::: formel Kovarianz
$$\sigma_{ab} = \frac{1}{n}\Big((a_1 - \bar{a})(b_1 - \bar{b}) + \ldots + (a_n - \bar{a})(b_n - \bar{b})\Big)$$
Das Vorzeichen zeigt die Richtung des Zusammenhangs.
=> Positiv | $\sigma_{ab} > 0$ | Die meisten Punkte liegen oben rechts oder unten links vom Schwerpunkt.
=> Negativ | $\sigma_{ab} < 0$ | Die meisten Punkte liegen oben links oder unten rechts.
=> Mit sich selbst | $\sigma_{aa} = MQD$ | Die Varianz ist die Kovarianz eines Merkmals mit sich selbst.
=> Python | `df.cov(ddof=0)` | Gegebene Daten `ddof=0`, Schätzung aus Stichprobe `ddof=1`.
=> Problem | Einheit z. B. CHF · Tickets | Der Zahlenwert ist kaum deutbar, man braucht eine Normierung.
:::

::: formel Korrelationskoeffizient nach Bravais/Pearson
$$r = \frac{\sigma_{ab}}{\sigma_a \cdot \sigma_b} \qquad -1 \leq r \leq 1$$
Die normierte Kovarianz. Misst, wie eng die Punkte an einer **Geraden** liegen.
=> $r = 1$ | alle Punkte exakt auf einer steigenden Geraden | perfekt positiv linear
=> $r = -1$ | alle Punkte exakt auf einer fallenden Geraden | perfekt negativ linear
=> $r \approx 0$ | kein **linearer** Zusammenhang | Es kann trotzdem einen anderen Zusammenhang geben.
=> Steigung | $r$ sagt **nichts** über die Steilheit | Eine flache Gerade kann $r = 0.99$ haben.
=> ddof | kürzt sich weg | Bei `df.corr()` muss man `ddof` nicht angeben.
:::

::: formel Rangkorrelationskoeffizient nach Spearman
$$r_{Sp} = \frac{\sigma_{R(a)R(b)}}{\sigma_{R(a)} \cdot \sigma_{R(b)}}$$
Werte durch Ränge ersetzen, dann ganz normal Pearson rechnen.
=> Bindungen | 4 kleinste gleich → je $\frac{1+2+3+4}{4} = 2.5$ | Mittlere Ränge.
=> $r_{Sp} = 1$ | perfekt monoton steigend | Muss keine Gerade sein.
=> Wann? | mindestens ein Merkmal ordinal, oder metrisch mit Ausreissern | Ränge sind robust.
=> Python | `df.rank(method="average").corr()` | oder direkt `df.corr(method="spearman")`.
:::

::: falle
Korrelation ist **nicht** Kausalität. Eine dritte Grösse (Confounder) kann beide Merkmale treiben, zum Beispiel das Wetter Glace-Verkauf und Badeunfälle. Und $r \approx 0$ heisst nur „kein **linearer** Zusammenhang“: Eine U-Form kann trotzdem stark sein.
:::

# Regression {#regression}
sw: SW09

::: formel Lineares Modell
$$\texttt{predict}(x) = a \cdot x + b$$
Die geschätzten Werte aus der Stichprobe heissen $\hat{a}$ und $\hat{b}$ (mit Hut), die wahren unbekannten $a$ und $b$.
=> Spontix | $\texttt{predict}(x) = 20.9 \cdot x + 148.8$ | Pro 1000 CHF Werbung rund 21 Tickets mehr.
=> Prognose | $\texttt{predict}(8) = 20.9 \cdot 8 + 148.8 \approx 316$ | Bei 8000 CHF rechnet man mit etwa 316 Tickets.
=> Achsenabschnitt deuten | $\hat{b} = 148.8$ | Ohne Werbung rund 149 Tickets (Stammkunden, Mund-zu-Mund).
=> Multipel | $\texttt{predict} = a_1 \cdot \text{Budget} + a_2 \cdot \text{Temperatur} + b$ | $a_1$: Effekt des Budgets bei gleicher Temperatur.
:::

::: formel Methode der kleinsten Quadrate
$$\text{RSS}(a, b) = \sum_{i=1}^{n} \bigl(y_i - (a \cdot x_i + b)\bigr)^2 \;\longrightarrow\; \text{minimal}$$
=> Residuum | $r_i = y_i - \texttt{predict}(x_i)$ | Beobachtet minus vorhergesagt.
=> Formel für die Steigung | $\hat{a} = \frac{s_{xy}}{s_x^2} = r \cdot \frac{s_y}{s_x}$ | Kovarianz geteilt durch Varianz von $x$ (SW08).
=> Formel für den Achsenabschnitt | $\hat{b} = \bar{y} - \hat{a} \cdot \bar{x}$ | Darum geht die Gerade durch den Schwerpunkt.
=> Spontix nachgerechnet | $\hat{b} = 315.4 - 20.95 \cdot 7.95 \approx 148.8$ | Gleiches Resultat wie mit `minimize()`.
:::

::: formel Gütemasse
$$\text{RSE} = \sqrt{\frac{\text{RSS}}{n-2}} \qquad R^2 = \frac{\text{MQD}\{\texttt{predict}(x_1), \ldots, \texttt{predict}(x_n)\}}{\text{MQD}\{y_1, \ldots, y_n\}}$$
=> RSE Spontix | $\sqrt{108\,216 / 58} \approx 43.2$ | Prognosen liegen typischerweise rund 43 Tickets daneben.
=> R² Spontix | $R^2 = 0.845$ | Das Budget erklärt rund 84 % der Streuung der Ticketzahlen.
=> Zusammenhang mit r | $R^2 = r^2 = 0.919^2$ | Gilt für die lineare Einfachregression.
=> R² = 1 | alle Punkte auf der Geraden | Perfekte Erklärung, RSS = 0.
=> R² = 0 | Gerade ist waagrecht auf $\bar{y}$ | Modell erklärt nichts, Prognose ist immer der Mittelwert.
:::

::: formel Permutationstest für das Gewicht
$$p = \frac{\#\{\,|\hat{a}_{\text{perm}}| \geq |\hat{a}|\,\}}{\text{Anzahl Permutationen}}$$
=> Entscheid | $p < 0.05$ | $H_0$ verwerfen: Der Prädiktor hat einen signifikanten Einfluss.
=> Spontix | $p = 0$ bei 1000 Permutationen | Keine einzige Zufallssteigung kam auch nur in die Nähe von 20.9.
=> Kurs Baumwollstaub | $\hat{a} = -4.18$, $p \approx 0.2\,\%$ | Kleiner, aber echter Effekt: pro Jahr rund 4 Einheiten weniger Lungenkapazität.
=> Zweiseitig | Betrag $|\cdot|$ | Auch sehr negative Zufallssteigungen zählen als „mindestens so extrem“.
:::

::: formel Zwei Intervalle mit Bootstrap
$$\text{KI}_{95\%} = \bigl[\,q_{0.025}(\hat{a}^*),\; q_{0.975}(\hat{a}^*)\,\bigr] \qquad \text{VI}_{95\%} = \bigl[\,q_{0.025}(\hat{y}^* + r^*),\; q_{0.975}(\hat{y}^* + r^*)\,\bigr]$$
$\hat{a}^*$: Steigung im Resample, $\hat{y}^*$: Prognose im Resample, $r^*$: zufällig gezogenes Residuum.
=> KI für die Steigung | etwa $[18.7;\; 23.3]$ | Die wahre Wirkung liegt sehr wahrscheinlich zwischen 19 und 23 Tickets pro 1000 CHF.
=> KI enthält 0 nicht | $0 \notin \text{KI}$ | Passt zum Test: signifikanter Einfluss.
=> Vorhersage bei 8000 CHF | etwa $[242;\; 399]$ Tickets | Ein einzelnes Event mit 8000 CHF Budget landet sehr wahrscheinlich hier.
=> Faustregel | VI $\approx \texttt{predict}(x) \pm 2 \cdot \text{RSE}$ | $316 \pm 86$, passt gut zum Bootstrap.
:::

::: formel Exponentielles Modell
$$\texttt{predict}(x) = a \cdot e^{b \cdot x} + c$$
Gleiche Methode: RSS minimieren, jetzt mit drei Parametern.
=> Wein linear | $-0.076 \cdot x + 7.69$, $R^2 = 0.556$, RSE $= 1.62$ | Gerade, passt mässig.
=> Wein exponentiell | $6.65 \cdot e^{-0.048 x} + 2.33$, $R^2 = 0.656$, RSE $= 1.43$ | Folgt der Krümmung, besser.
=> Extrapolation linear | $\texttt{predict}(110) = -0.68$ | Negative Sterblichkeit: unmöglich.
=> Extrapolation exponentiell | nähert sich $c = 2.33$ | Plausibler, aber auch nicht überprüfbar.
:::

# Clustering und kNN {#clustering}
sw: SW10

::: formel Distanzmasse
$$d_E(i, j) = \sqrt{(a_i - a_j)^2 + (b_i - b_j)^2 + \ldots} \qquad d_M(i, j) = |a_i - a_j| + |b_i - b_j| + \ldots$$
=> Lea und Nora, euklidisch | $\sqrt{(3-4)^2 + (45-50)^2} = \sqrt{26} \approx 5.10$ | Luftlinie.
=> Lea und Nora, Manhattan | $|3-4| + |45-50| = 6$ | Immer mindestens so gross wie $d_E$.
=> Kurs-Beispiel euklidisch | $d_E(2,3) : d_E(1,3) \approx 1000.05 : 14.14 \approx 70.7$ | Der Ausreisser in A dominiert stark.
=> Kurs-Beispiel Manhattan | $d_M(2,3) : d_M(1,3) = 1010 : 20 = 50.5$ | Gleicher Ausreisser, weniger Wirkung.
:::

::: formel K-Means in drei Schritten
$$\text{1. Start: } K \text{ zufällige Punkte als Zentren} \;\rightarrow\; \text{2. Zuordnung} \;\rightarrow\; \text{3. Update} \;\rightarrow\; \text{2. …}$$
Schritte 2 und 3 wiederholen, bis sich die Cluster nicht mehr ändern.
=> Zuordnung | $\text{Cluster}(x_i) = \arg\min_k d_E(x_i, z_k)$ | Punkt geht zum nächsten Zentrum $z_k$.
=> Update | $z_k = \text{Mittelwert aller Punkte in Cluster } k$ | Das Zentrum wandert in die Mitte seiner Punkte.
=> Spontix-Ergebnis | 3 Cluster mit 125, 88 und 47 Personen | Gelegenheitsgäste, Partyfans, Premiumkunden.
:::

::: formel Trägheitsmass WCSS
$$\text{WCSS} = \sum_{i=1}^{n} d_E\bigl(x_i,\; \text{Zentrum}(x_i)\bigr)^2$$
=> Merksatz | WCSS klein | Punkte liegen nahe an ihrem Zentrum, die Cluster sind kompakt.
=> Immer fallend | mehr Cluster → kleineres WCSS | Darum kann man nicht einfach das kleinste WCSS wählen.
=> Spontix | $K = 1$: 520, $K = 2$: 278, $K = 3$: 78, $K = 4$: 62 | Riesiger Sprung bis 3, danach kaum noch Gewinn.
=> Entscheid | $K = 3$ | Der Ellbogen.
:::

::: merke
**Vor jeder Distanz skalieren:** Merkmale mit grossen Zahlen (Ausgaben in CHF) überdecken sonst Merkmale mit kleinen (Anzahl Events). Standardisieren: $z = \frac{x - \bar{x}}{s}$, danach hat jedes Merkmal Mittelwert 0 und Standardabweichung 1.
:::

::: formel kNN in drei Schritten
$$\hat{y}_{\text{neu}} = \text{häufigste Klasse unter den } k \text{ Trainingspunkten mit kleinster } d_E \text{ zum neuen Punkt}$$
=> 1. Distanzen | $d_E(x_{\text{neu}}, x_i)$ für alle Trainingspunkte | „Zeige mir deine Nachbarn …“
=> 2. Die k nächsten | `np.argsort(distanzen)[:k]` | Sortieren, die ersten $k$ nehmen.
=> 3. Mehrheit | `np.unique(..., return_counts=True)` | „… und ich sage dir, wer du bist.“
=> Ungerades k | $k = 3, 5, 7, \ldots$ | Bei zwei Klassen gibt es so kein Unentschieden.
=> Kurs-Kredite | $k = 20$: 11 „paid off“, 9 „default“ | Vorhersage: Kredit wird zurückbezahlt.
:::

::: falle
K-Means ist **unüberwacht** (keine Klassen vorgegeben, sucht Gruppen). kNN ist **überwacht** (lernt aus Beispielen mit bekannter Klasse). Das $K$ bei K-Means ist die Anzahl Cluster, das $k$ bei kNN die Anzahl Nachbarn.
:::

# Zeitreihen {#zeitreihen}
sw: SW11

::: formel Additive Zerlegung einer Zeitreihe
$$y_t = g_t + s_t + r_t$$
$y_t$ = Messwert zur Zeit $t$, $g_t$ = glatte Komponente (Trend), $s_t$ = saisonale Komponente, $r_t$ = Rest.
=> Glatt | $g_t$ | Langfristige Richtung, z. B. „pro Quartal rund 1 500 Tickets mehr“.
=> Saisonal | $s_t$ | Wiederkehrendes Muster mit Periodenlänge $p$: $s_t = s_{t+p}$. Im Mittel 0.
=> Rest | $r_t = y_t - g_t - s_t$ | Zufall. Ist er klein und ohne Muster, beschreibt die Zerlegung die Reihe gut.
:::

::: formel Zeit als Dezimalzahl (decimal date)
$$\text{Dezimaldatum} = \text{Jahr} + \frac{1}{24} + \frac{m - 1}{12} \qquad m = 1, \ldots, 12$$
Jeder Monat wird durch seine Mitte dargestellt. Umgekehrt: Index des Monats $x = 12 \cdot \text{Nachkommateil} - \tfrac12$ (Januar = 0, Dezember = 11).
=> Januar | $\frac{1}{24} + \frac{0}{12} \approx 0.0417$ | 1990.0417
=> Februar | $\frac{1}{24} + \frac{1}{12} \approx 0.1250$ | 1990.1250
=> Dezember | $\frac{1}{24} + \frac{11}{12} \approx 0.9583$ | 1990.9583
=> Monatsindex aus 0.2083 | $12 \cdot 0.2083 - 0.5 = 2$ | Index 2 = März (gezählt ab 0)
:::

::: formel Glatte Komponente mit einem Modell
$$g(t) = a \cdot t + b \quad \text{(linear)} \qquad g(t) = a \cdot t^r + b \quad \text{(Potenz)} \qquad \text{Parameter minimieren } \text{RSS} = \sum_t \big(y_t - g(t)\big)^2$$
Genau die Methode der kleinsten Quadrate aus SW09, der Prädiktor ist die Zeit. Welches Modell besser passt, zeigt $R^2 = \dfrac{\operatorname{Var}(\hat{y})}{\operatorname{Var}(y)}$.
=> Spontix linear | $g_t = 1.48\,t + 40.69$ | Pro Quartal im Mittel rund 1 480 Tickets mehr. $g_{21} = 71.8$ für Q1 2027, noch ohne Saison.
=> Spontix Potenz | $r = 0.97$, $R^2$ 0.595 gegen 0.595 linear | Kein Unterschied: das einfachere **lineare** Modell nehmen.
=> Kurs: CO2 Mauna Loa | $R^2$ linear 0.9824, Potenz 0.9895 | Der Trend ist leicht konvex, die **Potenzfunktion** passt besser.
=> Kurs: Fluggäste Berlin | $R^2$ linear 0.4622, Potenz 0.4639 | Fast gleich, also linear. Das tiefe $R^2$ kommt von der Saison, nicht vom Trend.
:::

::: formel Saisonale Komponente aus den Abweichungen vom Trend
$$s_j = \text{Mittelwert aller } (y_t - g_t) \text{ mit derselben Position } j \text{ in der Periode}$$
Periodenlänge $p$ bekannt (hier $p = 4$). Für jede Position (Q1, Q2, Q3, Q4) mittelt man die Abweichungen vom Trend über alle Jahre.
=> Q3 (Sommer) | $s_3 = +9.81$ | Ein 3. Quartal liegt typischerweise 9 810 Tickets über dem Trend.
=> Q4 (Herbst) | $s_4 = -7.27$ | Ein 4. Quartal liegt typischerweise 7 270 Tickets darunter.
=> Kontrolle | $s_1 + s_2 + s_3 + s_4 = 0$ | Saison verschiebt nur zwischen den Quartalen, sie erzeugt keine Tickets. Sonst auf Summe 0 zentrieren.
:::

::: formel Prognose = Trend + Saison
$$\hat{y}_{t} = \hat{a} \cdot t + \hat{b} + s_{j(t)}$$
=> Q1 2027 ($t = 21$) | $1.48 \cdot 21 + 40.69 - 5.63 = 66.2$ | Rund 66 000 Tickets.
=> Q3 2027 ($t = 23$) | $1.48 \cdot 23 + 40.69 + 9.81 = 84.6$ | Der nächste Sommer.
=> Saisonbereinigt | $y_t - s_{j(t)}$ | Q4 2026: $64 + 7.27 = 71.3$. Damit kann man Quartale direkt vergleichen.
=> Modellgüte | $R^2$ 0.595 nur Trend, 0.988 mit Saison | Die Saison erklärt fast den ganzen Rest der Streuung.
=> Kurs: Fluggäste Berlin | $R^2$ 0.4622 nur Trend, 0.9748 mit Saison | Gleiches Bild: ohne Saison ist das Modell schwach.
=> Kurs: CO2 Mauna Loa | $R^2$ 0.9895 nur Trend, 0.996 mit Saison | Der Trend dominiert, die Saison verbessert nur noch wenig.
:::

::: formel Zentrierter gleitender Durchschnitt
$$L \text{ ungerade: } \bar{y}_{(L)}(t) = \frac{1}{L}\Big(y_{t-\frac{L-1}{2}} + \ldots + y_t + \ldots + y_{t+\frac{L-1}{2}}\Big) \qquad L \text{ gerade: } \bar{y}_{(L)}(t) = \frac{1}{L}\Big(\tfrac12 y_{t-\frac{L}{2}} + y_{t-\frac{L}{2}+1} + \ldots + y_{t+\frac{L}{2}-1} + \tfrac12 y_{t+\frac{L}{2}}\Big)$$
$L$ = Periodenlänge (Fensterbreite). Bei **ungeradem** $L$ stehen $L$ Werte im Fenster, der Zeitpunkt liegt genau in der Mitte. Bei **geradem** $L$ (4 Quartale, 12 Monate) stehen $L + 1$ Werte im Fenster, die beiden Randwerte zählen nur halb. So enthält das Fenster jede Saisonposition genau einmal.
=> $L = 5$ | $\frac15(y_{t-2} + y_{t-1} + y_t + y_{t+1} + y_{t+2})$ | 5 Werte, alle gleich gewichtet.
=> $L = 4$ | $\frac14(\tfrac12 y_{t-2} + y_{t-1} + y_t + y_{t+1} + \tfrac12 y_{t+2})$ | 5 Werte, Ränder halb.
=> $k = 3$ bei $t = 2$ | $\frac{36 + 50 + 56}{3} = 47.33$ | Am Rand ($t = 1$ und $t = 20$) gibt es keinen Wert, es fehlen Nachbarn.
=> $2 \times 4$ bei $t = 3$ | $\frac{18 + 50 + 56 + 38 + 20.5}{4} = 45.63$ | Die Saison mittelt sich weg: Ein ganzes Jahr ist im Fenster.
=> Fensterbreite = Periodenlänge | Saison verschwindet | Übrig bleibt die glatte Komponente, ohne Formel.
:::

::: formel Exponentielle Glättung
$$S_1 = y_1 \qquad S_t = \alpha \cdot y_t + (1 - \alpha) \cdot S_{t-1}$$
Im Kurs geschrieben als $\bar{y}(t) = \alpha \cdot y_t + (1-\alpha) \cdot \bar{y}(t-1)$, Start mit dem ersten Messwert. $\alpha$ heisst **Glättungsfaktor**. Der geglättete Wert ist ein gewichteter Mittelwert aller bisherigen Werte. Die Gewichte sinken exponentiell: $\alpha$, $\alpha(1-\alpha)$, $\alpha(1-\alpha)^2$, …
=> $\alpha = 0.3$, $t = 2$ | $0.3 \cdot 50 + 0.7 \cdot 36 = 40.2$ | Startwert $S_1 = y_1 = 36$.
=> $\alpha = 0.3$, $t = 3$ | $0.3 \cdot 56 + 0.7 \cdot 40.2 = 44.94$ | Jeder Schritt braucht nur den letzten geglätteten Wert.
=> $\alpha = 1$ | $S_t = y_t$ | Keine Glättung: der geglättete Wert ist der Messwert.
=> $\alpha = 0$ | $S_t = S_{t-1}$ | Der Wert ändert sich nie: eine Parallele zur x-Achse.
=> Ausgeschrieben | $\bar{y}(3) = \alpha y_3 + \alpha(1-\alpha) y_2 + \alpha(1-\alpha)^2 y_1 + (1-\alpha)^3 y_0$ | Jeder ältere Wert bekommt den Faktor $(1-\alpha)$ mehr.
=> Prognose | $\hat{y}_{t+1} = S_t$ | Der letzte geglättete Wert ist die Prognose für den nächsten Zeitpunkt.
:::

# Repetition: eine ganze Analyse {#repetition}
sw: SW12

| Frage | Werkzeug | Woche |
|---|---|---|
| Welche Merkmale gibt es, welcher Typ? | Merkmalstypen, `df.dtypes`, `value_counts()` | SW02 |
| Wie gross ist der typische Wert, wie stark streut er? | Mittelwert oder Median, Standardabweichung oder Quartilsabstand | SW03 |
| Unterscheiden sich Gruppen? | `groupby(...).describe()`, Boxplots nebeneinander | SW02 bis SW04 |
| Wie sieht die Verteilung aus? | Histogramm, Boxplot, Schiefe | SW04, SW06 |
| Wie genau ist ein Mittelwert? | Konfidenzintervall, Bootstrap | SW05 |
| Ist ein Unterschied echt oder Zufall? | Permutationstest, p-Wert | SW07 |
| Hängen zwei Merkmale zusammen? | Streudiagramm, Pearson, Spearman, Kontingenz | SW08 |
| Wie gross ist $y$ bei gegebenem $x$? | Regression, $R^2$, Konfidenz- und Vorhersageintervall | SW09 |
| Gibt es Gruppen, die niemand vorgegeben hat? | K-Means, Elbow, kNN | SW10 |
| Wie entwickelt sich ein Wert über die Zeit? | Trend, Saison, Glättung | SW11 |

::: formel Welche Lage- und Streumasse?
$$\text{symmetrisch, ohne Ausreisser: } \bar{x} \text{ und } s \qquad \text{schief oder mit Ausreissern: Median und } Q = x_{75} - x_{25}$$
Beim Gruppenvergleich zusätzlich: Gruppen mit sehr wenigen Werten vorsichtig deuten.
=> 5 Räume, Preis | $\bar{x} = 2360.6$, Median $2355.9$, $s = 193.6$ €/m² | Fast gleich: symmetrisch, Mittelwert und $s$ passen.
=> 5 Räume, Wert | $\bar{x} = 373.6$, Median $360.3$ (1000 €) | Mittelwert etwas grösser: leicht rechtsschief durch einige teure Wohnungen.
=> Variationskoeffizient | $s / \bar{x} = 193.6 / 2360.6 = 0.08$ | Relative Streuung: nur 8 % bei 5 Räumen, bei 4 Räumen 21 %.
=> 7 Räume | $n = 11$ | Zu wenige Wohnungen für sichere Aussagen.
:::

::: formel Modell beurteilen
$$W = 2.2387 \cdot F + 18.57 \qquad R^2 = 0.8717 \qquad \text{RSE} = 30.29 \qquad p_F < 0.001$$
=> Prognose 200 m² | $2.2387 \cdot 200 + 18.57 = 466.3$ | 466 310 €
=> Steigung | $a = 2.2387$ (1000 € pro m²) | Pro m² rund 2 239 € mehr. 95 %-Intervall der Steigung: 2.07 bis 2.41.
=> Achsenabschnitt | $b = 18.57$, $p = 0.184$ | Nicht signifikant von 0 verschieden und ohne Bedeutung (0 m² gibt es nicht).
=> $R^2$ | $r^2 = 0.9336^2 = 0.8717$ | Bei einem Prädiktor ist $R^2$ das Quadrat der Korrelation.
=> RSE | 30.29 | Einzelne Wohnungen weichen typischerweise rund 30 000 € von der Geraden ab.
:::

# Python-Spickzettel {#python}
sw: SW01 SW02 SW03 SW04 SW05 SW06 SW07 SW08 SW09 SW10 SW11 SW12

::: begriffe
`rng = np.random.default_rng(42)` :: Zufallsgenerator mit festem Startwert. Gleicher Seed, gleiche Zufallszahlen: Das Resultat ist reproduzierbar.
`rng.choice(x, size=n, replace=True)` :: Zieht $n$ Werte aus `x`. Mit `replace=True` ist das ein Bootstrap-Resample, mit `False` eine Stichprobe ohne Zurücklegen.
`rng.permutation(x)` :: Mischt die Werte. Herzstück des Permutationstests.
`rng.integers(1, 7, size=10)` :: 10 Würfelwürfe. Die obere Grenze 7 ist **nicht** dabei.
`rng.normal(mu, sigma, n)`, `rng.binomial(n, p, k)` :: Zufallszahlen aus Normal- bzw. Binomialverteilung.
`np.mean(x)`, `np.median(x)` :: Mittelwert und Median. `np.mean(x > 30)` ist der **Anteil** der Werte über 30, weil `True` als 1 zählt.
`np.quantile(x, 0.25, method="inverted_cdf")` :: Quartil nach der Kursmethode. Ohne `method` wird interpoliert.
`np.std(x)`, `np.var(x)` :: Teilen durch $n$ (`ddof=0`). Achtung: `df.std()` in pandas teilt durch $n - 1$.
`np.quantile(boot, [0.025, 0.975])` :: Grenzen des 95 %-Bootstrap-Intervalls.
`np.mean(np.abs(perm) >= abs(beob))` :: Zweiseitiger p-Wert aus der Nullverteilung.
`np.unique(x, return_counts=True)` :: Ausprägungen und ihre absoluten Häufigkeiten.
`df["Spalte"]`, `df[df["Preis"] > 50]` :: Eine Spalte auswählen bzw. Zeilen filtern.
`df.loc[2, "Preis"]`, `df.iloc[0:3]` :: `loc` nach Namen, `iloc` nach Position (Ende nicht dabei).
`df.groupby("Kategorie")["Preis"].mean()` :: Mittelwert pro Gruppe.
`df.dropna()` :: Entfernt Zeilen mit fehlenden Werten.
`pd.crosstab(df["A"], df["B"])` :: Kontingenztafel zweier nominaler Merkmale.
`df.corr()`, `df.rank()` :: Korrelationsmatrix nach Pearson. Auf Ränge angewendet ergibt sie Spearman.
`a, b = np.polyfit(x, y, 1)` :: Regressionsgerade $\texttt{predict}(x) = a \cdot x + b$ mit kleinsten Quadraten. Zuerst die **Steigung**.
`np.argsort(d)[:k]` :: Indizes der $k$ kleinsten Distanzen, für kNN.
`s.rolling(3, center=True).mean()` :: Zentrierter gleitender Durchschnitt mit Fenster 3 (ungerade). Bei gerader Periode wie im Kurs mit halben Randwerten rechnen.
`s.ewm(alpha=0.3, adjust=False).mean()` :: Exponentielle Glättung mit $\alpha = 0.3$.
`pd.read_csv(datei, comment="#")` :: Liest eine CSV-Datei und ignoriert alles ab `#` (Kommentarzeilen, z. B. bei den CO2-Daten).
`pd.read_spss("Daten/EW.sav")` :: Liest eine SPSS-Datei. Spalten mit Wertelabels werden zu Kategorien.
`minimize(RSS, x0=[0, 0], method="powell")` :: Sucht die Parameter mit der kleinsten Summe der quadrierten Residuen. Resultat in `.x`.
`modell.get_prediction(neu)` :: Mit `.summary_frame(alpha=0.05)`: Prognose mit Konfidenzintervall (`mean_ci_…`) und Vorhersageintervall (`obs_ci_…`).
`sns.histplot(x, stat="density")` :: Histogramm mit Dichte statt Anzahl auf der y-Achse.
`sns.boxplot(data=df, x="Stadt", y="Preis")` :: Boxplot pro Gruppe zum Vergleichen.
:::
