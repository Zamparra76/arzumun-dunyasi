// Gezegenler ve sıralama: hangi nurda ne açılır, hepsi burada birleşir.
//   0: Yeşil Gezegen (stages.js) · 1: Kiraz Gezegeni (stages2.js)
// Yeni gezegenin başlangıcı (w2) kişiye göre bir kez hesaplanıp kayda yazılır (state.js ensureW2):
// en erken W2_MIN nurda, eski gezegeni çoktan bitirmiş biri için de birkaç günlük geçiş dönemiyle.
import { STAGES, bonus } from './stages.js';
import { STAGES2, bonus2, TRANSIT } from './stages2.js';

export const WORLDS = [{ name: 'Yeşil Gezegen' }, { name: 'Kiraz Gezegeni' }];
export const W2_MIN = 260, W2_LEAD = 25, EVERY = 15, APPROACH = 20;

let w2 = W2_MIN;
export const setW2 = v => { w2 = v; };
export const getW2 = () => w2;
export const worldStart = i => i ? w2 : 0;
export const worldAt = tot => tot >= w2 ? 1 : 0;

// 1. gezegenin küçük sürprizleri geçiş dönemi başlayınca durur
const b1Count = limit => { let k = 0; while (200 + (k + 1) * EVERY <= Math.min(limit, w2 - W2_LEAD)) k++; return k; };
const b2Count = limit => Math.max(0, Math.floor((limit - w2 - 200) / EVERY));

// limit nura kadar açılan her şey (sıralı). Her öğede w: hangi gezegen.
export function events(limit) {
  const L = [];
  for (const s of STAGES) if (s.n <= limit) L.push({ ...s, w: 0 });
  for (let k = 1; k <= b1Count(limit); k++) L.push({ ...bonus(k), w: 0 });
  for (const t of TRANSIT) if (w2 + t.off <= limit) L.push({ ...t, n: w2 + t.off, w: t.w || 0 });
  for (const s of STAGES2) if (w2 + s.n <= limit) L.push({ ...s, n: w2 + s.n, w: 1 });
  for (let k = 1; k <= b2Count(limit); k++) L.push({ ...bonus2(k), n: w2 + 200 + k * EVERY, w: 1 });
  return L.sort((a, b) => a.n - b.n);
}
export const bonusCounts = tot => [b1Count(tot), b2Count(tot)];

// Sıradaki hedef ve ilerleme çubuğu için bir önceki eşik
export function nextUp(tot) {
  const L = events(tot + 80);
  return { next: L.find(s => s.n > tot), prev: L.filter(s => s.n <= tot).reduce((a, s) => Math.max(a, s.n), 0) };
}

// Koleksiyon için: her gezegenin elle hazırlanmış listesi (mutlak nurla)
export const worldStages = i => i ? STAGES2.map(s => ({ ...s, n: w2 + s.n, w: 1 })) : STAGES.map(s => ({ ...s, w: 0 }));
export const transitDone = tot => TRANSIT.filter(t => t.off < 0 && w2 + t.off <= tot).map(t => ({ ...t, n: w2 + t.off, w: 0 }));

// Yeni gezegen gökyüzünde ne kadar yaklaştı (0..1); henüz görünmüyorsa -1
export const approach = tot => tot < w2 - APPROACH ? -1 : Math.min(1, (tot - (w2 - APPROACH)) / APPROACH);
