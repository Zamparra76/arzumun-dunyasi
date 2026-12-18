// Ekrandaki düğmeler, ilerleme çubuğu, bildirim kartı ve koleksiyon.
import { VAKIT, S, total, today, currentDay, markHadisRead, save } from './state.js';
import { WORLDS, events, nextUp, bonusCounts, worldStages, transitDone, getW2 } from './worlds.js';
import { HADIS, HADIS2 } from './hadis.js';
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
    const b = e.target.closest('.item[data-id]'); if (!b) return;
    const s = events(total()).find(x => x.id === b.dataset.id); if (!s) return;
    closeColl(); h.show(s);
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

/* günün hadisi: 40 günlük döngü, gün ilerledikçe sıradaki kart.
   Kiraz Gezegeni'ne geçilen günden itibaren ikinci seri (HADIS2) başlar. */
function todayCard() {
  const day = currentDay(), second = S.h2 && total() >= getW2(), set = second ? HADIS2 : HADIS;
  const i = second ? Math.max(0, day - S.h2) % set.length : (day - 1) % set.length;
  return { day, set, i, h: set[i] };
}
const cardTitle = h => h.k === 'ayet' ? 'Günün ayeti' : 'Günün hadisi';
function openHadis() {
  const { day, set, i, h } = todayCard();
  $('hDay').textContent = `${day}. gün · ${i + 1}/${set.length}`;
  $('hH').textContent = cardTitle(h);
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
  $('hadisBtn').textContent = cardTitle(todayCard().h);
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
  $('collN').textContent = events(tot).length;
}

let toastT;
export function toast(s, tag = 'Yeni açıldı') {
  $('tTag').textContent = tag; $('tName').textContent = s.name; $('tMsg').textContent = s.msg;
  $('toast').classList.add('on'); clearTimeout(toastT);
  toastT = setTimeout(() => $('toast').classList.remove('on'), 4200);
}

function openColl() {
  const tot = total(), b = bonusCounts(tot), started = tot >= getW2();
  const card = s => s.n <= tot
    ? `<button class="item" data-id="${s.id}"><strong>${s.name}</strong><span>${s.msg}</span></button>`
    : `<div class="item lock"><strong>Sürpriz</strong><span>${s.n} nurda açılır</span></div>`;
  const line = n => `<p class="wl">${n ? `Bir de ${n} küçük sürpriz gezegene serpiştirildi.` : 'Hepsi açılınca arada küçük sürprizler gelmeye devam edecek.'}</p>`;
  // Yeni gezegen önce gelsin; eskisi altta hatıra olarak dursun
  const sec = i => `<h3 class="wh">${WORLDS[i].name}</h3>` + worldStages(i).map(card).join('') + (i === 0 ? transitDone(tot).map(card).join('') : '') + line(b[i]);
  $('grid').innerHTML = started ? sec(1) + sec(0) : sec(0);
  $('bonusLine').textContent = started ? 'Gökteki küçük gezegene dokunarak eski gezegenini ziyaret edebilirsin.' : '';
  $('coll').hidden = false; $('collClose').focus();
}
function closeColl() { $('coll').hidden = true; }
