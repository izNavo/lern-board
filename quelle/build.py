"""Lern-Board Builder.

    python3 quelle/build.py            # alle Module + Board bauen  -> docs/
    python3 quelle/build.py --pdf      # optional PDFs (sonst im Browser: Knopf „Als PDF speichern“)

Struktur:
    quelle/module/<modul>/modul.txt    Name, Farben, Wochenliste
    quelle/module/<modul>/SWxx.md      Inhalt einer Woche (Blocksyntax siehe README)
    docs/                              fertige Seite (GitHub Pages), docs/index.html = Board

Benötigt: pip install markdown matplotlib pandas pygments ; npm i katex@0.16.9 (KATEX_DIR) ; PDF: Node + playwright.
"""
import sys, re, io, json, random, base64, subprocess, contextlib, html, os, pathlib, shutil, unicodedata, hashlib
import markdown
from pygments import highlight
from pygments.lexers import PythonLexer
from pygments.formatters import HtmlFormatter
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

Q = pathlib.Path(__file__).resolve().parent
ROOT = Q.parent
OUT = ROOT / "docs"
KATEX_DIR = pathlib.Path(os.environ.get("KATEX_DIR", Q / "node_modules" / "katex"))
esc = html.escape

# ---------- Grafikstil: dunkel (Bildschirm) und hell (PDF) ----------
BASE = {"figure.figsize": (7, 3.6), "figure.dpi": 110, "savefig.dpi": 160, "axes.spines.top": False,
        "axes.spines.right": False, "axes.grid": True, "axes.axisbelow": True, "grid.linewidth": .8,
        "axes.titleweight": "bold", "axes.titlesize": 12, "font.size": 10.5}
STYLES = {
    "dk": dict(BASE, **{"figure.facecolor": "#1a1729", "axes.facecolor": "#1a1729", "savefig.facecolor": "#1a1729",
                        "text.color": "#f1eefa", "axes.labelcolor": "#f1eefa", "xtick.color": "#c3bcdc", "ytick.color": "#c3bcdc",
                        "axes.edgecolor": "#6d6690", "grid.color": "#2e2948", "legend.facecolor": "#211d35", "legend.edgecolor": "#363057",
                        "axes.prop_cycle": matplotlib.cycler(color=["#e59ad6", "#9a7bff", "#3fd3e8", "#f7bb45", "#c4a8f0"])}),
    "lt": dict(BASE, **{"figure.facecolor": "white", "axes.facecolor": "white", "savefig.facecolor": "white",
                        "text.color": "#241b2b", "axes.labelcolor": "#241b2b", "xtick.color": "#5a4f62", "ytick.color": "#5a4f62",
                        "axes.edgecolor": "#8a7f8e", "grid.color": "#ece4ef", "legend.facecolor": "white", "legend.edgecolor": "#e3daea",
                        "axes.prop_cycle": matplotlib.cycler(color=["#9a3f8a", "#7b5cd6", "#1f8fa0", "#c98a10", "#b8a6d4"])}),
}
# Farben für Grafik-Code: INK (Text/Linien), C1..C4 (Akzente), F1/F2 (Flächen)
PAL = {"dk": dict(INK="#f1eefa", SOFT="#c3bcdc", C1="#e59ad6", C2="#9a7bff", C3="#3fd3e8", C4="#f7bb45", F1="#2a2543", F2="#3a3360", F3="#4b3f7a"),
       "lt": dict(INK="#241b2b", SOFT="#5a4f62", C1="#9a3f8a", C2="#7b5cd6", C3="#1f8fa0", C4="#c98a10", F1="#f4eff7", F2="#e6dcf0", F3="#d3c3e8")}
NS = {}
ACC = None  # Modulfarbe (dunkles Thema) als Grafik-Akzent C1
FIG = {}    # Grafikfarben des Modul-Themas (modul.txt: grafik:)
KARTEN = [] # Lernkarten der aktuellen Woche (für den Trainer), Einträge (Frage-Rohtext, Frage-HTML, Antwort-HTML)

def fig_theme(st, pal):
    """Überschreibt Hintergrund, Text und Raster der dunklen Grafiken mit den Modulfarben."""
    g = FIG
    if not g: return st, pal
    st = dict(st, **{k: g[v] for k, v in {"figure.facecolor": "bg", "axes.facecolor": "bg", "savefig.facecolor": "bg",
        "text.color": "ink", "axes.labelcolor": "ink", "xtick.color": "soft", "ytick.color": "soft", "axes.edgecolor": "edge",
        "grid.color": "grid", "legend.facecolor": "legend", "legend.edgecolor": "line"}.items() if v in g})
    pal = dict(pal, **{k: g[k.lower()] for k in ("INK", "SOFT", "C2", "C3", "C4", "F1", "F2", "F3") if k.lower() in g})
    if "c2" in g:  # zweite Zyklusfarbe ebenfalls ans Modul anpassen
        cyc = st["axes.prop_cycle"].by_key()["color"]
        st["axes.prop_cycle"] = matplotlib.cycler(color=cyc[:1] + [g["c2"]] + cyc[2:])
    return st, pal

def run(code):
    """Führt Code in beiden Stilen aus; liefert Ausgabe + (dunkles, helles) Bild."""
    imgs, txt = {}, ""
    for mode in ("dk",):
        st, pal = (fig_theme(STYLES[mode], PAL[mode]) if mode == "dk" else (dict(STYLES[mode]), PAL[mode]))
        if ACC and mode == "dk":
            st["axes.prop_cycle"] = matplotlib.cycler(color=[ACC] + st["axes.prop_cycle"].by_key()["color"][1:])
        with plt.rc_context(st):
            NS.update(pal); out = io.StringIO()
            if ACC and mode == "dk": NS["C1"] = ACC
            with contextlib.redirect_stdout(out):
                exec(code, NS)
            if mode == "dk": txt = out.getvalue().rstrip()
            if plt.get_fignums():
                buf = io.BytesIO(); plt.tight_layout()
                plt.savefig(buf, format="png", bbox_inches="tight"); plt.close("all")
                imgs[mode] = base64.b64encode(buf.getvalue()).decode()
    return txt, imgs

def pics(imgs, alt):
    return "".join(f'<img alt="{esc(alt)}" src="data:image/png;base64,{b}">' for b in imgs.values())

# ---------- Mathe serverseitig mit KaTeX ----------
MATH = []
def protect_math(t):
    def rep(m, disp):
        MATH.append((m.group(1), disp)); return f"@@M{len(MATH)-1}@@"
    t = re.sub(r"\$\$(.+?)\$\$", lambda m: rep(m, True), t, flags=re.S)
    return re.sub(r"(?<![\\\w])\$(?!\s)(.+?)(?<!\s)\$", lambda m: rep(m, False), t)

def render_math():
    js = ("const k=require(process.argv[1]);let d='';process.stdin.on('data',c=>d+=c);"
          "process.stdin.on('end',()=>{process.stdout.write(JSON.stringify(JSON.parse(d).map(([s,b])=>"
          "k.renderToString(s,{displayMode:b,throwOnError:false,output:'html'}))))})")
    r = subprocess.run(["node", "-e", js, str(KATEX_DIR)], input=json.dumps(MATH), capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(r.stdout)

# ---------- Blöcke ----------
LABEL = {"hook": "Die Situation", "bm": "Kennst du aus der BM", "merke": "Merke", "falle": "Prüfungsfalle",
         "ki": "KI richtig anweisen", "erklaer": "In 30 Sekunden erklärt", "formel": "Formeln", "warum": "Was passiert hier?",
         "python": "Python + Resultat", "pycode": "Python + Resultat", "figur": "Bild dazu", "aufgabe": "Aufgaben", "zahlen": "Auf einen Blick",
         "begriffe": "Fachbegriffe", "video": "Video (optional)", "karten": "Lernkarten", "schnell": "Schnellweg",
         "lerngeruest": "Lerngerüst der Prüfung", "quiz": "Übungen", "probe": "Prüfungsmodus"}
CUR = ""    # "modul/woche" der Seite, die gerade gebaut wird (IDs für Checkliste und Quiz)
LG_HINT = "Diese Fragen stehen so im offiziellen Lerngerüst. Hake ab, was du ohne Unterlagen erklären kannst."  # pro Modul: lerngeruest_hinweis
LG_TAG = "Lerngerüst"  # pro Modul: lerngeruest_tag (Beschriftung der Frage-Tags)

def code_html(code):
    return f'<pre class="hl qcode">{highlight(code.strip(), PythonLexer(), HtmlFormatter(nowrap=True)).rstrip()}</pre>'

def lerngeruest(title, body):
    """Kompetenzfragen aus dem Lerngerüst: '(a) Frage :: #anker' pro Zeile. Häkchen speichert app.js (lernboard-check-v1)."""
    rows = []
    for l in body.strip().split("\n"):
        if not l.strip(): continue
        q, _, ref = l.partition("::")
        m = re.match(r"\s*\((\w+)\)\s*(.*)", q)
        key, txt = (m.group(1), m.group(2)) if m else (str(len(rows) + 1), q.strip())
        ref = ref.strip()
        link = f'<a class="lg-go" href="{esc(ref)}">ansehen</a>' if ref else ""
        rows.append(f'<li><label><input type="checkbox" data-lg="{CUR}/{key}"><span><b>({key})</b> {inl(txt)}</span></label>{link}</li>')
    return (f'<details class="lg" open><summary><span class="lg-t">{esc(title)}</span><span class="lg-n" data-lgn></span></summary>'
            f'<p class="lg-i">{inl(LG_HINT)}</p><ol>{"".join(rows)}</ol></details>')

def quiz(title, body):
    """Prüfungstraining. Fragen beginnen mit '? typ | Frage'. Typen: sc, mc, zahl (| Lösung | Toleranz), luecke ([[Antwort|Alternative]]), zuordnung (= links :: rechts),
    text (Freitext: '> Musterlösung', '* Bewertungspunkt'; die Lernenden vergleichen und bewerten selbst: richtig, teilweise, noch nicht).
    Optionen: '+ richtig' / '- falsch'. Erklärung: '> Text'. Code: Zeilen zwischen ``` werden als Python angezeigt."""
    qs, cur, incode = [], None, False
    for l in body.strip().split("\n"):
        if l.startswith("? "):
            head = [x.strip() for x in l[2:].split("|")]
            fr = "|".join(l[2:].split("|")[1:]).strip() if head[0].split()[0] == "luecke" else (head[1] if len(head) > 1 else "")
            cur = {"typ": head[0], "frage": [fr], "args": head[2:], "opt": [], "paare": [], "erkl": [], "krit": []}
            qs.append(cur); continue
        if cur is None: continue
        if l.strip() == "```":
            incode = not incode; cur["frage"].append("@@CODE@@" if incode else "@@/CODE@@"); continue
        if incode: cur["frage"].append(l); continue
        if l.startswith("* ") and cur["typ"].split()[0] == "text": cur["krit"].append(l[2:].strip())
        elif l[:2] in ("+ ", "- "): cur["opt"].append((l[0] == "+", l[2:].strip()))
        elif l.startswith("= "): a, _, b = l[2:].partition("::"); cur["paare"].append((a.strip(), b.strip()))
        elif l.startswith("> "): cur["erkl"].append(l[2:])
        elif l.strip(): cur["frage"].append(l)
    out = []
    for i, q in enumerate(qs):
        # Fragetext mit Code-Blöcken
        parts, txt, code, inc = [], [], [], False
        for l in q["frage"]:
            if l == "@@CODE@@":
                if txt: parts.append(mdb("\n".join(txt))); txt = []
                inc = True; continue
            if l == "@@/CODE@@":
                parts.append(code_html("\n".join(code))); code = []; inc = False; continue
            if not inc and txt and l.startswith("|") != txt[-1].startswith("|"): txt.append("")   # Tabelle in der Frage: Markdown braucht davor und danach eine Leerzeile
            (code if inc else txt).append(l)
        if txt: parts.append(mdb("\n".join(txt)))
        frage = "".join(parts).replace("<table>", '<div class="tbl"><table>').replace("</table>", "</table></div>")
        tm = re.match(r"(\w+)\s*(?:\((\w+)\))?\s*(?:\[([^\]]+)\])?\s*(?:\{([\d.,]+)\})?", q["typ"]); t, tag, lvl, pkt = tm.group(1), tm.group(2), tm.group(3), tm.group(4)
        pkt = pkt.replace(",", ".") if pkt else ("2" if t in ("mcx", "kprim") else None)
        qid = f"{CUR}/{slug(title)}-{i + 1}"
        QTXT[qid] = kurztext(" ".join(l for l in q["frage"] if not re.match(r"@@(?!M\d)", l)) if "@@CODE@@" not in q["frage"] else " ".join(q["frage"][:q["frage"].index("@@CODE@@")]))
        lvlh = (f'<span class="qlvl">{esc(lvl)}</span>' if lvl else "") + (f'<span class="qpkt">{pkt.rstrip("0").rstrip(".") if "." in pkt else pkt} P</span>'.replace(".", ",") if pkt else "")
        pa = f' data-p="{pkt}"' if pkt else ""
        tagh = f'<span class="qtag" title="Bezug zur Checkliste oben auf der Seite">{esc(LG_TAG)} ({tag})</span>' if tag else ""
        lab = {"sc": "Single Choice", "mc": "Multiple Choice · alle richtigen wählen", "zahl": "Zahl eintragen", "luecke": "Lückentext", "zuordnung": "Zuordnen", "text": "Freitext · selbst bewerten", "mcx": "Multiple Choice · A–E, ±0,5 pro Antwort", "kprim": "K-Prim · jede Aussage richtig oder falsch"}.get(t, t)
        if t in ("sc", "mc"):
            typ = "radio" if t == "sc" else "checkbox"
            # Antworten pro Frage fest gemischt (gleiche Reihenfolge bei jedem Build); data-i = Originalposition für gespeicherte Antworten
            opts = list(enumerate(q["opt"])); random.Random(hashlib.md5(qid.encode()).hexdigest()).shuffle(opts)
            ans = "".join(f'<label class="qo" data-ok="{int(ok)}" data-i="{n}"><input type="{typ}" name="q{hashlib.md5(qid.encode()).hexdigest()[:8]}"><span>{inl(o)}</span></label>' for n, (ok, o) in opts)
        elif t == "mcx":
            # Wie an der HSLU-Prüfung: A–D in fester Reihenfolge, E = keine der genannten Antworten
            if len(q["opt"]) != 4: raise ValueError(f"quiz {qid}: mcx braucht genau vier Antworten")
            nm = "q" + hashlib.md5(qid.encode()).hexdigest()[:8]
            opts = list(enumerate(q["opt"])); random.Random(hashlib.md5(qid.encode()).hexdigest()).shuffle(opts)
            ans = "".join(f'<label class="qo" data-ok="{int(ok)}" data-i="{n}"><input type="checkbox" name="{nm}"><span><b class="qbu">{"ABCD"[k]})</b> {inl(o)}</span></label>' for k, (n, (ok, o)) in enumerate(opts))
            keine = not any(ok for ok, _ in q["opt"])
            ans += f'<label class="qo qkeine" data-ok="{int(keine)}" data-i="4"><input type="checkbox" name="{nm}"><span><b class="qbu">E)</b> Keine der genannten Antworten</span></label>'
        elif t == "kprim":
            if len(q["opt"]) != 4: raise ValueError(f"quiz {qid}: kprim braucht genau vier Aussagen")
            nm = hashlib.md5(qid.encode()).hexdigest()[:8]
            kopts = list(q["opt"]); random.Random(hashlib.md5(qid.encode()).hexdigest()).shuffle(kopts)
            ans = ('<div class="qkp"><div class="qkp-h"><span></span><span>Richtig</span><span>Falsch</span></div>'
                   + "".join(f'<div class="qkr" data-ok="{"r" if ok else "f"}"><span><b class="qbu">{"ABCD"[n]})</b> {inl(o)}</span>'
                             f'<label><input type="radio" name="k{nm}{n}" value="r"></label><label><input type="radio" name="k{nm}{n}" value="f"></label></div>'
                             for n, (ok, o) in enumerate(kopts)) + '</div>')
        elif t == "zahl":
            loes, tol = q["args"][0], (q["args"][1] if len(q["args"]) > 1 else "0")
            einheit = q["args"][2] if len(q["args"]) > 2 else ""
            ans = f'<div class="qz"><input class="qin" inputmode="decimal" autocomplete="off" data-loes="{esc(loes)}" data-tol="{esc(tol)}" placeholder="Zahl"><span>{esc(einheit)}</span></div>'
        elif t == "luecke":
            def gap(m):
                alts = [a.strip() for a in m.group(1).split("|")]
                w = max(len(a) for a in alts)
                return f'<input class="qin qgap" autocomplete="off" size="{max(4, w + 1)}" data-alt="{esc(json.dumps(alts, ensure_ascii=False))}">'
            frage = re.sub(r"\[\[(.+?)\]\]", gap, frage); ans = ""
        elif t == "zuordnung":
            rechts = sorted({b for _, b in q["paare"]}, key=lambda x: x.lower())
            opts = '<option value="">wählen …</option>' + "".join(f'<option value="{esc(b)}">{esc(re.sub(r"<[^>]+>", "", inl(b)))}</option>' for b in rechts)
            # Zeile ohne linke Seite (= :: Text): Antwort, die übrig bleibt
            zeilen = [(n, a, b) for n, (a, b) in enumerate(p for p in q["paare"] if p[0])]
            # Reihenfolge-Aufgaben (rechts „Schritt 1“, „Schritt 2“ …): Zeilen fest mischen, sonst stehen sie schon richtig; data-i = Originalposition für gespeicherte Antworten
            if len(zeilen) > 2 and all(re.fullmatch(r"Schritt \d+", b) for _, _, b in zeilen):
                rnd, orig = random.Random(hashlib.md5(qid.encode()).hexdigest()), list(zeilen)
                while zeilen in (orig, orig[::-1]): rnd.shuffle(zeilen)   # nie richtig herum, nie genau verkehrt
            ans = '<div class="qmap">' + "".join(f'<div class="qrow"><span>{inl(a)}</span><select class="qsel" data-i="{n}" data-loes="{esc(b)}">{opts}</select></div>' for n, a, b in zeilen) + "</div>"
        elif t == "text":
            ans = '<textarea class="qtx" rows="4" placeholder="Deine Antwort: in Stichworten oder ganzen Sätzen, wie an der Prüfung"></textarea>'
        else:
            raise ValueError(f"quiz: unbekannter Typ {t}")
        erkl = mdb("\n".join(q["erkl"])) if q["erkl"] else ""
        if t == "text":
            if not erkl: raise ValueError(f"quiz {qid}: Freitext ohne Musterlösung")
            krit = ('<div class="qkrit"><b>Darauf kommt es an</b><ul>' + "".join(f"<li>{inl(k)}</li>" for k in q["krit"]) + "</ul></div>") if q["krit"] else ""
            rate = ('<div class="qrate"><span>Vergleiche ehrlich. Deine Antwort war</span><button type="button" data-s="1">richtig</button>'
                    '<button type="button" data-s="0.5">teilweise richtig</button><button type="button" data-s="0">noch nicht richtig</button></div>')
            QL.append(qid); out.append(f'<div class="q" data-q="{qid}" data-typ="text"{pa}><div class="qh"><b>{i + 1}</b><small>{lab}</small>{lvlh}{tagh}</div><div class="qf">{frage}</div>{ans}'
                       f'<div class="qa"><button type="button" class="btn qcheck">Mit Musterlösung vergleichen</button><span class="qres"></span></div>'
                       f'<div class="qe" hidden><div class="qmuster"><b>Musterlösung</b>{erkl}</div>{krit}{rate}</div></div>')
            continue
        erkb = '<button type="button" class="qerk">Erklärung</button>' if erkl else ""
        QL.append(qid); out.append(f'<div class="q" data-q="{qid}" data-typ="{t}"{pa}><div class="qh"><b>{i + 1}</b><small>{lab}</small>{lvlh}{tagh}</div><div class="qf">{frage}</div>{ans}'
                   f'<div class="qa"><button type="button" class="btn qcheck">Prüfen</button>{erkb}<button type="button" class="qlos">Lösung zeigen</button><span class="qres"></span></div>'
                   f'<div class="qe" hidden>{erkl}</div></div>')
    return (f'<div class="quiz"><div class="quizh"><span>{esc(title)}</span><span class="quizn" data-quizn></span></div>{"".join(out)}</div>')

md = lambda t: markdown.markdown(t.strip(), extensions=["tables", "sane_lists"])
mdb = lambda t: markdown.markdown(t.strip(), extensions=["tables", "sane_lists", "nl2br"])
SENT = re.compile(r"(?<! z\.)(?<! d\.)(?<! h\.)(?<=[a-zäöüß0-9)%“\]*]\.) (?=[A-ZÄÖÜ*„])")
def airy(t, per=2):
    """Lange Absätze in Häppchen von je `per` Sätzen teilen (bessere Lesbarkeit)."""
    out = []
    for para in t.strip().split("\n\n"):
        if para.lstrip().startswith(("|", "-", "*", "1.")) or "\n" in para.strip():
            out.append(para); continue
        ss = SENT.split(para)
        # Nie innerhalb von **fett** trennen (z. B. „**im 10. Jahr**“)
        merged = []
        for s in ss:
            if merged and merged[-1].count("**") % 2: merged[-1] += " " + s
            else: merged.append(s)
        ss = merged
        out += [" ".join(ss[i:i + per]) for i in range(0, len(ss), per)] if len(ss) > per + 1 else [para]
    return "\n\n".join(out)
inl = lambda t: md(t)[3:-4]

def block(kind, title, body):
    if kind in ("python", "pycode"):
        code, _, notes = body.partition("\n## ")
        if kind == "pycode":   # Code mit fester Ausgabe (Daten nur im Kurs vorhanden): nicht ausführen
            code, _, out = code.partition("\n--- Resultat\n"); out, imgs = out.rstrip(), {}
        else:
            out, imgs = run(code)
        h = f'<div class="py"><div class="code"><div class="cap">Python</div><pre class="hl">{re.sub(r'<span class="n">(\w+)</span>(?=<span class="p">\()', r'<span class="fn">\1</span>', highlight(code.strip(), PythonLexer(), HtmlFormatter(nowrap=True)).rstrip())}</pre></div><div class="out"><div class="cap">Resultat</div>'
        h += (f"<pre>{esc(out)}</pre>" if out else "") + pics(imgs, "Python-Grafik") + "</div></div>"
        rows = re.findall(r"^(?:## )?`(.+?)` :: (.+)$", "## " + notes if notes else "", re.M)
        if rows:
            h += '<dl class="notes">' + "".join(f"<dt><code>{esc(a)}</code></dt><dd>{inl(protect_math(b))}</dd>" for a, b in rows) + "</dl>"
        return h
    if kind == "figur":
        _, imgs = run(body)
        return f'<figure>{pics(imgs, title)}<figcaption>{esc(title)}</figcaption></figure>'
    body = protect_math(body)
    if kind == "formel":
        lines = body.strip().split("\n")
        main = [l for l in lines if not l.startswith("=>")]
        cases = [l[2:].split("|") for l in lines if l.startswith("=>")]
        h = f'<div class="formel"><h4>{esc(title)}</h4>{md(chr(10).join(main))}'
        if cases:
            h += '<div class="cases">' + "".join(
                f'<div class="case"><span class="cl">{inl(c[0])}</span><span class="cm">{inl(c[1]) if ("`" in c[1] or "**" in c[1]) else c[1].strip()}</span><span class="ce">{inl(c[2]) if len(c) > 2 else ""}</span></div>'
                for c in cases) + "</div>"
        return h + "</div>"
    if kind == "video":
        f = {k.strip().lower(): v.strip() for k, v in (l.split(":", 1) for l in body.strip().splitlines() if ":" in l)}
        url = f.get("url", "")
        if not url.startswith("https://"): raise ValueError(f"video '{title}': url fehlt oder ist nicht https")
        meta = " · ".join(esc(x) for x in (f.get("kanal"), f.get("dauer") and f["dauer"] + " min") if x)
        hint = f'<p class="vhint">{inl(f["hinweis"])}</p>' if f.get("hinweis") else ""
        return (f'<div class="video"><a href="{esc(url)}" target="_blank" rel="noopener noreferrer">'
                f'<span class="play" aria-hidden="true"></span><span class="vt"><b>{esc(title)}</b><small>{meta} · YouTube</small></span>'
                f'<span class="ext" aria-hidden="true">↗</span></a>{hint}</div>')
    if kind == "aufgabe":
        q, _, a = body.partition("\n---\n")
        return f'<div class="task"><span class="lvl">{esc(title)}</span>{mdb(q)}<details><summary>Lösung</summary><div class="sol">{mdb(airy(a))}</div></details></div>'
    if kind == "zahlen":
        tiles = [l.split("|") for l in body.strip().split("\n") if l.strip()]
        return '<div class="zahlen">' + "".join(f'<div class="zahl {(t[2].strip() if len(t) > 2 else "")}"><b>{t[0].strip()}</b><small>{t[1].strip()}</small></div>' for t in tiles) + "</div>"
    if kind == "karten":
        rows = [(a.strip(), inl(a), inl(b)) for a, b in (l.split("::", 1) for l in body.strip().split("\n") if "::" in l)]
        KARTEN.extend(rows)
        return ('<div class="karten">' + "".join(f'<details class="karte"><summary>{q}</summary><div class="ka">{a}</div></details>' for _, q, a in rows)
                + '</div><p class="khint">Zuerst selbst beantworten, dann Karte aufklappen. '
                  '<a href="lernkarten.html">Im Lernmodus üben</a>: neue Karten lernen und in wachsenden Abständen wiederholen.</p>')
    if kind == "lerngeruest": return lerngeruest(title or "Kann ich das?", body)
    if kind == "quiz": return quiz(title or "Prüfungstraining", body)
    if kind == "probe":
        # Prüfungsmodus: Zeit, Abgeben, Auswertung über alle Quiz-Blöcke dieses Themas (app.js)
        tt = (title or "90").split(); mins = int(tt[0]); grenze = int(tt[1]) if len(tt) > 1 else 55
        return (f'<div class="pp" data-pp data-min="{mins}" data-grenze="{grenze}"><div class="pp-zeit"><small>Zeit</small><b class="pp-uhr">{mins}:00</b></div>'
                f'<div class="pp-txt">{mdb(body.strip()) if body.strip() else ""}</div>'
                '<div class="pp-btns"><button type="button" class="btn pp-start">Prüfung starten</button>'
                '<button type="button" class="btn pp-ab" hidden>Abgeben und auswerten</button>'
                '<button type="button" class="pp-neu" hidden>Neu beginnen</button></div><div class="pp-erg" hidden></div></div>')
    if kind == "begriffe":
        rows = [l.split("::", 1) for l in body.strip().split("\n") if "::" in l]
        return '<dl class="begriffe">' + "".join(f"<dt>{inl(a)}</dt><dd>{inl(b)}</dd>" for a, b in rows) + "</dl>"
    bt = f'<div class="bt">{esc(title)}</div>' if title else ""
    return f'<div class="box {kind}">{bt}{mdb(airy(body) if kind in ("warum", "merke", "falle", "hook") else body)}</div>'

QTXT = {}
def kurztext(t, n=110):
    """Kurzer Klartext einer Frage für Listen (Rangliste: schwierigste Aufgaben): Markdown und TeX grob entfernen."""
    t = re.sub(r"@@M(\d+)@@", lambda m: "$" + MATH[int(m.group(1))][0] + "$", t)
    t = re.sub(r"\[\[(.+?)\]\]", "___", t)
    t = re.sub(r"\$+([^$]*)\$+", lambda m: re.sub(r"\\(?:frac|dfrac)\{([^{}]*)\}\{([^{}]*)\}", r"\1/\2", m.group(1)), t)
    t = re.sub(r"\\(left|right|,|;|!|quad|qquad)", " ", t)
    t = t.replace("\\cdot", "·").replace("\\times", "×").replace("\\infty", "∞").replace("\\pi", "π").replace("\\le", "≤").replace("\\ge", "≥").replace("\\neq", "≠").replace("\\approx", "≈").replace("\\dot{x}", "ẋ").replace("\\sqrt", "√")
    t = re.sub(r"\\[a-zA-Z]+", "", t).replace("{", "").replace("}", "").replace("**", "").replace("`", "")
    t = re.sub(r"\s+", " ", t).strip()
    return t if len(t) <= n else t[:n - 1].rsplit(" ", 1)[0] + " …"

def q_bloecke(doc):
    """Alle Fragen (<div class="q" …>…</div>) einer fertigen Seite mit ihrer ID, Divs werden ausbalanciert."""
    res = []
    for m in re.finditer(r'<div class="q" data-q="([^"]+)"', doc):
        i, tiefe = m.start(), 0
        for t in re.finditer(r"<div\b|</div>", doc[i:]):
            tiefe += 1 if t.group(0) == "<div" else -1
            if tiefe == 0: res.append((m.group(1), doc[i:i + t.end()])); break
    return res

def sammle(mod, wk, doc, toc):
    """Pro Woche: Themen mit ihren Fragen (für Nacharbeiten, Auffrischen und den Lernplan) und das HTML jeder Frage."""
    wk["qhtml"] = dict(q_bloecke(doc)); wk["themen"] = []
    for sec in doc.split('<section class="topic">')[1:]:
        m = re.search(r'<div class="stat" data-id="([^"]+)"', sec)
        if not m: continue
        sid = m.group(1); a = sid.split("/")[-1]; t = next((tt for aa, tt, ss in toc if ss == sid), a)
        wk["themen"].append({"id": sid, "t": t, "a": a, "q": re.findall(r'<div class="q" data-q="([^"]+)"', sec)})

def slug(t):
    t = unicodedata.normalize("NFKD", t.replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:40]

# ---------- Module ----------
def load_modules():
    mods = []
    for d in sorted((Q / "module").iterdir()):
        if not (d / "modul.txt").exists(): continue
        head, _, weeks = (d / "modul.txt").read_text(encoding="utf-8").partition("\n---\n")
        meta = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in head.splitlines() if ":" in l)}
        wl = []
        for l in weeks.splitlines():
            if "|" in l and not l.startswith("#"):
                w, t = (x.strip() for x in l.split("|", 1))
                wl.append({"id": w, "titel": t, "file": d / f"{w}.md", "topics": []})
        mods.append({"id": d.name, "dir": d, "weeks": wl, **meta,
                     "karten": any(w["file"].exists() and "\n::: karten" in w["file"].read_text(encoding="utf-8") for w in wl)})
    # Reihenfolge auf dem Board: modul.txt `reihenfolge:` (Zahl), danach Ordnername
    return sorted(mods, key=lambda m: (float(m.get("reihenfolge") or 99), m["id"]))

def page(r, title, mod, topnav, side, main, back="", bodyclass=""):
    tpl = (Q / "seite.html").read_text(encoding="utf-8")
    a = Q / "assets"
    katex = (a / "katex.css").read_text() if "katex" in main else ""
    ico = lambda n: "data:image/png;base64," + base64.b64encode((a / n).read_bytes()).decode()
    rep = {"{{CSS}}": katex + (Q / "app.css").read_text(encoding="utf-8"), "{{JS}}": (Q / "app.js").read_text(encoding="utf-8") + "\n" + (Q / "sync.js").read_text(encoding="utf-8") + "\n" + (Q / "rangliste.js").read_text(encoding="utf-8") + "\n" + (Q / "lernen.js").read_text(encoding="utf-8") + ("\n" + (Q / "stand.js").read_text(encoding="utf-8") if bodyclass == "board" else ""),
           "{{ICON32}}": ico("icon-32.png"), "{{ICON}}": ico("icon-96.png"), "{{R}}": r, "{{PAGETITLE}}": esc(title), "{{MOD}}": mod.get("farbe", "#e59ad6"), "{{MOD2}}": mod.get("farbe2", "#c4a8f0"),
           "{{TOPNAV}}": topnav, "{{THEME}}": (f"<style>@media screen{{:root{{{mod['theme']}}}}}</style>" if mod.get("theme") else "") + (f"<style>@media print{{:root{{{mod['druck']}}}}}</style>" if mod.get("druck") else ""), "{{SIDE}}": side, "{{MAIN}}": main, "{{BACK}}": back, "{{BODYCLASS}}": bodyclass}
    for k, v in rep.items(): tpl = tpl.replace(k, v)
    return tpl

def wcls(mod, w, on=False):
    """Klasse für Wochen-Links: on (aktuell) und wichtig (laut modul.txt wichtig: SW04 SW13 …)."""
    c = (["on"] if on else []) + (["wichtig"] if w["id"] in mod.get("wichtig", "").split() else [])
    return (f' class="{" ".join(c)}"' if c else "") + wtitle(mod, w)

def wtitle(mod, w):
    return ' title="Prüfungsrelevant: eines der 5 wichtigsten Themen"' if w["id"] in mod.get("wichtig", "").split() else ""

def build_week(mod, wk, pdf):
    global MATH, NS, ACC, FIG, KARTEN, CUR, LG_HINT, LG_TAG, QL
    MATH, NS, ACC, KARTEN, QL = [], {"plt": plt}, mod.get("farbe"), [], []
    CUR = f"{mod['id']}/{wk['id']}"
    LG_TAG = mod.get("lerngeruest_tag", "Lerngerüst")
    LG_HINT = mod.get("lerngeruest_hinweis", "Diese Fragen stehen so im offiziellen Lerngerüst. Hake ab, was du ohne Unterlagen erklären kannst.")
    FIG = dict(kv.split("=", 1) for kv in mod.get("grafik", "").split())
    meta, _, body = wk["file"].read_text(encoding="utf-8").partition("\n---\n")
    meta = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in meta.splitlines() if ":" in l)}
    # ::: repetition: 6 Aufgaben im Prüfungsformat pro Woche. Erscheinen nicht auf der Wochenseite, nur unter Nacharbeiten (Auffrischen).
    reps = []
    body = re.sub(r"^::: repetition[ \t]*(.*?)\n(.*?)\n:::[ \t]*$", lambda m: reps.append(m.group(2)) or "", body, flags=re.S | re.M)
    wk["rep"] = q_bloecke(quiz(f"Repetition {wk['id']}", "\n".join(reps))) if reps else []
    blocks = []
    def grab(m):
        blocks.append((m.group(1), (m.group(2) or "").strip(), m.group(3))); return f"\n\n@@B{len(blocks)-1}@@\n\n"
    body = re.sub(r"^::: (\w+)[ \t]*(.*?)\n(.*?)\n:::[ \t]*$", grab, body, flags=re.S | re.M)
    parts, toc = [], []
    for n, chunk in enumerate(re.split(r"^# ", "\n" + body, flags=re.M)):
        if not chunk.strip(): continue
        head, _, rest = chunk.partition("\n") if n else ("", "", chunk)
        seg = md(protect_math(rest))
        seg = re.sub(r"<p>@@B(\d+)@@</p>", lambda m: "@@X%s@@" % m.group(1), seg)
        seg = seg.replace("<table>", '<div class="tbl"><table>').replace("</table>", "</table></div>")
        hh = ""
        if head.strip():
            m = re.search(r"\{#([\w-]+)\}\s*$", head)
            name = re.sub(r"\{#[\w-]+\}\s*$", "", head).strip()
            tid = m.group(1) if m else slug(name)
            sid = f"{mod['id']}/{wk['id']}/{tid}"
            toc.append((tid, name, sid))
            hh = f'<div class="lab">Thema {len(toc)}</div><h2 id="{tid}">{esc(name)}</h2><div class="stat" data-id="{sid}"></div>'
        parts.append(f'<section class="topic">{hh}{seg}</section>')
    wk["topics"] = toc
    doc = "\n".join(parts)
    def put(m):
        i = int(m.group(1)); k, t, b = blocks[i]
        same = i > 0 and m.string[:m.start()].rstrip().endswith(f"@@X{i-1}@@") and blocks[i-1][0] == k
        return ("" if same else f'<div class="lab">{LABEL.get(k, "")}</div>') + block(k, t, b)
    doc = re.sub(r"@@X(\d+)@@", put, doc)
    rendered = render_math()
    doc = re.sub(r"@@M(\d+)@@", lambda m: rendered[int(m.group(1))], doc)
    fill = lambda t: re.sub(r"@@M(\d+)@@", lambda m: rendered[int(m.group(1))], t)
    sammle(mod, wk, doc, toc)
    wk["karten"] = [{"id": f"{mod['id']}/{wk['id']}/" + hashlib.sha1(raw.encode()).hexdigest()[:10], "w": wk["id"], "q": fill(q), "a": fill(a)}
                    for raw, q, a in KARTEN]
    titel = meta.get("titel", wk["id"])
    side = (f'<div class="wk">{wk["id"]}</div><h3>{esc(titel)}</h3><ol>'
            + "".join(f'<li><a href="#{a}"><b>{i+1}</b><span>{esc(t)}</span><i class="dot" data-id="{s}"></i></a></li>' for i, (a, t, s) in enumerate(toc))
            + '</ol><div class="legend"><span><i class="dot" data-s="1"></i>Noch nicht</span><span><i class="dot" data-s="2"></i>Teilweise</span>'
              '<span><i class="dot" data-s="3"></i>Sitzt</span></div>')
    mob = '<nav class="mob">' + "".join(f'<a href="#{a}">{i+1}. {esc(t)}</a>' for i, (a, t, s) in enumerate(toc)) + "</nav>"
    hero = (f'<section class="hero"><div class="wk">{wk["id"]} · {esc(mod.get("name", ""))}</div><h1>{esc(titel)}</h1>'
            f'<p>{esc(meta.get("untertitel", ""))}</p>{mob}</section>')
    weeks = "".join((f'<a href="{w["id"]}.html"{wcls(mod, w, w is wk)}>{w["id"]}</a>' if w["file"].exists() else f'<span>{w["id"]}</span>') for w in mod["weeks"])
    exam = kopf(mod)
    kbtn = '<a class="btn kbtn" href="lernkarten.html">Kurzfassung & Karten</a>' if mod.get("karten") else ""
    topnav = f'<a class="modname" href="../index.html#{mod['id']}" title="Zur Modulübersicht">{esc(mod.get("name", ""))}</a><nav class="weeks">{weeks}</nav>{exam}{kbtn}{fb_btn(mod)}<button class="btn pdf" title="Als PDF speichern oder drucken">PDF</button>'
    dest = OUT / mod["id"]; dest.mkdir(parents=True, exist_ok=True)
    f = dest / f"{wk['id']}.html"
    f.write_text(page("../", f"{wk['id']} {titel}", mod, topnav, side, hero + doc + fb_drawer(mod, wk["id"]), back=f"#{mod['id']}"), encoding="utf-8")
    print("HTML:", f.relative_to(ROOT))
    if pdf:
        js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();"
              "await p.goto(process.argv[1]);await p.emulateMedia({media:'print'});"
              "await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));"
              "await p.pdf({path:process.argv[2],format:'A4',printBackground:true,margin:{top:'16mm',bottom:'16mm',left:'14mm',right:'14mm'}});await b.close()})()")
        pp = dest / f"{wk['id']}_Lernskript.pdf"
        subprocess.run(["node", "-e", js, f.as_uri(), str(pp)], check=True)
        print("PDF: ", pp.relative_to(ROOT))

def render_kurz(mod, wk):
    """Kurzfassung einer Woche (SWxx.kurz.md): Abschnitte mit ## werden zu kompakten Karten im Stil der PDF-Zusammenfassungen."""
    global MATH
    f = wk["file"].with_name(wk["id"] + ".kurz.md")
    if not f.exists(): return
    MATH = []
    meta, _, body = f.read_text(encoding="utf-8").partition("\n---\n")
    meta = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in meta.splitlines() if ":" in l)}
    blocks = []
    def grab(m):
        blocks.append((m.group(1), (m.group(2) or "").strip(), m.group(3))); return f"\n\n@@B{len(blocks)-1}@@\n\n"
    body = re.sub(r"^::: (\w+)[ \t]*(.*?)\n(.*?)\n:::[ \t]*$", grab, body, flags=re.S | re.M)
    cards = []
    for chunk in re.split(r"^## ", "\n" + body, flags=re.M):
        head, _, rest = chunk.partition("\n")
        if not head.strip(): continue
        seg = md(protect_math(rest)).replace("<table>", '<div class="tbl"><table>').replace("</table>", "</table></div>")
        seg = re.sub(r"<p>@@B(\d+)@@</p>", lambda m: block(*blocks[int(m.group(1))]), seg)
        cards.append(f'<article class="ks"><div class="ksh"><b>{len(cards) + 1}</b><h3>{esc(head.strip())}</h3></div>{seg}</article>')
    html = "".join(cards)
    if MATH:
        rendered = render_math(); html = re.sub(r"@@M(\d+)@@", lambda m: rendered[int(m.group(1))], html)
    wk["kurz"], wk["kern"] = html, meta.get("kern", "")

# ---------- Formelblatt pro Modul (formelblatt.md): eigene Seite + Popup auf jeder Seite des Moduls ----------
def render_fb(mod):
    """Abschnitte '# Titel {#id}', darunter optional 'sw: SW03 SW06', dann Blöcke wie in den Wochen."""
    global MATH
    f = mod["dir"] / "formelblatt.md"
    if not f.exists(): return
    MATH = []
    meta, _, body = f.read_text(encoding="utf-8").partition("\n---\n")
    meta = {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in meta.splitlines() if ":" in l)}
    blocks = []
    def grab(m):
        blocks.append((m.group(1), (m.group(2) or "").strip(), m.group(3))); return f"\n\n@@B{len(blocks)-1}@@\n\n"
    def split_qquad(m):   # $$A \qquad B$$ -> zwei Formeln, die auf schmalen Bildschirmen untereinander rutschen
        t, parts, depth, cur, i = m.group(1), [], 0, "", 0
        while i < len(t):
            if t[i] == "{": depth += 1
            elif t[i] == "}": depth -= 1
            if depth == 0 and t.startswith("\\qquad", i) and not t[i + 6:i + 7].isalpha():
                parts.append(cur); cur = ""; i += 6; continue
            cur += t[i]; i += 1
        parts.append(cur)
        return " ".join(f"$${q.strip()}$$" for q in parts if q.strip()) + "\n"   # eigener Absatz, Text darunter fliesst nicht mit
    body = re.sub(r"\$\$(.+?)\$\$", split_qquad, body, flags=re.S)
    body = re.sub(r"^::: (\w+)[ \t]*(.*?)\n(.*?)\n:::[ \t]*$", grab, body, flags=re.S | re.M)
    secs, toc = [], []
    for chunk in re.split(r"^# ", "\n" + body, flags=re.M):
        head, _, rest = chunk.partition("\n")
        if not head.strip(): continue
        m = re.search(r"\{#([\w-]+)\}\s*$", head)
        name = re.sub(r"\{#[\w-]+\}\s*$", "", head).strip()
        sid = m.group(1) if m else slug(name)
        sw = ""
        mm = re.match(r"\s*sw:(.*)\n", rest)
        if mm: sw, rest = mm.group(1).split(), rest[mm.end():]
        seg = md(protect_math(rest)).replace("<table>", '<div class="tbl"><table>').replace("</table>", "</table></div>")
        seg = re.sub(r"<p>@@B(\d+)@@</p>", lambda m: block(*blocks[int(m.group(1))]), seg)
        tags = "".join(f"<i>{esc(w)}</i>" for w in sw)
        secs.append(f'<section class="fbs" data-fb="{sid}" data-sw="{" ".join(sw)}"><h2><span>{esc(name)}</span><small class="fbtags">{tags}</small></h2>{seg}</section>')
        toc.append((sid, name, sw))
    html = "".join(secs)
    if MATH:
        rendered = render_math(); html = re.sub(r"@@M(\d+)@@", lambda m: rendered[int(m.group(1))], html)
    mod["fb"] = {"html": html, "toc": toc, "titel": meta.get("titel", "Formelblatt"), "untertitel": meta.get("untertitel", ""), "suche": meta.get("suche", "")}

def fb_btn(mod):
    return '<button class="btn fbbtn" type="button" data-fbauf title="Formelblatt öffnen (Taste F)">Formelblatt</button>' if mod.get("fb") else ""

def fb_drawer(mod, wid=""):
    fb = mod.get("fb")
    if not fb: return ""
    chips = "".join(f'<button type="button" data-fbgo="{sid}">{esc(n)}</button>' for sid, n, _ in fb["toc"])
    return (f'<div class="fb" id="fb" data-wk="{wid}" hidden><div class="fb-bg" data-fbzu></div>'
            f'<aside class="fb-p" role="dialog" aria-modal="true" aria-label="{esc(fb["titel"])}">'
            f'<header class="fb-h"><b>{esc(fb["titel"])}</b><a class="fb-ganz" href="formelblatt.html" target="_blank" rel="noopener">Ganze Seite ↗</a>'
            f'<button class="fb-x" type="button" data-fbzu aria-label="Schliessen">×</button>'
            f'<input class="fb-q" type="search" placeholder="{esc(fb.get("suche") or "Suchen, z. B. Kettenregel, Barwert, Newton")}" aria-label="Formelblatt durchsuchen">'
            f'<nav class="fb-nav">{chips}</nav></header>'
            f'<div class="fb-c">{fb["html"]}<p class="fb-leer" hidden>Nichts gefunden. Anderes Stichwort probieren.</p></div></aside></div>')

def build_fb_page(mod):
    fb = mod.get("fb")
    if not fb: return
    weeks = "".join((f'<a href="{w["id"]}.html"{wcls(mod, w)}>{w["id"]}</a>' if w["file"].exists() else f'<span>{w["id"]}</span>') for w in mod["weeks"])
    exam = kopf(mod)
    topnav = f'<a class="modname" href="../index.html#{mod['id']}" title="Zur Modulübersicht">{esc(mod.get("name", ""))}</a><nav class="weeks">{weeks}</nav>{exam}<button class="btn pdf" title="Als PDF speichern oder drucken">PDF</button>'
    side = (f'<div class="wk">Nachschlagen</div><h3>{esc(fb["titel"])}</h3><ol>'
            + "".join(f'<li><a href="#{sid}"><b>{i+1}</b><span>{esc(n)}</span></a></li>' for i, (sid, n, _) in enumerate(fb["toc"])) + "</ol>")
    mob = '<nav class="mob">' + "".join(f'<a href="#{sid}">{i+1}. {esc(n)}</a>' for i, (sid, n, _) in enumerate(fb["toc"])) + "</nav>"
    body = re.sub(r'<section class="fbs" data-fb="([\w-]+)"', r'<section class="fbs" id="\1" data-fb="\1"', fb["html"])
    main = (f'<section class="hero"><div class="wk">{esc(mod.get("name", ""))}</div><h1>{esc(fb["titel"])}</h1><p>{esc(fb["untertitel"])}</p>'
            f'<p class="fbtipp">Tipp: Auf jeder Seite dieses Moduls öffnet der Knopf <b>Formelblatt</b> oben (oder die Taste <b>F</b>) dieses Blatt als Fenster, ohne die Seite zu verlassen.</p>{mob}</section>'
            f'<div class="fbpage">{body}</div>')
    f = OUT / mod["id"] / "formelblatt.html"
    f.write_text(page("../", f"{fb['titel']}", mod, topnav, side, main, back=f"#{mod['id']}", bodyclass="fbseite"), encoding="utf-8")
    print("HTML:", f.relative_to(ROOT))

def fb_board(m):
    if not m.get("fb"): return ""
    return (f'<div class="ktrain"><a class="btn kgo" href="{m["id"]}/formelblatt.html">Formelblatt</a>'
            f'<span class="kstat">{len(m["fb"]["toc"])} Themen, alle Formeln aus dem Modul zum Nachschlagen</span></div>')

def ktrain(m):
    ids = [k["id"] for w in m["weeks"] for k in w.get("karten", [])]
    if not ids: return ""
    return (f'<div class="ktrain"><a class="btn kgo" href="{m["id"]}/lernkarten.html">Kurzfassung und Lernkarten</a>'
            f'<span class="kstat" data-kids="{",".join(ids)}"></span></div>')

def build_trainer(mod):
    """Lernkarten-Trainer pro Modul: alle ::: karten-Blöcke, Wiederholung in wachsenden Abständen (karten.js)."""
    cards = [k for w in mod["weeks"] for k in w.get("karten", [])]
    if not cards: return
    weeks = [{"id": w["id"], "titel": w["titel"]} for w in mod["weeks"] if w.get("karten")]
    data = json.dumps({"mod": mod["id"], "exam": mod.get("pruefung", ""), "weeks": weeks, "cards": cards}, ensure_ascii=False).replace("</", "<\\/")
    wnav = "".join((f'<a href="{w["id"]}.html"{wcls(mod, w)}>{w["id"]}</a>' if w["file"].exists() else f'<span>{w["id"]}</span>') for w in mod["weeks"])
    exam = kopf(mod)
    topnav = f'<a class="modname" href="../index.html#{mod['id']}" title="Zur Modulübersicht">{esc(mod.get("name", ""))}</a><nav class="weeks">{wnav}</nav>{exam}<a class="btn kbtn on" href="lernkarten.html">Kurzfassung & Karten</a>{fb_btn(mod)}<button class="btn pdf" title="Als PDF speichern oder drucken">PDF</button>'
    side = ('<div class="wk">Kurzfassung und Lernkarten</div><h3>Was willst du lernen?</h3>'
            '<ol><li><a href="#kurz"><b>1</b><span>Theorie kompakt</span></a></li><li><a href="#karten"><b>2</b><span>Lernkarten</span></a></li></ol>'
            '<div class="kt-sideh">Wochen</div><div id="kt-weeks" class="kt-weeks"></div>'
            '<div class="kt-sidebtns"><button class="btn" id="kt-all" type="button">Alle</button><button class="btn" id="kt-none" type="button">Keine</button></div>'
            '<div class="legend"><span><i class="dot kt-neu"></i>Neu</span><span><i class="dot" data-s="2"></i>Fällig</span>'
            '<span><i class="dot kt-lern"></i>In Wiederholung</span><span><i class="dot" data-s="3"></i>Sitzt</span></div>')
    kurz = "".join(f'<section class="kurz" data-w="{w["id"]}"><div class="kurzkopf"><small>{w["id"]}</small><h2>{esc(w["titel"])}</h2>'
                   + (f'<p class="kern">{inl(w["kern"])}</p>' if w.get("kern") else "") + f'<div class="kgrid">{w["kurz"]}</div></section>'
                   for w in mod["weeks"] if w.get("kurz"))
    main = (f'<section class="hero"><div class="wk">{esc(mod.get("name", ""))}</div><h1>Kurzfassung und Lernkarten</h1>'
            '<p>Oben die Theorie kompakt zum Nachschlagen, unten die Lernkarten. Neue Karten lernst du, bis sie sitzen. '
            'Danach kommen sie in wachsenden Abständen wieder: nach 1, 3, 7, 14 Tagen und so weiter.</p><div class="mob" id="kt-mob"></div></section>'
            + (f'<div id="kurz" class="kurzwrap"><div class="lab">Theorie kompakt</div>{kurz}<p class="kt-leer" id="kt-leer" hidden>Wähle mindestens eine Woche aus.</p></div>' if kurz else "")
            + '<div id="karten" class="kartenwrap"><div class="lab">Lernkarten</div>' + (Q / "karten.html").read_text(encoding="utf-8") + '</div>'
            + fb_drawer(mod) + f'<script type="application/json" id="kdata">{data}</script><script>{(Q / "karten.js").read_text(encoding="utf-8")}</script>')
    f = OUT / mod["id"] / "lernkarten.html"
    f.write_text(page("../", f"Lernkarten {mod.get('name', '')}", mod, topnav, side, main, back=f"#{mod['id']}", bodyclass="trainer"), encoding="utf-8")
    print("HTML:", f.relative_to(ROOT))

# Modul-Icons (Strichgrafik, Farbe über currentColor), statt der Kürzel in Seitenleiste, Heute dran und Rangliste
ICONS = {
    "statistik": '<path d="M4 20h16"/><path d="M6.5 20v-6M12 20V5M17.5 20v-9"/>',
    "mathe": '<path d="M17.5 5H6.5l6 7-6 7h11"/>',
    "erp": '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    "dm": '<circle cx="12" cy="5" r="2.3"/><circle cx="5" cy="18" r="2.3"/><circle cx="19" cy="18" r="2.3"/><path d="M10.9 7l-4.8 9M13.1 7l4.8 9M7.3 18h9.4"/>',
    "coneba": '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
}
def ikon(m):
    d = ICONS.get(m["id"])
    return (f'<svg class="mico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
            if d else esc(m.get("kurz", m["id"][:2]).upper()))

def kopf(mod, on=False):
    """Rechts oben: Prüfungsdatum, Tage bis zur Prüfung und darunter dezent der Link zu Nacharbeiten (mit Zahl offener Fragen)."""
    if not mod.get("pruefung"): return nbtn(on)
    kurz = mod.get("pruefung_kurz", mod.get("pruefung_text", ""))
    return (f'<div class="exam-mini" data-exam="{mod["pruefung"]}"><small>Prüfung {esc(kurz)}</small><b class="cd">…</b>'
            f'<a class="nlink{" on" if on else ""}" href="nacharbeiten.html" title="Fehlerstapel und Auffrischen"><span>↻ Nacharbeiten</span><span class="nzahl" data-nzahl hidden></span></a></div>')

def nbtn(on=False):
    return f'<a class="btn nbtn{" on" if on else ""}" href="nacharbeiten.html" title="Fehlerstapel und Auffrischen">Nacharbeiten<span class="nzahl" data-nzahl hidden></span></a>'

def plan(mod):
    """Themen eines Moduls in Lernreihenfolge, mit den Fragen-IDs (Lernplan, Nacharbeiten). p = Probeprüfung (zählt nicht als neues Thema)."""
    return [{"id": t["id"], "t": t["t"], "u": f'{w["id"]}.html#{t["a"]}', "w": w["id"], "q": t["q"], **({"p": 1} if w["id"].lower().startswith("probe") else {})}
            for w in mod["weeks"] if w.get("themen") for t in w["themen"]]

def wochen(mod):
    """Wochen eines Moduls fürs Auffrischen: Themen-IDs und die Repetitionsaufgaben (::: repetition). Probeprüfung ausgenommen."""
    return [{"id": f'{mod["id"]}/{w["id"]}', "w": w["id"], "t": w["titel"], "u": f'{w["id"]}.html', "themen": [t["id"] for t in w["themen"]],
             "rep": [q for q, _ in w.get("rep", [])]} for w in mod["weeks"] if w.get("themen") and not w["id"].lower().startswith("probe")]

def build_nach(mod):
    """Nacharbeiten pro Modul: Fehlerstapel und Auffrischen. Alle Fragen des Moduls liegen versteckt auf der Seite, nach.js zeigt jeweils eine Runde.
    Jede Frage steht in ihrem Thema (section.topic mit .stat), damit der Status wie auf den Wochenseiten mitläuft."""
    themen = plan(mod)
    if not any(t["q"] for t in themen): return
    qh = {k: v for w in mod["weeks"] for k, v in w.get("qhtml", {}).items()}
    pool = "".join(f'<section class="topic na-t" data-t="{t["id"]}"><div class="stat" data-id="{t["id"]}" hidden></div>'
                   + "".join(f'<div class="na-w" data-q="{q}" hidden><div class="na-herk"><a href="{t["u"]}">{esc(t["w"])} · {esc(t["t"])}</a></div>{qh[q]}</div>' for q in t["q"] if q in qh)
                   + "</section>" for t in themen if t["q"])
    pool += "".join(f'<section class="topic na-t na-rep" data-w="{mod["id"]}/{w["id"]}">'
                    + "".join(f'<div class="na-w" data-q="{q}" hidden><div class="na-herk"><a href="{w["id"]}.html">{esc(w["id"])} · Repetition</a></div>{h}</div>' for q, h in w["rep"])
                    + "</section>" for w in mod["weeks"] if w.get("rep"))
    data = json.dumps({"mod": mod["id"], "name": mod.get("name", ""), "exam": mod.get("pruefung", ""), "themen": themen, "wochen": wochen(mod)}, ensure_ascii=False).replace("</", "<\\/")
    wnav = "".join((f'<a href="{w["id"]}.html"{wcls(mod, w)}>{w["id"]}</a>' if w["file"].exists() else f'<span>{w["id"]}</span>') for w in mod["weeks"])
    exam = kopf(mod, True)
    kbtn = '<a class="btn kbtn" href="lernkarten.html">Kurzfassung & Karten</a>' if mod.get("karten") else ""
    topnav = f'<a class="modname" href="../index.html#{mod['id']}" title="Zur Modulübersicht">{esc(mod.get("name", ""))}</a><nav class="weeks">{wnav}</nav>{exam}{kbtn}{fb_btn(mod)}'
    side = ('<div class="wk">Nacharbeiten</div><h3>Fehler und Auffrischen</h3>'
            '<ol><li><a href="#na-start"><b>1</b><span>Übersicht</span></a></li><li><a href="#na-runde"><b>2</b><span>Aktuelle Runde</span></a></li></ol>'
            '<div class="na-sidehilfe"><p><b>Fehlerstapel:</b> Jede falsch gelöste Frage und jede mit „Lösung zeigen“ landet hier. '
            'Sie verschwindet, sobald du sie an einem <b>späteren Tag</b> richtig löst.</p>'
            '<p><b>Auffrischen (Repetition):</b> Sitzen alle Themen einer Woche, kommt die Woche nach 3, 7 und 15 Tagen zurück: eine Runde mit höchstens 5 Repetitionsaufgaben im Prüfungsformat. '
            'Mindestens 60 % richtig, und die Woche gilt als aufgefrischt. Nach der dritten Runde ist sie gefestigt.</p>'
            '<p>Ignorieren kostet nichts. Du verlierst keine Punkte, wenn du ein paar Tage nicht wiederholst.</p></div>')
    main = (f'<section class="hero"><div class="wk">{esc(mod.get("name", ""))}</div><h1>Nacharbeiten</h1>'
            '<p>Hier holst du Fehler nach und frischst auf, was schon sitzt. Kurze Runden, damit Neues lernen die Hauptsache bleibt.</p></section>'
            '<div id="na-start" class="na-start"></div><div id="na-runde" class="na-runde" hidden></div>'
            f'<div class="na-pool quiz" id="na-pool"><div class="quizh" hidden><span></span><span data-quizn></span></div>{pool}</div>'
            + fb_drawer(mod) + f'<script type="application/json" id="na-data">{data}</script><script>{(Q / "nach.js").read_text(encoding="utf-8")}</script>')
    f = OUT / mod["id"] / "nacharbeiten.html"
    f.write_text(page("../", f"Nacharbeiten {mod.get('name', '')}", mod, topnav, side, main, back=f"#{mod['id']}", bodyclass="nach"), encoding="utf-8")
    print("HTML:", f.relative_to(ROOT))

def build_board(mods):
    side = '<div class="wk">Module</div><h3>Deine Lernskripte</h3><ul class="mods">' + "".join(
        f'<li><a href="#{m["id"]}"><i style="background:{m.get("farbe")}">{ikon(m)}</i><span>{esc(m.get("name", m["id"]))}</span></a></li>' for m in mods)
    side += ('</ul><div class="io">'
             '<small>Ohne Anmeldung liegt dein Status nur in diesem Browser. Melde dich unten rechts mit deiner E-Mail an, dann ist er auf allen Geräten gleich.</small></div>')
    main = ""
    for m in mods:
        cards = ""
        for w in m["weeks"]:
            if w["file"].exists():
                ids = ",".join(s for a, t, s in w["topics"])
                rows = (f'<div class="wprog" data-ids="{ids}"><div class="prog"></div><small></small></div>'
                        + "".join(f'<div class="trow"><a href="{m["id"]}/{w["id"]}.html#{a}">{esc(t)}</a></div>' for a, t, s in w["topics"]))
                cards += f'<article class="wcard{" wichtig" if w["id"] in m.get("wichtig", "").split() else ""}"{wtitle(m, w)}><header><div><small>{w["id"]}</small><h3>{esc(w["titel"])}</h3></div><a href="{m["id"]}/{w["id"]}.html">Öffnen</a></header>{rows}</article>'
            else:
                cards += f'<article class="wcard off"><header><div><small>{w["id"]}</small><h3>{esc(w["titel"])}</h3></div><span>folgt</span></header></article>'
        exam = (f'<div class="exam-big" data-exam="{m["pruefung"]}"><div class="cdbox"><b class="cdnum">…</b><span class="cdunit">Tage</span></div>'
                f'<div><small>bis zur Prüfung</small><strong>{esc(m.get("pruefung_text", ""))}</strong></div>'
                f'</div>' if m.get("pruefung") else "")
        if any(t["q"] for t in plan(m)):  # ohne Fragen baut build_nach keine Seite, der Link ginge ins Leere
            exam += (f'<div class="na-box" data-namod="{m["id"]}"><a class="na-kopf" href="{m["id"]}/nacharbeiten.html"><b>↻ Nacharbeiten</b><span>öffnen →</span></a>'
                     f'<a class="na-z" href="{m["id"]}/nacharbeiten.html?runde=fehler" data-na="f"><i>✗</i><span>Fehler<small>falsch gelöste Fragen</small></span><b>0</b></a>'
                     f'<a class="na-z" href="{m["id"]}/nacharbeiten.html" data-na="a"><i>◷</i><span>Auffrischen / Repetition<small>Repetitionsaufgaben zu Wochen, die sitzen</small></span><b>0</b></a></div>')
        main += (f'<section class="modsec" id="{m["id"]}" style="--mod:{m.get("farbe")}"><section class="hero">{exam}<div class="wk">Modul</div><h1>{esc(m.get("name", m["id"]))}</h1>'
                 f'<p>Markiere bei jedem Thema, wie gut du es kannst. So siehst du sofort, wo du noch üben musst.</p>'
                 + (f'<p class="pinfo">{inl(m["pruefung_info"])}</p>' if m.get("pruefung_info") else "")
                 + (f'<p class="pinfo schnell">{inl(m["schnellweg"])}</p>' if m.get("schnellweg") else "") +
                 f'<div data-prog="{m["id"]}"><div class="prog big"></div><div class="progtxt"></div></div>{ktrain(m)}{fb_board(m)}</section>'
                 f'<div class="wgrid">{cards}</div></section>')
    # Board: Thema des gewählten Moduls (app.js setzt body[data-mod])
    main += "".join(f'<style>@media screen{{body[data-mod="{m["id"]}"]{{--mod:{m.get("farbe")};--mod2:{m.get("farbe2", m.get("farbe"))};{m["theme"]}}}}}</style>'
                    for m in mods if m.get("theme"))
    main = ('<section class="heute" id="heute" aria-label="Heute dran"></section>' + main
            + '<section class="rl-seite" id="lernstand" hidden><section class="hero"><div class="wk">Alle Module</div><h1>Lernstand</h1><p>Wo du stehst, wie viele Tage noch bleiben und was du dafür täglich schaffen musst.</p></section><div id="st-inhalt" class="st-inhalt"></div></section><section class="rl-seite" id="rangliste" hidden><section class="hero"><div class="wk">Alle Module</div><h1>Rangliste</h1>'
              '<p>Die Wochenliga startet jeden Montag neu. Punkte gibt es nur für Lernen in dieser Woche, so hat jede und jeder jeden Montag eine neue Chance.</p></section>'
              '<div id="rl-inhalt" class="rl-inhalt"><div class="lb-leer">Lädt …</div></div></section>')
    nav = '<nav class="weeks bnav"><a href="#" data-b="uebersicht" class="on">Übersicht</a><a href="#lernstand" data-b="lernstand">📊 Lernstand</a><a href="#rangliste" data-b="rangliste">🏆 Rangliste</a></nav>'
    (OUT / "index.html").write_text(page("", "Lern-Board", {}, nav, side, main, bodyclass="board"), encoding="utf-8")
    print("HTML: docs/index.html")

def assets():
    a = Q / "assets"; a.mkdir(parents=True, exist_ok=True)
    if (a / "katex.css").exists() and not KATEX_DIR.exists(): return
    css = (KATEX_DIR / "dist" / "katex.min.css").read_text()
    def font(m):
        p = KATEX_DIR / "dist" / m.group(1)
        return "url(data:font/woff2;base64,%s)" % base64.b64encode(p.read_bytes()).decode() if p.suffix == ".woff2" else "url()"
    css = re.sub(r"url\((fonts/[^)]+?\.(?:woff2|woff|ttf))\)", font, css)
    (a / "katex.css").write_text(re.sub(r",url\(\) format\(\"(woff|truetype)\"\)", "", css))

# ---------- Rangliste: Anzahl Themen pro Modul (für die Maximalpunkte), als docs/rangliste.json ----------
def katalog(mods):
    mods = [m for m in mods if plan(m)]  # Modul ohne Themen: noch nicht in Rangliste und „Heute dran“
    out = []
    for m in mods:
        n = 0
        for w in m["weeks"]:
            if not w["file"].exists(): continue
            body = w["file"].read_text(encoding="utf-8").partition("\n---\n")[2]
            body = re.sub(r"^::: (\w+)[ \t]*(.*?)\n(.*?)\n:::[ \t]*$", "", body, flags=re.S | re.M)
            n += sum(1 for i, c in enumerate(re.split(r"^# ", "\n" + body, flags=re.M)) if i and c.strip() and c.partition("\n")[0].strip())
        out.append({"id": m["id"], "name": m.get("name", m["id"]), "kurz": m.get("kurz", m["id"][:2]).upper(), "icon": ikon(m), "farbe": m.get("farbe", "#e59ad6"), "themen": n})
    (OUT / "rangliste.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    lp = {"module": [{"id": m["id"], "name": m.get("name", m["id"]), "kurz": m.get("kurz", m["id"][:2]).upper(), "icon": ikon(m), "farbe": m.get("farbe", "#e59ad6"),
                      "pruefung": m.get("pruefung", ""), "themen": plan(m), "wochen": wochen(m)} for m in mods],
          "fragen": {q: [QTXT.get(q, ""), f'{q.split("/")[0]}/{q.split("/")[1]}.html'] for m in mods for w in m["weeks"] for q in w.get("qhtml", {})}
                    | {q: [QTXT.get(q, ""), f'{m["id"]}/nacharbeiten.html'] for m in mods for w in m["weeks"] for q, _ in w.get("rep", [])}}
    (OUT / "lernplan.json").write_text(json.dumps(lp, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

if __name__ == "__main__":
    pdf = "--pdf" in sys.argv
    assets(); mods = load_modules()
    for m in mods:
        render_fb(m)
        for w in m["weeks"]:
            if w["file"].exists(): build_week(m, w, pdf); render_kurz(m, w)
        build_trainer(m); build_fb_page(m); build_nach(m)
    build_board(mods); katalog(mods)
