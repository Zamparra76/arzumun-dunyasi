// Kayıtlar: hangi gün hangi vakit kılındı. Sadece sayılar tutulur,
// böylece yeni aşamalar eklemek eski kayıtları bozmaz.
export const VAKIT = ['Sabah', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
const KEY = 'minik-gezegen.v1';

// w2: yeni gezegenin (Kiraz Gezegeni) başlayacağı nur; ilk açılışta bir kez hesaplanır (ensureW2)
export const S = { days: {}, sim: 0, readHadis: 0, sound: true, w2: 0, h2: 0 };

// Yerel tarihten '2026-12-17' biçiminde anahtar
export const keyOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const todayKey = () => keyOf(new Date());

export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
export function load(data) {
  let j = data && data.days ? data : null;
  if (!j) try { j = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (j && j.days) { S.days = j.days; S.sim = j.sim | 0; S.readHadis = j.readHadis | 0; S.sound = j.sound !== false; S.w2 = j.w2 | 0; S.h2 = j.h2 | 0; }
}

export const total = () => S.sim * 5 + Object.values(S.days).reduce((a, d) => a + d.filter(Boolean).length, 0);
export const dayCount = () => S.sim + Object.values(S.days).filter(d => d.some(Boolean)).length;
export const dayOf = key => S.days[key] || [0, 0, 0, 0, 0];
export const today = () => dayOf(todayKey());
// Bugün kaçıncı gün: bugün henüz vakit işaretlenmediyse de bugünü sayar.
export const currentDay = () => dayCount() + (today().some(Boolean) ? 0 : 1);
export const markHadisRead = day => { S.readHadis = day; };

// Bir günün bir vaktini işaretle / kaldır (geçmiş günler takvimden düzenlenebilir)
export function toggleDay(key, k) {
  const d = S.days[key] || (S.days[key] = [0, 0, 0, 0, 0]);
  d[k] = d[k] ? 0 : 1;
}
export const toggle = k => toggleDay(todayKey(), k);

/* Seri: 5 vaktin tamamı kılınan art arda günler. Bugün henüz bitmediyse dünden sayılır. */
const full = key => dayOf(key).filter(Boolean).length === 5;
export function streak() {
  const d = new Date(); if (!full(keyOf(d))) d.setDate(d.getDate() - 1);
  let s = 0; while (full(keyOf(d))) { s++; d.setDate(d.getDate() - 1); }
  return s;
}
export function bestStreak() {
  let best = 0, run = 0, prev = null;
  for (const k of Object.keys(S.days).filter(full).sort()) {
    const t = Date.parse(k + 'T12:00:00');
    run = prev !== null && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1;
    prev = t; best = Math.max(best, run);
  }
  return best;
}

// Deneme: dünden geriye doğru boş günleri 5 vakit kılınmış gibi doldurur
export function addSim(n) {
  const d = new Date();
  while (n > 0) { d.setDate(d.getDate() - 1); const k = keyOf(d); if (!S.days[k]) { S.days[k] = [1, 1, 1, 1, 1]; n--; } }
}
export function reset() { S.days = {}; S.sim = 0; S.readHadis = 0; S.w2 = 0; S.h2 = 0; }

// Yeni gezegen en erken 260 nurda; daha ileride olan biri için bugünden 5 gün (25 nur) sonra
export function ensureW2(min = 260, lead = 25) { if (!S.w2) S.w2 = Math.max(min, total() + lead); return S.w2; }
// h2: Kiraz Gezegeni'ne geçilen gün (hadislerin 2. serisi bu günden sayılır)
export function ensureH2() { if (!S.h2 && S.w2 && total() >= S.w2) S.h2 = currentDay(); }
