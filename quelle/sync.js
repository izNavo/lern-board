/* Lernstand speichern: gleicher Stand auf allen Geräten, Anmeldung nur mit E-Mail (ohne Passwort).
   Ohne Anmeldung bleibt alles lokal im Browser. Synchronisiert werden alle localStorage-Einträge,
   die mit "lernboard-" beginnen (Status, Lernkarten, Einstellungen). In der Datenbank liegt nur
   ein Hash der E-Mail, nicht die Adresse selbst. */
(() => {
const API = 'https://wchukrhzaqktwbvzmgts.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_rff0BTLSn4WcPm-xuMRKuQ_leL2RzBV';
const MAIL = 'lernstand-mail', META = 'lernstand-zeit', ZU = 'lernstand-hinweis-zu', PRE = 'lernboard-';
const ls = window.localStorage; if (!ls) return;
const raw = Storage.prototype.setItem, rawDel = Storage.prototype.removeItem;
const lies = (k, d) => { try { return JSON.parse(ls.getItem(k)) || d; } catch (e) { return d; } };
const meta = () => lies(META, {});
const setMeta = m => { try { raw.call(ls, META, JSON.stringify(m)); } catch (e) {} };
let mail = ls.getItem(MAIL) || '', timer = null, busy = false, nochmal = false;

const rpc = (fn, body) => fetch(API + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.status === 204 ? null : r.json(); });

/* Jede lokale Änderung merken und kurz danach hochladen */
const merke = k => { if (!k || !k.startsWith(PRE)) return; const m = meta(); m[k] = Date.now(); setMeta(m); if (mail) { clearTimeout(timer); timer = setTimeout(abgleich, 1200); } };
Storage.prototype.setItem = function (k, v) { raw.call(this, k, v); if (this === ls) merke(k); };
Storage.prototype.removeItem = function (k) { rawDel.call(this, k); if (this === ls) merke(k); };

/* Zusammenführen: pro Eintrag gewinnt die neuere Änderung. Beim ersten Mal auf einem Gerät werden beide Stände vereint. */
async function abgleich() {
  if (!mail) return; if (busy) { nochmal = true; return; } busy = true; zeige('laeuft');
  try {
    const w = await rpc('lernstand_laden', { mail }) || {}, wv = w.v || {}, wt = w.t || {};
    const m = meta(), neu = { v: {}, t: {} }, geaendert = [];
    const keys = new Set([...Object.keys(wv), ...Object.keys(m)]);
    for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.startsWith(PRE)) keys.add(k); }
    let hoch = false;
    keys.forEach(k => {
      const lt = m[k] || 0, ct = wt[k] || 0, lv = ls.getItem(k), cv = wv[k] === undefined ? null : wv[k];
      if (ct > lt && lt === 0 && lv !== null && cv !== null && lv !== cv) {
        let mv = null; try { const L = JSON.parse(lv), C = JSON.parse(cv);
          if (L && C && typeof L === 'object' && typeof C === 'object' && !Array.isArray(L)) mv = JSON.stringify(Object.assign({}, L, C)); } catch (e) {}
        if (mv !== null) { const jetzt = Date.now(); raw.call(ls, k, mv); m[k] = jetzt; neu.v[k] = mv; neu.t[k] = jetzt; geaendert.push([k, mv]); hoch = true; return; }
      }
      if (ct > lt) {                                     // Wolke ist neuer: lokal übernehmen
        if (cv === null) rawDel.call(ls, k); else raw.call(ls, k, cv);
        m[k] = ct; if (cv !== null) neu.v[k] = cv; neu.t[k] = ct;
        if (cv !== lv) geaendert.push([k, cv]);
      } else {                                           // lokal ist neuer oder gleich
        if (lv !== null) neu.v[k] = lv; neu.t[k] = lt || ct || 1;
        if (lt > ct || !ct || (lv !== null && cv === null)) hoch = true;
      }
    });
    setMeta(m);
    if (hoch) await rpc('lernstand_speichern', { mail, daten: neu });
    geaendert.forEach(([k, v]) => dispatchEvent(new StorageEvent('storage', { key: k, newValue: v })));
    if (geaendert.length && typeof window.karten === 'function') window.karten();
    zeige('ok');
  } catch (e) { console.warn('Lernstand:', e); zeige('fehler'); }
  busy = false; if (nochmal) { nochmal = false; abgleich(); }
}

/* ---------- Oberfläche ---------- */
const css = document.createElement('style');
css.textContent = `@keyframes ls-rein{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}
@keyframes ls-puls{0%,100%{box-shadow:0 18px 50px rgba(0,0,0,.5),0 0 0 0 color-mix(in srgb,var(--mod,#d29a92) 55%,transparent)}50%{box-shadow:0 18px 50px rgba(0,0,0,.5),0 0 0 10px color-mix(in srgb,var(--mod,#d29a92) 0%,transparent)}}
.ls-karte{position:fixed;right:20px;bottom:20px;z-index:60;width:min(410px,calc(100vw - 32px));background:linear-gradient(160deg,color-mix(in srgb,var(--mod,#d29a92) 16%,var(--panel)),var(--panel) 60%);border:2px solid var(--mod,#d29a92);border-radius:18px;padding:20px 22px 20px;color:var(--ink);font-size:15.5px;line-height:1.5;animation:ls-rein .45s ease-out,ls-puls 2.6s ease-in-out .6s infinite}
.ls-karte b{display:flex;align-items:center;gap:10px;font-size:20px;margin:0 26px 8px 0;letter-spacing:-.01em}
.ls-karte b::before{content:"☁";flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:var(--mod,#d29a92);color:#1b1414;font-size:20px}
.ls-karte p{margin:0 0 14px;color:var(--soft)}
.ls-karte form{display:flex;gap:10px}.ls-karte input{flex:1;min-width:0;padding:12px 14px;border-radius:11px;border:1px solid var(--line);background:var(--surf);color:var(--ink);font:inherit;font-size:16px}
.ls-karte input:focus{outline:2px solid var(--mod,#d29a92);outline-offset:1px}
.ls-karte button,.ls-user button{border:1px solid var(--line);background:var(--surf2);color:var(--ink);border-radius:9px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer}
.ls-karte .go{background:var(--mod,#d29a92);border-color:transparent;color:#1b1414;font-weight:700;font-size:16px;padding:12px 18px;border-radius:11px}.ls-karte .go:hover{filter:brightness(1.08)}
.ls-karte .x{position:absolute;top:10px;right:12px;border:0;background:none;color:var(--mute);font-size:22px;padding:2px 8px}
.ls-pill{position:fixed;right:20px;bottom:20px;z-index:60;border:2px solid transparent;background:var(--mod,#d29a92);color:#1b1414;font-weight:700;border-radius:99px;padding:13px 22px;font:inherit;font-size:16px;font-weight:700;cursor:pointer;animation:ls-rein .35s ease-out,ls-puls 2.6s ease-in-out .5s infinite}
.ls-pill::before{content:"☁";margin-right:9px;font-size:17px}
@media (prefers-reduced-motion:reduce){.ls-karte,.ls-pill{animation:none;box-shadow:0 18px 50px rgba(0,0,0,.5)}}
.ls-user{display:flex;align-items:center;gap:7px;margin-top:20px;padding:6px 2px 0;border-top:1px solid var(--line);font-size:12px;color:var(--mute);min-width:0}
.side:has(>.ls-user){display:flex;flex-direction:column}.side>*{flex-shrink:0}.side>.ls-user{margin:auto -18px -30px -22px;position:sticky;bottom:-30px;background:var(--panel);padding:9px 18px 11px 22px}.side>:nth-last-child(2){margin-bottom:26px}
html.ls-an .io small{display:none}main>.ls-user{max-width:440px;margin:28px 0 0}
.ls-user .nm{flex:none;max-width:45%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink);font-weight:700;cursor:pointer}.ls-user .nm.leer{color:var(--mod,#d29a92);font-weight:600}
.ls-user .nm-in{flex:0 1 130px;min-width:60px;padding:3px 7px;border-radius:7px;border:1px solid var(--mod,#d29a92);background:var(--surf);color:var(--ink);font:inherit;font-size:12.5px}
.ls-user button.stift{text-decoration:none;font-size:13px;color:var(--soft);padding:2px 3px}.ls-user button.stift:hover{color:var(--mod,#d29a92)}
.ls-user .mail{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--soft)}
.ls-user i{flex:none;width:7px;height:7px;border-radius:50%;background:var(--s3,#3fd3e8)}
.ls-user[data-s=laeuft] i{background:var(--s2,#f7bb45)}.ls-user[data-s=fehler] i{background:var(--s1,#e06a8a)}
.ls-user button{flex:none;border:0;background:none;padding:2px 0;border-radius:0;font-size:12px;color:var(--mute);text-decoration:underline;text-underline-offset:2px}.ls-user button:hover{color:var(--ink)}
@media(max-width:860px){.side>.ls-user{position:static;box-shadow:none}}
@media(max-width:600px){.ls-karte{right:10px;left:10px;bottom:10px;width:auto;padding:16px 16px 16px;font-size:15px}.ls-karte b{font-size:18px}.ls-karte b::before{width:32px;height:32px;font-size:18px}.ls-karte p{margin-bottom:12px}
 .ls-pill{right:12px;bottom:12px;padding:11px 18px;font-size:15px}}
@media print{.ls-karte,.ls-pill,.ls-user{display:none!important}}.ls-karte[hidden],.ls-pill[hidden],.ls-user[hidden]{display:none!important}`;
document.head.appendChild(css);
const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; document.body.appendChild(e); return e; };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const karte = el('div', 'ls-karte', `<button class="x" title="Verkleinern" aria-label="Verkleinern">×</button><b>Lernstand speichern</b>
  <p>Melde dich mit deiner E-Mail an, dann hast du auf Handy, Laptop und PC denselben Stand. Kein Passwort nötig.</p>
  <form><input type="email" placeholder="deine@email.ch" autocomplete="email" required><button class="go">Anmelden</button></form>`);
const pill = el('button', 'ls-pill', 'Lernstand speichern'); pill.type = 'button';
const user = el('div', 'ls-user', '<i title="Angemeldet, Lernstand wird gespeichert"></i><span class="nm"></span><button type="button" class="stift" title="Namen für die Rangliste ändern" aria-label="Namen ändern">✎</button><span class="mail"></span><button type="button" class="ab" title="Abmelden">Abmelden</button>');
/* Name für die Rangliste: mit dem Stift direkt hier ändern */
const NAME = 'lernstand-name';
const nameZeigen = () => { const n = ls.getItem(NAME) || ''; const s = user.querySelector('.nm'); s.textContent = n || 'Namen wählen'; s.classList.toggle('leer', !n); s.title = n ? 'Dein Name in der Rangliste' : 'Gib dir einen Namen für die Rangliste'; };
addEventListener('lb-name-da', nameZeigen);
user.querySelector('.stift').onclick = user.querySelector('.nm').onclick = () => {
  if (user.querySelector('.nm-in')) return;
  const s = user.querySelector('.nm'), inp = document.createElement('input'); inp.className = 'nm-in'; inp.maxLength = 24; inp.value = ls.getItem(NAME) || ''; inp.placeholder = 'Dein Name';
  s.hidden = true; s.after(inp); inp.focus(); inp.select(); let fertig = false;
  const zu = () => { inp.remove(); s.hidden = false; nameZeigen(); };
  const sichern = () => { if (fertig) return; fertig = true; const v = inp.value.trim().replace(/\s+/g, ' ');
    if (v === (ls.getItem(NAME) || '')) return zu();
    rpc('lb_name', { mail, name: v }).then(n => { if (n) raw.call(ls, NAME, n); else rawDel.call(ls, NAME); zu(); dispatchEvent(new Event('lb-name')); })
      .catch(() => { zu(); alert('Der Name konnte nicht gespeichert werden. Bist du online?'); }); };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); sichern(); } if (e.key === 'Escape') { fertig = true; zu(); } };
  inp.onblur = sichern;
};
/* Angemeldet-Box: unten in der Seitenleiste, wo sie fehlt (Handy) am Ende der Seite */
const platz = () => { const side = document.querySelector('.side'), main = document.querySelector('main');
  if (side && getComputedStyle(side).display !== 'none') { if (user.parentNode !== side) side.appendChild(user); }
  else if (main) { const f = main.querySelector(':scope > footer'); if (user.parentNode !== main || user.nextSibling !== f) main.insertBefore(user, f); } };
platz(); addEventListener('resize', platz);

function zeige(s) {
  const zu = ls.getItem(ZU) === '1';
  document.documentElement.classList.toggle('ls-an', !!mail);
  karte.hidden = !!mail || zu; pill.hidden = !!mail || !zu; user.hidden = !mail;
  if (mail) { nameZeigen(); user.querySelector('.mail').textContent = mail; user.querySelector('.mail').title = mail; user.dataset.s = s || 'ok';
    user.title = s === 'fehler' ? 'Abgleich hat nicht geklappt (offline?)' : s === 'laeuft' ? 'Wird abgeglichen …' : 'Lernstand ist gespeichert'; }
}
karte.querySelector('.x').onclick = () => { raw.call(ls, ZU, '1'); zeige(); };
pill.onclick = () => { rawDel.call(ls, ZU); zeige(); karte.querySelector('input').focus(); };
karte.querySelector('form').onsubmit = e => {
  e.preventDefault(); const v = karte.querySelector('input').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return;
  mail = v; raw.call(ls, MAIL, v); setMeta({}); zeige('laeuft'); abgleich();   // neues Konto auf diesem Gerät: Stände vereinen
};
user.querySelector('.ab').onclick = () => { if (!confirm('Abmelden? Dein Lernstand bleibt gespeichert und auch auf diesem Gerät erhalten.')) return;
  mail = ''; rawDel.call(ls, MAIL); rawDel.call(ls, NAME); zeige(); };

zeige(mail ? 'laeuft' : '');
if (mail) abgleich();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && mail) abgleich(); });
})();
