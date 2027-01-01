/* Probeprüfung (::: probe): Prüfungsmodus mit Uhr und ohne Lösungen oder Lernmodus mit Lösungen, jeder Versuch bleibt gespeichert.
   Ein Eintrag pro Versuch: lernboard-pv-<modul>-<a|b>-<id> = {id, m: 'p' Prüfung | 'l' Lernen, t: Start, n: zuletzt, g: gebrauchte ms,
     e: {frage: {a: Antwort, ok, l: 1 = mit Lösung, s: Selbstbewertung}}, um: 1 = Zeit abgelaufen, nz: [nach Ablauf geänderte Fragen],
     ab: 1 = ausgewertet, p: {frage: Anteil 0–1 beim Abgeben}}. Mit Anmeldung wird er synchronisiert (sync.js).
   Die Uhr zählt nur, solange die Prüfung offen ist: sie pausiert beim Verlassen. Zwischenstand der Uhr nur lokal unter lb-pvuhr.
   Die geöffneten Antworten stehen zusätzlich wie überall in lernboard-antwort-v1 (app.js, LB.quiz). */
(() => {
const Q = window.LB && LB.quiz; if (!Q || !document.querySelector('[data-pp]')) return;
const UHR = 'lb-pvuhr', SCHLAF = 300000;
const css = document.createElement('style');
css.textContent = `
.pp{display:block;padding:18px 20px}.pp [hidden]{display:none!important}
.topic.pp-vor .pp,.topic.pp-aus .pp{position:static;border-width:1px;border-color:var(--line);box-shadow:none}
.pp-wahl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:14px}
.pp-k{display:flex;flex-direction:column;background:var(--surf);border:1px solid var(--line);border-radius:14px;padding:16px 18px}
.pp-k h4{margin:0 0 6px;font:700 19px Outfit,sans-serif}.pp-k ul{margin:0 0 16px;padding-left:18px;font-size:14.5px;line-height:1.5;color:var(--soft)}.pp-k li{margin:3px 0}
.pp-k .btn{margin-top:auto;align-self:flex-start}.pp-liste b{white-space:nowrap}.pp .btn.haupt,.pp-dlg .btn.haupt,.pp-fuss .btn.haupt{background:var(--mod);border-color:var(--mod);color:#1b1414;font-weight:600}
.pp h5{margin:20px 0 8px;font:700 16px Outfit,sans-serif}.pp-leer{font-size:14px;color:var(--mute);margin:16px 0 0}
.pp-v{display:grid;gap:8px;list-style:none;margin:0;padding:0}
.pp-v li{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:6px 14px;align-items:center;background:var(--surf);border:1px solid transparent;border-radius:12px;padding:10px 14px;margin:0}
.pp-v li.offen{border-color:var(--mod)}.pp-v b{display:block;font-size:15px}.pp-v small{color:var(--soft);font-size:13px}
.pp-v .pz{text-align:right;font:700 18px Outfit,sans-serif}.pp-v .pz.ok{color:var(--s3)}.pp-v .pz.nok{color:var(--s1)}.pp-v .pz small{display:block;font:400 12.5px Inter,sans-serif}
.pp-weg{border:0;background:none;color:var(--mute);font-size:19px;line-height:1;cursor:pointer;padding:6px}.pp-weg:hover{color:var(--s1)}
.pp-bar{display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap}.pp-bar .pp-btns{margin-left:auto}
.topic.pp-an .pp,.topic.pp-lern .pp{padding:10px 16px}.topic.pp-lern .pp{position:sticky}
.pp-stand{font-size:14px;color:var(--soft)}.pp-stand b{color:var(--ink)}
.pp-zb{height:5px;border-radius:9px;background:var(--surf2);overflow:hidden;margin-top:8px}.pp-zb i{display:block;height:100%;background:var(--mod)}.pp.knapp .pp-zb i,.pp.um .pp-zb i{background:var(--s1)}
.pp.um .pp-uhr{color:var(--s1)}.pp-zeit small{display:block!important}
.pp-fuss{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:22px 0 0;padding:16px 18px;border:1px solid var(--line);border-radius:14px;background:var(--panel)}.pp-fuss span{flex:1 1 220px;font-size:14.5px;color:var(--soft)}.pp-fuss[hidden]{display:none}
.topic.pp-aus .qcheck,.topic.pp-aus .qlos{display:none}.topic.pp-aus .qo,.topic.pp-aus .qkr label{cursor:default}
.topic.pp-aus .qin:disabled,.topic.pp-aus .qsel:disabled{opacity:1;color:var(--ink);-webkit-text-fill-color:var(--ink)}
.pp-loes{margin:10px 0 0;font-size:14.5px;color:var(--soft)}.pp-loes b{color:var(--s3)}.pp-nach{color:var(--s2,var(--mute));font-size:13px;font-weight:600}
.pp-res{display:flex;gap:12px;flex-wrap:wrap;margin-top:14px}
.pp-dlg{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:18px;background:rgba(8,7,12,.72)}
.pp-dlg>div{width:min(460px,100%);background:var(--panel);border:2px solid var(--mod);border-radius:20px;padding:26px 26px 22px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.pp-dlg h3{margin:4px 0 8px;font-size:25px}.pp-dlg p{margin:0 0 10px;color:var(--soft);font-size:15.5px;line-height:1.55}.pp-dlg .gr{font-size:40px;line-height:1}
.pp-dlg .pp-res{justify-content:center;margin-top:18px}
@media(max-width:700px){.pp-wahl{grid-template-columns:minmax(0,1fr)}.pp-v li{grid-template-columns:minmax(0,1fr) auto}.pp-v .pz{text-align:right}.pp-v .btn{justify-self:start}.topic.pp-an .pp,.topic.pp-lern .pp{padding:8px 12px}.pp-bar{gap:6px 12px}.pp-bar .btn{padding:7px 11px;font-size:13.5px}.pp-stand{font-size:12.5px}}
@media print{.pp-wahl,.pp-v,.pp-fuss,.pp-dlg,.pp-btns{display:none!important}}`;
document.head.appendChild(css);

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const komma = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const minu = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const datum = t => { const d = new Date(t); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const lesen = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && v.id && v.e ? v : null; } catch (e) { return null; } };
let aktiv = null;   // die geöffnete Probeprüfung auf dieser Seite, damit nie zwei Uhren laufen

document.querySelectorAll('[data-pp]').forEach(pp => {
  const sec = pp.closest('.topic'), sid = sec.querySelector('.stat[data-id]').dataset.id, modul = sid.split('/')[0], teil = sid.split('/').pop();
  const PRE = `lernboard-pv-${modul}-${teil}-`, qs = [...sec.querySelectorAll('.q')], stamm = sid.slice(0, sid.lastIndexOf('/') + 1);
  const kurz = id => id.startsWith(stamm) ? id.slice(stamm.length) : id, kq = q => kurz(q.dataset.q);
  const dauer = (+pp.dataset.min || 90) * 60000, grenze = +pp.dataset.grenze || 55, punkteweise = !!sec.querySelector('.q[data-p]');
  const inhalt = document.createElement('div'); pp.appendChild(inhalt);
  const fuss = document.createElement('div'); fuss.className = 'pp-fuss'; sec.appendChild(fuss);
  const txt = pp.querySelector('.pp-txt');
  let v = null, tick = null, letzt = 0, still = false, dlg = null;

  const oben = () => { const h = document.querySelector('header.top'); pp.style.top = ((h && getComputedStyle(h).position !== 'static' ? h.offsetHeight : 0) + 6) + 'px'; };
  oben(); addEventListener('resize', oben);

  const alle = () => { const l = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PRE)) { const x = lesen(k); if (x) l.push(x); } } return l.sort((a, b) => a.t - b.t); };
  const sichern = () => { if (!v) return; v.n = Date.now();
    try { localStorage.setItem(PRE + v.id, JSON.stringify(v)); } catch (e) { if (!still) alert('Der Versuch konnte nicht gespeichert werden, der Speicher dieses Browsers ist voll. Lösche alte Versuche.'); } };
  const uhrLokal = () => { const u = LB.jl(UHR); return v && u[PRE + v.id] || 0; };
  const uhrMerken = () => { if (v) LB.js(UHR, { [PRE + v.id]: v.g }); };

  /* ---------- Antworten einer Frage leeren, einsetzen, übernehmen ---------- */
  function leeren(q) {
    q.querySelectorAll('input').forEach(i => { if (i.type === 'radio' || i.type === 'checkbox') i.checked = false; else i.value = ''; });
    q.querySelectorAll('select,textarea').forEach(x => { x.value = ''; });
    q.querySelectorAll('.richtig,.falsch,.fehlt').forEach(x => x.classList.remove('richtig', 'falsch', 'fehlt'));
    q.querySelectorAll('.qrate .on').forEach(x => x.classList.remove('on')); q.querySelectorAll('.pp-loes,.pp-nach').forEach(x => x.remove());
    const r = q.querySelector('.qres'), e = q.querySelector('.qe'), b = q.querySelector('.qcheck'), k = q.querySelector('.qerk');
    r.textContent = ''; r.className = 'qres'; if (e) e.hidden = true; if (k) k.textContent = 'Erklärung'; if (b && q.dataset.typ === 'text') b.textContent = 'Mit Musterlösung vergleichen';
  }
  const sperren = zu => qs.forEach(q => { q.querySelectorAll('input,select').forEach(x => { x.disabled = zu; }); q.querySelectorAll('textarea').forEach(x => { x.readOnly = zu; }); });
  function einsetzen() {
    Q.lade();
    qs.forEach(q => { const id = q.dataset.q, alt = Q.an[id] || {}, e = v.e[kq(q)], neu = { ...(e || {}) };
      ['e', 'f', 'st'].forEach(k => { if (k in alt) neu[k] = alt[k]; });   // erster Versuch, erste richtige Lösung und Fehlerstapel bleiben
      if (Object.keys(neu).length) Q.an[id] = neu; else delete Q.an[id];
      leeren(q); if (e && 'a' in e) Q.setze(q, e.a); });
    Q.sichern();
    if (v.m === 'l' || v.ab) qs.forEach(q => { const e = v.e[kq(q)];
      if (q.dataset.typ === 'text') Q.bewertung(q); else if (v.ab || (e && 'ok' in e && !Q.leer(e.a))) Q.pruefe(q, false, true); });
    Q.zaehlen();
  }
  function uebernehmen(q) {
    const x = Q.an[q.dataset.q] || {}, e = { a: Q.lies(q) }; ['ok', 'l', 's'].forEach(k => { if (x[k] != null) e[k] = x[k]; });
    if (v.m === 'p' && !v.ab) { delete e.ok; delete e.l; delete e.s; }
    v.e[kq(q)] = e;
  }
  const beantwortet = () => qs.filter(q => { const e = v.e[kq(q)]; return e && !Q.leer(e.a); }).length;
  const richtig = () => qs.filter(q => (v.e[kq(q)] || {}).ok === 1).length;

  /* ---------- Auswertung ---------- */
  /* Mit Punkten ({Punkte} bei den Fragen) zählt jede Teilaufgabe mit ihren Punkten, sonst jede Aufgabe gleich viel. Freitext nach der eigenen Bewertung. */
  function auswerten(x) {
    let pkt = 0, max = 0, offen = 0; const zeilen = [];
    sec.querySelectorAll('.quiz').forEach(z => { const a = [...z.querySelectorAll('.q')]; if (!a.length) return; let n = 0, m = 0;
      a.forEach(q => { const P = punkteweise ? +(q.dataset.p || 1) : 1, e = x.e[kq(q)] || {}; m += P;
        if (q.dataset.typ === 'text') { if (e.s != null) n += e.s * P; else if (!Q.leer(e.a)) offen++; }   // leer gelassen = 0 Punkte
        else n += ((x.p || {})[kq(q)] || 0) * P; });
      pkt += punkteweise ? n : n / m; max += punkteweise ? m : 1;
      zeilen.push({ t: z.querySelector('.quizh span').textContent, n, m }); });
    const proz = max ? Math.round(pkt / max * 100) : 0;
    return { pkt, max, offen, zeilen, proz, ok: proz >= grenze, note: Math.round((1 + 5 * pkt / (max || 1)) * 10) / 10 };
  }
  function bericht() {
    const r = auswerten(v), nz = (v.nz || []).length, lern = v.m === 'l', urteil = r.offen ? 'noch nicht fertig bewertet' : r.ok ? 'bestanden' : 'noch nicht bestanden';
    return `<div class="pp-note ${r.offen ? '' : r.ok ? 'ok' : 'nok'}"><b>${punkteweise ? `${komma(r.pkt)} / ${komma(r.max)} P` : r.proz + ' %'}</b><span>${punkteweise ? `${r.proz} % · Note etwa ${komma(r.note)}` : `${komma(r.pkt)} von ${r.max} Punkten`} · ${urteil} (Grenze rund ${grenze} %)</span></div>`
      + (r.offen ? `<p class="pp-hin pp-offen"><b>Noch ${r.offen} Freitext-${r.offen === 1 ? 'Antwort' : 'Antworten'} selbst bewerten.</b> Lies unten die Musterlösung und wähle richtig, teilweise oder noch nicht. «Teilweise» gibt die halbe Punktzahl.</p>` : '')
      + (lern ? '<p class="pp-hin">Im Lernmodus gelöst. Aufgaben, bei denen du dir die Lösung zeigen liessest, geben keine Punkte.</p>'
        : `<p class="pp-hin">Gebraucht: ${minu(v.g)} von ${minu(dauer)}.${v.g > dauer ? ` Du warst ${minu(v.g - dauer)} über der Zeit${nz ? ` und hast danach noch ${nz} ${nz === 1 ? 'Teilaufgabe' : 'Teilaufgaben'} bearbeitet. Sie sind unten markiert` : ''}.` : ''}</p>`)
      + (punkteweise ? '<p class="pp-hin">Die Note ist eine Schätzung mit der linearen Skala (1 + 5 × Punkte ÷ Maximum).</p>' : '')
      + `<ol class="pp-liste">${r.zeilen.map(z => `<li><span>${esc(z.t)}</span><b>${komma(z.n)}/${komma(z.m)}</b></li>`).join('')}</ol>`;
  }
  /* Richtige Lösung unter eine falsche Antwort schreiben, ohne die eigene Antwort zu überschreiben */
  function loesung(q) {
    const t = q.dataset.typ, sag = h => { const p = document.createElement('p'); p.className = 'pp-loes'; p.innerHTML = '<b>Richtig:</b> ' + h; q.querySelector('.qa').before(p); };
    if (t === 'text') return;
    if (t === 'sc' || t === 'mc') { q.querySelectorAll('.qo').forEach(o => o.classList.toggle('fehlt', o.dataset.ok === '1' && !o.querySelector('input').checked));
      if (q.querySelector('.qo.fehlt')) sag(q.querySelectorAll('.qo.fehlt').length > 1 ? 'die gestrichelt umrandeten Antworten' : 'die gestrichelt umrandete Antwort'); }
    if (t === 'mcx' && q.querySelector('.qo.falsch,.qo.fehlt')) sag([...q.querySelectorAll('.qo')].filter(o => o.dataset.ok === '1').map(o => esc(o.querySelector('.qbu').textContent.replace(')', ''))).join(', '));
    if (t === 'kprim' && q.querySelector('.qkr.falsch,.qkr.fehlt')) sag([...q.querySelectorAll('.qkr')].map(r => esc(r.querySelector('.qbu').textContent.replace(')', '')) + (r.dataset.ok === 'r' ? ' richtig' : ' falsch')).join(', '));
    if (t === 'zahl' && q.querySelector('.qin.falsch')) { const i = q.querySelector('.qin'), e = i.nextElementSibling; sag(esc(i.dataset.loes + (e && e.textContent ? ' ' + e.textContent : ''))); }
    if (t === 'luecke' && q.querySelector('.qgap.falsch')) sag([...q.querySelectorAll('.qgap')].map(i => esc(JSON.parse(i.dataset.alt)[0])).join(' · '));
    if (t === 'zuordnung' && q.querySelector('.qsel.falsch')) sag('<br>' + [...q.querySelectorAll('.qsel')].filter(s => s.classList.contains('falsch')).map(s => { const o = [...s.options].find(x => x.value === s.dataset.loes);
      return `${s.closest('.qrow').querySelector('span').innerHTML} → <b>${esc(o ? o.textContent : s.dataset.loes)}</b>`; }).join('<br>'));
    const r = q.querySelector('.qres'), ok = (v.p || {})[kq(q)] || 0, lsg = (v.e[kq(q)] || {}).l;
    r.textContent = ok === 1 ? 'Richtig' : lsg ? 'Mit Lösung' : Q.leer((v.e[kq(q)] || {}).a) ? 'Nicht beantwortet' : ok > 0 ? 'Teilweise richtig' : 'Falsch'; r.className = 'qres ' + (ok === 1 ? 'ok' : 'nok');
  }

  /* ---------- Ansichten ---------- */
  const art = m => { sec.classList.toggle('pp-vor', m === 'vor'); sec.classList.toggle('pp-an', m === 'an'); sec.classList.toggle('pp-lern', m === 'lern'); sec.classList.toggle('pp-aus', m === 'aus');
    txt.hidden = m !== 'vor'; pp.classList.remove('knapp', 'um'); fuss.hidden = m === 'vor'; sperren(m === 'aus'); };
  const hoch = () => pp.scrollIntoView({ block: 'start' });
  const nr = (l, x) => l.filter(y => y.m === x.m && y.t <= x.t).length;

  function uebersicht() {
    const l = alle(), offen = l.filter(x => !x.ab).reverse(), fertig = l.filter(x => x.ab).reverse();
    const name = x => `${x.m === 'p' ? 'Prüfung' : 'Lernen'} ${nr(l, x)}`;
    const weg = x => `<button type="button" class="pp-weg" data-weg="${x.id}" title="Versuch löschen" aria-label="${name(x)} löschen">×</button>`;
    const zo = x => { const n = qs.filter(q => { const e = x.e[kq(q)]; return e && !Q.leer(e.a); }).length, u = LB.jl(UHR)[PRE + x.id] || 0, rest = dauer - Math.max(x.g || 0, u);
      return `<li class="offen"><div><b>${name(x)}</b><small>${datum(x.t)} · ${n} von ${qs.length} beantwortet</small></div><span class="pz">${x.m === 'p' ? (rest > 0 ? mmss(rest) + '<small>Zeit übrig</small>' : '0:00<small>Zeit abgelaufen</small>') : '<small>ohne Zeit</small>'}</span><button type="button" class="btn haupt" data-auf="${x.id}">Weitermachen</button>${weg(x)}</li>`; };
    const zf = x => { const r = auswerten(x);
      return `<li><div><b>${name(x)}</b><small>${datum(x.t)}${x.m === 'p' ? ' · ' + minu(x.g) + (x.g > dauer ? ', über der Zeit' : '') : ' · ohne Zeit'}</small></div><span class="pz ${r.offen ? '' : r.ok ? 'ok' : 'nok'}">${r.proz} %<small>${r.offen ? 'noch bewerten' : punkteweise ? 'Note etwa ' + komma(r.note) : r.ok ? 'bestanden' : 'nicht bestanden'}</small></span><button type="button" class="btn" data-auf="${x.id}">Ansehen</button>${weg(x)}</li>`; };
    art('vor');
    inhalt.innerHTML = (offen.length ? `<h5>Weitermachen, wo du aufgehört hast</h5><ul class="pp-v">${offen.map(zo).join('')}</ul>` : '')
      + `<div class="pp-wahl"><div class="pp-k"><h4>⏱ Prüfungsmodus</h4><ul><li>${minu(dauer)} mit Countdown</li><li>Keine Lösungen, bis du abgibst</li><li>Nach Ablauf kannst du trotzdem fertig machen</li><li>Die Uhr pausiert, wenn du die Seite schliesst</li></ul><button type="button" class="btn haupt" data-neu="p">Neue Prüfung starten</button></div>`
      + `<div class="pp-k"><h4>📖 Lernmodus</h4><ul><li>Ohne Zeitdruck, in deinem Tempo</li><li>Prüfen, Erklärung und Lösung bei jeder Aufgabe</li><li>Jede Antwort wird gespeichert</li></ul><button type="button" class="btn haupt" data-neu="l">Neu im Lernmodus starten</button></div></div>`
      + (fertig.length ? `<h5>Deine bisherigen Versuche</h5><ul class="pp-v">${fertig.map(zf).join('')}</ul>` : '<p class="pp-leer">Hier erscheinen deine ausgewerteten Versuche. Du kannst sie jederzeit wieder ansehen.</p>');
  }
  function laufend() {
    const p = v.m === 'p'; art(p ? 'an' : 'lern');
    inhalt.innerHTML = `<div class="pp-bar">${p ? '<div class="pp-zeit"><small></small><b class="pp-uhr"></b></div>' : '<div class="pp-zeit"><b>📖 Lernmodus</b></div>'}<span class="pp-stand"></span><div class="pp-btns"><button type="button" class="btn" data-pause>${p ? 'Pause' : 'Später weitermachen'}</button><button type="button" class="btn haupt" data-ab>${p ? 'Abgeben' : 'Auswerten'}</button></div></div>${p ? '<div class="pp-zb"><i></i></div>' : ''}`;
    fuss.innerHTML = `<span>${p ? 'Fertig? Nach dem Abgeben siehst du die Punkte und alle Lösungen.' : 'Alles gelöst? Mit Auswerten siehst du deine Punkte, und der Versuch kommt in deine Liste.'}</span><button type="button" class="btn haupt" data-ab>${p ? 'Abgeben und Resultate ansehen' : 'Auswerten'}</button>`;
    stand();
  }
  const stand = () => { const s = inhalt.querySelector('.pp-stand'); if (!s) return; s.innerHTML = v.m === 'p' ? `<b>${beantwortet()}</b> von ${qs.length} beantwortet` : `<b>${richtig()}</b> von ${qs.length} richtig`; };
  function resultat() {
    art('aus'); inhalt.innerHTML = `<div class="pp-rb"></div><div class="pp-res"><button type="button" class="btn haupt" data-zurueck>Alle Versuche und neu starten</button><button type="button" class="btn" data-fehler>Fehler im Lernmodus verbessern</button></div>`;
    fuss.innerHTML = '<span>Das war der ganze Versuch.</span><button type="button" class="btn" data-hoch>Nach oben zum Resultat</button><button type="button" class="btn haupt" data-zurueck>Alle Versuche und neu starten</button>';
    inhalt.querySelector('.pp-rb').innerHTML = bericht();
    qs.forEach(q => { loesung(q);
      if (q.dataset.typ === 'text') q.querySelector('.qe').hidden = false;
      if ((v.nz || []).includes(kq(q))) { const s = document.createElement('span'); s.className = 'pp-nach'; s.textContent = '⏱ nach Ablauf der Zeit'; q.querySelector('.qa').appendChild(s); } });
  }

  /* ---------- Uhr ---------- */
  function zeitZeigen() {
    const u = inhalt.querySelector('.pp-uhr'); if (!u) return; const rest = dauer - v.g, um = rest <= 0;
    u.textContent = um ? '+' + mmss(-rest) : mmss(rest + 999); inhalt.querySelector('.pp-zeit small').textContent = um ? 'über der Zeit' : 'noch';
    pp.classList.toggle('knapp', !um && rest < 600000); pp.classList.toggle('um', um); inhalt.querySelector('.pp-zb i').style.width = (um ? 100 : rest / dauer * 100) + '%';
  }
  function zaehl() {
    if (!v || v.m !== 'p' || v.ab) return; const j = Date.now(), d = j - letzt; letzt = j;
    if (d > 0 && d < SCHLAF) v.g += d;   // grössere Lücke = Computer hat geschlafen: zählt als Pause
    zeitZeigen(); if (Math.floor(v.g / 5000) !== Math.floor((v.g - d) / 5000)) uhrMerken();
    if (v.g >= dauer && !v.um) { v.um = 1; v.nz = []; sichern(); abgelaufen(); }
  }
  function uhrAn() { clearInterval(tick); letzt = Date.now(); zeitZeigen(); tick = setInterval(zaehl, 1000); }
  function halt() { if (!v) return; zaehl(); clearInterval(tick); tick = null; if (!v.ab) { uhrMerken(); sichern(); } }

  function dialog(html, tasten, haupt = 0) {
    if (dlg) dlg.remove(); const vor = document.activeElement;
    dlg = document.createElement('div'); dlg.className = 'pp-dlg'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    dlg.innerHTML = `<div>${html}<div class="pp-res">${tasten.map((t, i) => `<button type="button" class="btn ${i === haupt ? 'haupt' : ''}">${t[0]}</button>`).join('')}</div></div>`;
    document.body.appendChild(dlg); const b = [...dlg.querySelectorAll('button')], d = dlg;
    const zu = i => { d.remove(); if (dlg === d) dlg = null; if (vor && vor.focus) vor.focus({ preventScroll: true }); if (tasten[i][1]) tasten[i][1](); };
    b.forEach((x, i) => { x.onclick = () => zu(i); });
    d.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); zu(0); } if (e.key === 'Tab') { e.preventDefault(); b[(b.indexOf(document.activeElement) + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } };
    d.tabIndex = -1; d.focus({ preventScroll: true });   // kein Knopf im Fokus: wer gerade tippt, drückt nichts aus Versehen
  }
  function abgelaufen() {
    const n = qs.length - beantwortet();
    dialog(`<div class="gr">⏰</div><h3>Die Zeit ist jetzt abgelaufen</h3><p>An der echten Prüfung müsstest du jetzt abgeben. ${n ? `${n} von ${qs.length} Teilaufgaben sind noch leer.` : 'Du hast alles beantwortet.'}</p><p>Du kannst in Ruhe fertig machen. Was du ab jetzt noch änderst, wird im Resultat markiert.</p>`,
      [['Weitermachen', null], ['Abgeben und Resultate ansehen', auswertenJetzt]]);
  }

  /* ---------- Ablauf ---------- */
  function schliessen() { halt(); v = null; if (aktiv === schliessen) aktiv = null; uebersicht(); }
  function oeffnen(x) {
    if (aktiv && aktiv !== schliessen) aktiv(); if (v) halt(); aktiv = schliessen; v = x; still = true;
    if (!v.ab) v.g = Math.max(v.g || 0, uhrLokal());
    sec.classList.remove('pp-an'); einsetzen(); still = false;
    if (v.ab) resultat(); else { laufend(); if (v.m === 'p') uhrAn(); }
  }
  function neu(m, e) { const t = Date.now(); const x = { id: t.toString(36), m, t, n: t, g: 0, e: e || {} }; oeffnen(x); sichern(); hoch(); }
  function auswertenJetzt() {
    if (!v || v.ab) return; zaehl(); clearInterval(tick); still = true; sec.classList.remove('pp-an');
    const p = {}, pruefung = v.m === 'p';
    qs.forEach(q => { if (q.dataset.typ === 'text') { uebernehmen(q); return; }
      const r = Q.pruefe(q, false, !pruefung), a = Q.anteil(q), l = (Q.an[q.dataset.q] || {}).l === 1, w = l ? 0 : a != null ? a : r ? 1 : 0;   // im Lernmodus nur markieren: dort zählt jede Aufgabe schon beim Prüfen
      if (w > 0) p[kq(q)] = w; if (pruefung) uebernehmen(q); });
    if (pruefung) qs.forEach(q => { const e = v.e[kq(q)]; if (q.dataset.typ !== 'text' && e) e.ok = p[kq(q)] === 1 ? 1 : 0; });
    v.p = p; v.ab = 1; still = false; sichern();
    if (pruefung) { LB.js(UHR, {}); const r = auswerten(v); LB.punkte(Math.round(r.pkt / (r.max || 1) * 10)); }
    einsetzen(); resultat(); hoch();
  }
  function abgeben() {
    const n = qs.length - beantwortet(), p = v.m === 'p';
    dialog(`<h3>${p ? 'Prüfung abgeben?' : 'Versuch auswerten?'}</h3><p>${n ? `${n} von ${qs.length} Teilaufgaben sind noch leer.` : 'Du hast alles beantwortet.'} Danach kannst du die Antworten in diesem Versuch nicht mehr ändern.</p>`, [['Zurück', null], [p ? 'Abgeben' : 'Auswerten', auswertenJetzt]], 1);
  }
  function fehlerLernen() {
    const e = {}; qs.forEach(q => { const k = kq(q), x = v.e[k] || {}; if (q.dataset.typ === 'text' ? x.s === 1 : (v.p || {})[k] === 1) e[k] = { ...x, ok: 1 }; }); neu('l', e);
  }

  sec.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !(pp.contains(b) || fuss.contains(b))) return; const d = b.dataset;
    if (d.neu) neu(d.neu);
    else if (d.auf) { const x = lesen(PRE + d.auf); if (x) { oeffnen(x); hoch(); } else uebersicht(); }
    else if (d.weg) { const x = lesen(PRE + d.weg); if (x && confirm(`Diesen Versuch vom ${datum(x.t)} endgültig löschen?`)) localStorage.removeItem(PRE + d.weg); uebersicht(); }
    else if ('pause' in d || 'zurueck' in d) { schliessen(); hoch(); }
    else if ('ab' in d) abgeben();
    else if ('fehler' in d) fehlerLernen();
    else if ('hoch' in d) hoch();
  });
  /* Jede Eingabe gehört zum offenen Versuch. app.js hat sie vorher schon in lernboard-antwort-v1 gespeichert. */
  const eingabe = e => { const q = e.target.closest && e.target.closest('.q'); if (!v || v.ab || still || !q || !sec.contains(q)) return;
    uebernehmen(q); if (v.um && !v.nz.includes(kq(q))) v.nz.push(kq(q)); sichern(); stand(); };
  document.addEventListener('input', eingabe); document.addEventListener('change', eingabe);
  addEventListener('lb-geprueft', e => { const q = e.detail.q; if (!v || still || !sec.contains(q)) return;
    if (v.ab && q.dataset.typ !== 'text') return; uebernehmen(q); sichern(); if (v.ab) inhalt.querySelector('.pp-rb').innerHTML = bericht(); else stand(); });
  addEventListener('pagehide', halt);
  addEventListener('pageshow', e => { if (e.persisted && v && !v.ab && v.m === 'p') uhrAn(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && v && !v.ab) { zaehl(); uhrMerken(); sichern(); } });
  /* Anderes Gerät oder anderer Tab hat etwas gespeichert */
  addEventListener('storage', e => { if (!e.key || !e.key.startsWith(PRE)) return;
    if (!v) uebersicht(); else if (e.key === PRE + v.id) { const x = lesen(e.key); if (x && (x.ab && !v.ab || x.n > v.n + 1000)) { clearInterval(tick); v = null; if (dlg) { dlg.remove(); dlg = null; } oeffnen(x); } } });

  uebersicht();
  /* Sprung zu einer Frage (?q=…): letzten Versuch im Lernmodus oder mit Resultat öffnen, sonst wäre die Frage unsichtbar */
  const ziel = new URLSearchParams(location.search).get('q');
  if (ziel && qs.some(q => q.dataset.q === ziel)) { const x = alle().filter(y => y.ab || y.m === 'l').pop(); if (x) oeffnen(x); }
});
})();
