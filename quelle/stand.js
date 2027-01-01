/* Lernstand (Startseite, #lernstand): eigener Stand über alle Module mit Tagen bis zur Prüfung und Tagesziel, Total,
   darunter aufklappbar der Stand der anderen. Gezählt werden die Themen der Wochen, ohne Probeprüfungen.
   Der eigene Stand kommt aus diesem Browser, der Stand der anderen aus der Datenbank (Funktion lernstand_alle). */
(() => {
const box = document.getElementById('st-inhalt'); if (!box || !window.LB) return;
const API = 'https://wchukrhzaqktwbvzmgts.supabase.co/rest/v1/rpc/lernstand_alle', KEY = 'sb_publishable_rff0BTLSn4WcPm-xuMRKuQ_leL2RzBV';
const SK = 'lernboard-status-v1', AK = 'lernboard-antwort-v1';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tsd = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
const eins = x => x > 0 && x < 0.1 ? '0.1' : x >= 9.95 ? String(Math.ceil(x - 1e-9)) : x.toFixed(1).replace('.0', '');
const mz = (n, e, m) => n === 1 ? e : m;
const mail = () => { try { return localStorage.getItem('lernstand-mail') || ''; } catch (e) { return ''; } };
let andere = null, fehler = false, offen = false, zeit = 0;

const css = document.createElement('style');
css.textContent = `
.st-inhalt{margin:26px 0 40px;display:grid;gap:18px}
.st-karte{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:20px clamp(14px,3vw,26px)}
.st-karte h2{margin:0 0 4px;font-size:22px}.st-sub{color:var(--soft);font-size:13.5px;margin:0 0 10px}
.st-z{display:grid;grid-template-columns:40px minmax(0,1fr) 92px 210px;gap:16px;align-items:center;padding:15px 0;border-top:1px solid var(--line);color:var(--ink);text-decoration:none}
a.st-z:hover .st-n b{text-decoration:underline}
.st-i{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--c);color:#16121f}.st-i svg{width:21px;height:21px}
.st-n{min-width:0}.st-n b{display:block;font-size:16px}.st-n small,.st-d small,.st-p small{color:var(--soft);font-size:13px}
.st-bar{display:flex;height:9px;border-radius:99px;overflow:hidden;background:var(--surf2);margin:8px 0 6px}.st-bar i{display:block;height:100%;background:var(--c)}.st-bar i+i{opacity:.4}
.st-d{text-align:center}.st-d b{display:block;font:700 30px/1 Outfit,sans-serif;color:var(--c)}.st-d small{display:block;margin-top:4px}
.st-p{background:var(--surf);border-radius:14px;padding:10px 14px}.st-p b{display:block;font:700 17px Outfit,sans-serif}.st-p small{display:block;margin-top:1px}
.st-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
.st-k{background:var(--surf);border-radius:16px;padding:16px 18px;--c:var(--mod,#e59ad6)}
.st-k>small{color:var(--soft);font-size:13.5px}.st-k>b{display:block;font:700 28px/1.15 Outfit,sans-serif;margin-top:2px}.st-k>b span{font-size:16px;font-weight:500;color:var(--soft)}
.st-k p{margin:6px 0 14px;font-size:14.5px;color:var(--ink)}.st-k p b{color:var(--c);font:700 20px Outfit,sans-serif}
.st-fuss{font-size:13px;color:var(--mute);margin:14px 0 0}
.st-auf{padding:0;overflow:hidden}.st-auf summary{display:flex;align-items:center;gap:12px;padding:18px clamp(14px,3vw,26px);cursor:pointer;list-style:none;font:600 20px Outfit,sans-serif;color:var(--ink)}
.st-auf summary::-webkit-details-marker,.st-auf summary::before{display:none!important}.st-auf summary::after{content:"";width:9px;height:9px;border:solid var(--soft);border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 4px 0 auto;transition:transform .2s}.st-auf[open] summary::after{transform:rotate(-135deg);margin-top:4px}
.st-auf summary small{color:var(--soft);font:400 14px Inter,sans-serif}.st-auf summary:hover{background:var(--surf)}
.st-leute{padding:0 clamp(14px,3vw,26px) 18px}
.st-l{padding:16px 0;border-top:1px solid var(--line)}
.st-l header{display:flex;align-items:center;gap:12px}.st-l header .av{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;font-weight:800;font-size:13px;color:#17121a}
.st-l header div{min-width:0;flex:1}.st-l header b{display:block;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st-l header small{color:var(--soft);font-size:13px}
.st-l header .pz{font:700 20px Outfit,sans-serif}
.st-ms{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px 18px;margin-top:12px}
.st-m{font-size:13px;color:var(--soft)}.st-m span{display:flex;justify-content:space-between;gap:8px}.st-m b{color:var(--ink)}.st-m .st-bar{height:6px;margin:5px 0 3px}
.st-leer{color:var(--soft);font-size:14px;margin:0;padding:4px 0 6px}
@media(max-width:760px){.st-z{grid-template-columns:40px minmax(0,1fr) auto;gap:10px 12px}.st-p{grid-column:1/-1}.st-d b{font-size:26px}.st-t{grid-template-columns:minmax(0,1fr)}.st-auf summary{flex-wrap:wrap}.st-auf summary small{order:3;flex-basis:100%}}
@media print{#lernstand{display:none!important}}`;
document.head.appendChild(css);

/* Stand eines Moduls. w = {Wochen-ID: [sitzt, teilweise]} */
function modul(m, w) {
  let s = 0, t = 0, n = 0, sw = 0;
  m.wochen.forEach(x => { const l = x.themen.length, [a, b] = w[x.id] || [0, 0], a1 = Math.min(+a || 0, l); s += a1; t += Math.min(+b || 0, l - a1); n += l; if (l && a1 === l) sw++; });
  return { m, s, t, n, sw, swn: m.wochen.length };
}
function meine(m) {
  const st = LB.jl(SK), an = LB.jl(AK), w = {};
  m.wochen.forEach(x => { w[x.id] = [x.themen.filter(i => +st[i] === 3).length, x.themen.filter(i => +st[i] === 2).length]; });
  const r = modul(m, w), qs = m.themen.filter(t => !t.p).flatMap(t => t.q || []);
  r.qn = qs.length; r.q = qs.filter(q => an[q] && an[q].ok === 1).length;
  const ex = (m.pruefung || '').slice(0, 10); r.ex = ex; r.tage = ex ? LB.tage(LB.heute(), ex) : null; r.vorbei = ex !== '' && r.tage < 0;
  /* Heute zählt als Lerntag, der Prüfungstag nicht (ausser die Prüfung ist heute) */
  const d = r.vorbei || !ex ? 0 : Math.max(1, r.tage);
  r.pt = d ? (r.n - r.s) / d : 0; r.ps = d ? (r.swn - r.sw) / d : 0; r.pq = d ? (r.qn - r.q) / d : 0;
  return r;
}
const swTakt = x => { if (x >= 0.95) return `${eins(x)} SW pro Tag`; const t = Math.max(2, Math.floor(1 / x + 1e-9)); return x > 0.67 ? '2 SW in 3 Tagen' : `1 SW alle ${t} Tage`; };
const balken = (r, c) => `<div class="st-bar" style="--c:${c}"><i style="width:${r.n ? r.s / r.n * 100 : 0}%"></i><i style="width:${r.n ? r.t / r.n * 100 : 0}%"></i></div>`;
const datum = ex => { const [, m, d] = ex.split('-'); return `${+d}.${+m}.`; };

function zeile(r) {
  const fertig = r.s === r.n, ziel = r.vorbei ? '<b>Geschrieben</b><small>zählt nicht mehr ins Tagesziel</small>' : fertig ? '<b>Alles sitzt</b><small>nur noch auffrischen</small>'
    : !r.ex ? '<b>–</b><small>noch kein Prüfungsdatum</small>' : `<b>${eins(r.pt)} ${eins(r.pt) === '1' ? 'Thema' : 'Themen'} pro Tag</b><small>${r.sw < r.swn ? '≈ ' + swTakt(r.ps) : ''}</small>`;
  return `<a class="st-z" href="#${esc(r.m.id)}" style="--c:${esc(r.m.farbe)}"><span class="st-i">${r.m.icon || esc(r.m.kurz)}</span>`
    + `<div class="st-n"><b>${esc(r.m.name)}</b>${balken(r, esc(r.m.farbe))}<small>${r.s} von ${r.n} Themen sitzen${r.t ? `, ${r.t} teilweise` : ''} · ${r.sw} von ${r.swn} SW fertig</small></div>`
    + `<div class="st-d"><b>${r.vorbei ? '✓' : r.tage === null ? '–' : r.tage}</b><small>${r.vorbei ? datum(r.ex) : r.tage === null ? '' : r.tage === 0 ? 'heute!' : mz(r.tage, 'Tag', 'Tage') + ' · ' + datum(r.ex)}</small></div><div class="st-p">${ziel}</div></a>`;
}
function leute(LP) {
  const ges = LP.module.reduce((a, m) => a + m.wochen.reduce((b, w) => b + w.themen.length, 0), 0), P = LB.person || {};
  const rows = (andere || []).filter(r => !r.ich).map(r => { const ms = LP.module.map(m => modul(m, r.w || {}));
    return { ...r, ms, s: ms.reduce((a, x) => a + x.s, 0), t: ms.reduce((a, x) => a + x.t, 0), sw: ms.reduce((a, x) => a + x.sw, 0), name: r.n || (P.spass ? P.spass(r.s) : 'Ohne Namen'), seed: r.s }; })
    .filter(r => r.s + r.t > 0).sort((a, b) => b.s - a.s || b.t - a.t || a.name.localeCompare(b.name));
  const inhalt = !andere ? `<p class="st-leer">${fehler ? 'Der Lernstand der anderen ist gerade nicht erreichbar.' : 'Lädt …'}</p>` : !rows.length ? '<p class="st-leer">Noch niemand sonst hat ein Thema geschafft.</p>'
    : rows.map(r => { const ini = r.name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?', F = P.FARBEN || ['#e59ad6'];
      return `<article class="st-l"><header><span class="av" style="background:${F[(r.seed || 7) % F.length]}">${esc(ini)}</span><div><b>${esc(r.name)}</b><small>${r.s} von ${ges} Themen sitzen${r.t ? `, ${r.t} teilweise` : ''} · ${r.sw} SW fertig</small></div><span class="pz">${r.s && r.s / ges < 0.01 ? '<1' : Math.floor(r.s / ges * 100)} %</span></header>`
        + `<div class="st-ms">${r.ms.filter(x => x.s + x.t).map(x => `<div class="st-m"><span><b>${esc(x.m.name.replace(/ (for Business IT with Python|& Resource Management)$/, ''))}</b>${x.s}/${x.n}</span>${balken(x, esc(x.m.farbe))}${x.sw} von ${x.swn} SW fertig</div>`).join('')}</div></article>`; }).join('');
  return `<details class="st-karte st-auf"${offen ? ' open' : ''}><summary>So weit sind die anderen<small>${andere ? rows.length + ' ' + mz(rows.length, 'Person', 'Personen') : ''}</small></summary><div class="st-leute">${inhalt}</div></details>`;
}
function malen() {
  const LP = LB.plan; if (!LP) return;
  const alle = LP.module.map(meine).sort((a, b) => a.vorbei - b.vorbei || (a.ex || '9').localeCompare(b.ex || '9'));
  const offene = alle.filter(r => !r.vorbei), su = k => (offene.length ? offene : alle).reduce((a, r) => a + r[k], 0), s = su('s'), n = su('n'), sw = su('sw'), swn = su('swn'), q = su('q'), qn = su('qn');
  const kachel = (t, a, b, pro, wort) => `<div class="st-k"><small>${t}</small><b>${tsd(b - a)} <span>noch offen</span></b><p>${pro > 0 ? `Ab heute <b>${eins(pro)}</b> ${wort} pro Tag` : 'Alles geschafft'}</p><div class="st-bar"><i style="width:${b ? a / b * 100 : 0}%"></i></div><small>${tsd(a)} von ${tsd(b)} geschafft</small></div>`;
  box.innerHTML = `<section class="st-karte"><h2>Dein Lernstand</h2><p class="st-sub">Nächste Prüfung zuerst. Rechts steht, wie viel du ab heute täglich schaffen musst.${mail() ? '' : ' Ohne Anmeldung siehst du nur, was in diesem Browser gespeichert ist.'}</p>${alle.map(zeile).join('')}</section>`
    + `<section class="st-karte"><h2>Das musst du noch machen</h2><p class="st-sub">Total über alle Module, deren Prüfung noch kommt. Der Balken zeigt, was du schon geschafft hast.</p><div class="st-t">${kachel('Themen', s, n, su('pt'), 'Themen')}${kachel('Semesterwochen (SW)', sw, swn, su('ps'), 'SW')}${kachel('Aufgaben', q, qn, su('pq'), 'Aufgaben')}</div>`
    + `<p class="st-fuss">Das Tagesziel rechnet jedes Modul bis zu seiner eigenen Prüfung und zählt alle zusammen, Wochenenden inklusive. Nach jeder Prüfung fällt das Modul weg. Probeprüfungen und die Repetitionsfragen am Ende einer Woche sind nicht mitgezählt.</p></section>` + leute(LP);
  const d = box.querySelector('details'); d.addEventListener('toggle', () => { offen = d.open; if (offen) laden(); });
}
function laden() {
  if (Date.now() - zeit < 15000) return; zeit = Date.now();
  fetch(API, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ mail: mail() || null }) })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => { andere = Array.isArray(d) ? d : []; fehler = false; malen(); }).catch(() => { fehler = true; malen(); });
}
const sichtbar = () => !box.closest('[hidden]');
addEventListener('lb-plan', malen);
addEventListener('lb-ansicht', () => { if (sichtbar()) { malen(); laden(); } });
addEventListener('storage', e => { if ([SK, AK, 'lernstand-mail'].includes(e.key)) { if (e.key === 'lernstand-mail') zeit = 0; malen(); if (sichtbar()) laden(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && sichtbar()) { malen(); laden(); } });
malen(); if (sichtbar()) laden();
})();
