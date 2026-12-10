titel: Probeprüfung: zweimal die ganze MEP am Stück
untertitel: Zwei komplette Prüfungen wie am 22. Januar: je 9 Aufgaben aus den Serien 1 bis 10, 90 Minuten, alle Aufgaben gleich gewichtet. Nach dem Abgeben siehst du deine Punktzahl und alle Lösungen.
---

::: warum
Die Wochen-Trainings prüfen ein Thema nach dem anderen. An der Prüfung kommt alles gemischt, unter Zeitdruck und ohne Lösungen zum Nachschauen. Genau das übst du hier. Mach Probeprüfung A, wenn du alle Wochen einmal durch hast. Schau dir danach die Fehler an, wiederhole die schwachen Wochen und mach ein paar Tage später Probeprüfung B.
:::

::: merke
**So läuft es wie an der MEP:** 9 Aufgaben, rund 10 Minuten pro Aufgabe. Jede Aufgabe zählt gleich viel, Teilaufgaben geben Teilpunkte. Bestanden ist ab rund **55 %**. Erlaubt ist nur deine Zusammenfassung (2 A4-Blätter mit Rückseite). Am besten nimmst du dafür genau das Blatt, das du an die Prüfung mitnimmst. Taschenrechner nur, wenn er an der Prüfung auch erlaubt ist.
:::

# Probeprüfung A {#a}

::: probe 90
**Probeprüfung A**: 9 Aufgaben, 90 Minuten. Die Aufgaben erscheinen, sobald du startest. Lösungen siehst du erst nach dem Abgeben. Die Uhr läuft weiter, auch wenn du die Seite schliesst.
:::

### Aufgabe 1 · Wachstum mit Python

Spontix verkauft im 1. Jahr 2 000 Tickets. Die Zahl wächst jedes Jahr um 25 %.

::: quiz A1 · Wachstum mit Python
? zahl | Wie viele Tickets verkauft Spontix im **3. Jahr**? | 3125 | 0.5
> $2000 \cdot 1.25^2 = 3125$. Im 1. Jahr ist der Exponent 0, darum im 3. Jahr nur 2.
? zahl | Was gibt dieser Code aus? | 7625 | 0.5
```
tickets = 2000
summe = 0
for jahr in range(1, 4):
    summe += tickets
    tickets *= 1.25
print(summe)
```
> `range(1, 4)` läuft dreimal: $2000 + 2500 + 3125 = 7625$. Der Code berechnet die Gesamtsumme der ersten 3 Jahre.
? zahl | Was gibt dieser Code aus? | 6 | 0
```
tickets = 2000
jahr = 1
while tickets <= 5000:
    tickets *= 1.25
    jahr += 1
print(jahr)
```
> Jahr 1: 2 000, 2: 2 500, 3: 3 125, 4: 3 906, 5: 4 883, 6: 6 104. Erst im 6. Jahr ist die Bedingung `tickets <= 5000` falsch.
? luecke | Für den Graphen: `x = np.[[linspace]](1, 10, 91)` erzeugt die Stellen, `y = 2000 * 1.25 ** (x - 1)` die Funktionswerte, und `plt.[[plot]](x, y)` verbindet die Punkte.
> Erst Stellen, dann Werte, dann zeichnen. Mehr Stellen geben eine glattere Kurve.
:::

### Aufgabe 2 · Dynamische Systeme

Ein Kundenstamm $x$ (in Tausend) wird mit verschiedenen Zuflussraten modelliert.

::: quiz A2 · Dynamische Systeme
? zuordnung | Welche Wachstumsart gehört zu welcher Zuflussrate?
= $\dot{x} = 50$ :: lineares Wachstum
= $\dot{x} = 0.05\,x$ :: exponentielles Wachstum
= $\dot{x} = 0.05\,x\,(1 - x/800)$ :: logistisches Wachstum
= $\dot{x} = 30 - 0.1\,x$ :: exponentielle Verzögerung
> Konstant: linear. Proportional zum Zustand: exponentiell. Mit Bremse $(1 - x/k)$: logistisch. Zufluss minus zustandsabhängiger Abfluss: Verzögerung.
? zahl | Bei $\dot{x} = 30 - 0.1\,x$: Bei welchem Stand ist der Kundenstamm im Gleichgewicht? | 300 | 0.01
> $30 - 0.1\,x = 0 \Rightarrow x = 300$.
? zahl | Bei $\dot{x} = 0.05\,x\,(1 - x/800)$: Bei welchem Stand wächst der Kundenstamm am schnellsten? | 400 | 0
> Bei der halben Kapazität, $800 / 2 = 400$.
? zahl | Was gibt dieser Code aus? | 133.1 | 0.01
```
x = 100
dt = 1
for i in range(3):
    x += 0.1 * x * dt
print(round(x, 1))
```
> Exponentielles Wachstum mit Euler: 110, 121, 133.1.
:::

### Aufgabe 3 · Änderungsraten

Die Zahl der Besucher auf der Website (in Tausend) ist $x(t) = 2t^2 + t$, $t$ in Stunden.

::: quiz A3 · Änderungsraten
? zahl | Wie gross ist die **durchschnittliche** Änderungsrate zwischen $t = 1$ und $t = 3$? | 9 | 0.001
> $x(1) = 3$, $x(3) = 21$. $\frac{21 - 3}{3 - 1} = 9$.
? zahl | Wie gross ist die **momentane** Änderungsrate bei $t = 3$? | 13 | 0.001
> $\dot{x}(t) = 4t + 1$, also $\dot{x}(3) = 13$.
? zahl | Was gibt dieser Code aus? | 14 | 0.001
```
def x(t):
    return 2 * t**2 + t

dt = 0.5
print((x(3 + dt) - x(3)) / dt)
```
> $x(3.5) = 28$, also $\frac{28 - 21}{0.5} = 14$. Das ist eine Näherung für die momentane Rate 13. Mit kleinerem `dt` käme man näher heran.
? zuordnung | Ordne jeder Funktion ihre momentane Änderungsrate zu.
= $e^{3t}$ :: $3e^{3t}$
= $\ln(t)$ :: $\frac{1}{t}$
= $t^{-1}$ :: $-t^{-2}$
= $\sqrt{t}$ :: $\frac{1}{2\sqrt{t}}$
> Potenzregel für $t^{-1}$ und $t^{1/2}$, bei $e^{3t}$ kommt der Faktor 3 vor.
:::

### Aufgabe 4 · Integrale

In ein Lager fliessen $\dot{x}(t) = 6t$ Stück pro Stunde. Zu Beginn liegen 50 Stück im Lager.

::: quiz A4 · Integrale
? zahl | Wie viele Stück liegen nach 4 Stunden im Lager? | 98 | 0.001
> $50 + \int_0^4 6t\,dt = 50 + [3t^2]_0^4 = 50 + 48 = 98$.
? zahl | Was gibt dieser Code aus? | 86 | 0
```
x = 50
dt = 1
for t in range(0, 4):
    x += 6 * t * dt
print(x)
```
> Schritte mit den Raten bei $t = 0, 1, 2, 3$: $0 + 6 + 12 + 18 = 36$, also 86.
? sc | Der Code gibt 86 Stück aus, exakt sind es $50 + \int_0^4 6t\,dt = 98$. Warum liefert der Code weniger?
+ Er nimmt in jedem Schritt die Rate am linken Rand. Weil die Rate steigt, ist sie dort zu klein.
- Python rundet die Zwischenergebnisse ab.
- `range(0, 4)` lässt den Startwert weg.
- Die Formel $3t^2$ ist falsch.
> Mit kleinerem `dt` wird der Unterschied kleiner. Bei einer konstanten Rate gäbe es keinen Unterschied.
? zahl | Berechne $\int_0^2 e^t\,dt$ auf 3 Nachkommastellen. | 6.389 | 0.001
> $[e^t]_0^2 = e^2 - 1 \approx 6.389$.
:::

### Aufgabe 5 · Graphen lesen

Die Abbildung zeigt den Graphen der **Ableitung** $f'(x) = (x + 1)(x - 2)$, nicht von $f$ selbst. Das ist eine nach oben offene Parabel mit Nullstellen bei $x = -1$ und $x = 2$ und Tiefpunkt bei $x = 0.5$.

::: figur Graph von f′ (nicht f). Nullstellen bei x = −1 und x = 2
import numpy as np
x = np.linspace(-2.5, 3.5, 300)
y = (x + 1) * (x - 2)
fig, ax = plt.subplots(figsize=(7.5, 3.2))
ax.axhline(0, color=SOFT, lw=1)
ax.plot(x, y, color=C1, lw=2.4, label="f'(x)")
ax.set_xticks(range(-2, 4)); ax.grid(True, alpha=.35)
ax.set_xlabel("x"); ax.set_ylabel("f'(x)"); ax.legend()
:::

::: quiz A5 · Graphen lesen
? sc | Auf welchem Bereich ist $f$ monoton **fallend**?
+ $-1 < x < 2$
- $x < -1$ und $x > 2$
- $x > 0.5$
- $x < 0.5$
> $f$ fällt, wo $f'$ **unter** der Achse liegt.
? sc | Wo ist $f$ konvex?
+ $x > 0.5$
- $x < 0.5$
- $-1 < x < 2$
- $x > 2$
> $f$ ist konvex, wo $f'$ **steigt**. Der Tiefpunkt von $f'$ liegt bei $x = 0.5$.
? sc | Was liegt bei $x = -1$ für $f$ vor?
+ Ein lokales Maximum
- Ein lokales Minimum
- Ein Wendepunkt
- Eine Nullstelle von $f$
> $f'$ wechselt dort von $+$ nach $-$: zuerst steigt $f$, dann fällt $f$.
? sc | Ein Analyst legt eine Kurve durch Verkaufsdaten, ohne Theorie dahinter. Was für ein Modell ist das?
+ Ein technisches Modell
- Ein idealisiertes Modell
- Ein Modell ohne Speicher
- Ein Taylor-Modell
> Datenbasiert: technisch. Aus Theorie und Annahmen hergeleitet: idealisiert.
:::

### Aufgabe 6 · Ableitungsregeln und Hauptsatz

::: quiz A6 · Ableitungsregeln und Hauptsatz
? zahl | $f(x) = x \cdot e^{2x}$. Berechne $f'(0)$. | 1 | 0.001
> Produktregel: $f'(x) = e^{2x} + x \cdot 2e^{2x} = e^{2x}(1 + 2x)$. Bei 0: $1$.
? sc | Was ist die Ableitung von $\ln(x^2 + 1)$?
+ $\frac{2x}{x^2 + 1}$
- $\frac{1}{x^2 + 1}$
- $\frac{1}{2x}$
- $2x \cdot \ln(x^2 + 1)$
> Kettenregel: äussere Ableitung $\frac{1}{x^2 + 1}$ mal innere Ableitung $2x$.
? zahl | Berechne $\int_1^2 (3x^2 - 2x)\,dx$. | 4 | 0.001
> $[x^3 - x^2]_1^2 = (8 - 4) - (1 - 1) = 4$.
? mc | Welche Funktionen sind Stammfunktionen von $2e^{2x}$?
+ $e^{2x}$
+ $e^{2x} + 5$
- $2e^{2x}$
- $4e^{2x}$
> Ableiten muss $2e^{2x}$ geben. Eine Konstante darf dazukommen.
:::

### Aufgabe 7 · Newton und Taylor

Gegeben ist $f(x) = x^3 - 2x - 5$ mit $f'(x) = 3x^2 - 2$.

::: quiz A7 · Newton und Taylor
? zahl | Ein Newton-Schritt mit Start $x_0 = 2$. Wie gross ist $x_1$? | 2.1 | 0.0001
> $f(2) = -1$, $f'(2) = 10$, also $x_1 = 2 - \frac{-1}{10} = 2.1$.
? zahl | Was gibt dieser Code aus (4 Nachkommastellen)? | 2.0946 | 0.00005
```
x = 2
for i in range(6):
    x = x - (x**3 - 2*x - 5) / (3*x**2 - 2)
print(round(x, 4))
```
> Sechs Newton-Schritte: die Nullstelle von $f$ liegt bei 2.0946.
? zahl | Wert der Tangente an $f$ bei $a = 2$ an der Stelle $x = 2.2$? | 1 | 0.0001
> $t(x) = f(2) + f'(2)(x - 2) = -1 + 10 \cdot 0.2 = 1$. Exakt ist $f(2.2) = 1.248$.
? luecke | Das Taylor-Polynom 1. Ordnung ist die [[Tangente]]. Das Taylor-Polynom 2. Ordnung von $e^x$ um 0 ist $1 + x + x^2 /$ [[2|2!]].
> Beim Term vom Grad $n$ steht $n!$ im Nenner.
:::

### Aufgabe 8 · Lokale und globale Extrema

Gegeben ist $f(x) = x^3 - 6x^2 + 9x + 1$.

::: quiz A8 · Lokale und globale Extrema
? mc | Welche Stellen sind kritische Stellen von $f$?
+ $x = 1$
+ $x = 3$
- $x = 2$
- $x = 0$
> $f'(x) = 3x^2 - 12x + 9 = 3(x - 1)(x - 3)$.
? zuordnung | Was liegt an der Stelle vor?
= $x = 1$ :: lokales Maximum
= $x = 2$ :: Wendepunkt
= $x = 3$ :: lokales Minimum
> $f''(x) = 6x - 12$: $f''(1) = -6 < 0$, $f''(3) = 6 > 0$, und $f''(2) = 0$ mit Vorzeichenwechsel.
? zahl | Wie gross ist der lokale **Maximalwert**? | 5 | 0.001
> $f(1) = 1 - 6 + 9 + 1 = 5$.
? zahl | Wie gross ist der **globale** Maximalwert von $f$ auf $[0, 5]$? | 21 | 0.001
> Kandidaten: $f(0) = 1$, $f(1) = 5$, $f(3) = 1$, $f(5) = 21$. Der grösste Wert liegt am Rand.
:::

### Aufgabe 9 · Räuber-Beute-System

Die Abbildung zeigt eine Simulation mit $\dot{x} = a\,x\,(1 - x/k) - b\,x\,y$ (Beute) und $\dot{y} = c\,x\,y - d\,y$ (Räuber).

::: figur Zeitverlauf von Beute und Räuber
import numpy as np
a, b, c, d, k = 1.0, 1.0, 1.0, 0.5, 6.0
x, y, dt, T = [2.0], [0.5], 0.01, 40
for i in range(int(T / dt)):
    dx = a * x[-1] * (1 - x[-1] / k) - b * x[-1] * y[-1]
    dy = c * x[-1] * y[-1] - d * y[-1]
    x.append(x[-1] + dx * dt); y.append(y[-1] + dy * dt)
t = np.arange(len(x)) * dt
fig, ax = plt.subplots(figsize=(7.5, 3.2))
ax.plot(t, x, color=C1, lw=2.2, label="Beute x")
ax.plot(t, y, color=C3, lw=2.2, label="Räuber y")
ax.set_xlabel("Zeit t"); ax.set_ylabel("Anzahl"); ax.legend(); ax.grid(True, alpha=.35)
:::

::: quiz A9 · Räuber-Beute-System
? sc | Was beschreibt der Term $c \cdot x \cdot y$?
+ Den Zuwachs der Räuber durch gefressene Beute
- Die Sterblichkeit der Räuber
- Das Wachstum der Beute ohne Räuber
- Die Tragfähigkeit
> Je mehr Begegnungen (Beute mal Räuber), desto mehr Nachwuchs bei den Räubern.
? zahl | Mit $c = 0.02$ und $d = 0.5$: Bei welcher Beutezahl ist die Räuberzahl im Gleichgewicht ($y \neq 0$)? | 25 | 0.001
> $\dot{y} = y\,(c\,x - d) = 0 \Rightarrow x = d / c = 25$.
? mc | Welche Aussagen passen zur Abbildung?
+ Die Räuber erreichen ihre Höchststände kurz nach der Beute.
+ Die Schwingungen werden mit der Zeit kleiner.
- Beide Arten sterben aus.
- Beute und Räuber haben ihre Höchststände genau gleichzeitig.
> Die Räuber hinken hinterher. Wegen der Tragfähigkeit $k$ ist die Schwingung gedämpft: beide nähern sich einem Gleichgewicht.
? sc | Wie sieht dieselbe Simulation in der Zustandsebene (Beute auf der $x$-Achse, Räuber auf der $y$-Achse) aus?
+ Eine Spirale, die sich nach innen zum Gleichgewichtspunkt zieht
- Eine geschlossene Kurve, die immer gleich bleibt
- Eine Gerade durch den Nullpunkt
- Eine Spirale, die immer grösser wird
> Gedämpfte Schwingung im Zeitverlauf heisst Spirale nach innen in der Zustandsebene.
:::

# Probeprüfung B {#b}

::: probe 90
**Probeprüfung B**: 9 neue Aufgaben, 90 Minuten. Mach sie erst, wenn du die Fehler aus Probeprüfung A nachgearbeitet hast.
:::

### Aufgabe 1 · Python und dynamische Systeme

::: quiz B1 · Python und dynamische Systeme
? zahl | Eine Ticketgebühr ist stückweise definiert. Was gibt dieser Code aus? | 500 | 0.001
```
def gebuehr(n):
    if n <= 100:
        return 2 * n
    elif n <= 500:
        return 200 + 1.5 * (n - 100)
    else:
        return 800 + 1 * (n - 500)

print(gebuehr(300))
```
> 300 liegt im zweiten Bereich: $200 + 1.5 \cdot 200 = 500$.
? sc | Welches dieser Systeme hat **keinen** Speicher?
+ Die Gebühr aus dem Code oben: sie hängt nur von der aktuellen Ticketzahl ab
- Ein Bankkonto
- Die Anzahl Follower eines Accounts
- Ein Lagerbestand
> Konto, Follower und Lager merken sich, was früher passiert ist. Sie haben einen Zustand.
? zahl | Ein Kühlschrank-Modell: $\dot{x} = 2 - 0.1\,x$ ($x$ in °C). Bei welcher Temperatur stellt sich das Gleichgewicht ein? | 20 | 0.001
> $2 - 0.1\,x = 0 \Rightarrow x = 20$.
? zahl | Kühlschrank-Modell $\dot{x} = 2 - 0.1\,x$ ($x$ in °C). Wie gross ist die Änderungsrate bei $x = 80$ (in °C pro Zeiteinheit)? | -6 | 0.001
> $2 - 0.1 \cdot 80 = -6$. Die Temperatur sinkt, und zwar umso schneller, je weiter sie vom Gleichgewicht weg ist.
? luecke | Beim logistischen Wachstum ist die Zuflussrate am Anfang [[klein]], bei $x = k/2$ am [[grössten|groessten|höchsten]] und nahe der Kapazität $k$ fast [[null|0]].
> Darum die S-Form: langsam, schnell, langsam.
:::

### Aufgabe 2 · Änderungsraten

Der Umsatz eines Shops ist $U(t) = 100 \cdot e^{0.05t}$ (in 1 000 CHF, $t$ in Monaten).

::: quiz B2 · Änderungsraten
? zahl | Wie gross ist die momentane Änderungsrate des Umsatzes bei $t = 0$ (in 1 000 CHF pro Monat)? | 5 | 0.001
> $\dot{U}(t) = 100 \cdot 0.05 \cdot e^{0.05t} = 5 e^{0.05t}$, bei 0 also 5.
? zahl | Wie gross ist die durchschnittliche Änderungsrate von $x(t) = \sqrt{t}$ zwischen $t = 1$ und $t = 9$? | 0.25 | 0.001
> $\frac{3 - 1}{9 - 1} = \frac{2}{8} = 0.25$.
? sc | Was ist der Unterschied zwischen durchschnittlicher und momentaner Änderungsrate?
+ Die durchschnittliche gilt für ein Intervall (Sekante), die momentane für einen Zeitpunkt (Tangente).
- Es gibt keinen Unterschied.
- Die momentane ist immer grösser.
- Die durchschnittliche braucht eine Ableitung, die momentane nicht.
> Die momentane Rate ist der Grenzwert der durchschnittlichen für $\Delta t \to 0$.
? zahl | Was gibt dieser Code ungefähr aus (2 Nachkommastellen)? | 0.5 | 0.005
```
import math
dt = 0.000001
print((math.log(2 + dt) - math.log(2)) / dt)
```
> Die numerische Ableitung von $\ln(t)$ bei 2. Exakt: $\frac{1}{2} = 0.5$.
:::

### Aufgabe 3 · Integrale

::: quiz B3 · Integrale
? zahl | Rate $\dot{x}(t) = 3t^2 + 2$, Start $x(0) = 10$. Wie gross ist $x(2)$? | 22 | 0.001
> $10 + [t^3 + 2t]_0^2 = 10 + 8 + 4 = 22$.
? zahl | Berechne $\int_1^4 \frac{1}{2\sqrt{t}}\,dt$. | 1 | 0.001
> $\frac{1}{2\sqrt{t}}$ ist die Ableitung von $\sqrt{t}$. Also $[\sqrt{t}]_1^4 = 2 - 1 = 1$.
? zuordnung | Ordne jeder Rate eine Stammfunktion zu.
= $e^{-t}$ :: $-e^{-t}$
= $\frac{1}{t}$ :: $\ln(t)$
= $t^3$ :: $\frac{t^4}{4}$
= $5$ :: $5t$
> Kontrolle durch Ableiten der rechten Seite.
? sc | Was berechnet `x = [x0 + sum(Dx[:i]) for i in range(len(Dx))]`, wenn `Dx` die Liste der Schritte „Rate mal Zeitschritt“ ist?
+ Den Zustand nach jedem Zeitschritt
- Die Änderungsrate zu jedem Zeitpunkt
- Den Mittelwert der Raten
- Das exakte Integral
> `sum(Dx[:i])` addiert die ersten $i$ Klötzchen. Plus Startwert ist das der Zustand nach $i$ Schritten.
:::

### Aufgabe 4 · Monotonie und Krümmung

Die Abbildung zeigt den Graphen der **zweiten Ableitung** $f''(x) = 2 - x$, nicht von $f$ selbst. Das ist eine fallende Gerade mit Nullstelle bei $x = 2$.

::: figur Graph von f″ (nicht f). Nullstelle bei x = 2
import numpy as np
x = np.linspace(-1, 5, 200)
fig, ax = plt.subplots(figsize=(7.5, 3))
ax.axhline(0, color=SOFT, lw=1)
ax.plot(x, 2 - x, color=C1, lw=2.4, label="f''(x)")
ax.set_xticks(range(-1, 6)); ax.grid(True, alpha=.35)
ax.set_xlabel("x"); ax.set_ylabel("f''(x)"); ax.legend()
:::

::: quiz B4 · Monotonie und Krümmung
? sc | Wo ist $f$ konvex?
+ $x < 2$
- $x > 2$
- überall
- nirgends
> Konvex, wo $f'' > 0$: links von 2.
? sc | Was hat $f$ bei $x = 2$?
+ Einen Wendepunkt
- Ein lokales Maximum
- Ein lokales Minimum
- Eine Nullstelle
> $f''$ wechselt das Vorzeichen: die Krümmung wechselt.
? sc | Kann man aus diesem Graphen ablesen, wo $f$ steigt?
+ Nein, dafür bräuchte man $f$ oder $f'$.
- Ja, $f$ steigt, wo $f''$ positiv ist.
- Ja, $f$ steigt überall.
- Ja, $f$ steigt für $x > 2$.
> $f''$ sagt nur etwas über die Krümmung. Die Monotonie steht in $f'$.
? mc | Welche Aussagen gelten für $f(x) = e^{-x}$?
+ $f$ ist monoton fallend.
+ $f$ ist konvex.
- $f$ ist monoton wachsend.
- $f$ ist konkav.
> $f'(x) = -e^{-x} < 0$ und $f''(x) = e^{-x} > 0$.
:::

### Aufgabe 5 · Ableiten und Hauptsatz

::: quiz B5 · Ableiten und Hauptsatz
? zahl | $f(x) = \frac{x^2 + 1}{x}$. Berechne $f'(1)$. | 0 | 0.001
> Am einfachsten umschreiben: $f(x) = x + x^{-1}$, also $f'(x) = 1 - x^{-2}$ und $f'(1) = 0$.
? zahl | Ein Bestand ist $B(t) = 500 \cdot e^{-0.2t}$. Wie gross ist $B'(0)$? | -100 | 0.001
> Kettenregel: $B'(t) = 500 \cdot (-0.2) \cdot e^{-0.2t}$, bei 0 also $-100$.
? zahl | Berechne $\int_0^3 (2t + 1)\,dt$. | 12 | 0.001
> $[t^2 + t]_0^3 = 9 + 3 = 12$.
? sc | Exakt ist $\int_0^3 (2t + 1)\,dt = 12$. Python berechnet dasselbe Integral schrittweise mit `dt = 0.1` und erhält 11.7. Was ist der beste Schluss?
+ Das passt: numerisch mit Rechtecken, mit kleinerem `dt` rückt der Wert näher an 12.
- Die exakte Rechnung ist falsch.
- Der Code hat einen Fehler, er müsste genau 12 liefern.
- Man muss `dt` grösser wählen.
> So vergleicht man exakte und schrittweise Ergebnisse: Die Differenz muss mit feineren Schritten kleiner werden.
:::

### Aufgabe 6 · Höhere Ableitungen, Taylor, Newton

::: quiz B6 · Taylor und Newton
? zahl | $f(x) = e^{2x}$. Berechne $f''(0)$. | 4 | 0.001
> $f'(x) = 2e^{2x}$, $f''(x) = 4e^{2x}$, bei 0 also 4.
? zahl | Das Taylor-Polynom 2. Ordnung von $\ln(1 + x)$ um 0 ist $x - \frac{x^2}{2}$. Welchen Wert liefert es bei $x = 0.2$? | 0.18 | 0.0001
> $0.2 - 0.02 = 0.18$. Exakt ist $\ln(1.2) \approx 0.1823$.
? zahl | Ein Newton-Schritt für $f(x) = x^2 - 5$ mit Start $x_0 = 2$. Wie gross ist $x_1$? | 2.25 | 0.0001
> $2 - \frac{4 - 5}{4} = 2.25$. Die Nullstelle ist $\sqrt{5} \approx 2.2361$.
? sc | Wofür wird das Newton-Verfahren in der Optimierung (Serie 8) gebraucht?
+ Um kritische Stellen zu finden: Newton wird auf $f'$ angewendet.
- Um Integrale zu berechnen.
- Um den Graphen zu zeichnen.
- Um die zweite Ableitung zu ersetzen.
> Kritische Stellen sind Nullstellen von $f'$. Newton braucht dafür $f'$ und $f''$.
:::

### Aufgabe 7 · Lokale Extrema mit Python

::: quiz B7 · Lokale Extrema mit Python
? sc | Was sagt die Ausgabe dieses Codes für $f(x) = x^3 - 12x$?
```
def df(x):  return 3*x**2 - 12
def df2(x): return 6*x
x = 1
for i in range(20):
    x = x - df(x) / df2(x)
print(round(x, 4), df2(x) > 0)
```
+ Bei $x = 2$ liegt eine kritische Stelle, und dort ist ein lokales Minimum.
- Bei $x = 2$ liegt eine Nullstelle von $f$.
- Bei $x = 2$ liegt ein lokales Maximum.
- Bei $x = 2$ liegt ein Wendepunkt.
> Die Ausgabe ist `2.0 True`: Newton findet die Nullstelle von $f'$, und $f''(2) = 12 > 0$ heisst Minimum.
? zahl | Wie gross ist der lokale Minimalwert von $f(x) = x^3 - 12x$? | -16 | 0.001
> $f(2) = 8 - 24 = -16$.
? sc | $f'$ ist links und rechts der kritischen Stelle $x_0$ negativ. Was liegt vor?
+ Kein Extremum (Terrassenpunkt)
- Ein lokales Maximum
- Ein lokales Minimum
- Man kann nichts sagen
> Kein Vorzeichenwechsel von $f'$: $f$ fällt vorher und nachher.
? zahl | $f(x) = x^4 - 6x^2$. An welcher **positiven** Stelle liegt ein Wendepunkt? | 1 | 0.001
> $f''(x) = 12x^2 - 12 = 0 \Rightarrow x = \pm 1$, und $f'''(1) = 24 \neq 0$.
:::

### Aufgabe 8 · Globale Extrema

Gegeben ist $f(x) = x^3 - 12x$ auf dem Intervall $[-3, 5]$.

::: quiz B8 · Globale Extrema
? zahl | Wie gross ist der globale **Maximalwert**? | 65 | 0.001
> Kandidaten: Ränder $f(-3) = 9$, $f(5) = 65$ und kritische Stellen $f(-2) = 16$, $f(2) = -16$. Der grösste ist 65.
? zahl | An welcher **Stelle** liegt das globale Minimum? | 2 | 0.001
> Der kleinste Kandidat ist $f(2) = -16$.
? sc | Warum ist sicher, dass $f$ auf $[-3, 5]$ ein globales Maximum hat?
+ $f$ ist stetig und das Intervall ist abgeschlossen (Weierstrass).
- Weil $f$ eine kritische Stelle hat.
- Weil $f'(5) > 0$ ist.
- Das ist nicht sicher.
> Der Extremwertsatz garantiert Maximum und Minimum, aber er sagt nicht, wo sie liegen.
? sc | Was gibt dieser Code aus?
```
import sympy as sp
x = sp.Symbol('x')
f = x**3 - 12*x
print(sp.solve(sp.diff(f, x), x))
```
+ `[-2, 2]`
- `3*x**2 - 12`
- `[-3, 5]`
- `65`
> `diff` bildet $f'$, `solve` findet die kritischen Stellen. Die Ränder muss man selbst dazunehmen.
:::

### Aufgabe 9 · Zustandsebene

Die Abbildung zeigt ein Räuber-Beute-System ohne Tragfähigkeit, $\dot{x} = a\,x - b\,x\,y$ (Beute) und $\dot{y} = c\,x\,y - d\,y$ (Räuber), in der Zustandsebene. Start bei 6 Beutetieren und 1 Räuber.

::: figur Zustandsebene: Beute x waagrecht, Räuber y senkrecht. Start beim Punkt
import numpy as np
a, b, c, d = 1.0, 0.5, 0.2, 0.8
x, y, dt = [6.0], [1.0], 0.001
for i in range(int(12 / dt)):
    xm, ym = x[-1], y[-1]
    k1x, k1y = a*xm - b*xm*ym, c*xm*ym - d*ym
    xh, yh = xm + k1x*dt/2, ym + k1y*dt/2
    k2x, k2y = a*xh - b*xh*yh, c*xh*yh - d*yh
    x.append(xm + k2x*dt); y.append(ym + k2y*dt)
fig, ax = plt.subplots(figsize=(6.2, 3.6))
ax.plot(x, y, color=C1, lw=2.2)
ax.plot([x[0]], [y[0]], "o", color=C3)
ax.plot([d / c], [a / b], "+", color=C4, ms=12, mew=2)
for i in (1500, 4500, 8000):
    ax.annotate("", xy=(x[i + 40], y[i + 40]), xytext=(x[i], y[i]), arrowprops=dict(arrowstyle="->", color=C1, lw=2))
ax.set_xlabel("Beute x"); ax.set_ylabel("Räuber y"); ax.grid(True, alpha=.35)
:::

::: quiz B9 · Zustandsebene
? sc | Die Kurve ist geschlossen. Was bedeutet das für den Zeitverlauf?
+ Beute und Räuber schwingen dauerhaft mit gleichbleibender Stärke.
- Beide Arten nähern sich einem Gleichgewicht.
- Beide Arten sterben aus.
- Die Räuber wachsen ohne Grenze.
> Gleicher Zustand nach jeder Runde heisst periodische Schwingung ohne Dämpfung.
? sc | Wo auf der Kurve hat die Beute ihren Höchststand?
+ Am rechtesten Punkt der Kurve
- Am obersten Punkt der Kurve
- Beim Startpunkt
- Am untersten Punkt der Kurve
> Die Beute steht auf der waagrechten Achse. Der oberste Punkt ist der Höchststand der Räuber.
? zahl | Das Kreuz markiert den Gleichgewichtspunkt. Mit $c = 0.2$ und $d = 0.8$: Bei welcher Beutezahl liegt er? | 4 | 0.001
> $\dot{y} = 0$ mit $y \neq 0$: $x = d / c = 4$.
? sc | In welche Richtung wird die Kurve durchlaufen?
+ Gegen den Uhrzeigersinn
- Im Uhrzeigersinn
- Mal so, mal so
- Sie wird nicht durchlaufen, sie ist fest
> Rechts unten (viel Beute, wenige Räuber) wachsen die Räuber: die Kurve geht nach oben, dann nach links.
:::
