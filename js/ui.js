// Ekrandaki düğmeler, ilerleme çubuğu, bildirim kartı ve koleksiyon.
import { VAKIT, S, total, today, currentDay, markHadisRead, save } from './state.js';
import { STAGES, nextUp, bonusCount } from './stages.js';
import { HADIS } from './hadis.js';
import * as snd from './sound.js';
import { streak } from './state.js';
import { drawCalendar } from './calendar.js';

const $ = id => document.getElementById(id);
let h = {};

const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export function initUI(handlers) {
  h = handlers;
  $('vakit').innerHTML = VAKIT.map((v, k) => `<button class="v" id="v${k}" data-k="${k}" aria-pressed="false"><b>${CHECK}</b>${v}</button>`).join('');
  $('vakit').addEventListener('click', e => { const b = e.target.closest('.v'); if (b) h.toggle(+b.dataset.k); });
  for (const n of [1, 5, 20]) $('add' + n).onclick = () => h.add(n);
  let armed = 0, tm;
  $('reset').onclick = () => {
    if (!armed) { armed = 1; $('reset').textContent = 'Emin misin? Tekrar dokun'; tm = setTimeout(() => { armed = 0; $('reset').textContent = 'Sıfırla'; }, 3000); return; }
    clearTimeout(tm); armed = 0; $('reset').textContent = 'Sıfırla'; h.reset();
  };
  $('collBtn').onclick = openColl;
  $('collClose').onclick = closeColl;
  $('coll').addEventListener('click', e => {
    if (e.target.id === 'coll') return closeColl();
    const b = e.target.closest('.item[data-i]'); if (!b) return;
    closeColl(); h.show(STAGES[+b.dataset.i]);
  });
  $('soundBtn').onclick = () => h.sound();
  $('setBtn').onclick = () => { $('settings').hidden = false; $('setClose').focus(); };
  $('setClose').onclick = () => { $('settings').hidden = true; };
  $('settings').addEventListener('click', e => { if (e.target.id === 'settings') $('settings').hidden = true; });
  $('hadisBtn').onclick = openHadis;
  $('hClose').onclick = closeHadis;
  $('hadis').addEventListener('click', e => { if (e.target.id === 'hadis') closeHadis(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeColl(); closeHadis(); $('settings').hidden = true; } });
}

/* günün hadisi: 40 günlük döngü, gün ilerledikçe sıradaki kart */
function openHadis() {
  const day = currentDay(), i = (day - 1) % HADIS.length, h = HADIS[i];
  $('hDay').textContent = `${day}. gün · ${i + 1}/${HADIS.length}`;
  $('hText').textContent = h.t;
  $('hSrc').textContent = h.s;
  markHadisRead(day); save(); render();
  $('hadis').hidden = false; $('hClose').focus();
  snd.hadis();
}
function closeHadis() { $('hadis').hidden = true; }

export function render() {
  const tot = total();
  $('sub').textContent = `${currentDay()}. gün · ${tot} nur`;
  $('hadisBtn').classList.toggle('new', S.readHadis !== currentDay());
  $('soundBtn').setAttribute('aria-pressed', String(S.sound));
  const sk = streak();
  $('streakT').textContent = sk ? `${sk} gün seri` : 'Takvim';
  $('calBtn').classList.toggle('off', !sk);
  drawCalendar();
  const { next, prev } = nextUp(tot);
  $('nextName').textContent = 'Sıradaki sürpriz';
  $('nextLeft').textContent = (next.n - tot) + ' nur kaldı';
  $('barI').style.width = ((tot - prev) / (next.n - prev) * 100) + '%';
  const d = today();
  document.querySelectorAll('.v').forEach((b, k) => b.setAttribute('aria-pressed', String(!!d[k])));
  const c = d.filter(Boolean).length;
  $('today').textContent = c === 5 ? 'Bugün 5 vakit tamam, maşallah!' : `Bugün ${c}/5 vakit`;
  $('collN').textContent = STAGES.filter(s => s.n <= tot).length + bonusCount(tot);
}

let toastT;
export function toast(s) {
  $('tName').textContent = s.name; $('tMsg').textContent = s.msg;
  $('toast').classList.add('on'); clearTimeout(toastT);
  toastT = setTimeout(() => $('toast').classList.remove('on'), 4200);
}

function openColl() {
  const tot = total(), b = bonusCount(tot);
  $('grid').innerHTML = STAGES.map((s, i) => s.n <= tot
    ? `<button class="item" data-i="${i}"><strong>${s.name}</strong><span>${s.msg}</span></button>`
    : `<div class="item lock"><strong>Sürpriz</strong><span>${s.n} nurda açılır</span></div>`).join('');
  $('bonusLine').textContent = b ? `Bir de ${b} küçük sürpriz gezegene serpiştirildi.` : 'Hepsi açılınca her 3 günde bir küçük sürprizler gelmeye devam edecek.';
  $('coll').hidden = false; $('collClose').focus();
}
function closeColl() { $('coll').hidden = true; }
