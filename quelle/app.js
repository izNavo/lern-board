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

/* Export / Import */
const ex = document.getElementById('export');
if (ex) ex.onclick = () => {
  const all = Object.assign({}, st);
  try { const k = JSON.parse(localStorage.getItem('lernboard-karten-v1') || '{}'); if (k && Object.keys(k).length) all.__karten = k; } catch (e) {}
  const blob = new Blob([JSON.stringify(all, null, 1)], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'lernboard-status.json'; a.click();
};
const im = document.getElementById('import');
if (im) im.onchange = async () => {
  try {
    const d = JSON.parse(await im.files[0].text());
    if (d.__karten) {   // Lernkarten-Stand (Trainer) mit übernehmen
      let k = {}; try { k = JSON.parse(localStorage.getItem('lernboard-karten-v1') || '{}') || {}; } catch (e) {}
      try { localStorage.setItem('lernboard-karten-v1', JSON.stringify(Object.assign(k, d.__karten))); } catch (e) {}
      delete d.__karten;
    }
    Object.assign(st, d); save(); paint(); karten(); alert('Status importiert.');
  }
  catch (e) { alert('Diese Datei konnte nicht gelesen werden.'); }
};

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
