// Açılacak her şey burada. Yeni bir şey eklemek için STAGES'e bir satır eklemek yeter.
//   n: kaç nurda açılır · name/msg: bildirim yazısı · at: gezegen nereye dönsün
//   terrain: yüzeyde ne değişsin · build(g, r): g'ye modelleri koy (r: tohumlu rastgele)
//   scene: true ise gezegenle birlikte dönmez (ay, gökkuşağı)
import { T, D2R, LL, rng, clock } from './util.js';
import { C, mount, WATER } from './planet.js';
import { put, pop, near, walker } from './place.js';
import * as m from './models.js';

function flutter(g, r, home, color, i) {
  const o = put(g, m.butterfly(color), home, { s: 1.7, delay: i * .1 });
  const w = walker(o, home, { rad: .05, speed: 1.4 * (i % 2 ? 1 : -1), pause: false, lift: .07 + (i % 3) * .01, phase: i });
  const [L, R] = o.userData.w;
  g.userData.ticks.push((t, dt) => { w(t, dt); L.rotation.z = Math.sin(t * 16 + i) * .9; R.rotation.z = -L.rotation.z; });
}
function roam(g, model, home, s, opts) { const o = put(g, model, home, { s }); g.userData.ticks.push(walker(o, home, opts)); }

const STAGE_LIST = [
  { n: 1, name: 'İlk filiz', msg: 'Toprakta minicik bir filiz belirdi.', at: LL(26, 10),
    build(g) { put(g, m.sprout(), LL(26, 10), { yaw: .5, s: 1.8 }); } },
  { n: 3, name: 'Kaynak', msg: 'Toprağın altından berrak bir su kaynağı çıktı.', at: C.oasis, terrain: { spring: 1 } },
  { n: 6, name: 'Vaha', msg: 'Kaynağın etrafında palmiyeler yükseldi.', at: C.oasis,
    build(g, r) { for (let i = 0; i < 4; i++) put(g, m.palm(), near(C.oasis, 15, r, 11), { yaw: r() * 6.3, s: 1.4 + r() * .4, delay: i * .12 }); } },
  { n: 10, name: 'Bulutlar', msg: 'Gökyüzünde pamuk gibi bulutlar dolaşmaya başladı.', at: C.oasis,
    build(g, r) {
      const pv = new T.Group(); g.add(pv);
      for (let i = 0; i < 7; i++) put(pv, m.cloud(), LL(-40 + r() * 95, i * 51 + r() * 20), { lift: .3 + r() * .08, yaw: r() * 6.3, s: .7 + r() * .35, delay: i * .08 });
      g.userData.ticks.push((t, dt) => { pv.rotation.y += dt * .05; });
    } },
  { n: 14, name: 'Çiçekler', msg: 'Çimenlerin arasında rengarenk çiçekler açtı.', at: LL(28, -16),
    build(g, r) { for (let i = 0; i < 18; i++) put(g, m.flower(m.FLOWERS[i % 5]), near(C.oasis, 24, r, 9), { yaw: r() * 6.3, s: 1.5 + r() * .5, delay: i * .04 }); } },
  { n: 18, name: 'Tavşan', msg: 'Sevimli bir tavşan gezegene taşındı.', at: LL(34, 20),
    build(g) { roam(g, m.rabbit(), LL(34, 20), 1.7, { rad: .08, speed: .9, hop: 8 }); } },
  { n: 24, name: 'Meyve ağacı', msg: 'Filizin büyüdü, meyveli bir ağaç oldu.', at: LL(26, 10), replaces: 0,
    build(g) { put(g, m.tree(), LL(26, 10), { yaw: .5, s: 1.6 }); } },
  { n: 30, name: 'Kelebekler', msg: 'Çiçeklerin etrafında kelebekler uçuşuyor.', at: LL(28, -16),
    build(g, r) { ['#ff9ec7', '#ffd166', '#a5d8ff', '#c9a7ff'].forEach((c, i) => flutter(g, r, near(C.oasis, 20, r, 8), c, i)); } },
  { n: 38, name: 'Orman', msg: 'Gezegenin doğusunda küçük bir orman büyüdü.', at: C.forest, terrain: { forest: 1 },
    build(g, r) { for (let i = 0; i < 16; i++) put(g, m.pine(m.PINES[i % 3]), near(C.forest, 27, r), { yaw: r() * 6.3, s: 1.2 + r() * .6, delay: .3 + i * .05 }); } },
  { n: 46, name: 'Geyik', msg: 'Ormandan utangaç bir geyik çıktı.', at: LL(-6, 62),
    build(g) { roam(g, m.deer(), LL(-6, 62), 1.6, { rad: .07, speed: .35, phase: 1 }); } },
  { n: 55, name: 'Göl', msg: 'Batıda masmavi bir göl oluştu.', at: C.lake, terrain: { lake: 1 },
    build(g, r) { for (let i = 0; i < 7; i++) put(g, m.reed(), near(C.lake, 23, r, 19), { yaw: r() * 6.3, s: 1.4, delay: .5 + i * .06 }); } },
  { n: 65, name: 'Ördekler', msg: 'Göle iki tatlı ördek yerleşti.', at: C.lake,
    build(g) {
      [[.09, .3, 0], [.05, -.25, 2]].forEach(([rad, speed, phase]) => {
        const o = new T.Group(); o.add(m.duck()); pop(o, 2.3); g.add(o);
        g.userData.ticks.push(walker(o, C.lake, { rad, speed, phase, pause: false, fixedR: WATER }));
      });
    } },
  { n: 76, name: 'Kuşlar', msg: 'Kuşlar gezegenin etrafında süzülüyor.', at: C.oasis,
    build(g) {
      const tilt = new T.Group(); tilt.rotation.set(.35, 0, .25); const pv = new T.Group(); tilt.add(pv); g.add(tilt);
      ['#ffffff', '#ffb3c7', '#a5d8ff'].forEach((c, i) => {
        const th = i * 2.1, b = m.bird(c);
        b.position.set(1.42 * Math.sin(th), .05 * i, 1.42 * Math.cos(th)); b.rotation.set(0, th + Math.PI / 2, -.25);
        pop(b, 2.3, i * .15); pv.add(b);
        const [L, R] = b.userData.w;
        g.userData.ticks.push(t => { L.rotation.z = Math.sin(t * 9 + i) * .6; R.rotation.z = -L.rotation.z; });
      });
      g.userData.ticks.push((t, dt) => { pv.rotation.y += dt * .35; });
    } },
  { n: 88, name: 'Dağlar', msg: 'Arka tarafta karlı dağlar yükseldi.', at: C.mtn, terrain: { mtn: 1 } },
  { n: 100, name: 'Tilki', msg: 'Kızıl kuyruklu bir tilki dağların eteğinde dolaşıyor.', at: LL(-8, 132),
    build(g) { roam(g, m.fox(), LL(-8, 132), 1.7, { rad: .08, speed: .7, phase: 2 }); } },
  { n: 115, name: 'Kutuplar', msg: 'Kutuplara kar yağdı, her yer bembeyaz.', at: LL(68, 30), terrain: { snow: 1 } },
  { n: 130, name: 'Penguenler', msg: 'Kuzey kutbuna penguenler geldi.', at: C.pole,
    build(g, r) { for (let i = 0; i < 3; i++) roam(g, m.penguin(), near(C.pole, 10, r, 2), 1.7, { rad: .035, speed: .35 * (i % 2 ? 1 : -1), phase: i * 2, waddle: 9 }); } },
  { n: 150, name: 'Ay', msg: 'Gezegenin artık kendi minik ayı var.', scene: true,
    build(g) {
      const pv = new T.Group(); pv.rotation.z = .4; g.add(pv);
      const mo = m.moon(); mo.position.set(1.75, 0, 0); pop(mo); pv.add(mo);
      g.userData.ticks.push((t, dt) => { pv.rotation.y += dt * .15; mo.rotation.y += dt * .3; });
    } },
  { n: 175, name: 'Seccade köşesi', msg: 'Fenerin altında huzurlu bir köşe.', at: C.corner,
    build(g) { put(g, m.corner(), C.corner, { yaw: 2.4, s: 1.6 }); } },
  { n: 200, name: 'Gökkuşağı', msg: '40 gün tamam! Gezegenin üstünde bir gökkuşağı belirdi.', at: C.oasis, scene: true,
    build(g) { const rb = m.rainbow(); rb.position.z = -.6; pop(rb); g.add(rb); } },
];
export const STAGES = STAGE_LIST.map((s, i) => ({ ...s, id: 's' + i }));

/* ---------- Sonsuz küçük sürprizler ----------
   Elle hazırlanan aşamalar bittikten sonra da her BONUS_EVERY nurda bir,
   aşağıdaki havuzdan bir sürpriz gezegenin boş bir yerine eklenir. Hiç tükenmez. */
export const BONUS_START = 200, BONUS_EVERY = 15;

const POOL = [
  { name: 'Çiçek tarhı', msg: 'Yeni bir köşede çiçekler açtı.',
    build(g, r, d) { for (let i = 0; i < 7; i++) put(g, m.flower(m.FLOWERS[(i + (r() * 5 | 0)) % 5]), near(d, 5, r), { yaw: r() * 6.3, s: 1.5, delay: i * .05 }); } },
  { name: 'Yeni bir ağaç', msg: 'Gezegende bir meyve ağacı daha büyüdü.',
    build(g, r, d) { put(g, m.tree(), d, { yaw: r() * 6.3, s: 1.2 + r() * .4 }); } },
  { name: 'Mantarlar', msg: 'Kırmızı şapkalı mantarlar çıktı.',
    build(g, r, d) { for (let i = 0; i < 3; i++) put(g, m.mushroom(), near(d, 3, r), { yaw: r() * 6.3, s: 1.4 + r() * .6, delay: i * .1 }); } },
  { name: 'Yeni bir tavşan', msg: 'Tavşanın yeni bir arkadaşı var.',
    build(g, r, d) { roam(g, m.rabbit(r() < .5 ? '#e3cdb3' : '#d6d0de'), d, 1.5, { rad: .06, speed: .8, hop: 8, phase: r() * 6 }); } },
  { name: 'Çam koruluğu', msg: 'Üç küçük çam yan yana büyüdü.',
    build(g, r, d) { for (let i = 0; i < 3; i++) put(g, m.pine(m.PINES[i]), near(d, 5, r), { yaw: r() * 6.3, s: 1 + r() * .4, delay: i * .1 }); } },
  { name: 'Kayalar', msg: 'Yuvarlak, sevimli kayalar belirdi.',
    build(g, r, d) { put(g, m.rocks(), d, { yaw: r() * 6.3, s: 1.3 }); } },
  { name: 'Kelebek', msg: 'Yeni bir kelebek uçuşmaya başladı.',
    build(g, r, d) { flutter(g, r, d, ['#ff9ec7', '#ffd166', '#a5d8ff', '#c9a7ff'][r() * 4 | 0], r() * 4 | 0); } },
  { name: 'Palmiye', msg: 'Bir palmiye daha yükseldi.',
    build(g, r, d) { put(g, m.palm(), d, { yaw: r() * 6.3, s: 1.3 + r() * .3 }); } },
];

// Göl, dağ, kutup ve vaha merkezine denk gelmeyen rastgele bir kara noktası
function landDir(r) {
  for (let i = 0; i < 60; i++) {
    const d = new T.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
    if (d.lengthSq() < .01) continue; d.normalize();
    if (Math.abs(d.y) > .78 || d.dot(C.lake) > Math.cos(27 * D2R) || mount(d) > .003 || d.dot(C.oasis) > Math.cos(10 * D2R)) continue;
    return d;
  }
  return LL(-10, 100);
}
export function bonus(k) {
  const r = rng(k * 7919 + 17), kind = POOL[r() * POOL.length | 0], d = landDir(r);
  return { id: 'b' + k, n: BONUS_START + k * BONUS_EVERY, name: kind.name, msg: kind.msg, at: d, bonus: true, build: (g, rr) => kind.build(g, rr, d) };
}
export const bonusCount = tot => tot < BONUS_START + BONUS_EVERY ? 0 : Math.floor((tot - BONUS_START) / BONUS_EVERY);

// tot nura kadar açılmış her şey (sıralı)
export function unlockedAt(tot) {
  const list = STAGES.filter(s => tot >= s.n);
  for (let k = 1; k <= bonusCount(tot); k++) list.push(bonus(k));
  return list.sort((a, b) => a.n - b.n);
}
// Sıradaki hedef ve ilerleme çubuğu için bir önceki eşik
export function nextUp(tot) {
  const h = STAGES.find(s => s.n > tot), b = bonus(bonusCount(tot) + 1);
  const next = h && h.n <= b.n ? h : b;
  const prev = Math.max(0, ...STAGES.filter(s => s.n <= tot).map(s => s.n), bonusCount(tot) ? BONUS_START + bonusCount(tot) * BONUS_EVERY : 0);
  return { next, prev };
}
