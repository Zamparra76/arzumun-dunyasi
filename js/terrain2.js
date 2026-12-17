// 2. gezegen (Kiraz Gezegeni) yüzeyi: lavanta toprak, çayır, deniz, yeşil tepeler, kiraz bahçesi.
import { D2R, LL, clamp } from './util.js';
import { WATER, noise, smooth, band, pair } from './planet.js';
export { WATER };

export const C2 = {
  meadow: LL(18, 0), orchard: LL(4, 86), sea: LL(-18, -80), cliff: LL(12, -44),
  hills: LL(24, 172), garden: LL(-34, 28),
};
const hillList = [[LL(24, 172), .085, 24], [LL(40, 146), .065, 18], [LL(4, 198), .07, 19], [LL(8, 150), .05, 14]]
  .map(([d, h, w]) => ({ d, h, c: Math.cos(w * D2R) }));
// Yuvarlak, yumuşak tepeler (dağ gibi sivri değil)
export const hills = d => { let m = 0; for (const p of hillList) { const t = band(d.dot(p.d), p.c); if (t > 0) m = Math.max(m, p.h * smooth(t * 1.6)); } return m; };
const cSea = Math.cos(38 * D2R);

const P = {
  soil: pair('#dcc6ec', '#d1bbe4'), grass: pair('#a8e07a', '#9bd66d'), hill: pair('#8bcf72', '#7fc468'), top: pair('#b6e690', '#a9dd83'),
  bloom: pair('#ffc9dc', '#ffbcd3'), shore: pair('#fbe7c6', '#f5ddb6'), bed: pair('#bfaee3', '#b5a3dc'),
};

export const DEF2 = {
  keys: ['sea', 'hill', 'bloom', 'grass'],
  water: 0x72e0d2,
  height: (d, K) => 1 + .022 * noise(d) + K.hill * hills(d) - K.sea * .075 * smooth(band(d.dot(C2.sea), cSea) * 1.8),
  color(d, h, j, K) {
    const n = noise(d);
    if (h < WATER - .001) return P.bed[j];
    if (K.hill > 0) { const m = hills(d) * K.hill; if (m > .055) return P.top[j]; if (m > .008) return P.hill[j]; }
    if (K.sea > 0 && d.dot(C2.sea) > Math.cos((38 + 7 * K.sea + (n - .5) * 3) * D2R)) return P.shore[j];
    if (K.bloom > 0 && d.dot(C2.orchard) > Math.cos((30 * K.bloom + (n - .5) * 8) * D2R)) return P.bloom[j];
    if (K.grass > 0 && Math.acos(clamp(d.dot(C2.meadow), -1, 1)) < K.grass + (n - .5) * .2) return P.grass[j];
    return P.soil[j];
  },
};
