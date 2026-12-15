/* Nacharbeiten: Fehlerstapel und Auffrischen eines Moduls. Die Fragen liegen versteckt im Pool (#na-pool),
   eine Runde zeigt sie einzeln. Prüfen, Speichern, Punkte und Status übernimmt app.js (Ereignis lb-geprueft). */
addEventListener('DOMContentLoaded', () => {
const D = JSON.parse(document.getElementById('na-data').textContent);
const AK = 'lernboard-antwort-v1', SK = 'lernboard-status-v1', MAXTAG = 3, RUNDE = 10, REP = 5;
const start = document.getElementById('na-start'), runde = document.getElementById('na-runde'), pool = document.getElementById('na-pool');
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const thema = id => D.themen.find(t => t.id === id);
const woche = id => (D.wochen || []).find(w => w.id === id);
const hatFrage = q => !!pool.querySelector(`.na-w[data-q="${CSS.escape(q)}"]`);
/* Lerngerüst-Fragen (mit Schild „Lerngerüst (x)“): kommen sicher so an die Prüfung, darum zuerst beim Fehlerstapel und nur sie beim Auffrischen */
const istLG = q => { const w = pool.querySelector(`.na-w[data-q="${CSS.escape(q)}"]`); return !!(w && w.querySelector('.qtag')); };
const extra = () => +(sessionStorage.getItem('na-extra-' + D.mod) || 0);

/* Auffrischen pro Woche: Wochen eintragen, deren Themen alle sitzen. Alte Einträge pro Thema (vor der Umstellung) werden entfernt. */
function nachtragen() {
  const st = LB.jl(SK), w = LB.jl(LB.WDH); let neu = false;
  Object.keys(w).forEach(k => { if (k.startsWith(D.mod + '/') && k.split('/').length > 2) { delete w[k]; neu = true; } });
  (D.wochen || []).forEach(x => { if (x.themen.length && x.themen.every(t => st[t] === 3) && !w[x.id]) { w[x.id] = { n: 0, d: LB.termin(0, D.exam) }; neu = true; } });
  if (neu) LB.js(LB.WDH, w);
}
/* Aufgaben einer Repetitionsrunde: die Repetitionsaufgaben der Woche, ohne Repetitionsblock die Lerngerüst-Fragen der Woche */
function repFragen(x) {
  if (x.rep && x.rep.length) return x.rep.filter(hatFrage);
  const wk = x.id + '/', alle = [...pool.querySelectorAll('.na-w[data-q]')].map(w => w.dataset.q).filter(q => q.startsWith(wk) && !q.includes('/repetition-'));
  const lg = alle.filter(istLG); return lg.length >= 3 ? lg : alle;
}
const anzahl = x => Math.min(REP, repFragen(x).length);

function stapel() {
  const an = LB.jl(AK), h = LB.heute();
  return Object.entries(an).filter(([q, e]) => e && e.st && q.startsWith(D.mod + '/') && hatFrage(q))
    .sort((a, b) => (a[1].st < h ? 0 : 1) - (b[1].st < h ? 0 : 1) || (istLG(a[0]) ? 0 : 1) - (istLG(b[0]) ? 0 : 1) || a[1].st.localeCompare(b[1].st)).map(([q, e]) => ({ q, st: e.st }));
}
function faellig() {
  const w = LB.jl(LB.WDH), h = LB.heute();
  return (D.wochen || []).filter(x => w[x.id] && !w[x.id].g && w[x.id].d && w[x.id].d <= h && anzahl(x)).sort((a, b) => w[a.id].d.localeCompare(w[b.id].d));
}

function uebersicht() {
  nachtragen();
  const s = stapel(), h = LB.heute(), heute = s.filter(x => x.st >= h).length, f = faellig(), zeig = f.slice(0, MAXTAG + extra());
  const w = LB.jl(LB.WDH), st = LB.jl(SK);
  const W = D.wochen || [], gef = W.filter(x => w[x.id] && w[x.id].g).length, sitzt = W.filter(x => x.themen.length && x.themen.every(t => st[t] === 3)).length;
  const naechste = W.filter(x => w[x.id] && !w[x.id].g && w[x.id].d > h).sort((a, b) => w[a.id].d.localeCompare(w[b.id].d))[0];
  const tg = n => n === 1 ? 'morgen' : `in ${n} Tagen`;
  start.innerHTML = `<div class="na-kacheln">
    <article class="na-k"><div class="na-kh"><span class="na-ic">↺</span><div><small>Fehlerstapel</small><h3>${s.length ? s.length + (s.length === 1 ? ' Frage offen' : ' Fragen offen') : 'Keine offenen Fehler'}</h3></div></div>
      <p>${s.length ? (heute ? `${heute} davon ${heute === 1 ? 'ist' : 'sind'} von heute. Die kannst du üben, vom Stapel kommen sie aber erst ab morgen.` : 'Jede richtig gelöste Frage kommt vom Stapel und bringt 2 Punkte in der Wochenliga.')
        : 'Falsch gelöste Fragen und Fragen mit „Lösung zeigen“ landen automatisch hier.'}</p>
      ${s.length ? `<button class="btn kt-primary" type="button" data-go="fehler">Runde starten · ${Math.min(RUNDE, s.length)} ${Math.min(RUNDE, s.length) === 1 ? 'Frage' : 'Fragen'}</button>` : ''}</article>
    <article class="na-k"><div class="na-kh"><span class="na-ic">◷</span><div><small>Auffrischen</small><h3>${f.length ? f.length + (f.length === 1 ? ' Woche fällig' : ' Wochen fällig') : 'Heute nichts fällig'}</h3></div></div>
      ${zeig.length ? '<ul class="na-liste">' + zeig.map(t => `<li><span><b>${esc(t.w)}</b> ${esc(t.t)}</span><span class="na-akt"><button class="btn" type="button" data-auf="${esc(t.id)}">${anzahl(t)} Aufgaben</button><button class="kt-link" type="button" data-spaeter="${esc(t.id)}" title="Um 2 Tage verschieben">später</button></span></li>`).join('') + '</ul>'
        : `<p>${naechste ? `Als Nächstes: <b>${esc(naechste.w)} ${esc(naechste.t)}</b> ${tg(LB.tage(h, w[naechste.id].d))}.` : 'Sobald alle Themen einer Woche auf „Sitzt“ stehen, kommt die Woche nach 3, 7 und 15 Tagen mit höchstens 5 Repetitionsaufgaben im Prüfungsformat zurück.'}</p>`}
      ${f.length > zeig.length ? `<button class="kt-link" type="button" data-mehr>Noch ${f.length - zeig.length} weitere anzeigen</button>` : ''}
      <p class="na-klein">${sitzt} ${sitzt === 1 ? 'Woche sitzt' : 'Wochen sitzen'} · ${gef} gefestigt</p></article></div>`;
  start.querySelectorAll('[data-go]').forEach(b => b.onclick = () => fehlerRunde());
  start.querySelectorAll('[data-auf]').forEach(b => b.onclick = () => auffrischen(b.dataset.auf));
  start.querySelectorAll('[data-spaeter]').forEach(b => b.onclick = () => { const w = LB.jl(LB.WDH), e = w[b.dataset.spaeter];
    if (e) { e.d = LB.plus(LB.heute(), 2); LB.js(LB.WDH, w); } uebersicht(); });
  const m = start.querySelector('[data-mehr]'); if (m) m.onclick = () => { sessionStorage.setItem('na-extra-' + D.mod, String(extra() + MAXTAG)); uebersicht(); };
}

/* ---------- Runden ---------- */
let R = null;
function leeren(w) {
  const q = w.querySelector('.q');
  q.querySelectorAll('input').forEach(i => { if (i.type === 'radio' || i.type === 'checkbox') i.checked = false; else i.value = ''; });
  q.querySelectorAll('textarea').forEach(x => x.value = ''); q.querySelectorAll('select').forEach(x => x.value = '');
  q.querySelectorAll('.richtig,.falsch').forEach(x => x.classList.remove('richtig', 'falsch')); q.querySelectorAll('.qrate .on').forEach(x => x.classList.remove('on'));
  const r = q.querySelector('.qres'); r.textContent = ''; r.className = 'qres'; q.querySelector('.qe').hidden = true;
  const eb = q.querySelector('.qerk'); if (eb) eb.textContent = 'Erklärung';
  const qc = q.querySelector('.qcheck'); if (q.dataset.typ === 'text' && qc) qc.textContent = 'Mit Musterlösung vergleichen';
  q.classList.remove('geloest');
}
function los(art, fragen, tid) {
  R = { art, fragen, tid, i: 0, erg: {} };
  if (art === 'auf') pool.dataset.auffrischen = '1'; else delete pool.dataset.auffrischen;
  start.hidden = true; runde.hidden = false; zeigen(); runde.scrollIntoView({ block: 'start' });
}
function zeigen() {
  pool.querySelectorAll('.na-w').forEach(w => w.hidden = true);
  const q = R.fragen[R.i], w = pool.querySelector(`.na-w[data-q="${CSS.escape(q)}"]`);
  const t = R.tid && woche(R.tid), titel = R.art === 'auf' ? `Repetition · ${esc(t.w)} ${esc(t.t)}` : 'Fehlerstapel';
  runde.innerHTML = `<div class="na-bar"><span><b>${titel}</b><small>Frage ${R.i + 1} von ${R.fragen.length}</small></span><button class="btn" type="button" data-stop>Runde beenden</button></div>
    <div class="prog"><span style="width:${R.i / R.fragen.length * 100}%;background:var(--mod)"></span></div>`;
  runde.querySelector('[data-stop]').onclick = ende;
  leeren(w); w.hidden = false;
  weiterKnopf(w, false);
}
function weiterKnopf(w, an) {
  let b = w.querySelector('.na-weiter');
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'btn kt-primary na-weiter'; w.querySelector('.q').appendChild(b);
    b.onclick = () => { if (R.i + 1 < R.fragen.length) { R.i++; zeigen(); w.closest('.na-pool').scrollIntoView({ block: 'start' }); runde.scrollIntoView({ block: 'start' }); } else ende(); }; }
  b.textContent = R && R.i + 1 >= R.fragen.length ? 'Runde abschliessen' : 'Weiter';
  b.hidden = !an;
}
addEventListener('lb-geprueft', e => {
  if (!R) return; const q = e.detail.q.dataset.q; if (q !== R.fragen[R.i]) return;
  if (!(q in R.erg)) R.erg[q] = e.detail.richtig;
  if (!e.detail.richtig) { const x = e.detail.q.querySelector('.qe'); if (x && x.innerHTML.trim()) { x.hidden = false; const b = e.detail.q.querySelector('.qerk'); if (b) b.textContent = 'Erklärung ausblenden'; } }
  weiterKnopf(e.detail.q.closest('.na-w'), true);
});

function fehlerRunde() { const s = stapel(); if (s.length) los('fehler', s.slice(0, RUNDE).map(x => x.q)); }
function auffrischen(wid) {
  /* Höchstens 5 der 6 Repetitionsaufgaben der Woche. Zuletzt gestellte kommen erst wieder, wenn nichts anderes übrig ist,
     beim ersten Versuch falsch gelöste werden bevorzugt. Ohne Repetitionsblock: Lerngerüst-Fragen der Woche. */
  const x = woche(wid); if (!x) return;
  const an = LB.jl(AK), alt = ((LB.jl(LB.WDH)[wid] || {}).u) || [];
  const misch = a => a.map(y => [Math.random(), y]).sort((p, q) => p[0] - q[0]).map(y => y[1]);
  const rang = q => (alt.includes(q) ? 2 : 0) + ((an[q] || {}).e === 1 ? 0 : 1);
  const fr = misch(repFragen(x)).sort((a, b) => rang(a) - rang(b));
  if (fr.length) los('auf', fr.slice(0, REP), wid);
}

function ende() {
  pool.querySelectorAll('.na-w').forEach(w => w.hidden = true); delete pool.dataset.auffrischen;
  const r = R; R = null; if (!r) return;
  const gemacht = Object.keys(r.erg).length, ok = Object.values(r.erg).filter(Boolean).length;
  let txt = '';
  if (r.art === 'auf' && gemacht === r.fragen.length) {
    const w = LB.jl(LB.WDH), e = w[r.tid] || { n: 0 }, t = woche(r.tid), n = r.fragen.length, soll = Math.ceil(n * 0.6);
    e.u = r.fragen;
    if (ok >= soll) {
      e.n = (e.n || 0) + 1;
      if (e.n >= 3) { e.g = 1; delete e.d; txt = `<b>${ok} von ${n} richtig.</b> ${esc(t.w)} ist jetzt gefestigt und kommt bis zur Prüfung nicht mehr.`; }
      else { e.d = LB.termin(e.n, D.exam); txt = `<b>${ok} von ${n} richtig.</b> Nächste Repetition von ${esc(t.w)} ${e.d ? 'in ' + LB.tage(LB.heute(), e.d) + ' Tagen' : 'vor der Prüfung nicht mehr nötig'}. +3 Punkte`; }
      w[r.tid] = e; LB.js(LB.WDH, w); LB.punkte(3);
    } else {
      /* Nicht bestanden: falsche Aufgaben gelten als nicht gelöst und liegen auf dem Stapel, die Woche kommt in 3 Tagen wieder (Stufe von vorn) */
      const an = LB.jl(AK); Object.entries(r.erg).forEach(([q, g]) => { if (!g && an[q]) an[q].ok = 0; }); LB.js(AK, an);
      e.n = 0; e.d = LB.termin(0, D.exam); w[r.tid] = e; LB.js(LB.WDH, w);
      txt = `<b>${ok} von ${n} richtig.</b> Für ${esc(t.w)} braucht es mindestens ${soll}. Die Fehler liegen auf dem Stapel, die Repetition kommt ${e.d ? 'in ' + LB.tage(LB.heute(), e.d) + ' Tagen' : 'vor der Prüfung'} nochmals. <a href="${esc(t.u)}">Woche nochmals anschauen</a>`;
    }
  } else if (r.art === 'fehler' && gemacht) {
    const weg = Object.entries(r.erg).filter(([q, g]) => g && !(LB.jl(AK)[q] || {}).st).length;
    txt = `<b>${ok} von ${gemacht} richtig.</b> ${weg ? `${weg} ${weg === 1 ? 'Frage ist' : 'Fragen sind'} vom Stapel, +${weg * 2} Punkte.` : ok ? 'Fragen von heute kommen erst ab morgen vom Stapel.' : 'Schau dir die Erklärungen an und versuch es morgen nochmals.'}`;
  }
  runde.hidden = true; start.hidden = false; uebersicht();
  if (txt) { const p = document.createElement('p'); p.className = 'na-erg'; p.innerHTML = txt; start.prepend(p); }
  start.scrollIntoView({ block: 'start' });
}

uebersicht();
addEventListener('storage', e => { if (!R && [AK, SK, LB.WDH].includes(e.key)) uebersicht(); });
const p = new URLSearchParams(location.search);
if (p.get('auf') && woche(p.get('auf'))) auffrischen(p.get('auf')); else if (p.get('runde') === 'fehler') fehlerRunde();
});
