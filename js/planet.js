// Gezegen yüzeyi: yükseklik (dağ, göl, kaynak) ve biyom renkleri.
import { T, D2R, LL, clamp } from './util.js';

// Biyomların gezegendeki yerleri
export const C = {
  oasis: LL(18, 0), forest: LL(6, 80), lake: LL(-24, -60), mtn: LL(20, 178),
  corner: LL(-34, 24), pole: LL(80, 30),
};
const peaks = [[LL(20, 178), .34, 24], [LL(34, 152), .22, 18], [LL(6, 200), .2, 18], [LL(42, 205), .16, 14], [LL(0, 158), .14, 14]]
  .map(([d, h, w]) => ({ d, h, c: Math.cos(w * D2R) }));

// K: şu anki değerler, KT: hedefler. Aradaki geçiş yumuşak animasyon olur.
export const K = { spring: 0, lake: 0, mtn: 0, snow: 0, forest: 0, grass: 0 };
export const KT = { ...K };

export const noise = d => (Math.sin(d.x * 6.3 + 1.7) + Math.sin(d.y * 7.1 + .3) + Math.sin(d.z * 5.9 + 2.1) + Math.sin((d.x + d.y) * 9.7) + Math.sin((d.y - d.z) * 8.3) + 5) / 10;
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const band = (dot, c) => Math.max(0, (dot - c) / (1 - c));
export const mount = d => { let m = 0; for (const p of peaks) { const t = band(d.dot(p.d), p.c); if (t > 0) m = Math.max(m, p.h * Math.pow(t, 1.4)); } return m; };
const cLake = Math.cos(17 * D2R), cSpring = Math.cos(7 * D2R);
export const WATER = .997;
export const radius = d => 1 + .022 * noise(d) + K.mtn * mount(d)
  - K.lake * .065 * smooth(band(d.dot(C.lake), cLake) * 2.2)
  - K.spring * .05 * smooth(band(d.dot(C.oasis), cSpring) * 2);

const hx = h => new T.Color(h);
const P = {
  sand: [hx('#efcb92'), hx('#e5bf84')], grass: [hx('#9bd875'), hx('#8acc67')], forest: [hx('#58a664'), hx('#4c985b')],
  rock: [hx('#b3a79a'), hx('#a09487')], snow: [hx('#f6f9fd'), hx('#e8eef7')], shore: [hx('#f7e4b6'), hx('#f0d9a5')], bed: [hx('#dcc28c'), hx('#d4b982')],
};
const hash = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

function faceColor(d, h, f) {
  const j = hash(f) > .5 ? 1 : 0, n = noise(d);
  if (h < WATER - .001) return P.bed[j];
  if (K.snow > 0 && Math.abs(d.y) > 1 - .17 * K.snow + (n - .5) * .06) return P.snow[j];
  if (K.mtn > 0) { const m = mount(d) * K.mtn; if (m > .2) return P.snow[j]; if (m > .012) return P.rock[j]; }
  if (K.forest > 0 && d.dot(C.forest) > Math.cos((32 * K.forest + (n - .5) * 8) * D2R)) return P.forest[j];
  if (K.lake > 0 && d.dot(C.lake) > Math.cos((17 + 6 * K.lake) * D2R)) return P.shore[j];
  if (K.grass > 0 && Math.acos(clamp(d.dot(C.oasis), -1, 1)) < K.grass + (n - .5) * .2) return P.grass[j];
  return P.sand[j];
}

let geo, pos, N, dirs, col;
const tmp = new T.Vector3();

export function createPlanet(parent) {
  geo = new T.IcosahedronGeometry(1, 7);
  pos = geo.attributes.position; N = pos.count;
  dirs = []; for (let i = 0; i < N; i++) dirs.push(new T.Vector3().fromBufferAttribute(pos, i).normalize());
  col = new Float32Array(N * 3); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  parent.add(new T.Mesh(geo, new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 4 })));
  parent.add(new T.Mesh(new T.IcosahedronGeometry(WATER, 5), new T.MeshPhongMaterial({ color: 0x7fd3f0, shininess: 90, transparent: true, opacity: .9, flatShading: true })));
}

export function rebuild() {
  for (let i = 0; i < N; i++) { const d = dirs[i], r = radius(d); pos.setXYZ(i, d.x * r, d.y * r, d.z * r); }
  const len = i => Math.hypot(pos.getX(i), pos.getY(i), pos.getZ(i));
  for (let f = 0; f < N; f += 3) {
    tmp.copy(dirs[f]).add(dirs[f + 1]).add(dirs[f + 2]).normalize();
    const c = faceColor(tmp, (len(f) + len(f + 1) + len(f + 2)) / 3, f / 3);
    for (let k = 0; k < 3; k++) { col[(f + k) * 3] = c.r; col[(f + k) * 3 + 1] = c.g; col[(f + k) * 3 + 2] = c.b; }
  }
  pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
}

// Hedeflere doğru yumuşak geçiş; değişiklik olduysa true döner.
export function tweenTerrain(dt) {
  let ch = false;
  for (const k in K) if (K[k] !== KT[k]) {
    let v = K[k] + (KT[k] - K[k]) * Math.min(1, dt * 2.4);
    if (Math.abs(v - KT[k]) < 1e-3) v = KT[k];
    K[k] = v; ch = true;
  }
  return ch;
}
export function snapTerrain() { Object.assign(K, KT); rebuild(); }
