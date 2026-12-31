/* Gemeinsame Helfer für Lernplan, Wochenliga, Fehlerstapel und Auffrischen (window.LB).
   lernboard-woche-v1 = {Montag 'JJJJ-MM-TT': Punkte}  (Wochenliga)
   lernboard-wdh-v1   = {Wochen-ID 'modul/SWxx': {n: bestandene Auffrischungen 0..3, d: fällig am, g: 1 = gefestigt, u: zuletzt gestellte Fragen}}
   In lernboard-antwort-v1 pro Frage zusätzlich: e = erster Versuch falsch (1) oder richtig (0), f = Tag der ersten richtigen Lösung,
   st = seit diesem Tag auf dem Fehlerstapel. */
window.LB = (() => {
  const jl = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const js = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const tag = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const heute = () => tag(new Date());
  const plus = (t, n) => { const d = new Date(t + 'T12:00'); d.setDate(d.getDate() + n); return tag(d); };
  const tage = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const montag = (t = heute()) => { const d = new Date(t + 'T12:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return tag(d); };
  const WK = 'lernboard-woche-v1', WDH = 'lernboard-wdh-v1', ABST = [3, 7, 15];
  function punkte(n) {
    if (!n) return; const w = jl(WK), m = montag(); w[m] = (w[m] || 0) + n;
    Object.keys(w).sort().slice(0, -10).forEach(k => delete w[k]); js(WK, w);
    dispatchEvent(new CustomEvent('lb-punkte', { detail: n }));
  }
  /* Startpunkte: Bei Start der Wochenliga (Woche ab 07.12.2026) zählen alle bis dahin gesammelten Punkte, die Datenbank liefert sie (lb-startbonus) */
  const bonus = () => { try { const b = JSON.parse(localStorage.getItem('lb-startbonus') || 'null'); return b && b.w === montag() ? +b.p || 0 : 0; } catch (e) { return 0; } };
  const wochenpunkte = () => (jl(WK)[montag()] || 0) + bonus();
  /* Nächster Termin fürs Auffrischen: 3, 7, 15 Tage. In den letzten 14 Tagen vor der Prüfung höchstens 4 Tage, nie nach der Prüfung. */
  function termin(stufe, pruefung) {
    const h = heute(); let n = ABST[stufe] || 15; const ex = pruefung ? pruefung.slice(0, 10) : '';
    if (ex && tage(h, ex) <= 14) n = Math.min(n, 4);
    let d = plus(h, n); if (ex && d >= ex) d = tage(h, ex) > 1 ? plus(ex, -1) : null;
    return d;
  }
  function sitzt(id, ja, pruefung) {
    const w = jl(WDH);
    if (ja && !w[id]) { w[id] = { n: 0, d: termin(0, pruefung) }; js(WDH, w); }
    if (!ja && w[id] && !w[id].g) { delete w[id]; js(WDH, w); }
  }
  return { jl, js, heute, plus, tage, montag, punkte, wochenpunkte, termin, sitzt, ABST, WK, WDH };
})();

/* Lern-Board: Status pro Thema (lokal im Browser), Export/Import, Navigation */
{
const KEY = 'lernboard-status-v1';
const LABELS = {1: 'Noch nicht', 2: 'Teilweise', 3: 'Sitzt'};
let st = {};
try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { st = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

function paint() {
  document.querySelectorAll('.stat[data-id]').forEach(el => {
    el.querySelectorAll('button').forEach(b => b.classList.toggle('on', st[el.dataset.id] == b.dataset.v));
  });
  document.querySelectorAll('.dot[data-id]').forEach(d => { d.dataset.s = st[d.dataset.id] || ''; });
  const bar = ids => { const n = ids.length || 1, c = {0: 0, 1: 0, 2: 0, 3: 0}; ids.forEach(i => c[st[i] || 0]++);
    return [c, [3, 2, 1].map(v => `<span style="width:${c[v] / n * 100}%;background:var(--s${v})"></span>`).join('')]; };
  document.querySelectorAll('.wprog').forEach(w => {
    const ids = w.dataset.ids.split(',').filter(Boolean); const [c, h] = bar(ids);
    w.querySelector('.prog').innerHTML = h;
    w.querySelector('small').textContent = `${c[3]} von ${ids.length} Themen sitzen` + (c[2] ? `, ${c[2]} teilweise` : '');
  });
  document.querySelectorAll('[data-prog]').forEach(box => {
    const ids = [...document.querySelectorAll(`#${box.dataset.prog} .wprog`)].flatMap(w => w.dataset.ids.split(',').filter(Boolean));
    const [c, h] = bar(ids); box.querySelector('.prog').innerHTML = h;
    box.querySelector('.progtxt').innerHTML = [3, 2, 1].map(v => `<span><i class="dot" data-s="${v}"></i>${LABELS[v]}: ${c[v]}</span>`).join('') + `<span>Offen: ${c[0]}</span>`;
  });
}
document.querySelectorAll('.stat[data-id]').forEach(el => {
  const mini = el.classList.contains('mini');
  el.innerHTML = [1, 2, 3].map(v => `<button type="button" data-v="${v}" title="${LABELS[v]}" aria-label="${LABELS[v]}"><i></i><span>${LABELS[v]}</span></button>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const id = el.dataset.id;
    if (st[id] == b.dataset.v) delete st[id]; else st[id] = +b.dataset.v;
    save(); paint();
  });
});
paint();
addEventListener('storage', e => { if (e.key === KEY) { try { st = JSON.parse(e.newValue || '{}'); } catch (x) {} paint(); } });


/* Lernkarten auf dem Board: fällige und neue Karten pro Modul */
function karten() {
  let k = {}; try { k = JSON.parse(localStorage.getItem('lernboard-karten-v1') || '{}') || {}; } catch (e) {}
  const d = new Date(), heute = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  document.querySelectorAll('.kstat[data-kids]').forEach(el => {
    const ids = el.dataset.kids.split(',').filter(Boolean);
    const neu = ids.filter(i => !k[i]).length, due = ids.filter(i => k[i] && k[i].d <= heute).length;
    el.textContent = `${due} fällig · ${neu} neu · ${ids.length} Karten`;
  });
}
karten();

/* Modulwahl auf dem Board */
const mods = [...document.querySelectorAll('.modsec')];
if (mods.length) {
  const rl = document.getElementById('rangliste'), ls = document.getElementById('lernstand'), hd = document.getElementById('heute');
  const show = () => {
    const h = location.hash.slice(1), rang = h === 'rangliste' && !!rl, stand = h === 'lernstand' && !!ls, extra = rang || stand;
    let letzt = ''; try { letzt = sessionStorage.getItem('lb-modul') || ''; } catch (e) {}
    const cur = mods.find(m => m.id === h) || mods.find(m => m.id === letzt) || mods[0];
    if (!extra) try { sessionStorage.setItem('lb-modul', cur.id); } catch (e) {}
    mods.forEach(m => m.hidden = extra || m !== cur);
    if (rl) rl.hidden = !rang; if (ls) ls.hidden = !stand; if (hd) hd.hidden = extra;
    document.body.dataset.mod = cur.id; document.body.classList.toggle('rl-an', rang);
    document.querySelectorAll('.mods a').forEach(a => a.classList.toggle('on', !extra && a.getAttribute('href') === '#' + cur.id));
    document.querySelectorAll('[data-b]').forEach(a => { a.classList.toggle('on', a.dataset.b === (rang ? 'rangliste' : stand ? 'lernstand' : 'uebersicht')); if (a.dataset.b === 'uebersicht') a.href = '#' + cur.id; });
    if (extra || h === '') scrollTo(0, 0);
    dispatchEvent(new Event('lb-ansicht'));
  };
  addEventListener('hashchange', show); show();
}

/* Lernskript-Seite: PDF, Scrollspy */
const open = () => document.querySelectorAll('details').forEach(d => d.open = true);
addEventListener('beforeprint', open);
const pdf = document.querySelector('.pdf'); if (pdf) pdf.onclick = () => { open(); window.print(); };
const links = [...document.querySelectorAll('.side ol a[href^="#"]')];
const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if (secs.length) {
  const spy = () => { let i = 0; secs.forEach((s, k) => { if (s.getBoundingClientRect().top < 160) i = k; }); links.forEach((a, k) => a.classList.toggle('on', k === i)); };
  addEventListener('scroll', spy, {passive: true}); spy();
}
const on = document.querySelector('.weeks:not(header.top .weeks) .on'); if (on) { const nav = on.parentElement; nav.scrollLeft = on.offsetLeft - nav.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2; }   // nur die Wochenleiste scrollen, nicht die Seite
}

/* Prüfungs-Countdown in Tagen */
(() => {
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  document.querySelectorAll('[data-exam]').forEach(el => {
    const d = new Date(el.dataset.exam); const tag = new Date(d); tag.setHours(0, 0, 0, 0);
    const n = Math.round((tag - heute) / 864e5);
    const txt = n > 1 ? `noch ${n} Tage` : n === 1 ? 'morgen' : n === 0 ? 'heute' : 'vorbei';
    const big = el.querySelector('.cdnum');
    if (big) { big.textContent = n >= 0 ? n : '–'; el.querySelector('.cdunit').textContent = n === 1 ? 'Tag' : 'Tage'; if (n === 0) big.textContent = 'heute'; }
    const mini = el.querySelector('.cd'); if (mini) mini.textContent = txt;
    if (n < 0) el.classList.add('past');
  });
})();

/* Grafiken per Klick gross anzeigen */
(() => {
  const box = document.createElement('div'); box.className = 'lightbox';
  box.innerHTML = '<button class="zu" aria-label="Schliessen">×</button><img alt=""><p></p>';
  document.body.appendChild(box);
  const big = box.querySelector('img'), cap = box.querySelector('p');
  const zu = () => box.classList.remove('on');
  document.querySelectorAll('figure img, .py .out img').forEach(img => img.addEventListener('click', () => {
    big.src = img.src; const fc = img.closest('figure')?.querySelector('figcaption');
    cap.textContent = fc ? fc.textContent : ''; box.classList.add('on');
  }));
  box.addEventListener('click', zu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') zu(); });
})();

/* Formelblatt als Fenster: Knopf oben oder Taste F, Esc schliesst, Suche filtert Blöcke */
{
const fb = document.getElementById('fb');
if (fb) {
  const c = fb.querySelector('.fb-c'), q = fb.querySelector('.fb-q'), nav = fb.querySelector('.fb-nav');
  const secs = [...fb.querySelectorAll('.fbs')], chips = [...fb.querySelectorAll('[data-fbgo]')], wk = fb.dataset.wk;
  const sec = id => secs.find(s => s.dataset.fb === id);
  let haupt = null, best = 99;   // Thema dieser Woche: dort, wo die Woche in den Tags am weitesten vorne steht
  chips.forEach(b => { const s = sec(b.dataset.fbgo), i = wk && s ? s.dataset.sw.split(' ').indexOf(wk) : -1;
    if (i < 0) return; b.classList.add('hier'); if (i < best) { best = i; haupt = b; } });
  if (haupt) haupt.classList.add('haupt');
  const geh = id => { const s = sec(id); if (s) c.scrollTop = s.offsetTop - 6; };
  let erst = true;
  const auf = () => {
    fb.hidden = false; document.documentElement.classList.add('fb-offen');
    if (erst) { erst = false; if (haupt) geh(haupt.dataset.fbgo); spy(); }
    if (matchMedia('(pointer: fine)').matches) q.focus({preventScroll: true});
  };
  const zu = () => { fb.hidden = true; document.documentElement.classList.remove('fb-offen'); };
  document.querySelectorAll('[data-fbauf]').forEach(b => b.addEventListener('click', auf));
  fb.querySelectorAll('[data-fbzu]').forEach(b => b.addEventListener('click', zu));
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const filter = () => {
    const w = norm(q.value.trim()); let n = 0;
    secs.forEach(s => {
      const t = norm(s.querySelector('h2').textContent); let any = false;
      [...s.children].forEach(k => { if (k.tagName === 'H2') return; const hit = !w || t.includes(w) || norm(k.textContent).includes(w); k.classList.toggle('fb-weg', !hit); any = any || hit; });
      s.classList.toggle('fb-weg', !any); if (any) n++;
    });
    chips.forEach(b => b.classList.toggle('fb-weg', sec(b.dataset.fbgo).classList.contains('fb-weg')));
    fb.querySelector('.fb-leer').hidden = n > 0; c.scrollTop = 0; spy();
  };
  q.addEventListener('input', filter);
  chips.forEach(b => b.addEventListener('click', () => { if (q.value) { q.value = ''; filter(); } geh(b.dataset.fbgo); }));
  function spy() {
    let cur = null; for (const s of secs) if (!s.classList.contains('fb-weg') && s.offsetTop - 40 <= c.scrollTop) cur = s;
    cur = cur || secs.find(s => !s.classList.contains('fb-weg'));
    chips.forEach(b => { const on = !!cur && b.dataset.fbgo === cur.dataset.fb; if (on && !b.classList.contains('on')) nav.scrollLeft = b.offsetLeft - nav.offsetLeft - 18; b.classList.toggle('on', on); });
  }
  c.addEventListener('scroll', spy, {passive: true});
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !fb.hidden) { zu(); return; }
    const a = document.activeElement, tippt = a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !tippt) { e.preventDefault(); fb.hidden ? auf() : zu(); }
  });
}
}

/* Lerngerüst-Checkliste: Häkchen pro Kompetenzfrage, gespeichert (und synchronisiert) als lernboard-check-v1 */
{
const K = 'lernboard-check-v1'; let ck = {};
const lade = () => { try { ck = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { ck = {}; } };
const malen = () => {
  document.querySelectorAll('[data-lg]').forEach(i => { i.checked = !!ck[i.dataset.lg]; });
  document.querySelectorAll('.lg').forEach(d => { const a = [...d.querySelectorAll('[data-lg]')], n = a.filter(i => i.checked).length;
    d.querySelector('[data-lgn]').textContent = `${n} von ${a.length} sitzen`; d.classList.toggle('fertig', a.length > 0 && n === a.length); });
};
if (document.querySelector('[data-lg]')) {
  lade(); malen();
  document.addEventListener('change', e => { const i = e.target.closest && e.target.closest('[data-lg]'); if (!i) return;
    lade(); if (i.checked) ck[i.dataset.lg] = 1; else delete ck[i.dataset.lg];
    try { localStorage.setItem(K, JSON.stringify(ck)); } catch (x) {} malen(); });
  addEventListener('storage', e => { if (e.key === K) { lade(); malen(); } });
}
}

/* Prüfungstraining: Single/Multiple Choice, Zahl, Lückentext, Zuordnung.
   Antworten pro Frage: lernboard-antwort-v1 = {frage-id: {a: Antwort, ok: 0/1, l: 1 wenn Lösung gezeigt}} (synchronisiert, wenn angemeldet).
   Daraus wird der Status des Themas automatisch gesetzt: begonnen = Noch nicht, ab 50 % richtig = Teilweise, alles richtig = Sitzt. */
{
const K = 'lernboard-antwort-v1', ALT = 'lernboard-quiz-v1', SK = 'lernboard-status-v1'; let an = {};
const jl = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
const lade = () => { an = jl(K); };
const sichern = () => { try { localStorage.setItem(K, JSON.stringify(an)); } catch (x) {} };
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const zahl = t => parseFloat(String(t).replace(/[\s’'´]/g, '').replace('−', '-').replace(',', '.'));
const exam = q => { const s = q.closest('.topic'); return !!(s && s.classList.contains('pp-an')); };

/* Antwort lesen und wieder einsetzen */
const qsel = q => [...q.querySelectorAll('.qsel')].sort((a, b) => a.dataset.i - b.dataset.i);   // Originalreihenfolge, auch wenn die Zeilen gemischt sind
function lies(q) {
  const t = q.dataset.typ;
  if (t === 'sc' || t === 'mc' || t === 'mcx') return [...q.querySelectorAll('.qo')].filter(o => o.querySelector('input').checked).map(o => +o.dataset.i);
  if (t === 'kprim') return [...q.querySelectorAll('.qkr')].map(r => { const c = r.querySelector('input:checked'); return c ? c.value : ''; });
  if (t === 'zahl') return q.querySelector('.qin').value;
  if (t === 'luecke') return [...q.querySelectorAll('.qgap')].map(i => i.value);
  if (t === 'zuordnung') return qsel(q).map(s => s.value);
  if (t === 'text') return q.querySelector('.qtx').value;
}
function setze(q, a) {
  const t = q.dataset.typ; if (a == null) return;
  if (t === 'sc' || t === 'mc' || t === 'mcx') q.querySelectorAll('.qo').forEach(o => o.querySelector('input').checked = a.includes(+o.dataset.i));
  if (t === 'kprim') q.querySelectorAll('.qkr').forEach((r, n) => r.querySelectorAll('input').forEach(i => i.checked = i.value === a[n]));
  if (t === 'zahl') q.querySelector('.qin').value = a;
  if (t === 'luecke') q.querySelectorAll('.qgap').forEach((i, n) => i.value = a[n] || '');
  if (t === 'zuordnung') qsel(q).forEach((s, n) => s.value = a[n] || '');
  if (t === 'text') q.querySelector('.qtx').value = a;
}
const leer = a => a == null || (Array.isArray(a) ? !a.some(x => x !== '' && x != null) : String(a).trim() === '');

/* Status des Themas aus den Antworten ableiten */
function status(sec) {
  const stat = sec && sec.querySelector('.stat[data-id]'); if (!stat || sec.closest('[data-auffrischen]')) return;   // Auffrischen: Ergebnis setzt nach.js
  const qq = [...sec.querySelectorAll('.q')]; if (!qq.length) return;
  const e = qq.map(q => an[q.dataset.q]).filter(Boolean); if (!e.some(x => 'ok' in x)) return;
  const r = e.filter(x => x.ok === 1).length / qq.length, v = r === 1 ? 3 : r >= 0.5 ? 2 : 1;
  const ex = (document.querySelector('[data-exam]') || { dataset: {} }).dataset.exam;
  const st = jl(SK), alt = st[stat.dataset.id];
  st[stat.dataset.id] = v;
  /* Auffrischen pro Woche: sitzen alle Themen der Woche, kommt sie nach 3, 7 und 15 Tagen mit Repetitionsaufgaben zurück */
  const wid = stat.dataset.id.split('/').slice(0, 2).join('/');
  if (!/\/probe/i.test(wid)) { const ids = [...new Set([...document.querySelectorAll(`.stat[data-id^="${wid}/"]`)].map(s => s.dataset.id))];
    LB.sitzt(wid, ids.length > 0 && ids.every(i => st[i] === 3), ex); }
  if (alt === v) return;
  const neu = JSON.stringify(st);
  try { localStorage.setItem(SK, neu); } catch (x) {}
  dispatchEvent(new StorageEvent('storage', { key: SK, newValue: neu }));
}
const zaehlen = () => document.querySelectorAll('.quiz').forEach(z => { const a = [...z.querySelectorAll('.q')], n = a.filter(q => (an[q.dataset.q] || {}).ok === 1).length;
  a.forEach(q => q.classList.toggle('geloest', (an[q.dataset.q] || {}).ok === 1)); z.querySelector('[data-quizn]').textContent = `${n} von ${a.length} richtig`; });

/* Merkmale einer Antwort nach dem Prüfen: erster Versuch (e), erste richtige Lösung (f, +1 Punkt), Fehlerstapel (st).
   Vom Stapel kommt eine Frage, wenn sie an einem späteren Tag richtig gelöst wird (+2 Punkte). */
function meta(alt, richtig) {
  const m = {}, h = LB.heute(); let p = 0;
  m.e = 'e' in alt ? alt.e : richtig ? 0 : 1;
  if (alt.f) m.f = alt.f; else if (richtig) { m.f = h; p += 1; }
  if (richtig) { if (alt.st && alt.st >= h) m.st = alt.st; else if (alt.st) p += 2; }
  else m.st = alt.st || h;
  if (alt.s != null) m.s = alt.s;
  LB.punkte(p); return m;
}

/* Prüfen. zeigen = Lösung einsetzen, still = nur markieren (beim Laden), nichts speichern */
/* Punkte wie an der HSLU-Prüfung: mcx je Antwort A–D ±0,5 (E = alle falsch), min. 0; K-Prim 4/4 = 2, 3/4 = 1. Ergebnis als Anteil 0–1 */
function anteil(q) {
  const t = q.dataset.typ;
  if (t === 'mcx') { const o = [...q.querySelectorAll('.qo')], e = o[4].querySelector('input').checked; let n = 0;
    o.slice(0, 4).forEach(x => { const ist = !e && x.querySelector('input').checked; if (ist === (x.dataset.ok === '1')) n++; });
    if (!o.some(x => x.querySelector('input').checked)) return 0;
    return Math.max(0, n - 2) / 2; }
  if (t === 'kprim') { const r = [...q.querySelectorAll('.qkr')]; if (!r.some(x => x.querySelector('input:checked'))) return 0;
    const n = r.filter(x => { const c = x.querySelector('input:checked'); return c && c.value === x.dataset.ok; }).length; return n === 4 ? 1 : n === 3 ? 0.5 : 0; }
  return null;
}
const pktText = (q, a) => { const p = +(q.dataset.p || 2); return `${String(Math.round(a * p * 10) / 10).replace('.', ',')} von ${String(p).replace('.', ',')} Punkten`; };
function pruefe(q, zeigen, still) {
  const t = q.dataset.typ; let ok = true;
  if (t === 'text') return freitext(q, still);
  if (t === 'mcx') q.querySelectorAll('.qo').forEach(o => {
    const inp = o.querySelector('input'), soll = o.dataset.ok === '1'; if (zeigen) inp.checked = soll; });
  if (t === 'mcx') { const o = [...q.querySelectorAll('.qo')], e = o[4].querySelector('input').checked;
    o.forEach((x, n) => { const ist = x.querySelector('input').checked, soll = x.dataset.ok === '1', bew = n < 4 ? (!e && ist) : ist;
      x.classList.toggle('richtig', soll && bew); x.classList.toggle('falsch', !soll && bew); x.classList.toggle('fehlt', soll && !bew); });
    ok = anteil(q) === 1; }
  if (t === 'kprim') q.querySelectorAll('.qkr').forEach(r => { if (zeigen) r.querySelectorAll('input').forEach(i => i.checked = i.value === r.dataset.ok);
    const c = r.querySelector('input:checked'), g = !!c && c.value === r.dataset.ok; if (!g) ok = false;
    r.classList.toggle('richtig', g); r.classList.toggle('falsch', !!c && !g); r.classList.toggle('fehlt', !c); });
  if (t === 'sc' || t === 'mc') q.querySelectorAll('.qo').forEach(o => {
    const inp = o.querySelector('input'), soll = o.dataset.ok === '1'; if (zeigen) inp.checked = soll; const ist = inp.checked;
    if (soll !== ist) ok = false;
    o.classList.toggle('richtig', soll && ist); o.classList.toggle('falsch', !soll && ist); });
  if (t === 'zahl') { const i = q.querySelector('.qin'); if (zeigen) i.value = i.dataset.loes;
    const v = zahl(i.value), l = zahl(i.dataset.loes), tol = Math.abs(zahl(i.dataset.tol)) || 0;
    ok = !isNaN(v) && Math.abs(v - l) <= tol + 1e-9; i.classList.toggle('richtig', ok); i.classList.toggle('falsch', !ok); }
  if (t === 'luecke') q.querySelectorAll('.qgap').forEach(i => { const alt = JSON.parse(i.dataset.alt); if (zeigen) i.value = alt[0];
    const g = alt.some(a => norm(a) === norm(i.value) || (!isNaN(zahl(a)) && !/^(0x[\da-f\s]+|[\da-f\s]*[a-f][\da-f\s]*)$/i.test(a) && /^[-−\d\s.,’']+$/.test(i.value.trim()) && Math.abs(zahl(a) - zahl(i.value)) < 1e-9));
    if (!g) ok = false; i.classList.toggle('richtig', g); i.classList.toggle('falsch', !g); });
  if (t === 'zuordnung') q.querySelectorAll('.qsel').forEach(s => { if (zeigen) s.value = s.dataset.loes;
    const g = s.value === s.dataset.loes; if (!g) ok = false; s.classList.toggle('richtig', g); s.classList.toggle('falsch', !g); });
  const e = an[q.dataset.q] || {}, gez = zeigen || e.l === 1;
  const r = q.querySelector('.qres');
  r.textContent = zeigen ? 'Das ist die Lösung. Die Frage zählt erst, wenn du sie später selbst richtig löst.'
    : gez && ok ? 'Stimmt, aber mit Lösung. Ändere die Antwort und löse sie später nochmals selbst.'
    : ok ? 'Richtig!' : (t === 'mcx' || t === 'kprim' ? pktText(q, anteil(q)) + '. ' : '') + 'Noch nicht ganz. Versuch es nochmal, schau dir die Erklärung an oder lass dir die Lösung zeigen.';
  r.className = 'qres ' + (zeigen || gez ? '' : ok ? 'ok' : 'nok');
  if (zeigen && !still) q.querySelector('.qe').hidden = false;
  if (!still) {
    lade(); const alt = an[q.dataset.q] || {}, richtig = ok && !gez;
    const auffr = !richtig && q.closest('[data-auffrischen]');   // beim Auffrischen senkt ein Fehler den Stand nicht sofort
    an[q.dataset.q] = { a: lies(q), ok: auffr ? (alt.ok || 0) : richtig ? 1 : 0, ...(gez ? { l: 1 } : {}), ...meta(alt, richtig) }; sichern();
    status(q.closest('.topic'));
    dispatchEvent(new CustomEvent('lb-geprueft', { detail: { q, richtig } }));
  }
  zaehlen(); return ok && !gez;
}
/* Freitext: Musterlösung zeigen, selbst bewerten (s = 1 richtig, 0.5 teilweise, 0 noch nicht). Zählt als gelöst nur mit „richtig“. */
const STXT = { 1: 'Selbst bewertet: richtig', 0.5: 'Selbst bewertet: teilweise richtig. Später nochmals versuchen.', 0: 'Selbst bewertet: noch nicht richtig. Später nochmals versuchen.' };
function bewertung(q) {
  const e = an[q.dataset.q] || {}, s = e.s, r = q.querySelector('.qres');
  q.querySelectorAll('.qrate button').forEach(b => b.classList.toggle('on', s != null && +b.dataset.s === s));
  r.textContent = s == null ? '' : STXT[s]; r.className = 'qres ' + (s == null ? '' : s === 1 ? 'ok' : 'nok');
}
function freitext(q, still) {
  if (!still) { const e = q.querySelector('.qe'), b = q.querySelector('.qcheck'); e.hidden = !e.hidden;
    b.textContent = e.hidden ? 'Mit Musterlösung vergleichen' : 'Musterlösung ausblenden';
    if (!e.hidden && !(an[q.dataset.q] || {}).s && !q.querySelector('.qres').textContent) { const r = q.querySelector('.qres'); r.textContent = 'Jetzt unten selbst bewerten.'; r.className = 'qres'; } }
  else bewertung(q);
  return (an[q.dataset.q] || {}).s === 1;
}
function bewerte(q, s) {
  lade(); const alt = an[q.dataset.q] || {}; an[q.dataset.q] = { ...alt, a: lies(q), ...meta(alt, s === 1), s, ok: s === 1 ? 1 : 0 }; delete an[q.dataset.q].l; sichern();
  dispatchEvent(new CustomEvent('lb-geprueft', { detail: { q, richtig: s === 1 } }));
  bewertung(q); status(q.closest('.topic')); zaehlen();
  dispatchEvent(new CustomEvent('lb-bewertet', { detail: q }));
}
/* Erklärung ein- und ausblenden */
function erklaer(q) { const e = q.querySelector('.qe'), b = q.querySelector('.qerk'); e.hidden = !e.hidden; b.textContent = e.hidden ? 'Erklärung' : 'Erklärung ausblenden'; }

/* Gespeicherte Antworten beim Laden einsetzen (alte gelöst-Liste übernehmen) */
function einsetzen() {
  lade();
  const alt = jl(ALT); let neu = false;
  Object.keys(alt).forEach(id => { if (!an[id]) { an[id] = { ok: 1 }; neu = true; } });
  if (neu) sichern();
  document.querySelectorAll('.q').forEach(q => { const e = an[q.dataset.q]; if (!e) return;
    if ('a' in e) setze(q, e.a);
    if (q.dataset.typ === 'text') { bewertung(q); return; }
    if ('ok' in e && !exam(q) && 'a' in e && !leer(e.a)) pruefe(q, false, true); });
  zaehlen();
}

/* Probeprüfung: ::: probe startet eine Uhr; Abgeben prüft alle Aufgaben des Themas, jede Aufgabe zählt gleich viel.
   Stand unter lernboard-probe-…, damit er mit der Anmeldung synchronisiert wird. */
document.querySelectorAll('[data-pp]').forEach(pp => {
  const sec = pp.closest('.topic'), id = 'lernboard-probe-' + location.pathname.split('/').pop().replace('.html', '') + '-' + (sec.querySelector('h2') || {}).id;
  const uhr = pp.querySelector('.pp-uhr'), st = pp.querySelector('.pp-start'), ab = pp.querySelector('.pp-ab'), neu = pp.querySelector('.pp-neu'), erg = pp.querySelector('.pp-erg');
  const dauer = (+pp.dataset.min || 90) * 60000, grenze = +pp.dataset.grenze || 55; let tick = null;
  const oben = () => { const h = document.querySelector('header.top'); pp.style.top = ((h && getComputedStyle(h).position !== 'static' ? h.offsetHeight : 0) + 6) + 'px'; };
  oben(); addEventListener('resize', oben);
  const get = () => jl(id);
  const set = v => { try { localStorage.setItem(id, JSON.stringify(v)); } catch (e) {} };
  const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const leeren = () => { lade(); sec.querySelectorAll('.q').forEach(q => {
    const alt = an[q.dataset.q] || {}; delete an[q.dataset.q];
    const bleibt = {}; ['e', 'f', 'st'].forEach(k => { if (k in alt) bleibt[k] = alt[k]; }); if (Object.keys(bleibt).length) an[q.dataset.q] = bleibt;
    q.querySelectorAll('input').forEach(i => { if (i.type === 'radio' || i.type === 'checkbox') i.checked = false; else i.value = ''; });
    q.querySelectorAll('textarea').forEach(x => x.value = ''); q.querySelectorAll('.qrate .on').forEach(x => x.classList.remove('on'));
    const qc = q.querySelector('.qcheck'); if (q.dataset.typ === 'text' && qc) qc.textContent = 'Mit Musterlösung vergleichen';
    q.querySelectorAll('select').forEach(x => x.value = '');
    q.querySelectorAll('.richtig,.falsch').forEach(x => x.classList.remove('richtig', 'falsch'));
    const r = q.querySelector('.qres'); r.textContent = ''; r.className = 'qres'; q.querySelector('.qe').hidden = true; const eb = q.querySelector('.qerk'); if (eb) eb.textContent = 'Erklärung'; });
    sichern(); zaehlen(); };
  const zeige = () => {
    const v = get(), lauf = v.start && !v.ab;
    sec.classList.toggle('pp-vor', !v.start); sec.classList.toggle('pp-an', !!lauf);
    st.hidden = !!v.start; ab.hidden = !lauf; neu.hidden = !v.ab; erg.hidden = !v.ab;
    if (v.ab) { if (v.p) { erg.innerHTML = bericht(v); sec.querySelectorAll('.q[data-typ="text"]').forEach(q => { q.querySelector('.qe').hidden = false; bewertung(q);
        const b = q.querySelector('.qcheck'); if (b) b.textContent = 'Musterlösung ausblenden'; }); } else if (v.html) erg.innerHTML = v.html; }
    clearInterval(tick);
    if (lauf) { const f = () => { const rest = v.start + dauer - Date.now(); uhr.textContent = fmt(rest); pp.classList.toggle('knapp', rest < 600000);
        if (rest <= 0) abgeben(true); }; f(); tick = setInterval(f, 1000); }
    else uhr.textContent = v.ab ? fmt(v.zeit || 0) : fmt(dauer);
  };
  /* Punkte: automatisch geprüfte Teilaufgaben zählen so, wie sie beim Abgeben waren (v.p), Freitext nach der eigenen Bewertung */
  const komma = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
  function bericht(v) {
    lade(); let pkt = 0, max = 0, offen = 0; const zeilen = [];
    if (sec.querySelector('.q[data-p]')) return berichtP(v);
    sec.querySelectorAll('.quiz').forEach(z => { const a = [...z.querySelectorAll('.q')]; let n = 0;
      a.forEach(q => { if (q.dataset.typ === 'text') { const s = (an[q.dataset.q] || {}).s; if (s == null) offen++; else n += s; } else if (v.p[q.dataset.q]) n += 1; });
      pkt += a.length ? n / a.length : 0; max += 1;
      zeilen.push(`<li><span>${z.querySelector('.quizh span').textContent}</span><b>${komma(n)}/${a.length}</b></li>`); });
    const proz = max ? Math.round(pkt / max * 100) : 0, ok = proz >= grenze;
    return `<div class="pp-note ${offen ? '' : ok ? 'ok' : 'nok'}"><b>${proz} %</b><span>${komma(pkt)} von ${max} Punkten · ${offen ? 'noch nicht fertig bewertet' : ok ? 'bestanden' : 'noch nicht bestanden'} (Grenze rund ${grenze} %)</span></div>`
      + (offen ? `<p class="pp-hin pp-offen"><b>Noch ${offen} Freitext-${offen === 1 ? 'Antwort' : 'Antworten'} selbst bewerten.</b> Lies unten bei jeder Freitextfrage die Musterlösung und wähle richtig, teilweise oder noch nicht. Die Punktzahl passt sich sofort an.</p>` : '')
      + (v.auto ? '<p class="pp-hin">Die Zeit ist abgelaufen, die Prüfung wurde automatisch abgegeben.</p>' : '')
      + `<p class="pp-hin">Gebraucht: ${fmt(v.zeit || 0)} von ${fmt(dauer)}. Unten siehst du bei jeder Teilaufgabe, was richtig war. Mit „Erklärung“ siehst du den Lösungsweg. Falsche Teilaufgaben kannst du direkt verbessern, der Status oben passt sich an.</p><ol class="pp-liste">${zeilen.join('')}</ol>`;
  }
  /* Mit Punkten (wie die echte Prüfung): jede Teilaufgabe zählt mit ihren Punkten, Note linear 1 + 5 × Anteil */
  function berichtP(v) {
    let pkt = 0, max = 0, offen = 0; const zeilen = [];
    sec.querySelectorAll('.quiz').forEach(z => { let n = 0, m = 0;
      z.querySelectorAll('.q').forEach(q => { const P = +(q.dataset.p || 1); m += P;
        if (q.dataset.typ === 'text') { const s = (an[q.dataset.q] || {}).s; if (s == null) offen++; else n += s * P; }
        else n += (v.p[q.dataset.q] || 0) * P; });
      pkt += n; max += m;
      zeilen.push(`<li><span>${z.querySelector('.quizh span').textContent}</span><b>${komma(n)}/${komma(m)}</b></li>`); });
    const proz = max ? Math.round(pkt / max * 100) : 0, ok = proz >= grenze, note = Math.round((1 + 5 * pkt / (max || 1)) * 10) / 10;
    return `<div class="pp-note ${offen ? '' : ok ? 'ok' : 'nok'}"><b>${komma(pkt)} / ${komma(max)} P</b><span>${proz} % · Note etwa ${komma(note)} · ${offen ? 'noch nicht fertig bewertet' : ok ? 'bestanden' : 'noch nicht bestanden'} (Grenze rund ${grenze} %)</span></div>`
      + (offen ? `<p class="pp-hin pp-offen"><b>Noch ${offen} Freitext-${offen === 1 ? 'Antwort' : 'Antworten'} selbst bewerten.</b> Lies unten bei jeder Freitextfrage die Musterlösung und wähle richtig, teilweise oder noch nicht. „Teilweise“ gibt die halbe Punktzahl.</p>` : '')
      + (v.auto ? '<p class="pp-hin">Die Zeit ist abgelaufen, die Prüfung wurde automatisch abgegeben.</p>' : '')
      + `<p class="pp-hin">Gebraucht: ${fmt(v.zeit || 0)} von ${fmt(dauer)}. Die Note ist eine Schätzung mit der linearen Skala (Note = 1 + 5 × Punkte ÷ Maximum). Multiple Choice und K-Prim sind nach den Regeln der Prüfung bewertet. Unten siehst du bei jeder Teilaufgabe, was richtig war.</p><ol class="pp-liste">${zeilen.join('')}</ol>`;
  }
  function abgeben(auto) {
    const v = get(); if (!v.start || v.ab) return;
    sec.classList.remove('pp-an');
    const p = {}; sec.querySelectorAll('.q').forEach(q => { if (q.dataset.typ === 'text') return; const r = pruefe(q, false), a = anteil(q);
      if (a != null ? a > 0 : r) p[q.dataset.q] = a != null ? a : 1; });
    const zeit = Math.min(dauer, Date.now() - v.start);
    { let pk = 0, mx = 0; sec.querySelectorAll('.quiz').forEach(z => { const a = [...z.querySelectorAll('.q')]; if (!a.length) return;
        pk += a.reduce((s, q) => s + (p[q.dataset.q] || 0), 0) / a.length; mx += 1; }); if (mx) LB.punkte(Math.round(pk / mx * 10)); }
    set({ start: v.start, ab: true, p, zeit, ...(auto ? { auto: 1 } : {}) }); zeige(); pp.scrollIntoView({ block: 'start' });
  }
  addEventListener('lb-bewertet', e => { if (sec.contains(e.detail) && get().ab) erg.innerHTML = bericht(get()); });
  st.addEventListener('click', () => { leeren(); set({ start: Date.now() }); zeige(); });
  ab.addEventListener('click', () => { if (confirm('Prüfung jetzt abgeben und auswerten?')) abgeben(false); });
  neu.addEventListener('click', () => { leeren(); set({}); zeige(); pp.scrollIntoView({ block: 'start' }); });
  zeige();
  addEventListener('storage', e => { if (e.key === id) zeige(); });
});

if (document.querySelector('.quiz')) {
  einsetzen();
  /* Multiple Choice A–E: E schliesst A–D aus und umgekehrt */
  document.addEventListener('change', e => { const o = e.target.closest && e.target.closest('.q[data-typ="mcx"] .qo'); if (!o || !e.target.checked) return;
    const q = o.closest('.q'), alle = [...q.querySelectorAll('.qo')];
    if (o.classList.contains('qkeine')) alle.slice(0, 4).forEach(x => x.querySelector('input').checked = false);
    else alle[4].querySelector('input').checked = false; });
  document.addEventListener('click', e => {
    const r = e.target.closest && e.target.closest('.qrate button'); if (r) { bewerte(r.closest('.q'), +r.dataset.s); return; }
    const b = e.target.closest && e.target.closest('.qcheck, .qlos, .qerk'); if (!b) return;
    const q = b.closest('.q');
    if (b.classList.contains('qerk')) erklaer(q); else pruefe(q, b.classList.contains('qlos'));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('qin')) { e.preventDefault(); if (!exam(e.target.closest('.q'))) pruefe(e.target.closest('.q'), false); } });
  /* Jede Eingabe sofort speichern (auch während der Probeprüfung). Wer die Antwort ändert, löst die Frage wieder selbst. */
  const merk = e => { const q = e.target.closest && e.target.closest('.q'); if (!q) return;
    lade(); const alt = an[q.dataset.q] || {}; an[q.dataset.q] = { ...alt, a: lies(q) }; delete an[q.dataset.q].l; sichern(); };
  document.addEventListener('input', merk); document.addEventListener('change', merk);
  addEventListener('storage', e => { if (e.key === K) { lade(); zaehlen(); } });
}
}

/* Wochenleiste: Pfeile links und rechts, wenn nicht alle Wochen Platz haben; aktuelle Woche wird sichtbar gescrollt. */
document.querySelectorAll('header.top nav.weeks').forEach(nav => {
  if (!nav.querySelector('a')) return;
  const wrap = document.createElement('div'); wrap.className = 'wwrap';
  const pf = (cls, txt, lab) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wpf ' + cls; b.textContent = txt; b.setAttribute('aria-label', lab); return b; };
  const li = pf('li', '‹', 'Frühere Wochen'), re = pf('re', '›', 'Spätere Wochen');
  nav.before(wrap); wrap.append(li, nav, re);
  const schritt = d => nav.scrollBy({ left: d * Math.max(120, nav.clientWidth * 0.7), behavior: 'smooth' });
  li.addEventListener('click', () => schritt(-1)); re.addEventListener('click', () => schritt(1));
  const pruef = () => { const voll = nav.scrollWidth > nav.clientWidth + 2;
    wrap.classList.toggle('voll', voll);
    li.disabled = nav.scrollLeft < 2; re.disabled = nav.scrollLeft + nav.clientWidth > nav.scrollWidth - 2; };
  nav.addEventListener('scroll', pruef, { passive: true }); addEventListener('resize', pruef);
  nav.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && nav.scrollWidth > nav.clientWidth) { nav.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  /* Aktuelle Woche ganz links, danach die nächsten. Ohne Wochenseite (Nacharbeiten, Karten): zuletzt geübte Woche dieses Moduls */
  let on = nav.querySelector('a.on');
  if (!on) { try { const z = JSON.parse(localStorage.getItem('lernboard-zuletzt-v1') || 'null'); if (z && z.u) { const f = z.u.split('#')[0].split('/').pop(); on = [...nav.querySelectorAll('a')].find(a => a.getAttribute('href') === f && location.pathname.includes('/' + z.m + '/')); } } catch (e) {} }
  if (on) nav.scrollLeft += on.getBoundingClientRect().left - nav.getBoundingClientRect().left - 2;
  pruef();
});
