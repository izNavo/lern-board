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
  const show = () => {
    const h = location.hash.slice(1); const cur = mods.find(m => m.id === h) || mods[0];
    mods.forEach(m => m.hidden = m !== cur);
    document.body.dataset.mod = cur.id;
    document.querySelectorAll('.mods a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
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
const on = document.querySelector('.weeks .on'); if (on) { const nav = on.parentElement; nav.scrollLeft = on.offsetLeft - nav.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2; }   // nur die Wochenleiste scrollen, nicht die Seite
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

/* Prüfungstraining: Single/Multiple Choice, Zahl, Lückentext, Zuordnung. Gelöste Fragen: lernboard-quiz-v1 */
{
const K = 'lernboard-quiz-v1'; let qs = {};
const lade = () => { try { qs = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { qs = {}; } };
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const zahl = t => parseFloat(String(t).replace(/[\s’'´]/g, '').replace('−', '-').replace(',', '.'));
const zaehlen = () => document.querySelectorAll('.quiz').forEach(z => { const a = [...z.querySelectorAll('.q')], n = a.filter(q => qs[q.dataset.q]).length;
  a.forEach(q => q.classList.toggle('geloest', !!qs[q.dataset.q])); z.querySelector('[data-quizn]').textContent = `${n} von ${a.length} gelöst`; });
function pruefe(q, zeigen) {
  const t = q.dataset.typ; let ok = true;
  if (t === 'sc' || t === 'mc') q.querySelectorAll('.qo').forEach(o => {
    const inp = o.querySelector('input'), soll = o.dataset.ok === '1'; if (zeigen) inp.checked = soll; const ist = inp.checked;
    if (soll !== ist) ok = false;
    o.classList.toggle('richtig', soll && ist); o.classList.toggle('falsch', !soll && ist); o.classList.toggle('fehlt', false); });
  if (t === 'zahl') { const i = q.querySelector('.qin'); if (zeigen) i.value = i.dataset.loes;
    const v = zahl(i.value), l = zahl(i.dataset.loes), tol = Math.abs(zahl(i.dataset.tol)) || 0;
    ok = !isNaN(v) && Math.abs(v - l) <= tol + 1e-9; i.classList.toggle('richtig', ok); i.classList.toggle('falsch', !ok); }
  if (t === 'luecke') q.querySelectorAll('.qgap').forEach(i => { const alt = JSON.parse(i.dataset.alt); if (zeigen) i.value = alt[0];
    const g = alt.some(a => norm(a) === norm(i.value) || (!isNaN(zahl(a)) && /^[-−\d\s.,’']+$/.test(i.value.trim()) && Math.abs(zahl(a) - zahl(i.value)) < 1e-9));
    if (!g) ok = false; i.classList.toggle('richtig', g); i.classList.toggle('falsch', !g); });
  if (t === 'zuordnung') q.querySelectorAll('.qsel').forEach(s => { if (zeigen) s.value = s.dataset.loes;
    const g = s.value === s.dataset.loes; if (!g) ok = false; s.classList.toggle('richtig', g); s.classList.toggle('falsch', !g); });
  const r = q.querySelector('.qres');
  r.textContent = zeigen ? 'Das ist die Lösung.' : ok ? 'Richtig!' : 'Noch nicht ganz. Versuch es nochmal oder lass dir die Lösung zeigen.';
  r.className = 'qres ' + (zeigen ? '' : ok ? 'ok' : 'nok');
  if (ok || zeigen) q.querySelector('.qe').hidden = false;
  if (ok && !zeigen) { lade(); qs[q.dataset.q] = 1; try { localStorage.setItem(K, JSON.stringify(qs)); } catch (x) {} }
  zaehlen(); return ok;
}
/* Probeprüfung: ::: probe startet eine Uhr; Abgeben prüft alle Aufgaben des Themas, jede Aufgabe zählt gleich viel. Stand nur lokal (probe-…) */
document.querySelectorAll('[data-pp]').forEach(pp => {
  const sec = pp.closest('.topic'), id = 'probe-' + location.pathname.split('/').pop() + '-' + (sec.querySelector('h2') || {}).id;
  const uhr = pp.querySelector('.pp-uhr'), st = pp.querySelector('.pp-start'), ab = pp.querySelector('.pp-ab'), neu = pp.querySelector('.pp-neu'), erg = pp.querySelector('.pp-erg');
  const dauer = (+pp.dataset.min || 90) * 60000; let tick = null;
  const oben = () => { const h = document.querySelector('header.top'); pp.style.top = ((h && getComputedStyle(h).position !== 'static' ? h.offsetHeight : 0) + 6) + 'px'; };
  oben(); addEventListener('resize', oben);
  const get = () => { try { return JSON.parse(localStorage.getItem(id) || '{}') || {}; } catch (e) { return {}; } };
  const set = v => { try { localStorage.setItem(id, JSON.stringify(v)); } catch (e) {} };
  const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const leeren = () => sec.querySelectorAll('.q').forEach(q => {
    q.querySelectorAll('input').forEach(i => { if (i.type === 'radio' || i.type === 'checkbox') i.checked = false; else i.value = ''; });
    q.querySelectorAll('select').forEach(x => x.value = '');
    q.querySelectorAll('.richtig,.falsch').forEach(x => x.classList.remove('richtig', 'falsch'));
    const r = q.querySelector('.qres'); r.textContent = ''; r.className = 'qres'; q.querySelector('.qe').hidden = true; });
  const zeige = () => {
    const v = get(), lauf = v.start && !v.ab;
    sec.classList.toggle('pp-vor', !v.start); sec.classList.toggle('pp-an', !!lauf);
    st.hidden = !!v.start; ab.hidden = !lauf; neu.hidden = !v.ab; erg.hidden = !v.ab;
    if (v.ab && v.html) erg.innerHTML = v.html;
    clearInterval(tick);
    if (lauf) { const f = () => { const rest = v.start + dauer - Date.now(); uhr.textContent = fmt(rest); pp.classList.toggle('knapp', rest < 600000);
        if (rest <= 0) abgeben(true); }; f(); tick = setInterval(f, 1000); }
    else uhr.textContent = v.ab ? fmt(v.zeit || 0) : fmt(dauer);
  };
  function abgeben(auto) {
    const v = get(); if (!v.start || v.ab) return;
    let pkt = 0, max = 0; const zeilen = [];
    sec.querySelectorAll('.quiz').forEach(z => { const a = [...z.querySelectorAll('.q')], n = a.filter(q => pruefe(q, false)).length;
      const p = a.length ? n / a.length : 0; pkt += p; max += 1;
      zeilen.push(`<li><span>${z.querySelector('.quizh span').textContent}</span><b>${n}/${a.length}</b></li>`); });
    const proz = max ? Math.round(pkt / max * 100) : 0, ok = proz >= 55;
    const zeit = Math.min(dauer, Date.now() - v.start);
    const html = `<div class="pp-note ${ok ? 'ok' : 'nok'}"><b>${proz} %</b><span>${(Math.round(pkt * 10) / 10).toString().replace('.', ',')} von ${max} Punkten · ${ok ? 'bestanden' : 'noch nicht bestanden'} (Grenze rund 55 %)</span></div>`
      + (auto ? '<p class="pp-hin">Die Zeit ist abgelaufen, die Prüfung wurde automatisch abgegeben.</p>' : '')
      + `<p class="pp-hin">Gebraucht: ${fmt(zeit)} von ${fmt(dauer)}. Unten siehst du bei jeder Teilaufgabe, was richtig war. Mit „Lösung zeigen“ erscheint die Erklärung.</p><ol class="pp-liste">${zeilen.join('')}</ol>`;
    set({ start: v.start, ab: true, html, zeit }); zeige(); pp.scrollIntoView({ block: 'start' });
  }
  st.addEventListener('click', () => { leeren(); set({ start: Date.now() }); zeige(); });
  ab.addEventListener('click', () => { if (confirm('Prüfung jetzt abgeben und auswerten?')) abgeben(false); });
  neu.addEventListener('click', () => { leeren(); set({}); zeige(); pp.scrollIntoView({ block: 'start' }); });
  zeige();
});
if (document.querySelector('.quiz')) {
  lade(); zaehlen();
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.qcheck, .qlos'); if (!b) return;
    pruefe(b.closest('.q'), b.classList.contains('qlos'));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('qin')) { e.preventDefault(); pruefe(e.target.closest('.q'), false); } });
  addEventListener('storage', e => { if (e.key === K) { lade(); zaehlen(); } });
}
}
