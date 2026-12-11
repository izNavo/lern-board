/* Rangliste: unten rechts. Zu: eigene Punkte und Rang. Auf: Global oder pro Modul, Podest für die ersten drei.
   Punkte pro Thema: Sitzt 3, Teilweise 2, Noch nicht 1, offen 0. Die Punkte rechnet die Datenbank aus dem
   gespeicherten Status (Funktion rangliste), die eigenen Punkte kommen sofort aus diesem Browser. */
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
const level = proz => LEVEL.filter(l => proz >= l[0]).pop();
const SPRUECHE = ['Jeder Punkt ist ein Thema weniger, das dich an der Prüfung überrascht.', 'Teilweise ist gut. Sitzt ist besser.', 'Nicht vergleichen, überholen.',
  'Zehn Minuten jetzt sind mehr wert als zwei Stunden in der Nacht vor der Prüfung.', 'Wer zuletzt lernt, lernt am meisten. Leider unter Zeitdruck.', 'Die Rangliste schläft nie. Du schon, aber erst nach einem Thema.'];

let kat = null, daten = null, tab = get(TAB) || 'global', offen = get(OFFEN) === '1', fehler = false;

/* Eigene Punkte direkt aus dem lokalen Status */
const eigene = () => { let s = {}; try { s = JSON.parse(get(SK) || '{}') || {}; } catch (e) {}
  const p = {}; Object.entries(s).forEach(([k, v]) => { const m = k.split('/')[0]; if ([1, 2, 3].includes(+v) && k.split('/').length >= 3) p[m] = (p[m] || 0) + +v; }); return p; };
const summe = p => Object.values(p || {}).reduce((a, b) => a + b, 0);
const maxi = t => !kat ? 0 : t === 'global' ? kat.reduce((a, m) => a + 3 * m.themen, 0) : 3 * ((kat.find(m => m.id === t) || {}).themen || 0);
const punkte = (p, t) => Math.min(t === 'global' ? summe(p) : (p[t] || 0), maxi(t) || Infinity);

function liste(t) {
  const rows = (daten || []).map(r => ({ ...r }));
  let ich = rows.find(r => r.ich);
  if (mail()) { if (!ich) { ich = { n: get('lernstand-name') || null, s: 0, ich: true, p: {}, w: 0, r: 0 }; rows.push(ich); }
    ich.p = eigene(); ich.n = get('lernstand-name') || ich.n; }
  rows.forEach(r => { r.pk = punkte(r.p, t); r.name = r.n || spass(r.s); });
  const sicht = rows.sort((a, b) => b.pk - a.pk || (a.ich ? -1 : b.ich ? 1 : 0) || a.name.localeCompare(b.name));
  sicht.forEach((r, i) => { r.rang = i && sicht[i - 1].pk === r.pk ? sicht[i - 1].rang : i + 1; });
  return sicht;
}

/* ---------- Oberfläche ---------- */
const css = document.createElement('style');
css.textContent = `
.lb{position:fixed;right:20px;bottom:20px;z-index:59;font-size:14.5px;color:var(--ink);--lbm:var(--mod,#e59ad6)}
.lb-pill{display:flex;align-items:center;gap:0;border:1px solid color-mix(in srgb,var(--lbm) 35%,var(--line));background:color-mix(in srgb,var(--lbm) 10%,var(--panel));color:var(--ink);border-radius:99px;padding:5px;font:inherit;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:.8;transition:transform .15s,opacity .2s,padding .25s,gap .25s,box-shadow .2s}
.lb-pill .tx{max-width:0;max-height:0;opacity:0;overflow:hidden;white-space:nowrap;transition:max-width .3s ease,opacity .2s}
.lb-pill:hover,.lb-pill:focus-visible{opacity:1;gap:10px;padding:8px 16px 8px 8px;transform:translateY(-2px);box-shadow:0 12px 34px rgba(0,0,0,.45);border-color:color-mix(in srgb,var(--lbm) 55%,var(--line));background:color-mix(in srgb,var(--lbm) 14%,var(--panel))}
.lb-pill:hover .tx,.lb-pill:focus-visible .tx{max-width:340px;max-height:60px;opacity:1}
.lb-pill .pk{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--lbm);font-size:18px}
.lb-pill b{font-size:15px}.lb-pill small{display:block;color:var(--soft);font-size:12px;line-height:1.2;text-align:left}
.lb-pill .plus{position:absolute;right:18px;top:-8px;font-weight:800;color:var(--s3,#3fd3e8);pointer-events:none;animation:lb-plus 1.4s ease-out forwards}
@keyframes lb-plus{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-34px)}}
.lb-p{position:absolute;right:0;bottom:0;width:min(430px,calc(100vw - 24px));max-height:min(var(--lbmax,78vh),720px);display:flex;flex-direction:column;background:var(--panel);border:1px solid color-mix(in srgb,var(--lbm) 45%,var(--line));border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.6);overflow:hidden;animation:lb-auf .25s ease-out}
@keyframes lb-auf{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
.lb-h{padding:16px 18px 10px;background:linear-gradient(160deg,color-mix(in srgb,var(--lbm) 22%,var(--panel)),var(--panel) 75%)}
.lb-h .t{display:flex;align-items:center;gap:10px}.lb-h h3{margin:0;font-size:19px;flex:1;letter-spacing:-.01em}
.lb-h .x{border:0;background:none;color:var(--mute);font-size:24px;cursor:pointer;padding:0 4px;line-height:1}.lb-h .x:hover{color:var(--ink)}
.lb-h p{margin:4px 0 12px;color:var(--soft);font-size:13px;font-style:italic}
.lb-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.lb-tabs::-webkit-scrollbar{display:none}
.lb-tabs button{flex:none;border:1px solid var(--line);background:var(--surf);color:var(--soft);border-radius:99px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer}
.lb-tabs button.on{background:var(--c,var(--lbm));border-color:transparent;color:#17121a;font-weight:700}
.lb-b{overflow-y:auto;padding:6px 14px 10px;flex:1}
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
.lb-f{padding:10px 16px 14px;border-top:1px solid var(--line);font-size:13px;color:var(--soft);background:var(--panel)}
.lb-f .ziel{color:var(--ink);margin-bottom:6px}.lb-f .ziel b{color:var(--lbm)}
.lb-f .leg{font-size:11.5px;color:var(--mute)}
.lb-f button{border:0;background:var(--lbm);color:#17121a;font:inherit;font-weight:700;font-size:13px;border-radius:9px;padding:6px 12px;cursor:pointer;margin-top:6px}
.lb-leer{text-align:center;color:var(--mute);padding:26px 10px}
.lb-kon{position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden}
.lb-kon i{position:absolute;top:-12px;width:8px;height:12px;border-radius:2px;animation:lb-fall linear forwards}
@keyframes lb-fall{to{transform:translate(var(--dx),105vh) rotate(var(--rot));opacity:.9}}
.lb-toast{position:fixed;left:0;right:0;margin:0 auto;width:max-content;max-width:calc(100vw - 32px);bottom:90px;z-index:81;background:var(--panel);border:1px solid var(--lbm);border-radius:14px;padding:10px 16px;font-weight:700;box-shadow:0 16px 40px rgba(0,0,0,.5);animation:lb-auf .3s ease-out}
@media(max-width:600px){.lb{right:12px;bottom:12px}.lb-pill .pk{width:30px;height:30px;font-size:16px}}
@media print{.lb,.lb-kon,.lb-toast{display:none!important}}`;
document.head.appendChild(css);

const box = document.createElement('div'); box.className = 'lb'; document.body.appendChild(box);
const av = r => { const ini = r.name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return `<span class="lb-av" style="background:${FARBEN[(r.s || 7) % FARBEN.length]}">${esc(ini)}</span>`; };

/* Login-Karte von „Lernstand speichern“ liegt auch unten rechts: dann darüber setzen */
const platz = () => { const k = [...document.querySelectorAll('.ls-karte,.ls-pill')].find(e => !e.hidden && e.getClientRects().length && getComputedStyle(e).display !== 'none');
  box.style.bottom = k ? (innerHeight - k.getBoundingClientRect().top + 12) + 'px' : '';
  box.style.setProperty('--lbmax', Math.max(260, box.getBoundingClientRect().bottom - 76) + 'px'); };

function zeichne() {
  const alle = liste('global'), me = alle.find(r => r.ich), mx = maxi('global');
  if (!offen) {
    const t = !mail() ? '<b>Rangliste</b><small>Wer lernt am meisten?</small>'
      : `<b>${me ? 'Platz ' + me.rang : '…'}${alle.length > 1 ? ' von ' + alle.length : ''}</b><small>${zahl(me ? me.pk : 0)} / ${zahl(mx)} Punkte${me && me.r ? ' · 🔥 ' + me.r : ''}</small>`;
    box.innerHTML = `<button class="lb-pill" type="button" aria-expanded="false" title="Rangliste öffnen"><span class="pk">🏆</span><span class="tx">${t}</span></button>`;
    box.querySelector('.lb-pill').onclick = () => { offen = true; put(OFFEN, '1'); laden(); zeichne(); };
    platz(); return;
  }
  const rows = liste(tab), m = maxi(tab), ich = rows.find(r => r.ich);
  const topW = Math.max(0, ...rows.map(r => r.w || 0)), aufst = topW > 0 ? rows.filter(r => r.w === topW) : [];
  const tabs = [['global', 'Global', '']].concat((kat || []).map(k => [k.id, k.kurz, k.farbe]));
  const pod = rows.filter(r => r.pk > 0).slice(0, 3), rest = rows;
  const podHtml = pod.length ? `<div class="lb-pod">${[1, 0, 2].map(i => { const r = pod[i]; if (!r) return '<div></div>';
      return `<div class="p${r.rang <= 3 ? r.rang : i + 1}${r.ich ? ' ich' : ''}"><div class="med">${['🥇', '🥈', '🥉'][Math.min(r.rang, 3) - 1]}</div>${av(r)}<div class="nm" title="${esc(r.name)}">${esc(r.name)}</div><div class="pt">${zahl(r.pk)} Pkt${r.r >= 1 ? ' · 🔥' + r.r : ''}</div><div class="sockel">${r.rang}</div></div>`; }).join('')}</div>` : '';
  const zeile = r => { const proz = m ? Math.round(r.pk / m * 100) : 0, lv = level(proz);
    return `<div class="lb-row${r.ich ? ' ich' : ''}"><span class="rg">${r.rang}</span>${av(r)}<div class="nm"><b>${esc(r.name)}${r.ich ? '<span class="lb-tag du">du</span>' : ''}${aufst.includes(r) ? '<span class="lb-tag auf" title="Am meisten Punkte in den letzten 7 Tagen">🚀 Aufsteiger</span>' : ''}</b>`
      + `<small>${lv[2]} ${lv[1]} · ${proz} %${r.r >= 1 ? ' · 🔥 ' + r.r + (r.r === 1 ? ' Lerntag' : ' Lerntage') + ' in Folge' : ''}${r.w ? ' · +' + r.w + ' diese Woche' : ''}</small><div class="bar"><i style="width:${proz}%"></i></div></div>`
      + `<div class="pt"><b>${zahl(r.pk)}</b><small>/ ${zahl(m)}</small></div></div>`; };
  let ziel = '';
  if (!mail()) ziel = `<div class="ziel">Melde dich unten rechts mit deiner E-Mail an, dann spielst du mit. Danach gibst du dir unten links beim Stift einen Namen.</div>`;
  else if (ich) {
    const vor = rows.filter(r => r.pk > ich.pk).pop();
    if (!get('lernstand-name')) ziel += `<div class="ziel">Du heisst hier noch <b>${esc(ich.name)}</b>. <button type="button" data-lbname>Namen wählen</button></div>`;
    if (ich.r && ich.z === 2) ziel += `<div class="ziel">🔥 Gestern war Pausentag. <b>Heute lernen</b>, sonst ist deine Flamme (${ich.r} ${ich.r === 1 ? 'Lerntag' : 'Lerntage'}) weg.</div>`;
    else if (!ich.r) ziel += `<div class="ziel">🔥 Lerne heute ein Thema, dann brennt deine Flamme.</div>`;
    if (vor) { const d = vor.pk - ich.pk + 1; ziel += `<div class="ziel">Noch <b>${d} ${d === 1 ? 'Punkt' : 'Punkte'}</b> bis Platz ${vor.rang} (${esc(vor.name)}). Das sind ${Math.ceil(d / 3)} ${Math.ceil(d / 3) === 1 ? 'Thema, das' : 'Themen, die'} du neu auf „Sitzt“ bringst.</div>`; }
    else if (rows.length > 1) { const d = ich.pk - (rows.find(r => !r.ich && r.pk <= ich.pk) || { pk: 0 }).pk; ziel += `<div class="ziel">👑 Du führst${d ? ' mit <b>' + d + ' Punkten</b> Vorsprung' : ', aber jemand ist gleichauf'}. Nicht ausruhen.</div>`; }
  }
  box.innerHTML = `<div class="lb-p" role="dialog" aria-label="Rangliste"><div class="lb-h"><div class="t"><span style="font-size:22px">🏆</span><h3>Rangliste</h3><button class="x" type="button" aria-label="Zuklappen" title="Zuklappen">×</button></div>`
    + `<p>${SPRUECHE[new Date().getDate() % SPRUECHE.length]}</p><div class="lb-tabs">${tabs.map(([id, n, c]) => `<button type="button" data-t="${id}" class="${id === tab ? 'on' : ''}"${c ? ` style="--c:${c}"` : ''} title="${esc(id === 'global' ? 'Alle Module zusammen' : (kat.find(k => k.id === id) || {}).name)}">${esc(n)}</button>`).join('')}</div></div>`
    + `<div class="lb-b">${fehler && !daten ? '<div class="lb-leer">Die Rangliste ist gerade nicht erreichbar (offline?).</div>' : !daten ? '<div class="lb-leer">Lädt …</div>' : !rows.length ? '<div class="lb-leer">Noch niemand hat hier Punkte. Deine Chance auf Platz 1.</div>' : podHtml + `<div class="lb-alle">Alle ${rows.length}</div><div class="lb-rows">${rest.map(zeile).join('')}</div>`}`
    + `</div>`
    + `<div class="lb-f">${ziel}<div class="leg">Pro Thema: Sitzt 3 · Teilweise 2 · Noch nicht 1 · Offen 0 Punkte. 🔥 = Lerntage in Folge. Ein Pausentag ist erlaubt, nach zwei verpassten Tagen ist die Flamme weg.</div></div></div>`;
  box.querySelector('.x').onclick = () => { offen = false; put(OFFEN, '0'); zeichne(); };
  box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; put(TAB, tab); zeichne(); });
  const nb = box.querySelector('[data-lbname]'); if (nb) nb.onclick = () => { const s = document.querySelector('.ls-user .stift'); if (s) { s.click(); s.scrollIntoView({ block: 'center' }); } };
  box.style.setProperty('--lbm', tab !== 'global' && kat ? (kat.find(k => k.id === tab) || {}).farbe || '' : '');
  platz();
}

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
  if (!mail() || !daten) return; const me = liste('global').find(r => r.ich); if (!me || !me.pk) return;
  const alt = +get(RANG) || 0; put(RANG, String(me.rang));
  if (alt && me.rang < alt) feier(me.rang === 1 ? '👑 Platz 1! Du führst die Rangliste an.' : `🚀 Du bist auf Platz ${me.rang} vorgerückt!`);
}

let ladeZeit = 0;
function laden() {
  if (Date.now() - ladeZeit < 4000) return; ladeZeit = Date.now();
  rpc('rangliste', { mail: mail() || null }).then(d => { daten = Array.isArray(d) ? d : []; fehler = false;
    const me = daten.find(r => r.ich); if (me && me.n && !get('lernstand-name')) { put('lernstand-name', me.n); dispatchEvent(new Event('lb-name-da')); } zeichne(); rangPruefen(); })
    .catch(() => { fehler = true; zeichne(); });
}

/* Eigene Punkte ändern sich: kleine +Anzeige, kurz danach neu laden (Abgleich braucht gut eine Sekunde) */
let letzte = summe(eigene()), nachher = null;
const set0 = Storage.prototype.setItem;
Storage.prototype.setItem = function (k, v) { set0.call(this, k, v); if (this === ls && k === SK) aenderung(); };
addEventListener('storage', e => { if (e.key === SK) aenderung(); if (e.key === 'lernstand-mail') { ladeZeit = 0; laden(); } });
function aenderung() {
  const jetzt = summe(eigene()), d = jetzt - letzte; letzte = jetzt; zeichne();
  if (d > 0 && !offen && mail()) { const p = document.createElement('span'); p.className = 'plus'; p.textContent = '+' + d; box.appendChild(p); setTimeout(() => p.remove(), 1500); }
  clearTimeout(nachher); nachher = setTimeout(() => { ladeZeit = 0; laden(); }, 3500);
}
addEventListener('lb-name', () => { zeichne(); ladeZeit = 0; laden(); });
addEventListener('resize', platz);
let mailAlt = mail();
new MutationObserver(() => { platz(); if (mail() !== mailAlt) { mailAlt = mail(); put(RANG, ''); ladeZeit = 0; zeichne(); laden(); } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') laden(); });
setInterval(() => { if (offen && document.visibilityState === 'visible') laden(); }, 60000);

fetch(ROOT + 'rangliste.json').then(r => r.json()).then(k => { kat = k; if (tab !== 'global' && !kat.some(m => m.id === tab)) tab = 'global'; zeichne(); }).catch(() => { kat = []; zeichne(); });
zeichne(); laden();
})();
