/* Rangliste. Startseite (#rangliste): Wochenliga, Gesamt (pro Modul) und schwierigste Aufgaben.
   Unten rechts nur ein kleiner Knopf: Platz in der Wochenliga, Punkte dieser Woche, Flamme. Ein Klick öffnet die Rangliste.
   Gesamt pro Thema: Sitzt 3, Teilweise 2, sonst 0. Wochenliga: Punkte aus lernboard-woche-v1 (siehe window.LB in app.js).
   Die Datenbank liefert alle Personen (Funktion rangliste), die eigenen Punkte kommen sofort aus diesem Browser. */
(() => {
const API = 'https://wchukrhzaqktwbvzmgts.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_rff0BTLSn4WcPm-xuMRKuQ_leL2RzBV';
const ls = window.localStorage; if (!ls || !window.fetch) return;
const SK = 'lernboard-status-v1', TAB = 'lb-tab', RANG = 'lb-rang', OFFEN = 'lb-offen';
const rpc = (fn, body) => fetch(API + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const get = k => { try { return ls.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { Storage.prototype.setItem.call(ls, k, v); } catch (e) {} };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const zahl = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
const brand = document.querySelector('a.brand'), ROOT = brand ? new URL('.', brand.href).href : new URL('.', location.href).href;
const mail = () => get('lernstand-mail') || '';
const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Spassnamen für alle ohne eigenen Namen, stabil pro Person */
const TIER = ['Alpaka', 'Axolotl', 'Biber', 'Capybara', 'Dachs', 'Erdmännchen', 'Faultier', 'Flamingo', 'Fuchs', 'Igel', 'Koala', 'Lama', 'Luchs', 'Otter', 'Panda', 'Pinguin', 'Quokka', 'Waschbär', 'Wombat', 'Yak'];
const ART = ['Anonymes', 'Geheimes', 'Stilles', 'Mysteriöses', 'Inkognito-', 'Verdecktes'];
const spass = s => { const t = TIER[s % TIER.length]; return (ART[(s >> 5) % ART.length]) + (ART[(s >> 5) % ART.length].endsWith('-') ? '' : ' ') + t; };
const FARBEN = ['#e59ad6', '#c4a8f0', '#6fa3f2', '#5bbfb5', '#f7bb45', '#d29a92', '#8fc7bd', '#e08a84', '#9cc0b8'];
const LEVEL = [[0, 'Couch-Kartoffel', '🥔'], [10, 'Aufgewacht', '☕'], [25, 'Auf Kurs', '🚲'], [50, 'Streber-Modus', '📚'], [75, 'Prüfungsmaschine', '⚙️'], [90, 'Legende', '👑']];
if (window.LB) LB.person = { spass, FARBEN };   // für den Lernstand (stand.js)
const level = proz => LEVEL.filter(l => proz >= l[0]).pop();
const SPRUECHE = ['Jeder Punkt ist ein Thema weniger, das dich an der Prüfung überrascht.', 'Teilweise ist gut. Sitzt ist besser.', 'Nicht vergleichen, überholen.',
  'Zehn Minuten jetzt sind mehr wert als zwei Stunden in der Nacht vor der Prüfung.', 'Wer zuletzt lernt, lernt am meisten. Leider unter Zeitdruck.', 'Die Rangliste schläft nie. Du schon, aber erst nach einem Thema.'];

let kat = null, daten = null, tab = get(TAB) || 'woche', modt = get('lb-modt') || 'global', fehler = false, schwer = null;

/* Eigene Punkte direkt aus dem lokalen Status */
const eigene = () => { let s = {}; try { s = JSON.parse(get(SK) || '{}') || {}; } catch (e) {}
  const p = {}; Object.entries(s).forEach(([k, v]) => { const m = k.split('/')[0]; if ([2, 3].includes(+v) && k.split('/').length >= 3) p[m] = (p[m] || 0) + +v; }); return p; };
const summe = p => Object.values(p || {}).reduce((a, b) => a + b, 0);
const maxi = t => !kat ? 0 : t === 'global' ? kat.reduce((a, m) => a + 3 * m.themen, 0) : 3 * ((kat.find(m => m.id === t) || {}).themen || 0);
const punkte = (p, t) => Math.min(t === 'global' ? summe(p) : (p[t] || 0), maxi(t) || Infinity);

function liste(t) {
  const rows = (daten || []).map(r => ({ ...r }));
  let ich = rows.find(r => r.ich);
  if (mail()) { if (!ich) { ich = { n: get('lernstand-name') || null, s: 0, ich: true, p: {}, w: 0, r: 0 }; rows.push(ich); }
    ich.p = eigene(); ich.n = get('lernstand-name') || ich.n; ich.wo = window.LB ? LB.wochenpunkte() : ich.wo; }
  rows.forEach(r => { r.pk = t === 'woche' ? (r.wo || 0) : punkte(r.p, t); r.name = r.n || spass(r.s); });
  const sicht = rows.sort((a, b) => b.pk - a.pk || (a.ich ? -1 : b.ich ? 1 : 0) || a.name.localeCompare(b.name));
  sicht.forEach((r, i) => { r.rang = i && sicht[i - 1].pk === r.pk ? sicht[i - 1].rang : i + 1; });
  return sicht;
}

/* ---------- Oberfläche ---------- */
const css = document.createElement('style');
css.textContent = `
.lb{position:fixed;right:20px;bottom:20px;z-index:59;font-size:14.5px;color:var(--ink);--lbm:var(--mod,#e59ad6)}
.lb-pill{position:relative;display:flex;align-items:center;gap:0;border:1px solid color-mix(in srgb,var(--lbm) 35%,var(--line));background:color-mix(in srgb,var(--lbm) 10%,var(--panel));color:var(--ink);border-radius:99px;padding:5px;font:inherit;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:.85;text-decoration:none;transition:transform .15s,opacity .2s,padding .25s,gap .25s,box-shadow .2s}
.lb-pill .tx{max-width:0;max-height:0;opacity:0;overflow:hidden;white-space:nowrap;transition:max-width .3s ease,opacity .2s}
.lb-pill:hover,.lb-pill:focus-visible{opacity:1;gap:10px;padding:8px 16px 8px 8px;transform:translateY(-2px);box-shadow:0 12px 34px rgba(0,0,0,.45);border-color:color-mix(in srgb,var(--lbm) 55%,var(--line))}
.lb-pill:hover .tx,.lb-pill:focus-visible .tx{max-width:300px;max-height:60px;opacity:1}
.lb-pill .pk{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--lbm);font-size:18px}
.lb-pill b{font-size:15px}.lb-pill small{display:block;color:var(--soft);font-size:12px;line-height:1.2;text-align:left}
.lb-pill .plus{position:absolute;right:6px;top:-10px;font-weight:800;color:var(--s3,#3fd3e8);pointer-events:none;animation:lb-plus 1.4s ease-out forwards}
@keyframes lb-plus{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-34px)}}
.board.rl-an .lb{display:none}
.lb-pill{font:inherit}
.lb-akt{position:absolute;left:30px;top:3px;width:10px;height:10px;border-radius:50%;background:#3ccf7a;border:2px solid var(--panel,#1d1a24);box-shadow:0 0 0 0 rgba(60,207,122,.6);animation:lb-gr 2s infinite}
@keyframes lb-gr{0%{box-shadow:0 0 0 0 rgba(60,207,122,.55)}70%{box-shadow:0 0 0 7px rgba(60,207,122,0)}100%{box-shadow:0 0 0 0 rgba(60,207,122,0)}}
.lb-av.akt{box-shadow:0 0 0 2px var(--panel,#1d1a24),0 0 0 4px #3ccf7a}
.lb-tag.study{background:rgba(60,207,122,.16);color:#5fe39a;border:1px solid rgba(60,207,122,.4)}
.lb-pop{position:absolute;right:0;bottom:calc(100% + 10px);width:300px;max-width:calc(100vw - 24px);background:var(--panel,#1d1a24);border:1px solid color-mix(in srgb,var(--lbm) 35%,var(--line));border-radius:18px;padding:14px 14px 12px;box-shadow:0 20px 50px rgba(0,0,0,.5);animation:lp-auf .2s ease-out}
.lb-pop[hidden]{display:none}
@keyframes lp-auf{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.lp-kopf{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px}.lp-kopf b{font:700 16px Outfit,sans-serif;display:block}.lp-kopf small{color:var(--soft);font-size:12px;display:flex;align-items:center;gap:6px}
.lp-dot{width:8px;height:8px;border-radius:50%;background:#3ccf7a;display:inline-block}
.lb-x{border:0;background:var(--surf);color:var(--soft);width:28px;height:28px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer}.lb-x:hover{color:var(--ink)}
.lp-rows{display:flex;flex-direction:column;gap:2px}
.lp-row{display:grid;grid-template-columns:24px 28px 1fr auto;align-items:center;gap:8px;padding:5px 6px;border-radius:10px;font-size:13.5px}
.lp-row.ich{background:color-mix(in srgb,var(--lbm) 16%,transparent)}
.lp-row .rg{text-align:center;color:var(--mute);font-weight:700;font-size:13px}
.lp-row .lb-av{width:26px;height:26px;font-size:11px}
.lp-row .nm{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lp-row .lb-tag{margin-left:5px}
.lp-gap{text-align:center;color:var(--mute);line-height:.8}
.lp-leer{color:var(--soft);font-size:13px;margin:4px 0 8px}
.lp-alle{display:block;margin-top:10px;padding:9px;text-align:center;border-radius:12px;background:var(--surf);color:var(--ink);text-decoration:none;font-weight:600;font-size:13.5px}.lp-alle:hover{background:var(--surf2)}
@media (prefers-reduced-motion:reduce){.lb-akt{animation:none}}
.rl-inhalt{--lbm:var(--mod,#e59ad6);margin:26px 0 40px;display:grid;gap:18px}
.rl-tabs{display:flex;gap:8px;flex-wrap:wrap}
.rl-tabs button,.rl-chips button{border:1px solid var(--line);background:var(--surf);color:var(--soft);border-radius:99px;padding:8px 16px;font:inherit;font-size:14.5px;cursor:pointer}
.rl-tabs button.on{background:var(--lbm);border-color:transparent;color:#17121a;font-weight:700}
.rl-chips{display:flex;gap:6px;flex-wrap:wrap}.rl-chips button{padding:4px 12px;font-size:13px}
.rl-chips button.on{background:var(--c,var(--lbm));border-color:transparent;color:#17121a;font-weight:700}
.rl-karte{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:20px clamp(14px,3vw,26px)}
.rl-zwei{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;align-items:start}
@media(max-width:980px){.rl-zwei{grid-template-columns:minmax(0,1fr)}}
.rl-karte h3{margin:0 0 4px;font-size:18px}.rl-karte .sub{color:var(--soft);font-size:13.5px;margin:0 0 12px}
.rl-ziel{border-radius:14px;padding:12px 14px;background:color-mix(in srgb,var(--lbm) 12%,transparent);border:1px solid color-mix(in srgb,var(--lbm) 35%,transparent);margin-bottom:10px;font-size:14.5px}
.rl-ziel b{color:var(--lbm)}
.rl-sieger{color:var(--soft);font-size:13.5px;margin:8px 0 0}
.rl-tab{width:100%;border-collapse:collapse;font-size:14px}.rl-tab td{padding:7px 4px;border-bottom:1px solid var(--line)}.rl-tab td:last-child{text-align:right;font-weight:700;white-space:nowrap}
.rl-q{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;padding:10px 6px;border-bottom:1px solid var(--line)}
.rl-q .rg{color:var(--mute);font-weight:800;text-align:right}.rl-q small{display:block;color:var(--mute);font-size:12px;margin-top:2px}
.rl-q .mk{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:7px;margin-right:8px;vertical-align:-5px;background:var(--c);color:#17121a}.rl-q .mk svg{width:14px;height:14px}.rl-chips button{display:inline-flex;align-items:center;gap:7px}.rl-chips .ci{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:6px;background:var(--c);color:#17121a;margin-left:-6px}.rl-chips .ci svg{width:13px;height:13px}.rl-chips button.on .ci{background:#17121a;color:var(--c)}
.rl-q a.btn{font-size:13px;padding:5px 12px;white-space:nowrap}
.lb-pod{display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:end;gap:8px;margin:8px 0 12px}
.lb-pod>div{text-align:center;min-width:0}
.lb-pod .med{font-size:24px;line-height:1}.lb-pod .p1 .med{font-size:30px;animation:lb-wipp 2.4s ease-in-out infinite}
@keyframes lb-wipp{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) translateY(-2px)}}
.lb-pod .nm{font-weight:700;font-size:13.5px;margin:4px 0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lb-pod .pt{font-size:12px;color:var(--soft)}
.lb-pod .sockel{margin-top:6px;border-radius:12px 12px 4px 4px;display:grid;place-items:center;font-weight:800;font-size:20px;color:#17121a}
.lb-pod .p1 .sockel{height:74px;background:linear-gradient(180deg,#ffe08a,#e9b43c);box-shadow:0 0 24px rgba(247,200,80,.35)}
.lb-pod .p2 .sockel{height:52px;background:linear-gradient(180deg,#eef0f6,#aab2c4)}
.lb-pod .p3 .sockel{height:38px;background:linear-gradient(180deg,#f1c09a,#c78553)}
.lb-pod .ich .nm{color:var(--lbm)}
.lb-av{display:inline-grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;font-weight:800;font-size:12.5px;color:#17121a}
.lb-pod .lb-av{width:42px;height:42px;font-size:15px;margin-top:6px}.lb-pod .p1 .lb-av{width:50px;height:50px;font-size:17px;outline:3px solid #f7c850;outline-offset:2px}
.lb-alle{font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--mute);margin:4px 8px 6px}
.lb-rows{display:flex;flex-direction:column;gap:4px}
.lb-row{display:grid;grid-template-columns:26px 30px 1fr auto;align-items:center;gap:9px;padding:7px 8px;border-radius:12px}
.lb-row.ich{background:color-mix(in srgb,var(--lbm) 16%,transparent);outline:1px solid color-mix(in srgb,var(--lbm) 45%,transparent)}
.lb-row .rg{color:var(--mute);font-weight:700;text-align:right;font-size:13px}
.lb-row .nm{min-width:0}.lb-row .nm b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lb-row .nm small{color:var(--mute);font-size:11.5px}
.lb-row .bar{height:5px;border-radius:9px;background:var(--surf2);margin-top:4px;overflow:hidden}.lb-row .bar i{display:block;height:100%;border-radius:9px;background:var(--lbm)}
.lb-row .pt{text-align:right;font-size:13px;white-space:nowrap}.lb-row .pt b{font-size:14.5px}.lb-row .pt small{display:block;color:var(--mute);font-size:11px}
.lb-tag{display:inline-block;font-size:11px;padding:0 6px;border-radius:99px;background:var(--surf2);color:var(--soft);margin-left:4px;vertical-align:1px}
.lb-tag.du{background:var(--lbm);color:#17121a;font-weight:700}.lb-tag.auf{background:color-mix(in srgb,var(--s3,#3fd3e8) 25%,transparent);color:var(--ink)}
.lb-leer{text-align:center;color:var(--mute);padding:26px 10px}
.rl-leg{font-size:12.5px;color:var(--mute);margin-top:10px}
.rl-name button{border:0;background:var(--lbm);color:#17121a;font:inherit;font-weight:700;font-size:13px;border-radius:9px;padding:5px 11px;cursor:pointer;margin-left:6px}
.lb-kon{position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden}
.lb-kon i{position:absolute;top:-12px;width:8px;height:12px;border-radius:2px;animation:lb-fall linear forwards}
@keyframes lb-fall{to{transform:translate(var(--dx),105vh) rotate(var(--rot));opacity:.9}}
.lb-toast{position:fixed;left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100vw - 32px);bottom:90px;z-index:81;background:var(--panel);border:1px solid var(--lbm);border-radius:14px;padding:10px 16px;font-weight:700;box-shadow:0 16px 40px rgba(0,0,0,.5);animation:lb-auf .3s ease-out}
@keyframes lb-auf{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
@media(max-width:600px){.lb{right:12px;bottom:12px}.lb-pill .pk{width:30px;height:30px;font-size:16px}.rl-q{grid-template-columns:22px 1fr}.rl-q a.btn{grid-column:2;justify-self:start}}
@media print{.lb,.lb-kon,.lb-toast{display:none!important}}`;
document.head.appendChild(css);

const box = document.createElement('div'); box.className = 'lb'; document.body.appendChild(box);
const seite = document.getElementById('rl-inhalt');
const av = r => { const ini = r.name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return `<span class="lb-av${aktiv(r) ? ' akt' : ''}" style="background:${FARBEN[(r.s || 7) % FARBEN.length]}"${aktiv(r) ? ` title="Lernt gerade (aktiv vor ${r.ak ? r.ak + ' Min.' : 'weniger als 1 Min.'})"` : ''}>${esc(ini)}</span>`; };
/* Study: in den letzten 15 Minuten etwas gelöst (Datenbank liefert ak = Minuten seit der letzten Speicherung, sonst null) */
const aktiv = r => r.ak != null && r.ak <= 15;
const study = r => aktiv(r) ? '<span class="lb-tag study">Study</span>' : '';

/* Login-Karte von „Lernstand speichern“ liegt auch unten rechts: dann darüber setzen */
const platz = () => { const k = [...document.querySelectorAll('.ls-karte,.ls-pill')].find(e => !e.hidden && e.getClientRects().length && getComputedStyle(e).display !== 'none');
  box.style.bottom = k ? (innerHeight - k.getBoundingClientRect().top + 12) + 'px' : ''; };
const tageBisMontag = () => { const d = new Date().getDay(); return d === 1 ? 7 : (8 - d) % 7; };

/* Kleiner Knopf unten rechts, ein Klick öffnet eine kleine Wochenliga (Klick daneben oder × schliesst sie) */
let popOffen = false;
function knopf() {
  const w = liste('woche'), me = w.find(r => r.ich);
  const t = !mail() ? '<b>Rangliste</b><small>Wer lernt diese Woche am meisten?</small>'
    : `<b>${me && me.pk ? 'Platz ' + me.rang + ' · Wochenliga' : 'Wochenliga'}</b><small>${zahl(me ? me.pk : 0)} ${me && me.pk === 1 ? 'Punkt' : 'Punkte'} diese Woche${me && me.r ? ' · 🔥 ' + me.r : ''}</small>`;
  const nAkt = w.filter(aktiv).length;
  box.innerHTML = `<div class="lb-pop" role="dialog" aria-label="Wochenliga"${popOffen ? '' : ' hidden'}>${popInhalt(w, me)}</div>`
    + `<button type="button" class="lb-pill" aria-expanded="${popOffen}" title="Wochenliga"><span class="pk">🏆</span>${nAkt ? `<span class="lb-akt" title="${nAkt} ${nAkt === 1 ? 'Person lernt' : 'Personen lernen'} gerade"></span>` : ''}<span class="tx">${t}</span></button>`;
  box.querySelector('.lb-pill').onclick = e => { e.stopPropagation(); popOffen = !popOffen; if (popOffen) { ladeZeit = 0; laden(); } knopf(); };
  const x = box.querySelector('.lb-x'); if (x) x.onclick = () => { popOffen = false; knopf(); };
  platz();
}
function popInhalt(w, me) {
  const top = w.slice(0, 5), mitIch = me && !top.includes(me) ? top.concat([me]) : top, nAkt = w.filter(aktiv).length;
  const zeile = r => `<div class="lp-row${r.ich ? ' ich' : ''}"><span class="rg">${r.rang <= 3 && r.pk ? ['🥇', '🥈', '🥉'][r.rang - 1] : r.rang}</span>${av(r)}<span class="nm">${esc(r.name)}${r.ich ? ' <span class="lb-tag du">du</span>' : ''}${study(r)}</span><b>${zahl(r.pk)}</b></div>`;
  return `<div class="lp-kopf"><div><b>Wochenliga</b><small>${nAkt ? `<i class="lp-dot"></i>${nAkt} ${nAkt === 1 ? 'lernt' : 'lernen'} gerade` : 'Neue Woche ' + (tageBisMontag() === 1 ? 'morgen' : 'in ' + tageBisMontag() + ' Tagen')}</small></div><button type="button" class="lb-x" aria-label="Schliessen">×</button></div>`
    + (!mail() ? '<p class="lp-leer">Melde dich unten rechts mit deiner E-Mail an, dann spielst du mit.</p>' : '')
    + (fehler && !daten ? '<p class="lp-leer">Rangliste gerade nicht erreichbar.</p>' : mitIch.length ? `<div class="lp-rows">${mitIch.map((r, i) => (i === 5 && r.rang > 6 ? '<div class="lp-gap">⋯</div>' : '') + zeile(r)).join('')}</div>` : '<p class="lp-leer">Noch niemand hat diese Woche Punkte.</p>')
    + `<a class="lp-alle" href="${ROOT}index.html#rangliste">Ganze Rangliste ansehen →</a>`;
}
document.addEventListener('click', e => { if (popOffen && !box.contains(e.target)) { popOffen = false; knopf(); } });
document.addEventListener('keydown', e => { if (popOffen && e.key === 'Escape') { popOffen = false; knopf(); } });

/* Liste mit Podest */
function podest(rows) {
  const pod = rows.filter(r => r.pk > 0).slice(0, 3);
  return pod.length ? `<div class="lb-pod">${[1, 0, 2].map(i => { const r = pod[i]; if (!r) return '<div></div>';
    return `<div class="p${r.rang <= 3 ? r.rang : i + 1}${r.ich ? ' ich' : ''}"><div class="med">${['🥇', '🥈', '🥉'][Math.min(r.rang, 3) - 1]}</div>${av(r)}<div class="nm" title="${esc(r.name)}">${esc(r.name)}</div><div class="pt">${zahl(r.pk)} Pkt${r.r >= 1 ? ' · 🔥' + r.r : ''}</div><div class="sockel">${r.rang}</div></div>`; }).join('')}</div>` : '';
}
function zeilen(rows, m) {
  return `<div class="lb-rows">${rows.map(r => { const proz = m ? Math.round(r.pk / m * 100) : 0, lv = level(proz);
    return `<div class="lb-row${r.ich ? ' ich' : ''}"><span class="rg">${r.rang}</span>${av(r)}<div class="nm"><b>${esc(r.name)}${r.ich ? '<span class="lb-tag du">du</span>' : ''}${study(r)}</b>`
      + `<small>${m ? lv[2] + ' ' + lv[1] + ' · ' + proz + ' %' : (r.r >= 1 ? '🔥 ' + r.r + (r.r === 1 ? ' Lerntag' : ' Lerntage') + ' in Folge' : 'noch keine Flamme')}</small>${m ? `<div class="bar"><i style="width:${proz}%"></i></div>` : ''}</div>`
      + `<div class="pt"><b>${zahl(r.pk)}</b><small>${m ? '/ ' + zahl(m) : 'Punkte'}</small></div></div>`; }).join('')}</div>`;
}
function nameHinweis(ich) {
  if (!mail()) return `<div class="rl-ziel">Melde dich unten rechts mit deiner E-Mail an, dann spielst du mit.</div>`;
  if (ich && !get('lernstand-name')) return `<div class="rl-ziel rl-name">Du heisst hier noch <b>${esc(ich.name)}</b>.<button type="button" data-lbname>Namen wählen</button></div>`;
  return '';
}

function wochenliga() {
  const rows = liste('woche'), ich = rows.find(r => r.ich), n = tageBisMontag();
  let ziel = '';
  if (ich) {
    const dritt = rows.filter(r => r.pk > 0)[2], vor = rows.filter(r => r.pk > ich.pk).pop();
    if (!ich.pk) ziel = `Du hast diese Woche noch keine Punkte. Löse eine Frage zum ersten Mal richtig, dann bist du dabei.`;
    else if (ich.rang === 1 && rows.length > 1) { const z = rows.find(r => !r.ich && r.pk <= ich.pk); const d = ich.pk - (z ? z.pk : 0); ziel = `👑 Du führst die Wochenliga${d ? ` mit <b>${d} ${d === 1 ? 'Punkt' : 'Punkten'}</b> Vorsprung` : ', aber jemand ist gleichauf'}.`; }
    else if (ich.rang <= 3 && vor) { const d = vor.pk - ich.pk + 1; ziel = `Du stehst auf dem Podest. Noch <b>${d} ${d === 1 ? 'Punkt' : 'Punkte'}</b> bis Platz ${vor.rang}.`; }
    else if (dritt) { const d = dritt.pk - ich.pk + 1; ziel = `Dir fehlen <b>${d} ${d === 1 ? 'Punkt' : 'Punkte'}</b> bis aufs Podest. Das sind zum Beispiel ${Math.ceil(d / 2)} ${Math.ceil(d / 2) === 1 ? 'Frage' : 'Fragen'} vom Fehlerstapel.`; }
  }
  const sieg = (daten || []).map(r => ({ ...r, name: r.n || spass(r.s) })).filter(r => r.wv > 0).sort((a, b) => b.wv - a.wv);
  const siegTxt = sieg.length ? `Letzte Woche gewonnen: <b>${sieg.filter(r => r.wv === sieg[0].wv).map(r => esc(r.name)).join(', ')}</b> mit ${zahl(sieg[0].wv)} Punkten.` : '';
  return `<div class="rl-zwei"><section class="rl-karte"><h3>Wochenliga</h3><p class="sub">Neue Woche ${n === 1 ? 'morgen' : 'in ' + n + ' Tagen'}, am Montag um 0 Uhr.</p>`
    + nameHinweis(ich) + (ziel ? `<div class="rl-ziel">${ziel}</div>` : '')
    + (rows.length ? podest(rows) + `<div class="lb-alle">Alle ${rows.length}</div>` + zeilen(rows, 0) : '<div class="lb-leer">Noch niemand hat diese Woche Punkte. Deine Chance auf Platz 1.</div>')
    + (siegTxt ? `<p class="rl-sieger">🏅 ${siegTxt}</p>` : '') + `</section>`
    + `<section class="rl-karte"><h3>So gibt es Punkte</h3><p class="sub">Nur für Lernen in dieser Woche. „Lösung zeigen“ gibt nie Punkte.</p><table class="rl-tab">`
    + `<tr><td>Frage zum ersten Mal richtig gelöst</td><td>+1</td></tr><tr><td>Frage vom Fehlerstapel geholt</td><td>+2</td></tr><tr><td>Auffrischung bestanden</td><td>+3</td></tr><tr><td>Probeprüfung abgegeben</td><td>+1 pro 10 %</td></tr></table>`
    + `<p class="rl-leg">🔥 = Lerntage in Folge. Ein Pausentag ist erlaubt, nach zwei verpassten Tagen ist die Flamme weg.</p></section></div>`;
}
function chips(sel) {
  return `<div class="rl-chips">${[['global', 'Alle Module', '']].concat((kat || []).map(k => [k.id, k.name, k.farbe, k.icon])).map(([id, n, c, ic]) => `<button type="button" data-m="${id}" class="${id === sel ? 'on' : ''}"${c ? ` style="--c:${c}"` : ''}>${ic ? `<span class="ci" style="--c:${c}">${ic}</span>` : ''}${esc(n)}</button>`).join('')}</div>`;
}
function gesamt() {
  const rows = liste(modt), m = maxi(modt), ich = rows.find(r => r.ich);
  return `<section class="rl-karte"><h3>Gesamt</h3><p class="sub">Wie viel von allen Themen schon sitzt. Pro Thema: Sitzt 3 Punkte, Teilweise 2.</p>${chips(modt)}<div style="height:12px"></div>`
    + nameHinweis(ich) + (rows.length ? podest(rows) + `<div class="lb-alle">Alle ${rows.length}</div>` + zeilen(rows, m) : '<div class="lb-leer">Noch niemand hat hier Punkte.</div>') + `</section>`;
}
function schwierig() {
  const lp = window.LB && LB.plan; if (!lp || !schwer) { ladeSchwer(); return '<section class="rl-karte"><div class="lb-leer">Lädt …</div></section>'; }
  const farbe = id => ((kat || []).find(k => k.id === id) || {}).farbe || 'var(--lbm)';
  const qs = schwer.filter(([q]) => lp.fragen[q] && (modt === 'global' || q.startsWith(modt + '/'))).slice(0, 10);
  return `<section class="rl-karte"><h3>Schwierigste Aufgaben</h3><p class="sub">Diese Fragen werden beim ersten Versuch am häufigsten falsch gelöst. Gezählt werden nur Fragen, die mindestens 3 Personen versucht haben.</p>${chips(modt)}<div style="height:8px"></div>`
    + (qs.length ? qs.map(([q], i) => { const [t, u] = lp.fragen[q], w = q.split('/')[1], m = q.split('/')[0];
        return `<div class="rl-q"><span class="rg">${i + 1}</span><div><span class="mk" style="--c:${farbe(m)}">${(((kat || []).find(k => k.id === m) || {}).icon) || ''}</span>${esc(t)}<small>${esc(((kat || []).find(k => k.id === m) || {}).kurz || m)} · ${esc(w)}</small></div><a class="btn" href="${ROOT}${esc(u)}?q=${encodeURIComponent(q)}">Üben</a></div>`; }).join('')
      : '<div class="lb-leer">Noch zu wenig Daten. Sobald mindestens 3 Personen eine Frage versucht haben, erscheint sie hier.</div>') + `</section>`;
}
function seiteMalen() {
  if (!seite) return;
  const tabs = [['woche', '🗓 Wochenliga'], ['gesamt', '🏆 Gesamt'], ['schwer', '🧗 Schwierigste Aufgaben']];
  seite.innerHTML = `<div class="rl-tabs">${tabs.map(([id, n]) => `<button type="button" data-tab="${id}" class="${id === tab ? 'on' : ''}">${n}</button>`).join('')}</div>`
    + (fehler && !daten ? '<div class="lb-leer">Die Rangliste ist gerade nicht erreichbar (offline?).</div>' : !daten ? '<div class="lb-leer">Lädt …</div>'
      : tab === 'gesamt' ? gesamt() : tab === 'schwer' ? schwierig() : wochenliga());
  seite.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; put(TAB, tab); seiteMalen(); });
  seite.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { modt = b.dataset.m; put('lb-modt', modt); seiteMalen(); });
  const nb = seite.querySelector('[data-lbname]'); if (nb) nb.onclick = () => { const s = document.querySelector('.ls-user .stift'); if (s) { s.click(); s.scrollIntoView({ block: 'center' }); } };
}
function zeichne() { if (!['woche', 'gesamt', 'schwer'].includes(tab)) tab = 'woche'; knopf(); seiteMalen(); }
let schwerZeit = 0;
function ladeSchwer() { if (Date.now() - schwerZeit < 30000) return; schwerZeit = Date.now();
  rpc('schwierigste', {}).then(d => { schwer = Array.isArray(d) ? d : []; seiteMalen(); }).catch(() => { schwer = []; seiteMalen(); }); }
addEventListener('lb-plan', seiteMalen);

/* Konfetti, wenn man im Gesamtrang aufsteigt */
function feier(text) {
  const t = document.createElement('div'); t.className = 'lb-toast'; t.textContent = text; document.body.appendChild(t); setTimeout(() => t.remove(), 3800);
  if (reduziert) return;
  const k = document.createElement('div'); k.className = 'lb-kon';
  for (let i = 0; i < 90; i++) { const c = document.createElement('i'); c.style.left = Math.random() * 100 + 'vw'; c.style.background = FARBEN[i % FARBEN.length];
    c.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); c.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg');
    c.style.animationDuration = (1.8 + Math.random() * 1.6) + 's'; c.style.animationDelay = Math.random() * .4 + 's'; k.appendChild(c); }
  document.body.appendChild(k); setTimeout(() => k.remove(), 4200);
}
function rangPruefen() {
  if (!mail() || !daten) return; const me = liste('woche').find(r => r.ich); if (!me || !me.pk) return;
  const alt = +get(RANG) || 0; put(RANG, String(me.rang));
  if (alt && me.rang < alt) feier(me.rang === 1 ? '👑 Platz 1! Du führst die Wochenliga an.' : `🚀 Du bist in der Wochenliga auf Platz ${me.rang} vorgerückt!`);
}

let ladeZeit = 0;
function laden() {
  if (Date.now() - ladeZeit < 4000) return; ladeZeit = Date.now();
  rpc('rangliste', { mail: mail() || null }).then(d => { daten = Array.isArray(d) ? d : []; fehler = false;
    const ichR = daten.find(r => r.ich); if (ichR && ichR.sb) put('lb-startbonus', JSON.stringify(ichR.sb)); else if (mail()) { try { ls.removeItem('lb-startbonus'); } catch (e) {} }
    const me = daten.find(r => r.ich); if (me && me.n && !get('lernstand-name')) { put('lernstand-name', me.n); dispatchEvent(new Event('lb-name-da')); } zeichne(); rangPruefen(); })
    .catch(() => { fehler = true; zeichne(); });
}

/* Eigene Punkte ändern sich: kleine +Anzeige, kurz danach neu laden (Abgleich braucht gut eine Sekunde) */
let nachher = null;
addEventListener('storage', e => { if (e.key === SK || e.key === 'lernboard-woche-v1') aenderung(0); if (e.key === 'lernstand-mail') { ladeZeit = 0; laden(); } });
addEventListener('lb-punkte', e => aenderung(e.detail));
function aenderung(d) {
  zeichne();
  if (d > 0 && mail()) { const pill = box.querySelector('.lb-pill'), p = document.createElement('span'); p.className = 'plus'; p.textContent = '+' + d; if (pill) { pill.appendChild(p); setTimeout(() => p.remove(), 1500); } }
  clearTimeout(nachher); nachher = setTimeout(() => { ladeZeit = 0; laden(); }, 3500);
}
addEventListener('lb-name', () => { zeichne(); ladeZeit = 0; laden(); });
addEventListener('resize', platz);
let mailAlt = mail();
new MutationObserver(() => { platz(); if (mail() !== mailAlt) { mailAlt = mail(); put(RANG, ''); ladeZeit = 0; zeichne(); laden(); } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') laden(); });
setInterval(() => { if (((seite && !seite.closest('[hidden]')) || popOffen) && document.visibilityState === 'visible') laden(); }, 60000);
addEventListener('lb-ansicht', () => { if (seite && !seite.closest('[hidden]')) { laden(); if (tab === 'schwer') ladeSchwer(); } });

fetch(ROOT + 'rangliste.json').then(r => r.json()).then(k => { kat = k; if (modt !== 'global' && !kat.some(m => m.id === modt)) modt = 'global'; zeichne(); }).catch(() => { kat = []; zeichne(); });
zeichne(); laden();
})();
