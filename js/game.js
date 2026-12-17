// Açılanları sahneye kurar/kaldırır, kutlama kıvılcımları ve kameranın odaklanması.
import { T, rng, hashStr, clock, sph } from './util.js';
import { KT, radius } from './planet.js';
import { unlockedAt } from './stages.js';

let pg, world;
const built = new Map();
let lastCount = -1;

export const VIEW = new T.Vector3(0, .08, 1).normalize();
export function initGame(planetGroup, worldGroup) { pg = planetGroup; world = worldGroup; }

// Nur sayısına göre sahneyi günceller; yeni açılanlardan sonuncusunu döndürür.
export function sync(tot) {
  const want = unlockedAt(tot), ids = new Set(want.map(s => s.id));
  for (const [id, g] of built) if (!ids.has(id)) { g.parent.remove(g); built.delete(id); }
  const fresh = [];
  for (const s of want) if (!built.has(s.id)) {
    const g = new T.Group(); g.userData.ticks = [];
    (s.scene ? world : pg).add(g); built.set(s.id, g);
    if (s.build) s.build(g, rng(hashStr(s.id)));
    fresh.push(s);
  }
  for (const k in KT) KT[k] = 0;
  for (const s of want) if (s.terrain) Object.assign(KT, s.terrain);
  KT.grass = tot <= 0 ? 0 : Math.min(2.3, .2 + tot * .014);
  for (const s of want) if (s.replaces != null && built.has('s' + s.replaces)) built.get('s' + s.replaces).visible = false;
  if (built.has('s0') && !want.some(s => s.replaces === 0)) built.get('s0').visible = true;
  const grew = lastCount >= 0 && want.length > lastCount;
  lastCount = want.length;
  return grew ? fresh[fresh.length - 1] : null;
}

export function tickStages(dt) { for (const g of built.values()) for (const f of g.userData.ticks) f(clock.now, dt); }

/* kıvılcımlar */
const sparks = [];
export function burst(d) {
  const base = d.clone().multiplyScalar(radius(d) + .08);
  for (let i = 0; i < 18; i++) {
    const m = sph(.014, i % 2 ? '#ffd34d' : '#ff9cc0', base.toArray(), 0, { emissive: i % 2 ? '#ffb000' : '#ff6f9f' });
    pg.add(m);
    const v = d.clone().multiplyScalar(.45).add(new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.9));
    sparks.push({ m, v, t: 0 });
  }
}

/* odak: gezegeni çevirip d noktasını kameraya getirir */
let focus = null;
export function focusOn(d) {
  const cur = d.clone().applyQuaternion(pg.quaternion);
  focus = { from: pg.quaternion.clone(), to: new T.Quaternion().setFromUnitVectors(cur, VIEW).multiply(pg.quaternion), t: 0 };
}
export const cancelFocus = () => { focus = null; };

// true dönerse odak animasyonu sürüyor demektir
export function tickFx(dt) {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.t += dt;
    s.m.position.addScaledVector(s.v, dt); s.m.scale.setScalar(Math.max(1e-3, 1 - s.t / 1.3));
    if (s.t > 1.3) { pg.remove(s.m); sparks.splice(i, 1); }
  }
  if (!focus) return false;
  focus.t += dt / 1.3;
  const e = focus.t >= 1 ? 1 : 1 - Math.pow(1 - focus.t, 3);
  pg.quaternion.copy(focus.from).slerp(focus.to, e);
  if (focus.t >= 1) focus = null;
  return true;
}
