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
css.textContent = `.ls-karte{position:fixed;right:18px;bottom:18px;z-index:60;width:min(330px,calc(100vw - 36px));background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px 16px;box-shadow:0 16px 40px rgba(0,0,0,.45);color:var(--ink);font-size:14px;line-height:1.45}
.ls-karte b{display:block;font-size:15px;margin-bottom:3px}.ls-karte p{margin:0 0 8px;color:var(--soft)}
.ls-karte form{display:flex;gap:8px}.ls-karte input{flex:1;min-width:0;padding:8px 10px;border-radius:9px;border:1px solid var(--line);background:var(--surf);color:var(--ink);font:inherit}
.ls-karte button,.ls-user button{border:1px solid var(--line);background:var(--surf2);color:var(--ink);border-radius:9px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer}
.ls-karte .go{background:var(--mod,#d29a92);border-color:transparent;color:#1b1414;font-weight:600}
.ls-karte .x{position:absolute;top:6px;right:8px;border:0;background:none;color:var(--mute);font-size:18px;padding:2px 6px}
.ls-pill{position:fixed;right:18px;bottom:18px;z-index:60;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:99px;padding:8px 14px;font:inherit;font-size:13.5px;cursor:pointer;box-shadow:0 10px 26px rgba(0,0,0,.4)}
.ls-pill::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--mod,#d29a92);margin-right:8px;vertical-align:1px}
.ls-user{position:fixed;left:14px;bottom:14px;z-index:60;display:flex;align-items:center;gap:9px;background:var(--panel);border:1px solid var(--line);border-radius:99px;padding:5px 6px 5px 12px;font-size:13px;color:var(--soft);box-shadow:0 8px 22px rgba(0,0,0,.35);max-width:calc(100vw - 28px)}
.ls-user span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ls-user i{flex:none;width:8px;height:8px;border-radius:50%;background:var(--s3,#3fd3e8)}
.ls-user[data-s=laeuft] i{background:var(--s2,#f7bb45)}.ls-user[data-s=fehler] i{background:var(--s1,#e06a8a)}.ls-user button{padding:4px 10px;border-radius:99px;font-size:12.5px}
@media print{.ls-karte,.ls-pill,.ls-user{display:none!important}}.ls-karte[hidden],.ls-pill[hidden],.ls-user[hidden]{display:none!important}`;
document.head.appendChild(css);
const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; document.body.appendChild(e); return e; };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const karte = el('div', 'ls-karte', `<button class="x" title="Verkleinern" aria-label="Verkleinern">×</button><b>Lernstand speichern</b>
  <p>Melde dich mit deiner E-Mail an, dann hast du auf Handy, Laptop und PC denselben Stand. Kein Passwort nötig.</p>
  <form><input type="email" placeholder="deine@email.ch" autocomplete="email" required><button class="go">Anmelden</button></form>`);
const pill = el('button', 'ls-pill', 'Lernstand speichern'); pill.type = 'button';
const user = el('div', 'ls-user', '<i></i><span></span><button type="button">Logout</button>');

function zeige(s) {
  const zu = ls.getItem(ZU) === '1';
  karte.hidden = !!mail || zu; pill.hidden = !!mail || !zu; user.hidden = !mail;
  if (mail) { user.querySelector('span').textContent = mail; user.dataset.s = s || 'ok';
    user.title = s === 'fehler' ? 'Abgleich hat nicht geklappt (offline?)' : s === 'laeuft' ? 'Wird abgeglichen …' : 'Lernstand ist gespeichert'; }
}
karte.querySelector('.x').onclick = () => { raw.call(ls, ZU, '1'); zeige(); };
pill.onclick = () => { rawDel.call(ls, ZU); zeige(); karte.querySelector('input').focus(); };
karte.querySelector('form').onsubmit = e => {
  e.preventDefault(); const v = karte.querySelector('input').value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return;
  mail = v; raw.call(ls, MAIL, v); setMeta({}); zeige('laeuft'); abgleich();   // neues Konto auf diesem Gerät: Stände vereinen
};
user.querySelector('button').onclick = () => { if (!confirm('Abmelden? Dein Lernstand bleibt gespeichert und auch auf diesem Gerät erhalten.')) return;
  mail = ''; rawDel.call(ls, MAIL); zeige(); };

zeige(mail ? 'laeuft' : '');
if (mail) abgleich();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && mail) abgleich(); });
})();
