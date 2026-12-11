titel: Formelblatt Mathematik
untertitel: Alle Formeln aus SW01 bis SW11 nach Themen geordnet. Zu jeder Grundformel die Varianten, Sonderfälle und typischen Fehler, mit einem kurzen Beispiel.
---

# Schreibweisen und Umformen {#umformen}
sw: BM SW03 SW06

::: merke
**Drei Schreibweisen, eine Bedeutung:** $\dot{x} = \frac{dx}{dt} = x'(t)$ ist die Ableitung (Änderungsrate) nach der Zeit. $\ddot{x} = x''(t)$ ist die zweite Ableitung. Im Kurs steht bis SW06 meist $\dot{x}$, ab SW07 meist $f'(x)$. Rechnen tust du mit beiden genau gleich.
:::

::: formel Potenzen
$$a^m \cdot a^n = a^{m+n} \qquad \frac{a^m}{a^n} = a^{m-n} \qquad \left(a^m\right)^n = a^{m \cdot n}$$
Gleiche Basis: Exponenten addieren oder subtrahieren. Potenz einer Potenz: Exponenten multiplizieren.
=> Negativ | $a^{-n} = \frac{1}{a^n}$ | $\frac{5}{t^2} = 5t^{-2}$. So wird ein Bruch zur Potenz, die du direkt ableiten kannst.
=> Wurzel | $\sqrt[n]{a^m} = a^{m/n}$ | $\sqrt{t} = t^{1/2}$, $\frac{1}{\sqrt{t}} = t^{-1/2}$, $\sqrt[4]{t^3} = t^{3/4}$.
=> Hoch 0 | $a^0 = 1$ | Auch $e^0 = 1$. Wichtig beim Einsetzen von $t = 0$.
=> Summe im Exponent | $2^{3t-1} = 2^{3t} \cdot 2^{-1} = \frac{1}{2} \cdot 8^t$ | Zerlegen, bis die Grundfunktion $a^t$ dasteht.
:::

::: formel Logarithmen
$$\log_a(x) = y \iff a^y = x \qquad\quad \ln(x) = \log_e(x)$$
Der Logarithmus beantwortet: Mit welcher Hochzahl $y$ wird aus $a$ die Zahl $x$? Er ist nur für $x > 0$ definiert.
=> Produkt | $\log_a(x \cdot y) = \log_a(x) + \log_a(y)$ | Aus mal wird plus.
=> Quotient | $\log_a\!\left(\frac{x}{y}\right) = \log_a(x) - \log_a(y)$ | Aus geteilt wird minus.
=> Potenz | $\log_a(x^r) = r \cdot \log_a(x)$ | $\log_3(t^2) = 2\log_3(t)$. Der wichtigste Trick vor dem Ableiten.
=> Basiswechsel | $\log_a(x) = \frac{\ln(x)}{\ln(a)}$ | Darum taucht beim Ableiten von $\log_a$ der Faktor $\frac{1}{\ln(a)}$ auf.
=> Sonderwerte | $\ln(1) = 0$, $\ln(e) = 1$ | $\ln$ von 0 oder einer negativen Zahl gibt es nicht.
:::

::: formel Exponentialgleichung lösen
$$a^x = b \;\Rightarrow\; x = \frac{\ln(b)}{\ln(a)}$$
Auf beiden Seiten den Logarithmus nehmen, dann die Hochzahl mit der Potenzregel nach vorne holen.
=> Verdopplungszeit | $1.05^n = 2 \Rightarrow n = \frac{\ln(2)}{\ln(1.05)} = 14.2$ | Bei 5 % Wachstum verdoppelt sich ein Wert in gut 14 Jahren.
=> Mit $e$ | $e^{rt} = 2 \Rightarrow t = \frac{\ln(2)}{r}$ | Verdopplungszeit beim exponentiellen Wachstum (SW02).
=> Mit Faktor | $3 \cdot 1.1^x = 12 \Rightarrow 1.1^x = 4$ | Zuerst den Faktor wegteilen, dann logarithmieren.
:::

::: formel Quadratische Gleichung (Mitternachtsformel)
$$a x^2 + b x + c = 0 \;\Rightarrow\; x_{1,2} = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$
Die **Diskriminante** $D = b^2 - 4ac$ unter der Wurzel sagt, wie viele Lösungen es gibt.
=> $D > 0$ | zwei Lösungen | Der Normalfall, z. B. zwei kritische Stellen.
=> $D = 0$ | eine Lösung | Die Parabel berührt die Achse nur.
=> $D < 0$ | keine Lösung | $3x^2 - 12x + 15 = 0$: $D = 144 - 180 < 0$. Die Kostenfunktion aus SW08 hat darum kein Extremum.
=> Ohne $c$ | $ax^2 + bx = 0 \Rightarrow x(ax + b) = 0$ | Ausklammern: $x = 0$ oder $x = -\frac{b}{a}$. Keine Formel nötig.
:::

::: falle
Bei Anwendungen nicht einfach beide Lösungen hinschreiben. Nur die behalten, die **im sinnvollen Bereich** liegen: kein negativer Preis (SW06), keine Schachtelhöhe grösser als die halbe Blattbreite (SW11).
:::

# Wachstum, Reihen und Zinsen {#reihen}
sw: SW01 SW05

::: formel Prozent und Wachstumsfaktor
$$q = 1 + p \qquad\quad K_n = K_0 \cdot q^{\,n}$$
$p$ als Dezimalzahl (16 % = 0.16), $K_0$ = Startwert, $n$ = Anzahl Wachstumsschritte.
=> Zunahme 16 % | $q = 1.16$ | Jedes Jahr mal 1.16.
=> Abnahme 2 % | $q = 1 - 0.02 = 0.98$ | Abnahme heisst Faktor kleiner als 1.
=> Zählung ab Jahr 1 | $K_n = K_1 \cdot q^{\,n-1}$ | Wer bei Jahr 1 (statt 0) startet, hat bis Jahr $n$ nur $n - 1$ Schritte. $100 \cdot 1.16^9 = 380.30$ im 10. Jahr.
:::

::: formel Geometrische Reihe (endlich)
$$S_n = K_1 + K_1 q + K_1 q^2 + \dots + K_1 q^{\,n-1} \qquad = K_1 \cdot \frac{q^{\,n} - 1}{q - 1}$$
Die Summe von $n$ Werten, die jedes Mal mit demselben Faktor $q$ wachsen. Ersetzt die `for`-Schleife.
=> Beispiel | $100 \cdot \frac{1.16^{10} - 1}{0.16} = 2\,132.1$ | Summe der Einnahmen über 10 Jahre (SW01).
=> Sonderfall $q = 1$ | $S_n = n \cdot K_1$ | Kein Wachstum: Die Formel würde durch 0 teilen.
:::

::: formel Unendliche geometrische Reihe
$$F + F q + F q^2 + F q^3 + \dots = \frac{F}{1 - q} \qquad \text{nur für } 0 < q < 1$$
Unendlich viele, immer kleinere Beträge ergeben eine **endliche** Summe.
=> Förderung −1 % | $\frac{250\text{ Mio.}}{1 - 0.99} = 25\text{ Mrd.}$ | Mehr als die Reserven von 13 Mrd.: Sie gehen irgendwann aus.
=> Förderung −2 % | $\frac{250\text{ Mio.}}{1 - 0.98} = 12.5\text{ Mrd.}$ | Weniger als 13 Mrd.: Die Reserven reichen ewig.
=> $q \geq 1$ | Summe wird unendlich | Die Formel gilt dann nicht.
:::

::: formel Sparplan, Rentenendwert (gleiche Einzahlung jedes Jahr)
$$K_n = R \cdot \frac{q^{\,n} - 1}{q - 1} \qquad \Leftrightarrow \qquad R = \frac{K_n \cdot (q - 1)}{q^{\,n} - 1}$$
Einzahlung $R$ am **Jahresende**. Die erste Einzahlung wird $n - 1$ Jahre verzinst, die letzte gar nicht.
=> Endwert | $15\,000 \cdot \frac{1.04^{10} - 1}{0.04} = 180\,091.61$ | Nach 10 Jahren bei 4 % Zins.
=> Nötige Rate | $\frac{200\,000 \cdot 0.04}{1.04^{10} - 1} = 16\,658.19$ | So viel pro Jahr für 200 000 in 10 Jahren.
=> Einzahlung am Jahresanfang | $K_n = R \cdot q \cdot \frac{q^{\,n} - 1}{q - 1}$ | Jede Einzahlung wird ein Jahr länger verzinst.
=> Mit Startkapital | $K_n = K_0 \cdot q^{\,n} + R \cdot \frac{q^{\,n} - 1}{q - 1}$ | Startkapital und Sparplan einfach addieren.
:::

::: formel Rentenbarwert (gleiche Entnahme jedes Jahr)
$$K_0 = R \cdot \frac{q^{\,n} - 1}{q^{\,n} \cdot (q - 1)} \qquad \Leftrightarrow \qquad R = K_0 \cdot \frac{q^{\,n} \cdot (q - 1)}{q^{\,n} - 1}$$
Ein Kapital $K_0$ soll $n$ Jahre lang jedes Jahr dieselbe Rente $R$ auszahlen, bis es aufgebraucht ist. Auszahlung am **Jahresende**, $q = 1 + p$.
=> Rente aus Kapital | $400\,000 \cdot \frac{1.03^{20} \cdot 0.03}{1.03^{20} - 1} = 26\,886.28$ | So viel kann man 20 Jahre lang bei 3 % Zins jährlich entnehmen.
=> Nötiges Kapital | $15\,000 \cdot \frac{1.03^{20} - 1}{1.03^{20} \cdot 0.03} = 223\,162.12$ | So viel braucht man heute für 20 Jahre lang 15 000 pro Jahr.
=> Auszahlung am Jahresanfang | $R_{\text{Anfang}} = \frac{R}{q}$, $K_0 = R \cdot q \cdot \frac{q^{\,n} - 1}{q^{\,n} \cdot (q - 1)}$ | Mit 400 000 CHF sind es dann $\frac{26\,886.28}{1.03} = 26\,103.19$ pro Jahr.
=> Zusammenhang | $K_0 = \frac{K_n}{q^{\,n}}$ | Rentenbarwert = Rentenendwert (Sparplan) abgezinst auf heute.
=> In Python | `K = (K - R) * 1.03` oder `K = K * 1.03 - R` | Zuerst entnehmen = Jahresanfang, zuerst verzinsen = Jahresende. Schleife läuft, solange `K > 0`.
:::

::: formel Barwert (heutiger Wert künftiger Zahlungen)
$$PV = \frac{C_1}{1 + r} + \frac{C_2}{(1 + r)^2} + \dots + \frac{C_n}{(1 + r)^n}$$
Jede Zahlung $C_t$ wird so oft abgezinst, wie Jahre bis dahin vergehen. 100 CHF in einem Jahr sind heute weniger wert als 100 CHF heute.
=> Zins wechselt | $\frac{C_2}{(1 + r_1)(1 + r_2)}$ | Mit dem Produkt aller bisherigen Faktoren abzinsen, nicht mit $(1 + r_2)^2$.
=> Beispiel | $\frac{1\,000}{1.03} + \frac{1\,500}{1.03 \cdot 1.04} = 970.87 + 1\,400.30$ | Zahlungen nach einem und nach zwei Jahren (SW05).
:::

::: falle
**Zeitpunkt der Zahlung ist eine Modellannahme.** Zuerst verzinsen und dann einzahlen ist etwas anderes als zuerst einzahlen und dann verzinsen. In der Aufgabe genau lesen: Jahresanfang oder Jahresende? Und in einer Schleife: Wird der Wert **vor** oder **nach** dem Aufsummieren verändert?
:::

# Graphen verschieben und strecken {#graphen}
sw: SW01

::: formel Verschieben
$$f(x - a):\; a \text{ nach rechts} \qquad\quad f(x) + b:\; b \text{ nach oben}$$
Eine Änderung **im Argument** (an $x$) wirkt waagrecht und „verkehrt herum“. Eine Änderung **am Resultat** wirkt senkrecht und so, wie man es erwartet.
=> $f(x + a)$ | $a$ nach links | Plus im Argument heisst links.
=> $f(x) - b$ | $b$ nach unten | Steuerabzug: Kurve sinkt um den Abzug.
=> Freibetrag | $f(x - 20\,000)$ | Steuerkurve 20 000 nach rechts (SW01, Modell 1).
=> Nie unter 0 | $\max(f(x) - 2\,000,\; 0)$ | Nach unten verschieben, aber negative Werte abschneiden (SW01, Modell 2).
:::

::: formel Strecken und Spiegeln
$$c \cdot f(x):\; \text{senkrecht strecken} \qquad\quad f(c \cdot x):\; \text{waagrecht stauchen}$$
Der Faktor vor der Funktion macht sie höher, der Faktor im Argument macht sie schmaler.
=> $-f(x)$ | an der $x$-Achse gespiegelt | Oben wird unten.
=> $f(-x)$ | an der $y$-Achse gespiegelt | Links wird rechts.
=> $0 < c < 1$ | flacher bzw. breiter | $0.5 \cdot f(x)$ halb so hoch, $f(0.5x)$ doppelt so breit.
:::

# Simulation dynamischer Systeme {#simulation}
sw: SW02 SW10

::: formel Der Simulationsschritt (Euler-Verfahren)
$$x(t + dt) = x(t) + \dot{x}(t) \cdot dt$$
Neuer Zustand = alter Zustand + Rate mal Zeitschritt. Diese eine Zeile steckt in jeder Simulation.
=> Spendenkonto | $\dot{x} = 150$, $dt = 0.1$ | Jeder Schritt bringt $150 \cdot 0.1 = 15$ CHF.
=> Genauigkeit | kleineres $dt$ | Genauer, aber mehr Schritte. Mit grossem $dt$ liegt die Simulation sichtbar neben der exakten Lösung.
=> Mehrere Zustände | zuerst alle Raten, dann alle Zustände | Beide Raten mit den **alten** Werten berechnen (SW10).
:::

::: formel Die vier Wachstumsmuster
$$\text{Muster erkennen an der Rate } \dot{x}$$
Links die Rate, wie sie in der Simulation steht. Rechts die exakte Lösung mit Startwert $x_0 = x(0)$.
=> Linear | $\dot{x} = r \;\Rightarrow\; x(t) = x_0 + r t$ | Konstanter Zufluss, Gerade.
=> Exponentiell | $\dot{x} = r x \;\Rightarrow\; x(t) = x_0 \cdot e^{r t}$ | Rate proportional zum Zustand. Verdopplungszeit $\frac{\ln(2)}{r}$.
=> Logistisch | $\dot{x} = r x \left(1 - \frac{x}{k}\right) \;\Rightarrow\; x(t) = \frac{k}{1 + A e^{-r t}}$ | S-Kurve mit Grenze $k$, $A = \frac{k - x_0}{x_0}$. Schnellstes Wachstum bei $x = \frac{k}{2}$.
=> Verzögerung | $\dot{x} = r - s x \;\Rightarrow\; x(t) = \frac{r}{s} + \left(x_0 - \frac{r}{s}\right) e^{-s t}$ | Läuft auf das Gleichgewicht $\frac{r}{s}$ zu, am Anfang schnell, dann immer langsamer.
:::

::: formel Gleichgewicht
$$\dot{x} = 0 \quad\Rightarrow\quad \text{Zustand ändert sich nicht mehr}$$
Rate gleich 0 setzen und nach $x$ auflösen. Bei mehreren Zuständen: alle Raten gleichzeitig 0.
=> Verzögerung | $r - s x = 0 \Rightarrow x^* = \frac{r}{s} = \frac{150}{0.1} = 1\,500$ | Zufluss und Abfluss gleich gross.
=> Logistisch | $x^* = 0$ oder $x^* = k$ | Leer bleibt leer, voll bleibt voll.
=> Anziehend oder abstossend | Startwert leicht verändern | Kehrt das System zurück, ist das Gleichgewicht anziehend (stabil).
:::

::: formel Konstante Verzögerung (Pipeline)
$$\text{Ausgang}(t) = \text{Eingang}(t - \tau)$$
Was heute hineingeht, kommt genau $\tau$ Schritte später heraus, wie eine Lieferung mit fixer Lieferzeit.
=> In Python | Liste als Warteschlange | `pipe.append(x)` stellt hinten an, `pipe.pop(0)` nimmt vorne heraus. Die Länge der Liste ist die Verzögerung.
=> Folge | Überschiessen und Schwingen | Wer auf Lücken reagiert, ohne die Lieferzeit zu beachten, bestellt zu viel (SW10).
:::

::: falle
Euler rechnet **näherungsweise**. 73.8 statt exakt 73.9 ist kein Fehler im Code. Und: Eine Simulation, die bei konstantem Zufluss exakt stimmt, kann bei exponentiellem Zufluss mit grossem $dt$ deutlich daneben liegen.
:::

# Änderungsraten {#raten}
sw: SW03

::: formel Durchschnittliche Änderungsrate (Differenzenquotient)
$$\frac{\Delta x}{\Delta t} = \frac{x(t_2) - x(t_1)}{t_2 - t_1}$$
Änderung des Zustands geteilt durch die Zeit dafür. Geometrisch: Steigung der **Sekante** durch zwei Punkte.
=> Beispiel | $\frac{30 - 27}{11 - 9} = 1.5$ | Im Schnitt 1 500 Tickets pro Tag zwischen Tag 9 und 11.
=> Einheit | Zustand pro Zeit | Tickets pro Tag, CHF pro Jahr. Immer mit angeben.
:::

::: formel Momentane Änderungsrate (Ableitung)
$$\dot{x}(t) = \frac{dx}{dt} = \lim_{\Delta t \to 0} \frac{x(t + \Delta t) - x(t)}{\Delta t}$$
Das Zeitintervall schrumpft gegen 0. Geometrisch: Steigung der **Tangente** im Punkt.
=> In Python | Differenzenquotient mit kleinem $dt$ | `(x(t + dt) - x(t)) / dt` mit `dt = 0.001`. Liegt minimal neben dem exakten Wert.
=> Grafik lesen | steil = grosse Rate, flach = Rate nahe 0 | Fällt die Kurve, ist die Rate negativ.
=> Steilste Stelle | Maximum der Rate | Beim logistischen Wachstum bei $x = \frac{k}{2}$ (Wendepunkt).
:::

::: falle
„Rate **bei** $t = 5$“ meint die momentane Rate (Ableitung einsetzen). „Rate **zwischen** $t = 2$ und $t = 5$“ meint die durchschnittliche (Differenzenquotient).
:::

# Ableitungen der Grundfunktionen {#grundableitungen}
sw: SW03 SW06

::: formel Potenzregel
$$f(x) = x^r \;\Rightarrow\; f'(x) = r \cdot x^{\,r-1}$$
Exponent nach vorne, Exponent minus 1. Gilt für **jede** Zahl $r$: ganze, negative, Brüche.
=> Konstante | $c \Rightarrow 0$ | Ein fixer Wert ändert sich nicht.
=> Gerade | $m x + q \Rightarrow m$ | Die Steigung der Geraden.
=> Potenz | $x^3 \Rightarrow 3x^2$ | 
=> Wurzel | $\sqrt{x} = x^{1/2} \Rightarrow \frac{1}{2} x^{-1/2} = \frac{1}{2\sqrt{x}}$ | Zuerst als Potenz schreiben.
=> Kehrwert | $\frac{1}{x} = x^{-1} \Rightarrow -x^{-2} = -\frac{1}{x^2}$ | Auch $\frac{1}{x^2} = x^{-2} \Rightarrow -2x^{-3}$.
:::

::: formel Exponential und Logarithmus
$$\left(e^x\right)' = e^x \qquad\quad \left(\ln x\right)' = \frac{1}{x}$$
$e^x$ ist die einzige Funktion, die beim Ableiten gleich bleibt. Bei anderen Basen kommt ein $\ln(a)$ dazu.
=> Andere Basis | $a^x \Rightarrow \ln(a) \cdot a^x$ | $2^x \Rightarrow \ln(2) \cdot 2^x$. Bei $0 < a < 1$ ist $\ln(a)$ negativ: Die Funktion fällt.
=> Mit Faktor im Exponent | $e^{kx} \Rightarrow k \cdot e^{kx}$ | $e^{-0.2t} \Rightarrow -0.2\, e^{-0.2t}$ (Kettenregel).
=> Andere Log-Basis | $\log_a(x) \Rightarrow \frac{1}{\ln(a)} \cdot \frac{1}{x}$ | $\log_{10}(x) \Rightarrow \frac{1}{\ln(10) \cdot x}$.
=> Nicht verwechseln | $x^a$ vs. $a^x$ | Variable unten: Potenzregel. Variable oben: Exponentialregel.
:::

# Ableitungsregeln {#regeln}
sw: SW06

::: formel Faktor- und Summenregel
$$\left(k \cdot f + g\right)' = k \cdot f' + g'$$
Konstante Faktoren bleiben stehen, jede Summe und Differenz wird Glied für Glied abgeleitet.
=> Faktor | $7x^4 \Rightarrow 28x^3$ | Keine Produktregel nötig, 7 ist eine Konstante.
=> Polynom | $4t^4 - 5t^3 + 12t^2 + t - 4 \Rightarrow 16t^3 - 15t^2 + 24t + 1$ | Die $-4$ fällt weg.
=> Gemischt | $3^t + t^3 \Rightarrow \ln(3) \cdot 3^t + 3t^2$ | Jeder Summand mit seiner eigenen Regel.
:::

::: formel Produktregel
$$\left(u \cdot v\right)' = u' \cdot v + u \cdot v'$$
Zwei Faktoren, die **beide** von der Variablen abhängen. Erster abgeleitet mal zweiter, plus erster mal zweiter abgeleitet.
=> Beispiel | $x^2 \cdot e^x \Rightarrow 2x \cdot e^x + x^2 \cdot e^x$ | Ausklammern: $e^x (2x + x^2)$.
=> Umsatz | $(40 + 2t) \cdot 1\,000 \cdot 0.9^t$ | Preis steigt, Menge fällt: $\dot{U} = 2\,000 \cdot 0.9^t + (40 + 2t) \cdot 1\,000 \ln(0.9)\, 0.9^t$.
=> Drei Faktoren | $(uvw)' = u'vw + uv'w + uvw'$ | Immer einer abgeleitet, die anderen bleiben.
:::

::: formel Quotientenregel
$$\left(\frac{u}{v}\right)' = \frac{u' \cdot v - u \cdot v'}{v^2}$$
Zähler wie die Produktregel, aber mit **Minus**, und die Reihenfolge zählt: zuerst $u'$. Nenner: alter Nenner im Quadrat.
=> Durchschnittskosten | $\frac{1\,000 + 20x + 0.01x^2}{x} \Rightarrow \frac{0.01x^2 - 1\,000}{x^2}$ | Zähler ausmultiplizieren und zusammenfassen.
=> Abkürzung | $\frac{1\,000}{x} + 20 + 0.01x \Rightarrow -\frac{1\,000}{x^2} + 0.01$ | Steht im Nenner nur eine Potenz: zuerst aufteilen, dann Potenzregel. Gleiches Resultat, weniger Arbeit.
=> Konstanter Zähler | $\frac{c}{v} \Rightarrow -\frac{c \cdot v'}{v^2}$ | Weil $u' = 0$.
:::

::: formel Kettenregel
$$\big(f(g(x))\big)' = f'\big(g(x)\big) \cdot g'(x)$$
**Äussere Ableitung** (die innere Funktion bleibt unverändert drin) **mal innere Ableitung**.
=> e hoch etwas | $e^{-0.2t} \Rightarrow e^{-0.2t} \cdot (-0.2)$ | Aussen $e^u$, innen $u = -0.2t$.
=> Klammer hoch n | $(5t^3 - 2t + 1)^5 \Rightarrow 5(5t^3 - 2t + 1)^4 \cdot (15t^2 - 2)$ | Aussen „hoch 5“, innen das Polynom.
=> Wurzel | $\sqrt{u} \Rightarrow \frac{1}{2\sqrt{u}} \cdot u'$ | $\sqrt{(1\,000 - x)^2 + 300^2} \Rightarrow \frac{-(1\,000 - x)}{\sqrt{(1\,000 - x)^2 + 300^2}}$ (Leitung, SW11).
=> Logarithmus | $\ln(u) \Rightarrow \frac{u'}{u}$ | $\ln(1 + t^2) \Rightarrow \frac{2t}{1 + t^2}$.
:::

::: merke
**Welche Regel?** Von aussen nach innen schauen. (1) Summe oder Differenz: jeden Teil einzeln. (2) Konstante mal etwas: Konstante stehen lassen. (3) Zwei Teile mit $x$ multipliziert: Produktregel. (4) Bruch mit $x$ im Nenner: zuerst prüfen, ob du ihn in Potenzen aufteilen kannst, sonst Quotientenregel. (5) Steht an der Stelle von $x$ etwas anderes (im Exponenten, unter der Wurzel, im $\ln$, Klammer hoch $n$): Kettenregel.
:::

::: falle
$(u \cdot v)' \neq u' \cdot v'$ und $\left(\frac{u}{v}\right)' \neq \frac{u'}{v'}$. Und bei der Kettenregel nie die **innere Ableitung** vergessen. Kontrolle: Hängt ein Teil gar nicht von $x$ ab, ist er eine Konstante und braucht keine Produktregel.
:::

# Monotonie, Krümmung und höhere Ableitungen {#form}
sw: SW05 SW07 SW08

::: formel Monotonie
$$f'(x) > 0 \;\Rightarrow\; f \text{ steigt} \qquad\quad f'(x) < 0 \;\Rightarrow\; f \text{ fällt}$$
Ob eine Funktion steigt oder fällt, liest du an der Ableitung ab, nicht an der Funktion selbst.
=> Monoton wachsend | $f'(x) \geq 0$ für alle $x$ | Einzelne flache Stellen ($f' = 0$) sind erlaubt.
=> Richtungswechsel | $f'$ wechselt das Vorzeichen | Dort liegt ein Hoch- oder Tiefpunkt.
=> Wirtschaft | Kosten meist steigend, Nachfrage meist fallend | Höherer Preis, weniger Käufer.
:::

::: formel Krümmung
$$f''(x) > 0 \;\Rightarrow\; \text{konvex} \qquad\quad f''(x) < 0 \;\Rightarrow\; \text{konkav}$$
Die zweite Ableitung sagt, ob die **Steigung** zunimmt oder abnimmt.
=> Konvex | Linkskurve, wie eine Schale ∪ | Steigung nimmt zu. Kosten mit Engpässen.
=> Konkav | Rechtskurve, wie ein Hügel ∩ | Steigung nimmt ab. Abnehmender Zusatznutzen.
=> Wechsel | $f''$ wechselt das Vorzeichen | Wendepunkt.
:::

::: formel Ableitungskette
$$f \;\to\; f' \;\to\; f'' \;\to\; f''' \;\to\; f^{(4)} \dots$$
Einfach immer weiter ableiten. $f^{(n)}$ ist die $n$-te Ableitung.
=> Polynom | Kette endet bei 0 | $3x^4 \to 12x^3 \to 36x^2 \to 72x \to 72 \to 0$. Jede Ableitung senkt den Grad um 1.
=> Negative Potenz | Kette endet nie | $8x^{-1} \to -8x^{-2} \to 16x^{-3} \to -48x^{-4} \to \dots$
=> $e^x$ | bleibt immer $e^x$ | $e^{kx}$: jede Ableitung bringt einen Faktor $k$.
:::

::: falle
Exponentialfunktionen sind **immer konvex**, auch wenn sie fallen: $(0.5^t)'' = \ln(0.5)^2 \cdot 0.5^t > 0$. „Fallend“ und „konkav“ sind zwei verschiedene Eigenschaften.
:::

# Tangente, Newton und Taylor {#naeherung}
sw: SW07 SW08

::: formel Tangente an der Stelle a
$$T(x) = f(a) + f'(a) \cdot (x - a)$$
Wert an der Stelle $a$ plus Steigung mal Abstand. Gleicher Wert und gleiche Steigung wie $f$ bei $x = a$.
=> Prognose | $3\,258 + 159 \cdot 2 = 3\,576$ | Echter Wert 3 592. Nahe bei $a$ sehr gut.
=> Weit weg | $3\,258 + 159 \cdot 10 = 4\,847$ | Echter Wert 5 307. Der Fehler wächst mit dem Abstand.
=> Lage | konvex: Tangente liegt unter der Kurve | Konkav: darüber. Die Prognose ist dann zu tief bzw. zu hoch.
:::

::: formel Newton-Verfahren (Nullstellen)
$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}$$
Tangente anlegen, schauen, wo sie die $x$-Achse schneidet, dort weitermachen. Wiederholen, bis sich nichts mehr ändert.
=> Herleitung | $f(x_n) + f'(x_n)(x_{n+1} - x_n) = 0$ | Nullstelle der Tangente.
=> Für Extrema | $x_{n+1} = x_n - \frac{f'(x_n)}{f''(x_n)}$ | Newton auf $f'$ angewendet: findet die kritischen Stellen (SW08).
=> Startwert | aus der Grafik ablesen | Mehrere Startwerte probieren, Resultate gerundet in einem `set` sammeln.
=> Abbruch | Änderung kleiner als z. B. $10^{-8}$ | Oder eine feste Anzahl Schritte.
:::

::: falle
**Newton scheitert**, wenn (1) $f'(x_n) = 0$ (waagrechte Tangente, Division durch 0), (2) die Tangente in einen Bereich zeigt, wo $f$ nicht definiert ist (z. B. $\ln$ einer negativen Zahl), oder (3) die Werte immer weiter wegspringen. Dann einen anderen Startwert näher an der Nullstelle wählen.
:::

::: formel Taylor-Polynom vom Grad n um a
$$T_n(x) = f(a) + f'(a)(x - a) + \frac{f''(a)}{2!}(x - a)^2 + \dots + \frac{f^{(n)}(a)}{n!}(x - a)^n$$
Jeder Term sorgt dafür, dass eine weitere Ableitung bei $x = a$ übereinstimmt. $k! = 1 \cdot 2 \cdot \ldots \cdot k$, also $2! = 2$, $3! = 6$, $4! = 24$, $5! = 120$.
=> Grad 1 | $f(a) + f'(a)(x - a)$ | Das ist die Tangente.
=> $e^x$ um 0 | $1 + x + \frac{x^2}{2} + \frac{x^3}{6} + \frac{x^4}{24} + \dots$ | Alle Ableitungen von $e^x$ sind bei 0 gleich 1.
=> $\ln(x)$ um 1 | $(x - 1) - \frac{(x - 1)^2}{2} + \frac{(x - 1)^3}{3} - \dots$ | Vorzeichen wechseln ab.
=> Rezept | Ableitungen bestimmen, bei $a$ einsetzen, durch $k!$ teilen | Kontrolle: $T_n(a) = f(a)$.
:::

# Lokale Extrema und Wendepunkte {#extrema}
sw: SW08 SW11

::: formel Notwendige Bedingung
$$x_0 \text{ ist Extremstelle} \;\Rightarrow\; f'(x_0) = 0$$
Nur in diese Richtung. Eine Stelle mit $f'(x_0) = 0$ heisst **kritische Stelle**: Sie **kann** ein Extremum sein, muss aber nicht.
=> $x^2$ bei 0 | $f'(0) = 0$, Minimum | Tal.
=> $-x^2$ bei 0 | $f'(0) = 0$, Maximum | Gipfel.
=> $x^3$ bei 0 | $f'(0) = 0$, kein Extremum | Terrassenpunkt (Sattelpunkt): flach, aber es geht weiter nach oben.
:::

::: formel Punkttest mit der zweiten Ableitung
$$f'(x_0) = 0 \text{ und } f''(x_0) > 0 \;\Rightarrow\; \text{lokales Minimum}$$
Konvex an einer flachen Stelle heisst: Es ist der Boden einer Schale.
=> $f''(x_0) < 0$ | lokales Maximum | Konkav: Gipfel eines Hügels.
=> $f''(x_0) = 0$ | noch unklar | Höhere Ableitungen prüfen (nächste Formel) oder Vorzeichen von $f'$ links und rechts.
=> Vorzeichenwechsel | $f'$ von $+$ nach $-$: Maximum | Von $-$ nach $+$: Minimum. Kein Wechsel: Terrassenpunkt.
:::

::: formel Allgemeiner Punkttest
$$f'(x_0) = f''(x_0) = \dots = f^{(n-1)}(x_0) = 0, \qquad f^{(n)}(x_0) \neq 0$$
Weiter ableiten, bis eine Ableitung bei $x_0$ **nicht** 0 ist. Ihre Ordnung $n$ entscheidet.
=> $n$ gerade, $f^{(n)} > 0$ | Minimum | $x^4$ bei 0: $f^{(4)} = 24 > 0$.
=> $n$ gerade, $f^{(n)} < 0$ | Maximum | $-x^4$ bei 0.
=> $n$ ungerade | Terrassenpunkt | $x^3$ bei 0: $f'''(0) = 6 \neq 0$.
:::

::: formel Wendepunkt
$$f''(x_0) = 0 \text{ und } f'''(x_0) \neq 0 \;\Rightarrow\; \text{Wendepunkt}$$
Hier wechselt die Krümmung. Wendestellen sind die **Extremstellen der Ableitung**: Dort ist die Steigung am grössten oder kleinsten.
=> Kosten | $K(x) = x^3 - 6x^2 + 15x + 10$, $K''(x) = 6x - 12 = 0 \Rightarrow x = 2$ | Ab 200 Gästen steigen die Kosten beschleunigt (SW08).
=> Terrassenpunkt | $f' = 0$ und $f'' = 0$ und $f''' \neq 0$ | Ein Wendepunkt mit waagrechter Tangente.
=> Logistisch | Wendepunkt bei $x = \frac{k}{2}$ | Dort wächst der Bestand am schnellsten.
:::

::: merke
**Kurvendiskussion in fünf Schritten:** (1) $f'$, $f''$, $f'''$ bestimmen. (2) $f'$ zeichnen und Nullstellen zählen. (3) Kritische Stellen mit Mitternachtsformel oder Newton von vielen Startwerten. (4) Punkttest mit dem Vorzeichen von $f''$. (5) Wendepunkte: Nullstellen von $f''$, Test mit $f'''$. Zu jeder Stelle den Funktionswert $f(x_0)$ angeben: Ein Punkt hat zwei Koordinaten.
:::

::: falle
„Lokal“ heisst **nur in der Nähe**. Ein lokales Maximum kann tiefer liegen als ein lokales Minimum anderswo. Für das höchste oder tiefste Ergebnis im ganzen Bereich brauchst du die globalen Extrema.
:::

# Globale Extrema und Optimierung {#optimierung}
sw: SW11 SW09

::: formel Satz von Weierstrass
$$f \text{ ohne Sprünge auf } [a, b] \qquad \Rightarrow\; \text{globales Max. und Min. existieren}$$
Beide Voraussetzungen braucht es: keine Sprungstellen und ein **abgeschlossenes, endliches** Intervall (Ränder gehören dazu).
=> Offenes Intervall | $f(x) = x$ auf $(0, 1)$ | Kein Maximum: 1 wird nie erreicht.
=> Unbeschränkt | $f(x) = x^2$ auf ganz $\mathbb{R}$ | Kein Maximum: Werte werden beliebig gross.
=> Strikt konvex | $f'' > 0$ überall | Höchstens ein Minimum, und das ist global. Strikt konkav: höchstens ein Maximum.
:::

::: formel Kandidaten für globale Extrema auf [a, b]
$$\text{Kandidaten} = \big\{x \in (a, b) : f'(x) = 0\big\} \qquad \cup\; \{a, b\}$$
Alle kritischen Stellen **im Innern** plus die beiden **Ränder**. An allen Kandidaten $f$ ausrechnen und vergleichen.
=> 1. Ableiten | $f'$ bestimmen | Von Hand oder `sp.diff`.
=> 2. Kritische Stellen | $f'(x) = 0$ lösen | Nur die behalten, die zwischen $a$ und $b$ liegen.
=> 3. Ränder | $a$ und $b$ immer dazu | Am Rand muss $f'$ nicht 0 sein.
=> 4. Vergleichen | grösster Wert = globales Maximum | Kleinster Wert = globales Minimum. Kein Punkttest nötig.
=> Beispiel | $G(0) = -351$, $G(106.32) = 3\,409$, $G(300) = -27\,411$ | Gewinnmaximum bei 106 Paketen (SW09).
:::

::: formel Rezept für Optimierungsaufgaben
$$\text{Text} \;\to\; \text{Zielfunktion } f(x) \text{ auf } [a, b] \qquad \to\; \text{globales Extremum}$$
Bei jeder Anwendungsaufgabe dieselben fünf Schritte.
=> 1. Skizze | Variablen benennen | Was ist gegeben, was frei wählbar?
=> 2. Zielfunktion | Formel für die Grösse, die optimal werden soll | Volumen, Fläche, Kosten, Gewinn.
=> 3. Nebenbedingung | nach einer Variable auflösen und einsetzen | Danach hängt alles nur noch von $x$ ab.
=> 4. Bereich | $[a, b]$ aus der Realität | Längen nicht negativ, Material begrenzt.
=> 5. Lösen | Kandidaten vergleichen, Antwort in Worten | Mit Einheit und gerundet wie in der Frage.
:::

::: formel Geometrie für Optimierungsaufgaben
$$\text{Kreis: } A = \pi r^2,\; U = 2\pi r \qquad \text{Pythagoras: } c = \sqrt{a^2 + b^2}$$
Die Formeln, die in den Aufgaben aus SW11 als Zielfunktion oder Nebenbedingung vorkommen.
=> Quader | $V = l \cdot b \cdot h$, $\;O = 2(lb + lh + bh)$ | Offene Schachtel: Deckel $l \cdot b$ abziehen.
=> Schachtel aus Blatt | $V(x) = x \cdot (B - 2x) \cdot (L - 2x)$, $x \in \left[0, \frac{B}{2}\right]$ | A4: $B = 210$, $L = 297$ mm, Optimum $x = 40.42$ mm.
=> Zylinder | $V = \pi r^2 h$, $\;O = 2\pi r^2 + 2\pi r h$ | Dose mit 250 cm³: Optimum $h = 2r$, also $r = 3.41$, $h = 6.83$ cm.
=> Schräge Strecke | $\sqrt{(1\,000 - x)^2 + 300^2}$ | Weg durchs Feld bei der Leitung (SW11), mit Kettenregel ableiten.
:::

::: falle
**Einheiten** am Anfang festlegen und durchziehen: 250 ml = 250 cm³ = 250 000 mm³. Und die **Ränder** nie vergessen: Bei der Leitung (SW11) muss man $C(0)$, $C(693.81)$ und $C(1\,000)$ vergleichen.
:::

# Integrale und Stammfunktionen {#integrale}
sw: SW04 SW06 SW11

::: formel Zustand aus der Änderungsrate
$$x(t_E) = x(t_S) + \int_{t_S}^{t_E} \dot{x}(t)\,dt$$
Endzustand = Startwert + alle Änderungen dazwischen. Das Integral ist die Summe unendlich vieler Schritte „Rate mal $dt$“.
=> Näherung | $\sum \dot{x}(t) \cdot \Delta t$ | Viele schmale Rechtecke aufsummieren. Kleineres $\Delta t$ = genauer.
=> Rate positiv | Fläche über der Achse | Der Zustand wächst.
=> Rate negativ | Fläche unter der Achse | Zählt negativ, der Zustand nimmt ab.
:::

::: formel Hauptsatz: Integral mit der Stammfunktion
$$\int_a^b f(x)\,dx = F(b) - F(a) = \Big[F(x)\Big]_a^b \qquad \text{mit } F'(x) = f(x)$$
$F$ heisst **Stammfunktion**: eine Funktion, deren Ableitung $f$ ergibt. Integrieren ist Ableiten rückwärts.
=> Beispiel | $\int_0^2 3x^2\,dx = \Big[x^3\Big]_0^2 = 8 - 0 = 8$ | Ende einsetzen minus Start einsetzen.
=> Unbestimmt | $\int f(x)\,dx = F(x) + C$ | Ohne Grenzen gibt es unendlich viele Stammfunktionen, sie unterscheiden sich um eine Konstante $C$.
=> Kontrolle | $F$ ableiten | Muss wieder $f$ ergeben.
:::

::: formel Stammfunktionen der Grundfunktionen
$$\int x^r\,dx = \frac{1}{r + 1} \cdot x^{\,r+1} + C \qquad (r \neq -1)$$
Exponent plus 1, dann durch den **neuen** Exponenten teilen.
=> Konstante | $c \Rightarrow c \cdot x$ | Rechteck: Höhe mal Breite.
=> Potenz | $4x^5 \Rightarrow \frac{4}{6} x^6$ | Kontrolle: $\frac{4}{6} \cdot 6x^5 = 4x^5$.
=> Wurzel | $\sqrt{x} = x^{1/2} \Rightarrow \frac{2}{3} x^{3/2}$ | Durch $\frac{3}{2}$ teilen heisst mal $\frac{2}{3}$.
=> Kehrwert | $\frac{1}{x} \Rightarrow \ln\lvert x \rvert$ | Der Sonderfall $r = -1$: Die Potenzregel würde durch 0 teilen.
=> Exponential | $e^x \Rightarrow e^x$, $\;a^x \Rightarrow \frac{a^x}{\ln(a)}$ | $e^{kx} \Rightarrow \frac{1}{k} e^{kx}$.
=> Logarithmus | $\ln(x) \Rightarrow x \ln(x) - x$ | $\log_a(x) \Rightarrow \frac{x \ln(x) - x}{\ln(a)}$. Nur anwenden, nicht herleiten.
:::

::: formel Rechenregeln für Integrale
$$\int \big(k \cdot f + g\big)\,dx = k \int f\,dx + \int g\,dx$$
Faktoren bleiben stehen, Summen werden einzeln integriert. Mehr Regeln braucht es für die Prüfung nicht.
=> Summe | $5t^3 - 2t^2 + 4t - 1 \Rightarrow \frac{5}{4}t^4 - \frac{2}{3}t^3 + 2t^2 - t$ | Glied für Glied.
=> Bruch aufteilen | $\frac{t^2 + t + 1}{t^3} = t^{-1} + t^{-2} + t^{-3} \Rightarrow \ln(t) - t^{-1} - \frac{1}{2}t^{-2}$ | Zuerst in Potenzen zerlegen.
=> Lineares Inneres | $\int f(kx + c)\,dx = \frac{1}{k} F(kx + c)$ | $\int \frac{1}{Q + 50}\,dQ = \ln(Q + 50)$, $\;\int e^{-0.2t}\,dt = -5\, e^{-0.2t}$.
=> Grenzen tauschen | $\int_b^a f = -\int_a^b f$ | Vorzeichen dreht.
:::

::: falle
Beim Integrieren den Exponenten **nicht** nach vorne holen. Ableiten: $t^3 \to 3t^2$. Integrieren: $t^3 \to \frac{1}{4}t^4$. Produkt-, Quotienten- und Kettenregel lassen sich **nicht** einfach rückwärts anwenden. Und: Wer nach dem **Zustand** gefragt wird, muss den Startwert addieren.
:::

::: formel Flächen
$$A = \int_a^b \big(\text{obere Kurve} - \text{untere Kurve}\big)\,dx$$
Zuerst Schnittpunkte bestimmen (Kurven gleichsetzen), sie sind die Grenzen $a$ und $b$. Dann oben minus unten integrieren.
=> Zwischen zwei Kurven | $\int_0^3 \sqrt{3x}\,dx - \int_0^3 (x^2 - 2x)\,dx = 6 - 0 = 6$ | Beispiel aus SW11, Schnittpunkte bei $x = 0$ und $x = 3$.
=> Kurve und $x$-Achse | an den Nullstellen aufteilen | Teile unter der Achse sind negativ: Beträge addieren.
=> Warnung | $\int_0^3 (x^2 - 2x)\,dx = 0$ | Fläche unter und über der Achse heben sich auf. Die echte Fläche ist $\frac{4}{3} + \frac{4}{3} = \frac{8}{3}$.
:::

# Wirtschaftsfunktionen {#wirtschaft}
sw: SW05 SW06 SW09 SW11

::: formel Umsatz, Kosten, Gewinn
$$G(x) = U(x) - K(x) \qquad U(x) = p \cdot x \qquad K(x) = K_{\text{fix}} + K_{\text{var}}(x)$$
$x$ = Menge, $p$ = Preis. Hängt die Menge vom Preis ab (Nachfragefunktion $x(p)$), wird alles zu einer Funktion des Preises.
=> Gewinn vom Preis | $G(p) = x(p) \cdot p - \big(1\,000 + 20 \cdot x(p)\big)$ | Zuerst ausmultiplizieren, dann ableiten (SW05, SW06).
=> Gewinnmaximum | $G'(x) = 0$ und $G''(x) < 0$ | Auf einem Bereich: Ränder mitprüfen (SW09).
=> Gewinnschwelle | $G(x) = 0$ | Break-even: Umsatz deckt die Kosten genau.
:::

::: formel Grenzkosten und Durchschnittskosten
$$K'(x) = \text{Grenzkosten} \qquad k(x) = \frac{K(x)}{x} = \text{Kosten pro Stück}$$
Grenzkosten: Was kostet **eine zusätzliche** Einheit ungefähr? Durchschnittskosten: Was kostet **jede** Einheit im Schnitt?
=> Grenzgewinn | $G'(x) = U'(x) - K'(x)$ | Gewinnmaximum, wo Grenzumsatz = Grenzkosten.
=> Minimale Stückkosten | $k'(x) = 0$ | $k(x) = \frac{1\,000}{x} + 20 + 0.01x$: Minimum bei $x = \sqrt{100\,000} \approx 316$, $k = 26.32$ CHF.
=> Schöne Probe | im Minimum gilt $k(x) = K'(x)$ | $K'(316) = 20 + 0.02 \cdot 316 = 26.32$. Stimmt.
:::

::: formel Marktgleichgewicht, Konsumenten- und Produzentenrente
$$KR = \int_0^{Q^*} \text{Nachfrage}(Q)\,dQ - P^* Q^* \qquad PR = P^* Q^* - \int_0^{Q^*} \text{Angebot}(Q)\,dQ$$
Gleichgewicht: Angebot = Nachfrage ergibt $Q^*$ und $P^*$. Die Renten sind Flächen zwischen der Kurve und dem Preis $P^*$.
=> Gleichgewicht | $\frac{6\,000}{Q + 50} = Q + 10 \Rightarrow Q^* = 50$, $P^* = 60$ | Gleichsetzen, mal Nenner, Mitternachtsformel (SW11).
=> Konsumentenrente | $6\,000 \ln(2) - 3\,000 = 1\,158.88$ | Vorteil der Käufer, die mehr gezahlt hätten.
=> Produzentenrente | $3\,000 - \int_0^{50}(Q + 10)\,dQ = 3\,000 - 1\,750 = 1\,250$ | Vorteil der Anbieter, die billiger geliefert hätten.
:::

# Gekoppelte Systeme {#gekoppelt}
sw: SW10

::: formel Räuber-Beute-Gleichungen
$$\dot{x} = a x \left(1 - \frac{x}{k}\right) - b x y, \qquad \dot{y} = c x y - d y$$
$x$ = Beute, $y$ = Räuber. Das Produkt $x \cdot y$ zählt die Begegnungen und macht das System nichtlinear.
=> $a$, $k$ | Wachstum und Tragfähigkeit der Beute | Ohne Räuber logistisches Wachstum (SW02).
=> $b$ | Jagderfolg | Beute, die pro Begegnung verschwindet.
=> $c$, $d$ | Verwertung und Sterblichkeit der Räuber | Ohne Beute sterben Räuber mit Rate $d$.
=> Verhalten | Schwingungen, Räuber hinken nach | Erst wächst die Beute, dann die Räuber, dann bricht die Beute ein.
:::

::: formel Gleichgewicht im Räuber-Beute-System
$$\dot{x} = 0 \quad \text{und} \quad \dot{y} = 0$$
Zwei Gleichungen, zwei Unbekannte. Mit $y \neq 0$ zuerst die einfachere Gleichung lösen.
=> Aus $\dot{y} = 0$ | $x^* = \frac{d}{c}$ | Genau so viel Beute, dass die Räuber überleben.
=> Aus $\dot{x} = 0$ | $y^* = \frac{a}{b}\left(1 - \frac{x^*}{k}\right)$ | Genau so viele Räuber, dass sie das Wachstum wegfressen.
=> Beispiel | $a = b = c = d = 1$, $k = 2$: $(x^*, y^*) = (1, 0.5)$ | Dort endet die Simulation.
:::

::: formel Bestellregel mit Lieferverzögerung
$$\text{Bestellung} = \text{Verkauf} + f \cdot (\text{Ziel} - \text{Bestand})$$
Ersetzen, was verkauft wurde, plus einen Teil $f$ der Lücke zum Zielbestand. Die Ware kommt erst nach der Lieferzeit an.
=> $f$ gross | starke Schwingungen | Man bestellt nach, obwohl die Ware schon unterwegs ist.
=> $f$ klein | kein Überschiessen | Aber die Lücke schliesst sich nur langsam.
:::

# Python-Spickzettel {#python}
sw: SW01 SW02 SW03 SW04 SW07 SW08 SW09 SW11

::: begriffe
`for j in range(1, 11):` :: Läuft mit 1, 2, …, 10. Die obere Grenze ist **nicht** dabei. Für eine bekannte Anzahl Wiederholungen.
`while x > 0:` :: Wiederholt, solange die Bedingung gilt. Für „Wann ...?“-Fragen. Prüfen, ob die Bedingung sicher einmal falsch wird.
`def f(x): return ...` :: Eigene Funktion. `return` gibt das Resultat zurück und beendet sie.
`f"{x:,.2f}"` :: Ausgabe mit Tausendertrennzeichen und 2 Nachkommastellen. `{i:2d}` ganze Zahl, 2 Zeichen breit.
`x = x + rate * dt` :: Der Euler-Schritt. `+=` ist die Kurzform.
`np.linspace(0, 10, 101)` :: 101 gleichmässig verteilte Punkte von 0 bis 10, inklusive 10. `np.arange(0, 10, 0.1)` ohne 10.
`np.exp(x)`, `np.log(x)` :: $e^x$ und $\ln(x)$ für ganze Arrays. `math.log(8, 2)` ist $\log_2(8)$.
`np.cumsum(a)`, `np.cumprod(a)` :: Laufende Summe bzw. laufendes Produkt. Ideal für Integral-Näherung und Zinsfaktoren.
`np.argmax(bedingung)` :: Index des ersten `True`, z. B. wo der Gewinn zu fallen beginnt.
`(f(x + dt) - f(x)) / dt` :: Numerische Ableitung mit kleinem `dt`, z. B. `0.001`.
`x = x - f(x) / df(x)` :: Ein Newton-Schritt. In einer Schleife wiederholen.
`x = sp.Symbol('x')` :: SymPy: $x$ ist ein Symbol. `positive=True` schliesst negative Lösungen aus.
`sp.diff(f, x)`, `sp.diff(f, x, 2)` :: Exakte erste und zweite Ableitung.
`sp.integrate(f, (x, a, b))` :: Bestimmtes Integral. Ohne Grenzen: Stammfunktion.
`sp.solve(gl, x)`, `sp.nsolve(gl, x, 3)` :: Exakt lösen bzw. numerisch ab Startwert 3 (intern Newton).
`sp.lambdify(x, f)` :: Macht aus der Formel eine Python-Funktion zum Einsetzen von Zahlen.
`f.subs(x, 2)` :: Setzt den Wert 2 in die Formel ein.
`plt.plot(t, x)`, `plt.show()` :: Kurve zeichnen. Vor dem Rechnen immer zuerst die Grafik anschauen.
:::
