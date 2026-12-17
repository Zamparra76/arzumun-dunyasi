// Gezegen yapıcı: her gezegenin yüzeyi (yükseklik + biyom renkleri) kendi tanımından gelir.
// Tanımlar: terrain1.js (Yeşil Gezegen), terrain2.js (Kiraz Gezegeni).
import { T } from './util.js';

export const WATER = .997;
export const noise = d => (Math.sin(d.x * 6.3 + 1.7) + Math.sin(d.y * 7.1 + .3) + Math.sin(d.z * 5.9 + 2.1) + Math.sin((d.x + d.y) * 9.7) + Math.sin((d.y - d.z) * 8.3) + 5) / 10;
export const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
export const band = (dot, c) => Math.max(0, (dot - c) / (1 - c));
export const hash = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
export const pair = (a, b) => [new T.Color(a), new T.Color(b)];

/* def: { keys, water, height(d, K), color(d, h, j, K) }
   Dönen gezegen: holder (konum/büyüklük) > pg (parmakla dönen yüzey) + scene (dönmeyen: ay, halka...)
   K: şu anki değerler, KT: hedefler. Aradaki geçiş yumuşak animasyon olur. */
export function makePlanet(def) {
  const K = Object.fromEntries(def.keys.map(k => [k, 0])), KT = { ...K };
  const holder = new T.Group(), pg = new T.Group(), scene = new T.Group();
  holder.add(pg, scene);
  const P = { def, K, KT, holder, pg, scene, radius: d => def.height(d, K) };
  pg.userData.planet = scene.userData.planet = P;

  const geo = new T.IcosahedronGeometry(1, 7), pos = geo.attributes.position, N = pos.count;
  const dirs = []; for (let i = 0; i < N; i++) dirs.push(new T.Vector3().fromBufferAttribute(pos, i).normalize());
  const col = new Float32Array(N * 3); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  pg.add(new T.Mesh(geo, new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 4 })));
  pg.add(new T.Mesh(new T.IcosahedronGeometry(WATER, 5), new T.MeshPhongMaterial({ color: def.water, shininess: 90, transparent: true, opacity: .9, flatShading: true })));
  const tmp = new T.Vector3();

  P.rebuild = () => {
    for (let i = 0; i < N; i++) { const d = dirs[i], r = P.radius(d); pos.setXYZ(i, d.x * r, d.y * r, d.z * r); }
    const len = i => Math.hypot(pos.getX(i), pos.getY(i), pos.getZ(i));
    for (let f = 0; f < N; f += 3) {
      tmp.copy(dirs[f]).add(dirs[f + 1]).add(dirs[f + 2]).normalize();
      const c = def.color(tmp, (len(f) + len(f + 1) + len(f + 2)) / 3, hash(f / 3) > .5 ? 1 : 0, K);
      for (let k = 0; k < 3; k++) { col[(f + k) * 3] = c.r; col[(f + k) * 3 + 1] = c.g; col[(f + k) * 3 + 2] = c.b; }
    }
    pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  };
  // Hedeflere doğru yumuşak geçiş; değişiklik olduysa true döner.
  P.tween = dt => {
    let ch = false;
    for (const k in K) if (K[k] !== KT[k]) {
      let v = K[k] + (KT[k] - K[k]) * Math.min(1, dt * 2.4);
      if (Math.abs(v - KT[k]) < 1e-3) v = KT[k];
      K[k] = v; ch = true;
    }
    return ch;
  };
  P.snap = () => { Object.assign(K, KT); P.rebuild(); };
  return P;
}
