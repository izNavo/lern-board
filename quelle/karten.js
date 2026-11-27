/* Lernkarten-Trainer: neue Karten lernen, dann in wachsenden Abständen wiederholen (Leitner-Fächer 1 bis 6) */
(() => {
const D = JSON.parse(document.getElementById('kdata').textContent);
const KEY = 'lernboard-karten-v1', PREF = 'lernboard-karten-pref-' + D.mod;
const load = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let S = load(KEY);
const P = Object.assign({weeks: D.weeks.map(w => w.id), neu: 10}, load(PREF));
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

/* Tage als Text 'JJJJ-MM-TT' (lokal), damit Sommerzeit nichts verschiebt */
const tag = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const IV = [0, 1, 3, 7, 14, 30, 60];          // Abstand in Tagen je Fach
const bisPruefung = (() => { if (!D.exam) return 0; const p = new Date(D.exam), h = new Date();
  p.setHours(0, 0, 0, 0); h.setHours(0, 0, 0, 0); return Math.round((p - h) / 864e5); })();
const fach = b => Math.max(1, Math.min(6, b));
const tage = b => { let t = IV[fach(b)]; if (bisPruefung > 1) t = Math.min(t, bisPruefung - 1); return Math.max(1, t); };
const wann = t => t <= 1 ? 'morgen' : `in ${t} Tagen`;
const status = c => { const s = S[c.id]; if (!s) return 'neu'; if (s.d <= tag()) return 'faellig'; return s.b >= 4 ? 'sitzt' : 'lern'; };
const auswahl = () => D.cards.filter(c => P.weeks.includes(c.w));
const titel = w => (D.weeks.find(x => x.id === w) || {}).titel || '';
const speichern = () => store(KEY, S);
const mischen = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Auswahl ---------- */
function wochenliste() {
  const html = D.weeks.map(w => {
    const cs = D.cards.filter(c => c.w === w.id), n = k => cs.filter(c => status(c) === k).length;
    return `<label class="kt-w"><input type="checkbox" value="${esc(w.id)}"${P.weeks.includes(w.id) ? ' checked' : ''}>`
      + `<span><b>${esc(w.id)}</b> ${esc(w.titel)}<small><i class="dot kt-neu"></i>${n('neu')}<i class="dot" data-s="2"></i>${n('faellig')}`
      + `<i class="dot kt-lern"></i>${n('lern')}<i class="dot" data-s="3"></i>${n('sitzt')}</small></span></label>`;
  }).join('');
  ['kt-weeks', 'kt-mob'].forEach(id => { const el = $(id); if (el) el.innerHTML = html; });
}
function uebersicht() {
  wochenliste();
  document.querySelectorAll('.kurz[data-w]').forEach(s => { s.hidden = !P.weeks.includes(s.dataset.w); });
  if ($('kt-leer')) $('kt-leer').hidden = P.weeks.length > 0;
  const cs = auswahl(), n = k => cs.filter(c => status(c) === k).length;
  const due = n('faellig'), neu = n('neu');
  $('kt-n-due').textContent = due; $('kt-n-new').textContent = neu; $('kt-n-ok').textContent = n('sitzt'); $('kt-n-sel').textContent = cs.length;
  document.querySelectorAll('#kt-new button').forEach(b => b.classList.toggle('on', +b.dataset.n === P.neu));
  const runde = due + Math.min(neu, P.neu);
  $('kt-start').disabled = !runde; $('kt-free').disabled = !cs.length;
  $('kt-hard').disabled = !cs.some(c => S[c.id] && S[c.id].b <= 2);
  let info;
  if (!cs.length) info = 'Wähle links mindestens eine Woche aus.';
  else if (runde) info = `Nächste Runde: ${due ? due + ' Wiederholung' + (due > 1 ? 'en' : '') : 'keine Wiederholungen'} und ${Math.min(neu, P.neu)} neue Karte${Math.min(neu, P.neu) === 1 ? '' : 'n'}.`;
  else {
    const naechst = cs.filter(c => S[c.id]).map(c => S[c.id].d).sort()[0];
    const m = naechst ? cs.filter(c => S[c.id] && S[c.id].d === naechst).length : 0;
    info = naechst ? `Alles erledigt für heute. Nächste Wiederholung am ${naechst.split('-').reverse().join('.')} (${m} Karte${m > 1 ? 'n' : ''}).` : 'Alles erledigt.';
  }
  $('kt-info').textContent = info;
}
document.addEventListener('change', e => {
  const box = e.target.closest('.kt-w input'); if (!box) return;
  const root = box.closest('#kt-weeks, #kt-mob');
  P.weeks = [...root.querySelectorAll('input:checked')].map(i => i.value); store(PREF, P); uebersicht();
});
$('kt-all').onclick = () => { P.weeks = D.weeks.map(w => w.id); store(PREF, P); uebersicht(); };
$('kt-none').onclick = () => { P.weeks = []; store(PREF, P); uebersicht(); };
$('kt-new').onclick = e => { const b = e.target.closest('button'); if (!b) return; P.neu = +b.dataset.n; store(PREF, P); uebersicht(); };
$('kt-reset').onclick = () => {
  const cs = auswahl(); if (!cs.length) return;
  if (!confirm(`Fortschritt von ${cs.length} Karten (${P.weeks.join(', ')}) zurücksetzen? Sie gelten danach wieder als neu.`)) return;
  cs.forEach(c => delete S[c.id]); speichern(); uebersicht();
};

/* ---------- Runde ---------- */
let Q = [], modus = 'lernen', lern = {}, fertig = 0, gesamt = 0, cur = null;
const ansicht = v => { $('kt-setup').hidden = v !== 'setup'; $('kt-run').hidden = v !== 'run'; $('kt-done').hidden = v !== 'done'; };
function start(m) {
  modus = m; lern = {}; fertig = 0;
  const cs = auswahl();
  if (m === 'lernen') {
    const due = cs.filter(c => status(c) === 'faellig').sort((a, b) => (S[a.id].d < S[b.id].d ? -1 : 1));
    const neu = cs.filter(c => !S[c.id]).slice(0, P.neu);
    neu.forEach(c => { lern[c.id] = 0; });
    Q = [...due, ...neu];
  } else Q = mischen(cs.filter(c => m === 'frei' || (S[c.id] && S[c.id].b <= 2)));
  gesamt = Q.length; if (!gesamt) return;
  ansicht('run'); $('karten').scrollIntoView({behavior: 'smooth'}); naechste();
}
const entfokus = () => { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); };
function naechste() {
  entfokus();
  if (!Q.length) return ende();
  cur = Q.shift();
  $('kt-wk').textContent = cur.w + ' · ' + titel(cur.w);
  $('kt-q').innerHTML = cur.q; $('kt-a').innerHTML = cur.a; $('kt-a').hidden = true;
  $('kt-tag').textContent = modus !== 'lernen' ? 'Üben' : !(cur.id in lern) ? 'Wiederholung' : S[cur.id] ? 'Nochmal lernen' : 'Neu';
  $('kt-tag').dataset.t = $('kt-tag').textContent;
  $('kt-show').hidden = false; $('kt-rate').hidden = true;
  $('kt-count').textContent = `${fertig} von ${gesamt} Karten erledigt`;
  $('kt-prog').style.width = (fertig / gesamt * 100) + '%';
}
function folge(r) {
  if (modus !== 'lernen') return r <= 1 ? 'kommt gleich wieder' : 'erledigt';
  if (r === 0) return 'gleich nochmal';
  const s = S[cur.id];
  if (cur.id in lern) {
    if (r === 1) return 'gleich nochmal';
    if (r === 2) return lern[cur.id] >= 1 ? wann(tage(1)) : 'später in dieser Runde';
    return wann(tage(2));
  }
  return wann(tage(r === 1 ? s.b : s.b + (r === 2 ? 1 : 2)));
}
function zeigen() {
  entfokus();
  $('kt-a').hidden = false; $('kt-show').hidden = true; $('kt-rate').hidden = false;
  $('kt-rate').querySelectorAll('button').forEach(b => { b.querySelector('small').textContent = folge(+b.dataset.r); });
}
function plane(c, b) { S[c.id] = {b: fach(b), d: tag(tage(b)), f: (S[c.id] && S[c.id].f) || 0}; speichern(); }
function bewerten(r) {
  const c = cur, s = S[c.id], zurueck = k => Q.splice(Math.min(Q.length, k), 0, c);
  if (modus !== 'lernen') { if (r <= 1) zurueck(r === 0 ? 2 : 4); else fertig++; return naechste(); }
  if (r === 0) {
    if (!(c.id in lern)) { S[c.id] = {b: 1, d: s.d, f: (s.f || 0) + 1}; speichern(); }   // vergessen: zurück in Fach 1, bleibt fällig
    lern[c.id] = S[c.id] ? 1 : 0;
    zurueck(2);
  } else if (c.id in lern) {
    if (r === 1) zurueck(3);
    else if (r === 2 && lern[c.id] < 1) { lern[c.id]++; zurueck(4); }
    else { plane(c, r === 3 ? 2 : 1); delete lern[c.id]; fertig++; }
  } else { plane(c, r === 1 ? s.b : s.b + (r === 2 ? 1 : 2)); fertig++; }
  naechste();
}
function ende() {
  ansicht('done');
  const cs = auswahl(), morgen = cs.filter(c => S[c.id] && S[c.id].d === tag(1)).length, neu = cs.filter(c => !S[c.id]).length;
  let t = `Du hast ${gesamt} Karte${gesamt > 1 ? 'n' : ''} bearbeitet.`;
  if (modus === 'lernen') t += (morgen ? ` Morgen ${morgen > 1 ? 'kommen' : 'kommt'} ${morgen} Karte${morgen > 1 ? 'n' : ''} zur Wiederholung.` : '')
    + (neu ? ` ${neu} neue Karte${neu > 1 ? 'n warten' : ' wartet'} noch.` : '');
  else t += ' Im freien Üben bleibt dein Lernplan unverändert.';
  $('kt-done-txt').textContent = t;
}
$('kt-start').onclick = () => start('lernen');
$('kt-free').onclick = () => start('frei');
$('kt-hard').onclick = () => start('schwer');
$('kt-show').onclick = zeigen;
$('kt-rate').onclick = e => { const b = e.target.closest('button'); if (b) bewerten(+b.dataset.r); };
$('kt-stop').onclick = () => { ansicht('setup'); uebersicht(); $('karten').scrollIntoView(); };
$('kt-back').onclick = () => { ansicht('setup'); uebersicht(); $('karten').scrollIntoView(); };
document.addEventListener('keydown', e => {
  if ($('kt-run').hidden || e.target.matches('input, textarea')) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('button')) return;   // Knopf mit Fokus: Browser klickt selbst
  if ((e.key === ' ' || e.key === 'Enter') && !$('kt-show').hidden) { e.preventDefault(); zeigen(); }
  else if ('1234'.includes(e.key) && e.key.length === 1 && !$('kt-rate').hidden) { e.preventDefault(); bewerten(+e.key - 1); }
});
addEventListener('storage', e => { if (e.key === KEY) { S = load(KEY); if (!$('kt-setup').hidden) uebersicht(); } });
uebersicht();
})();
