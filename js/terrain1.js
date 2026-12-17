// 1. gezegen (Yeşil Gezegen) yüzeyi: vaha, orman, göl, karlı dağlar, kutuplar.
import { D2R, LL, clamp } from './util.js';
import { WATER, noise, smooth, band, pair } from './planet.js';
export { WATER };

// Biyomların gezegendeki yerleri
export const C = {
  oasis: LL(18, 0), forest: LL(6, 80), lake: LL(-24, -60), mtn: LL(20, 178),
  corner: LL(-34, 24), pole: LL(80, 30),
};
const peaks = [[LL(20, 178), .34, 24], [LL(34, 152), .22, 18], [LL(6, 200), .2, 18], [LL(42, 205), .16, 14], [LL(0, 158), .14, 14]]
  .map(([d, h, w]) => ({ d, h, c: Math.cos(w * D2R) }));

export const mount = d => { let m = 0; for (const p of peaks) { const t = band(d.dot(p.d), p.c); if (t > 0) m = Math.max(m, p.h * Math.pow(t, 1.4)); } return m; };
const cLake = Math.cos(17 * D2R), cSpring = Math.cos(7 * D2R);

const P = {
  sand: pair('#efcb92', '#e5bf84'), grass: pair('#9bd875', '#8acc67'), forest: pair('#58a664', '#4c985b'),
  rock: pair('#b3a79a', '#a09487'), snow: pair('#f6f9fd', '#e8eef7'), shore: pair('#f7e4b6', '#f0d9a5'), bed: pair('#dcc28c', '#d4b982'),
};

export const DEF1 = {
  keys: ['spring', 'lake', 'mtn', 'snow', 'forest', 'grass'],
  water: 0x7fd3f0,
  height: (d, K) => 1 + .022 * noise(d) + K.mtn * mount(d)
    - K.lake * .065 * smooth(band(d.dot(C.lake), cLake) * 2.2)
    - K.spring * .05 * smooth(band(d.dot(C.oasis), cSpring) * 2),
  color(d, h, j, K) {
    const n = noise(d);
    if (h < WATER - .001) return P.bed[j];
    if (K.snow > 0 && Math.abs(d.y) > 1 - .17 * K.snow + (n - .5) * .06) return P.snow[j];
    if (K.mtn > 0) { const m = mount(d) * K.mtn; if (m > .2) return P.snow[j]; if (m > .012) return P.rock[j]; }
    if (K.forest > 0 && d.dot(C.forest) > Math.cos((32 * K.forest + (n - .5) * 8) * D2R)) return P.forest[j];
    if (K.lake > 0 && d.dot(C.lake) > Math.cos((17 + 6 * K.lake) * D2R)) return P.shore[j];
    if (K.grass > 0 && Math.acos(clamp(d.dot(C.oasis), -1, 1)) < K.grass + (n - .5) * .2) return P.grass[j];
    return P.sand[j];
  },
};
