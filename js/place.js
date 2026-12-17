// Nesneleri gezegen yüzeyine yerleştirme, "pıt" diye büyüme ve dolaşma.
import { T, D2R, clock } from './util.js';

export const SIZE = 1.35; // tüm modeller için genel büyüklük çarpanı
const mtx = new T.Matrix4();

export function tangent(up, yaw) {
  const a = Math.abs(up.y) < .9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0);
  const t1 = a.clone().cross(up).normalize(), t2 = up.clone().cross(t1);
  return t1.multiplyScalar(Math.cos(yaw)).addScaledVector(t2, Math.sin(yaw));
}
export function orient(o, up, fwd) {
  const z = fwd.clone().addScaledVector(up, -fwd.dot(up)).normalize();
  mtx.makeBasis(up.clone().cross(z), up, z);
  o.quaternion.setFromRotationMatrix(mtx);
}

// Büyüme animasyonu
const pops = [];
const ease = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 2.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export function pop(o, s = 1, delay = 0) { o.scale.setScalar(1e-4); pops.push({ o, s, t0: clock.now + delay }); }
export function updatePops() {
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i], a = (clock.now - p.t0) / .8;
    if (a < 0) continue;
    p.o.scale.setScalar(Math.max(1e-4, p.s * ease(a)));
    if (a >= 1) pops.splice(i, 1);
  }
}
export function finishPops() { for (const p of pops) p.t0 = -10; updatePops(); }

// Bir nesnenin hangi gezegende olduğunu bulur (yüzey yüksekliği için)
export function planetOf(o) { for (let p = o; p; p = p.parent) if (p.userData.planet) return p.userData.planet; return null; }

export function put(parent, o, d, { yaw = 0, lift = 0, s = 1, delay = 0 } = {}) {
  d = d.clone().normalize();
  o.position.copy(d).multiplyScalar(planetOf(parent).radius(d) + lift);
  orient(o, d, tangent(d, yaw));
  pop(o, s * SIZE, delay);
  parent.add(o);
  return o;
}

// Merkez c'nin etrafında minDeg..maxDeg uzaklıkta rastgele nokta
export function near(c, maxDeg, r, minDeg = 0) {
  const a = (minDeg + (maxDeg - minDeg) * Math.sqrt(r())) * D2R;
  const t = tangent(c, r() * 6.2832);
  return c.clone().multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)).normalize();
}

// Bir evin etrafında daire çizerek dolaşan hayvan
export function walker(o, home, { rad = .1, speed = .5, hop = 0, lift = 0, fixedR = 0, phase = 0, pause = true, waddle = 0 } = {}) {
  const t1 = tangent(home, 0), t2 = home.clone().cross(t1);
  let a = phase, R = null; const d = new T.Vector3(), f = new T.Vector3();
  return (t, dt) => {
    if (!R) R = planetOf(o).radius;
    const go = pause ? Math.max(0, Math.sin(t * .6 + phase * 3)) : 1;
    a += speed * dt * go;
    d.copy(home).addScaledVector(t1, Math.cos(a) * rad).addScaledVector(t2, Math.sin(a) * rad).normalize();
    f.copy(t1).multiplyScalar(-Math.sin(a)).addScaledVector(t2, Math.cos(a)); if (speed < 0) f.negate();
    const h = hop && go > .05 ? Math.abs(Math.sin(t * hop + phase)) * .025 : 0;
    o.position.copy(d).multiplyScalar((fixedR || R(d)) + lift + h);
    orient(o, d, f);
    if (waddle) o.rotateZ(Math.sin(t * waddle) * .18 * go);
  };
}
