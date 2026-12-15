/* Lernplan auf allen Seiten: Zahl beim Knopf „Nacharbeiten“, Sprung zu einer Frage (?q=…), „Weitermachen“ merken,
   und auf der Startseite die Karte „Heute dran“ über alle Module. */
(() => {
if (!window.LB) return;
const AK = 'lernboard-antwort-v1', SK = 'lernboard-status-v1', LAST = 'lernboard-zuletzt-v1';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const brand = document.querySelector('a.brand'), ROOT = brand ? new URL('.', brand.href).href : new URL('.', location.href).href;
const pfad = location.href.slice(ROOT.length).split(/[?#]/)[0];          // z. B. mathe/SW07.html
const modul = pfad.includes('/') ? pfad.split('/')[0] : '';

const offen = mod => { const an = LB.jl(AK); return Object.keys(an).filter(q => q.startsWith(mod + '/') && an[q] && an[q].st).length; };
const faellig = mod => { const w = LB.jl(LB.WDH), h = LB.heute(); return Object.keys(w).filter(k => k.startsWith(mod + '/') && k.split('/').length === 2 && w[k] && !w[k].g && w[k].d && w[k].d <= h).length; };

/* Zahl beim Knopf Nacharbeiten */
function zahl() {
  document.querySelectorAll('[data-nzahl]').forEach(el => { if (!modul) return; const n = offen(modul) + Math.min(3, faellig(modul));
    el.textContent = n; el.hidden = !n; const l = el.closest('.nlink'); if (l) l.classList.toggle('hat', !!n); el.title = `${offen(modul)} Fehler offen, ${faellig(modul)} ${faellig(modul) === 1 ? 'Woche' : 'Wochen'} zum Auffrischen`; });
}
zahl();
addEventListener('storage', e => { if ([AK, LB.WDH].includes(e.key)) zahl(); });
addEventListener('lb-geprueft', zahl);

/* Zuletzt geübt merken (für „Weitermachen“ auf der Startseite) */
addEventListener('lb-geprueft', e => {
  if (!/\/(SW\w+|Probe)\.html$/i.test('/' + pfad)) return;
  const sec = e.detail.q.closest('.topic'), h2 = sec && sec.querySelector('h2');
  LB.js(LAST, { u: pfad + (h2 && h2.id ? '#' + h2.id : ''), t: pfad.split('/').pop().replace('.html', '') + (h2 ? ' · ' + h2.textContent : ''), m: modul });
});

/* SW geschafft: Sind alle Themen einer Woche auf „Sitzt“, gibt es einmalig Konfetti und eine kurze Gratulation */
if (/^[^/]+\/SW\w+\.html$/.test(pfad)) {
  const FERTIG = 'lernboard-swfertig-v1', wid = pfad.replace('.html', '');
  const ids = [...document.querySelectorAll('main .stat[data-id]')].map(e => e.dataset.id);
  const alle = () => { const st = LB.jl(SK); return ids.length > 0 && ids.every(i => +st[i] === 3); };
  const merk = () => { const f = LB.jl(FERTIG), neu = !f[wid]; if (neu) { f[wid] = LB.heute(); LB.js(FERTIG, f); } return neu; };
  let war = alle(); const t0 = Date.now(); if (war) merk();
  const pruef = () => { const jetzt = alle(); if (jetzt && !war) { const neu = merk(); if (neu && Date.now() - t0 > 3000) feiern(); } war = jetzt; };
  addEventListener('storage', e => { if (e.key === SK) setTimeout(pruef, 0); });
  document.addEventListener('click', () => setTimeout(pruef, 80));
  window.lbFeiern = feiern;   // zum Ausprobieren in der Konsole
}
function konfetti(farben) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), dpr = devicePixelRatio || 1;
  c.className = 'konfetti'; document.body.appendChild(c);
  const gr = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }; gr();
  const W = () => c.width, H = () => c.height;
  const teile = Array.from({ length: 170 }, (_, i) => { const links = i % 2 === 0;
    return { x: links ? 0 : W(), y: H() * 0.75, vx: (links ? 1 : -1) * (6 + Math.random() * 11) * dpr, vy: -(13 + Math.random() * 13) * dpr,
      w: (6 + Math.random() * 6) * dpr, h: (9 + Math.random() * 8) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .35, f: farben[i % farben.length] }; });
  const start = performance.now();
  (function bild(t) {
    x.clearRect(0, 0, W(), H()); const alt = t - start;
    teile.forEach(p => { p.vy += .42 * dpr; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.max(0, 1 - Math.max(0, alt - 2600) / 900);
      x.fillStyle = p.f; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7))); x.restore(); });
    if (alt < 3500) requestAnimationFrame(bild); else c.remove();
  })(start);
}
function feiern() {
  const cs = getComputedStyle(document.documentElement), mod = (cs.getPropertyValue('--mod') || '#e59ad6').trim();
  konfetti([mod, '#ffffff', '#f7bb45', '#5bbfb5', '#6fa3f2', '#e08a84']);
  const sw = pfad.split('/').pop().replace('.html', ''), h1 = document.querySelector('.hero h1');
  const qq = document.querySelectorAll('main .q').length, an = LB.jl(AK), ok = [...document.querySelectorAll('main .q')].filter(q => (an[q.dataset.q] || {}).ok === 1).length;
  const on = document.querySelector('header.top .weeks a.on'); let nx = on && on.nextElementSibling; while (nx && nx.tagName !== 'A') nx = nx.nextElementSibling;
  const d = document.createElement('div'); d.className = 'gratz'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', sw + ' geschafft');
  d.innerHTML = `<div class="gratz-k"><div class="gratz-e">🎉</div><small>${esc(sw)} geschafft</small><h2>Stark, alles sitzt!</h2>
    <p>${h1 ? esc(h1.textContent) : ''}</p><div class="gratz-z"><span><b>${document.querySelectorAll('main .stat[data-id]').length}</b>Themen sitzen</span>${qq && ok ? `<span><b>${ok}/${qq}</b>Fragen richtig</span>` : ''}</div>
    <p class="gratz-h">In 3 Tagen kommt die erste Repetition mit höchstens 5 Aufgaben im Prüfungsformat, damit es auch an der Prüfung noch sitzt.</p>
    <div class="gratz-b">${nx ? `<a class="btn kt-primary" href="${esc(nx.getAttribute('href'))}">Weiter zu ${esc(nx.textContent)}</a>` : ''}<button class="btn" type="button">Schliessen</button></div></div>`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('an'));
  const zu = () => { d.classList.remove('an'); setTimeout(() => d.remove(), 250); removeEventListener('keydown', esc1); };
  const esc1 = e => { if (e.key === 'Escape') zu(); };
  d.querySelector('button').onclick = zu; d.addEventListener('click', e => { if (e.target === d) zu(); }); addEventListener('keydown', esc1);
}

/* Sprung zu einer Frage: SW07.html?q=mathe/SW07/… */
const qp = new URLSearchParams(location.search).get('q');
if (qp) addEventListener('load', () => { const q = document.querySelector(`.q[data-q="${CSS.escape(qp)}"]`); if (!q) return;
  q.scrollIntoView({ block: 'center' }); q.classList.add('q-ziel'); setTimeout(() => q.classList.remove('q-ziel'), 2600); });

/* ---------- Startseite: Heute dran ---------- */
const box = document.getElementById('heute');
if (!box) return;
let LP = null;
const LERNTAGE = 4;   // Annahme: an 4 Tagen pro Woche wird gelernt
const MAXMOD = 2;     // höchstens 2 Module pro Tag vorschlagen

function nachtragen() {  // Auffrischen pro Woche: Wochen, deren Themen alle sitzen; alte Einträge pro Thema entfernen
  const st = LB.jl(SK), w = LB.jl(LB.WDH); let neu = false;
  Object.keys(w).forEach(k => { if (k.split('/').length > 2) { delete w[k]; neu = true; } });
  LP.module.forEach(m => (m.wochen || []).forEach(x => { if (x.themen.length && x.themen.every(t => st[t] === 3) && !w[x.id]) { w[x.id] = { n: 0, d: LB.termin(0, m.pruefung) }; neu = true; } }));
  if (neu) LB.js(LB.WDH, w);
}
function lage(m) {
  const st = LB.jl(SK), h = LB.heute(), ex = (m.pruefung || '').slice(0, 10);
  const themen = m.themen.filter(t => !t.p), auf = themen.filter(t => st[t.id] !== 3);
  const bis = ex ? LB.tage(h, ex) : 999, lt = Math.max(1, Math.floor(Math.max(bis, 1) * LERNTAGE / 7));
  const neu = auf.find(t => st[t.id] === 1 || st[t.id] === 2) || auf[0];
  return { m, offen: auf.length, gesamt: themen.length, bis, lt, pro: auf.length / lt, neu, fehler: offen(m.id), faellig: faellig(m.id), vorbei: ex && bis < 0 };
}
function auswahl(alle) {
  /* Pro Tag fest: die Module mit dem grössten Druck (offene Themen pro verbleibendem Lerntag). Neu gewählt, wenn eines erledigt ist. */
  const h = LB.heute(); let fix = null; try { fix = JSON.parse(localStorage.getItem('lb-heute') || 'null'); } catch (e) {}
  const aktiv = alle.filter(l => !l.vorbei && (l.offen || l.fehler || l.faellig));
  let ids = fix && fix.tag === h ? fix.ids.filter(id => aktiv.some(l => l.m.id === id)) : [];
  aktiv.slice().sort((a, b) => b.pro - a.pro || a.bis - b.bis).forEach(l => { if (ids.length < MAXMOD && !ids.includes(l.m.id)) ids.push(l.m.id); });
  try { localStorage.setItem('lb-heute', JSON.stringify({ tag: h, ids })); } catch (e) {}
  return ids.map(id => aktiv.find(l => l.m.id === id));
}
const proTag = l => { if (!l.offen) return 'Alle Themen sitzen. Jetzt nur noch Fehler und Auffrischen.';
  const x = l.pro; const wie = x <= 0.34 ? 'ein Thema alle 3 Lerntage' : x <= 0.5 ? 'ein Thema alle 2 Lerntage' : x <= 1 ? '1 Thema pro Lerntag' : `${Math.ceil(x)} Themen pro Lerntag`;
  return `Noch ${l.offen} von ${l.gesamt} Themen, ${l.bis} ${l.bis === 1 ? 'Tag' : 'Tage'} bis zur Prüfung: ${wie} reicht.`; };

function malen() {
  if (!LP) return; nachtragen();
  const alle = LP.module.map(lage), wahl = auswahl(alle), z = LB.jl(LAST);
  const zeile = l => { const m = l.m, items = [];
    if (l.neu) items.push(`<a class="hd-i" href="${esc(m.id + '/' + l.neu.u)}"><span class="hd-tag">Neu</span><span>${esc(l.neu.w)} · ${esc(l.neu.t)}</span></a>`);
    if (l.fehler) items.push(`<a class="hd-i" href="${esc(m.id)}/nacharbeiten.html?runde=fehler"><span class="hd-tag f">Fehler</span><span>${l.fehler} offen · eine Runde mit ${Math.min(10, l.fehler)} ${Math.min(10, l.fehler) === 1 ? 'Frage' : 'Fragen'}</span></a>`);
    if (l.faellig) items.push(`<a class="hd-i" href="${esc(m.id)}/nacharbeiten.html"><span class="hd-tag a">Repetition</span><span>${Math.min(3, l.faellig)} ${Math.min(3, l.faellig) === 1 ? 'Woche' : 'Wochen'} · je höchstens 5 Aufgaben</span></a>`);
    return `<article class="hd-m" style="--hm:${esc(m.farbe)}"><header><i>${m.icon || esc(m.kurz)}</i><div><b>${esc(m.name)}</b><small>${esc(proTag(l))}</small></div></header><div class="hd-is">${items.join('')}</div></article>`; };
  const rest = alle.filter(l => !wahl.includes(l) && !l.vorbei);
  box.innerHTML = `<div class="hd-kopf"><div><div class="wk">Heute dran</div><h2>${wahl.length ? 'Dein Plan für heute' : 'Heute ist alles erledigt'}</h2></div>`
    + (z.u ? `<a class="btn kt-primary hd-weiter" href="${esc(z.u)}">Weitermachen · ${esc(z.t)}</a>` : '') + `</div>`
    + (wahl.length ? `<div class="hd-grid">${wahl.map(zeile).join('')}</div>` : '<p class="hd-ruhig">Keine offenen Themen, Fehler oder Auffrischungen. Gönn dir eine Pause.</p>')
    + `<p class="hd-fuss">Höchstens ${MAXMOD} Module pro Tag, die mit dem meisten Rückstand bis zur Prüfung zuerst. Gerechnet mit ${LERNTAGE} Lerntagen pro Woche.`
    + (rest.length ? ` <button class="kt-link" type="button" data-hdalle>Andere Module anzeigen (${rest.length})</button></p><div class="hd-grid hd-rest" hidden>${rest.map(zeile).join('')}</div>` : '</p>');
  const b = box.querySelector('[data-hdalle]'); if (b) b.onclick = () => { const r = box.querySelector('.hd-rest'); r.hidden = !r.hidden; b.textContent = r.hidden ? `Andere Module anzeigen (${rest.length})` : 'Andere Module ausblenden'; };
  /* Zeile „Nacharbeiten“ in jedem Modul */
  document.querySelectorAll('[data-namod]').forEach(el => { const l = alle.find(x => x.m.id === el.dataset.namod); if (!l) return;
    const f = Math.min(3, l.faellig);
    const z = (k, n, txt) => { const a = el.querySelector(`[data-na="${k}"]`); if (!a) return; a.querySelector('b').textContent = n; a.classList.toggle('hat', n > 0); a.querySelector('small').textContent = txt; };
    z('f', l.fehler, l.fehler ? (l.fehler === 1 ? '1 Frage wartet' : l.fehler + ' Fragen warten') + ' auf dich' : 'keine offenen Fehler');
    z('a', f, f ? (f === 1 ? '1 Woche' : f + ' Wochen') + ' heute fällig' : 'heute nichts fällig'); });
}
fetch(ROOT + 'lernplan.json').then(r => r.json()).then(d => { LP = d; window.LB.plan = d; malen(); dispatchEvent(new Event('lb-plan')); }).catch(() => { box.hidden = true; });
addEventListener('storage', e => { if ([AK, SK, LB.WDH].includes(e.key)) malen(); });
})();
