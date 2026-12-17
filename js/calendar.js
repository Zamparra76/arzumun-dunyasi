// Takvim: her gün kılınan vakit kadar dolan bir halka, 5/5 günlere yıldız.
// Geçmiş bir güne dokununca o günün vakitleri düzenlenebilir (unutulan / kaza).
import { VAKIT, S, keyOf, todayKey, dayOf, streak, bestStreak } from './state.js';

const $ = id => document.getElementById(id);
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const STAR = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9L3.4 9.5l6-.8z"/></svg>';

let view = new Date(), sel = null, h = {};

export function initCalendar(handlers) {
  h = handlers;
  $('calBtn').onclick = open;
  $('calClose').onclick = close;
  $('cal').addEventListener('click', e => { if (e.target.id === 'cal') close(); });
  $('calPrev').onclick = () => { view.setMonth(view.getMonth() - 1); sel = null; draw(); };
  $('calNext').onclick = () => { view.setMonth(view.getMonth() + 1); sel = null; draw(); };
  $('cGrid').addEventListener('click', e => {
    const b = e.target.closest('.day'); if (!b || b.disabled) return;
    sel = sel === b.dataset.k ? null : b.dataset.k; draw();
  });
  $('cEditV').addEventListener('click', e => { const b = e.target.closest('.mv'); if (b && sel) h.toggleDay(sel, +b.dataset.k); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

function open() { view = new Date(); view.setDate(1); sel = null; draw(); $('cal').hidden = false; $('calClose').focus(); }
function close() { $('cal').hidden = true; }
export function drawCalendar() { if (!$('cal').hidden) draw(); }

function draw() {
  $('cStreak').textContent = streak();
  $('cBest').textContent = bestStreak();
  $('cDays').textContent = Object.values(S.days).filter(d => d.some(Boolean)).length;

  const y = view.getFullYear(), m = view.getMonth(), tk = todayKey(), now = new Date();
  $('cMonth').textContent = AY[m] + ' ' + y;
  $('calNext').disabled = y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth());

  const first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  let html = GUN.map(g => `<b>${g}</b>`).join('') + '<i></i>'.repeat(first);
  for (let d = 1; d <= n; d++) {
    const k = keyOf(new Date(y, m, d)), c = dayOf(k).filter(Boolean).length;
    const cls = ['day', c === 5 && 'full', k === tk && 'today', k === sel && 'sel'].filter(Boolean).join(' ');
    html += `<button class="${cls}" data-k="${k}" ${k > tk ? 'disabled' : ''} style="--p:${c * 20}%" aria-label="${d} ${AY[m]}: ${c}/5 vakit"><span>${d}</span>${c === 5 ? STAR : ''}</button>`;
  }
  $('cGrid').innerHTML = html;

  $('cEdit').hidden = !sel;
  if (sel) {
    const [yy, mm, dd] = sel.split('-').map(Number), v = dayOf(sel);
    $('cEditT').textContent = sel === tk ? 'Bugün' : `${dd} ${AY[mm - 1]} ${yy}`;
    $('cEditV').innerHTML = VAKIT.map((name, k) => `<button class="mv" data-k="${k}" aria-pressed="${!!v[k]}">${name}</button>`).join('');
  }
}
