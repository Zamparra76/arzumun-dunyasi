// 2. gezegen (Kiraz Gezegeni) ve oraya geçiş dönemi.
//   STAGES2'deki n: yeni gezegen başladıktan SONRA kaç nurda açılacağı (worlds.js mutlak nura çevirir).
//   TRANSIT'teki off: yeni gezegenin başlangıcına göre (eksi = önce).
import { T, D2R, LL, rng } from './util.js';
import { C } from './terrain1.js';
import { C2, hills, WATER } from './terrain2.js';
import { put, pop, near, walker } from './place.js';
import { flutter, roam } from './stages.js';
import * as m from './models.js';
import * as m2 from './models2.js';

const TREE = LL(26, 10);

function tulips(g, r, c, n, rad, min = 0) {
  for (let i = 0; i < n; i++) put(g, m2.tulip(m2.TULIPS[(i + (r() * 5 | 0)) % 5]), near(c, rad, r, min), { yaw: r() * 6.3, s: 1.5 + r() * .4, delay: i * .04 });
}
function daisies(g, r, c, n, rad, min = 0) {
  for (let i = 0; i < n; i++) put(g, m2.daisy(), near(c, rad, r, min), { yaw: r() * 6.3, s: 1.5 + r() * .5, delay: i * .04 });
}

const LIST = [
  { n: 1, name: 'Yeni filiz', msg: 'Yeni gezegende pembe tomurcuklu bir filiz belirdi.', at: TREE,
    build(g) { put(g, m2.bud(), TREE, { yaw: .5, s: 1.8 }); } },
  { n: 3, name: 'Yağmur bulutu', msg: 'Minik bir bulut filizi suluyor.', at: TREE,
    build(g) {
      const c = put(g, m.cloud(), LL(25, 12), { lift: .2, s: .55 }), L = .2 / (.55 * 1.35);
      const geo = new T.CylinderGeometry(.006, .006, .03, 4), mat = new T.MeshPhongMaterial({ color: 0x8fd8ff, emissive: 0x1d4a66, flatShading: true });
      const drops = [];
      for (let i = 0; i < 7; i++) { const d = new T.Mesh(geo, mat); c.add(d); drops.push(d); }
      g.userData.ticks.push(t => drops.forEach((d, i) => { const p = (t * .7 + i / 7) % 1; d.position.set(Math.sin(i * 2.3) * .06, -.03 - p * L, Math.cos(i * 1.7) * .03); d.visible = p < .92; }));
    } },
  { n: 6, name: 'Papatyalar', msg: 'Çayır bembeyaz papatyalarla doldu.', at: C2.meadow,
    build(g, r) { daisies(g, r, C2.meadow, 20, 22, 6); } },
  { n: 10, name: 'Kiraz fidanı', msg: 'Filizin, minik bir kiraz fidanı oldu.', at: TREE, replaces: 'p2s0',
    build(g) { put(g, m2.sapling(), TREE, { yaw: .5, s: 1.6 }); } },
  { n: 14, name: 'Laleler', msg: 'Rengarenk laleler açtı.', at: LL(-2, -14),
    build(g, r) { tulips(g, r, LL(-2, -14), 14, 9); } },
  { n: 18, name: 'Kuzu', msg: 'Pamuk gibi bir kuzu çayırda otluyor.', at: LL(32, 22),
    build(g) { roam(g, m2.sheep(), LL(32, 22), 1.7, { rad: .07, speed: .45, phase: 1 }); } },
  { n: 24, name: 'Kiraz ağacı', msg: 'Fidan büyüdü, çiçek açmış bir kiraz ağacı oldu.', at: TREE, replaces: 'p2s3',
    build(g) { put(g, m2.cherry(), TREE, { yaw: .5, s: 1.6 }); } },
  { n: 30, name: 'Arılar', msg: 'Bir arı kovanı kuruldu, arılar vızıldıyor.', at: LL(30, -22),
    build(g) {
      const h = put(g, m2.hive(), LL(30, -22), { yaw: .3, s: 1.6 }), { pv, bees } = h.userData;
      g.userData.ticks.push((t, dt) => { pv.rotation.y += dt * 1.6; bees.forEach((b, i) => { b.position.y = (i - 1) * .012 + Math.sin(t * 5 + i) * .006; const [L, R] = b.userData.w; L.rotation.z = Math.sin(t * 40 + i) * .8; R.rotation.z = -L.rotation.z; }); });
    } },
  { n: 38, name: 'Deniz', msg: 'Gezegenin batısında turkuaz bir deniz oluştu.', at: C2.sea, terrain: { sea: 1 } },
  { n: 46, name: 'Deniz kabukları', msg: 'Kumsala deniz kabukları ve bir deniz yıldızı vurdu.', at: LL(14, -50),
    build(g, r) {
      for (let i = 0; i < 8; i++) {
        const d = near(C2.sea, 43, r, 41);
        put(g, i % 4 ? m2.shell(['#ffc1d9', '#fff1dc', '#c9b8ff'][i % 3]) : m2.starfish(), d, { yaw: r() * 6.3, s: 1.6, delay: i * .08 });
      }
    } },
  { n: 55, name: 'Deniz feneri', msg: 'Kıyıdaki tepeye bir deniz feneri yapıldı.', at: C2.cliff,
    build(g) { const l = put(g, m2.lighthouse(), C2.cliff, { yaw: 2, s: 1.5 }); g.userData.ticks.push((t, dt) => { l.userData.beam.rotation.y += dt * 1.2; }); } },
  { n: 65, name: 'Yelkenli', msg: 'Denizde küçük bir yelkenli süzülüyor.', at: C2.sea,
    build(g) {
      const o = new T.Group(); o.add(m2.sailboat()); pop(o, 2.2); g.add(o);
      g.userData.ticks.push(walker(o, C2.sea, { rad: .3, speed: .12, pause: false, fixedR: WATER }));
    } },
  { n: 76, name: 'Balina', msg: 'Denizde sevimli bir balina yüzüyor.', at: C2.sea,
    build(g) {
      const o = new T.Group(), w = m2.whale(); o.add(w); pop(o, 2.2); g.add(o);
      const walk = walker(o, C2.sea, { rad: .15, speed: -.18, pause: false, fixedR: WATER - .004 });
      g.userData.ticks.push((t, dt) => { walk(t, dt); const s = Math.max(0, Math.sin(t * .9)); w.userData.spout.scale.set(1, s + .001, 1); w.rotation.z = Math.sin(t * .8) * .06; });
    } },
  { n: 88, name: 'Tepeler', msg: 'Yumuşak yeşil tepeler yükseldi, tepede bir yel değirmeni döner.', at: C2.hills, terrain: { hill: 1 },
    build(g) { const w = put(g, m2.windmill(), C2.hills, { yaw: .3, s: 1.6, delay: .6 }); g.userData.ticks.push((t, dt) => { w.userData.blades.rotation.z += dt * 1.4; }); } },
  { n: 100, name: 'Kedi', msg: 'Turuncu bir kedi gezegene taşındı.', at: LL(-24, 14),
    build(g) {
      const o = put(g, m2.cat(), LL(-24, 14), { s: 1.7 });
      const walk = walker(o, LL(-24, 14), { rad: .06, speed: .5, phase: 2 });
      g.userData.ticks.push((t, dt) => { walk(t, dt); o.userData.tail.rotation.z = Math.sin(t * 3) * .4; });
    } },
  { n: 115, name: 'Kiraz bahçesi', msg: 'Doğuda koca bir kiraz bahçesi çiçek açtı.', at: C2.orchard, terrain: { bloom: 1 },
    build(g, r) { for (let i = 0; i < 12; i++) put(g, i % 3 ? m2.cherry() : m2.sapling(), near(C2.orchard, 25, r), { yaw: r() * 6.3, s: 1.1 + r() * .5, delay: .3 + i * .05 }); } },
  { n: 130, name: 'Kirpi', msg: 'Kiraz ağaçlarının altında minik bir kirpi dolaşıyor.', at: LL(-8, 70),
    build(g) { roam(g, m2.hedgehog(), LL(-8, 70), 1.7, { rad: .05, speed: .4, phase: 1 }); } },
  { n: 150, name: 'Halka', msg: 'Gezegenin etrafında pastel renkli bir halka belirdi.', scene: true,
    build(g) { const rg = m2.ring(); pop(rg); g.add(rg); g.userData.ticks.push((t, dt) => { rg.rotation.z += dt * .05; }); } },
  { n: 175, name: 'Kulübe', msg: 'Bahçenin köşesinde bacası tüten sıcacık bir kulübe.', at: C2.garden,
    build(g) {
      const c = put(g, m2.cottage(), C2.garden, { yaw: 2.6, s: 1.6 });
      g.userData.ticks.push(t => c.userData.smoke.forEach((p, i) => { const q = (t * .25 + i / 3) % 1; p.position.set(.022 + q * .015, .11 + q * .07, -.01); p.scale.setScalar(.2 + 1.4 * Math.sin(q * Math.PI)); }));
    } },
  { n: 200, name: 'Kuzey ışıkları', msg: 'Bu gezegende de 40 gün tamam! Gökte kuzey ışıkları dans ediyor.', scene: true,
    build(g) {
      const a = m2.aurora(); pop(a); g.add(a);
      g.userData.ticks.push((t, dt) => a.children.forEach((c, i) => { c.rotation.y += dt * (.1 + i * .05) * (i % 2 ? -1 : 1); c.material.opacity = .14 + .1 * Math.sin(t * 1.1 + i * 2); }));
    } },
];
export const STAGES2 = LIST.map((s, i) => ({ ...s, id: 'p2s' + i }));

/* Kiraz Gezegeni'nin küçük sürprizleri (yerel 200 nurdan sonra) */
const POOL = [
  { name: 'Lale tarhı', msg: 'Yeni bir köşede laleler açtı.', build(g, r, d) { tulips(g, r, d, 7, 5); } },
  { name: 'Kiraz fidanı', msg: 'Bir kiraz fidanı daha büyüdü.', build(g, r, d) { put(g, m2.sapling(), d, { yaw: r() * 6.3, s: 1.4 }); } },
  { name: 'Papatyalar', msg: 'Papatyalar çoğaldı.', build(g, r, d) { daisies(g, r, d, 8, 5); } },
  { name: 'Yeni bir kuzu', msg: 'Kuzunun yeni bir arkadaşı var.', build(g, r, d) { roam(g, m2.sheep(), d, 1.5, { rad: .06, speed: .4, phase: r() * 6 }); } },
  { name: 'Kelebek', msg: 'Yeni bir kelebek uçuşmaya başladı.', build(g, r, d) { flutter(g, r, d, ['#ff9ec7', '#ffd166', '#a5d8ff', '#c9a7ff'][r() * 4 | 0], r() * 4 | 0); } },
  { name: 'Mantarlar', msg: 'Kırmızı şapkalı mantarlar çıktı.', build(g, r, d) { for (let i = 0; i < 3; i++) put(g, m.mushroom(), near(d, 3, r), { yaw: r() * 6.3, s: 1.4 + r() * .6, delay: i * .1 }); } },
  { name: 'Kiraz ağacı', msg: 'Bir kiraz ağacı daha çiçek açtı.', build(g, r, d) { put(g, m2.cherry(), d, { yaw: r() * 6.3, s: 1.2 + r() * .4 }); } },
];
function landDir(r) {
  for (let i = 0; i < 60; i++) {
    const d = new T.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
    if (d.lengthSq() < .01) continue; d.normalize();
    if (Math.abs(d.y) > .8 || d.dot(C2.sea) > Math.cos(47 * D2R) || hills(d) > .004 || d.dot(C2.meadow) > Math.cos(10 * D2R) || d.dot(C2.garden) > Math.cos(6 * D2R)) continue;
    return d;
  }
  return LL(-10, 100);
}
export function bonus2(k) {
  const r = rng(k * 7907 + 29), kind = POOL[r() * POOL.length | 0], d = landDir(r);
  return { id: 'p2b' + k, name: kind.name, msg: kind.msg, at: d, bonus: true, build: (g, rr) => kind.build(g, rr, d) };
}

/* ---------- Geçiş dönemi ----------
   Yeni gezegenden birkaç gün önce eski gezegende veda sürprizleri. Yeni gezegen
   gökyüzünde belirir ve gün gün yaklaşır (konumunu main.js ayarlar). */
export const TRANSIT = [
  { id: 't0', off: -20, name: 'Uzakta bir ışık', msg: 'Gökyüzünde, uzaklarda yeni bir gezegen belirdi.' },
  { id: 't1', off: -15, name: 'Ateş böcekleri', msg: 'Gezegenin üstünde ateş böcekleri yanıp sönüyor.', at: C.forest,
    build(g, r) {
      for (let i = 0; i < 14; i++) {
        const d = near(i % 2 ? C.forest : C.oasis, 26, r), o = put(g, m2.firefly(), d, { lift: .05, s: 1, delay: i * .06 }), base = o.position.clone();
        const ax = new T.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(.06), ph = r() * 6.3;
        g.userData.ticks.push(t => { o.position.copy(base).addScaledVector(ax, Math.sin(t * .7 + ph)); o.visible = Math.sin(t * 2.2 + ph * 3) > -.4; });
      }
    } },
  { id: 't2', off: -10, name: 'Dilek fenerleri', msg: 'Seccade köşesinden gökyüzüne dilek fenerleri yükseliyor.', at: C.corner,
    build(g, r) {
      for (let i = 0; i < 7; i++) {
        const d = near(C.corner, 14, r), o = put(g, m2.lantern(), d, { s: 1.4 }), R = o.position.length(), ph = i / 7;
        g.userData.ticks.push(t => { const q = (t * .05 + ph) % 1; o.position.copy(d).multiplyScalar(R + .02 + q * .9); o.scale.setScalar(1.9 * Math.min(1, q * 8) * (1 - q)); });
      }
    } },
  { id: 't3', off: -5, name: 'Yaklaşıyor', msg: 'Yeni gezegen iyice yaklaştı. Az kaldı...' },
  { id: 'w2', off: 0, w: 1, name: 'Yeni bir dünya', msg: 'Kiraz Gezegeni\'ne hoş geldin! Eski gezegenin gökyüzünde; dokununca ziyaret edebilirsin.', newWorld: true },
];
