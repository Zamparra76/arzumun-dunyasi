// Ortak yardımcılar: three.js kısayolları, malzemeler, rastgele sayı, saat.
export const T = window.THREE;
export const clock = { now: 0 };
export const D2R = Math.PI / 180;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Enlem/boylamdan (derece) birim yön vektörü. (0,0) kameraya bakan nokta.
export const LL = (lat, lon) => new T.Vector3(
  Math.sin(lon * D2R) * Math.cos(lat * D2R),
  Math.sin(lat * D2R),
  Math.cos(lon * D2R) * Math.cos(lat * D2R));

// Tohumlu rastgele sayı: aynı tohum her açılışta aynı yerleşimi verir.
export const rng = s => () => {
  s |= 0; s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
export const hashStr = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h; };

// Low-poly malzeme ve şekil kısayolları
const mats = {};
export const M = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  return mats[k] || (mats[k] = new T.MeshPhongMaterial(Object.assign({ color: c, flatShading: true, shininess: 6 }, o)));
};
export const mesh = (g, c, p = [0, 0, 0], o) => { const m = new T.Mesh(g, M(c, o)); m.position.set(p[0], p[1], p[2]); return m; };
export const sph = (r, c, p, det = 0, o) => mesh(new T.IcosahedronGeometry(r, det), c, p, o);
export const box = (w, h, d, c, p, o) => mesh(new T.BoxGeometry(w, h, d), c, p, o);
export const cyl = (a, b, h, c, p, s = 6) => mesh(new T.CylinderGeometry(a, b, h, s), c, p);
export const cone = (r, h, c, p, s = 6) => mesh(new T.ConeGeometry(r, h, s), c, p);
export const grp = (...a) => { const g = new T.Group(); a.forEach(x => g.add(x)); return g; };
export const sc = (m, x, y, z) => { m.scale.set(x, y, z); return m; };
export const rot = (m, x, y, z) => { m.rotation.set(x, y, z); return m; };
