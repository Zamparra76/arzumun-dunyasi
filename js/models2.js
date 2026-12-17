// Kiraz Gezegeni ve geçiş dönemi için low-poly modeller. Hepsi +z yönüne bakar, +y yukarıdır.
import { T, M, sph, box, cyl, cone, grp, sc, rot } from './util.js';

export const TULIPS = ['#ff6f8e', '#ffd84d', '#c9a7ff', '#ff9f6b', '#ff8fd0'];
const PINK = ['#ffc1d9', '#ffb0cf', '#ffd6e6'];

// Pembe tomurcuklu filiz
export const bud = () => grp(cyl(.004, .005, .045, '#6cbf4f', [0, .022, 0]),
  rot(sc(sph(.016, '#86d95e', [.014, .036, 0]), 1, .35, .6), 0, 0, -.5),
  rot(sc(sph(.016, '#86d95e', [-.014, .036, 0]), 1, .35, .6), 0, 0, .5), sph(.011, '#ff9ec7', [0, .052, 0], 1));

export const sapling = () => grp(cyl(.006, .009, .07, '#9a6b4a', [0, .035, 0]),
  sph(.032, PINK[0], [0, .08, 0], 1), sph(.022, PINK[1], [.022, .07, .01], 1), sph(.02, PINK[2], [-.02, .075, -.006], 1));

export const cherry = () => grp(cyl(.013, .019, .1, '#8f5f45', [0, .05, 0]),
  rot(cyl(.006, .008, .05, '#8f5f45', [.025, .1, 0]), 0, 0, -.7),
  sph(.062, PINK[0], [0, .145, 0], 1), sph(.046, PINK[1], [.045, .125, .02], 1), sph(.044, PINK[2], [-.045, .13, -.01], 1), sph(.036, PINK[1], [0, .19, .01], 1),
  sph(.009, '#ffffff', [.04, .16, .045]), sph(.009, '#ffffff', [-.03, .12, .05]), sph(.009, '#ff7aa8', [.01, .2, .04]), sph(.009, '#ff7aa8', [-.06, .15, .02]));

export function daisy() {
  const g = grp(cyl(.002, .002, .032, '#5aa94a', [0, .016, 0], 4), sph(.005, '#ffd84d', [0, .034, 0]));
  for (let i = 0; i < 6; i++) { const p = sc(sph(.006, '#ffffff', [Math.cos(i * 1.047) * .008, .033, Math.sin(i * 1.047) * .008]), 1, .4, 1); g.add(p); }
  return g;
}

export const tulip = c => grp(cyl(.002, .002, .04, '#4f9e45', [0, .02, 0], 4), rot(sc(sph(.008, '#5cb24f', [.006, .012, 0]), .5, 1.6, .3), 0, 0, -.4),
  cyl(.011, .006, .018, c, [0, .046, 0], 5), cone(.005, .008, c, [.005, .058, 0], 4), cone(.005, .008, c, [-.005, .058, 0], 4));

export function sheep() {
  const w = '#fbf8f2', k = '#4a4050';
  const leg = (x, z) => box(.007, .022, .007, k, [x, .011, z]);
  return grp(sc(sph(.03, w, [0, .04, 0], 1), 1.1, .9, 1.3), sph(.018, w, [.016, .056, .012], 1), sph(.018, w, [-.016, .056, -.012], 1), sph(.016, w, [0, .062, -.02], 1),
    leg(.012, .02), leg(-.012, .02), leg(.012, -.02), leg(-.012, -.02),
    sc(sph(.016, k, [0, .05, .04], 1), .85, 1, 1.1), sph(.01, w, [0, .066, .036], 1),
    sc(sph(.007, k, [.017, .052, .036]), 1.4, .5, .8), sc(sph(.007, k, [-.017, .052, .036]), 1.4, .5, .8),
    sph(.003, '#ffffff', [.006, .054, .055]), sph(.003, '#ffffff', [-.006, .054, .055]));
}

// Kanatlı: userData.w = [sol, sağ]
function winged(body, c, wl, ww) {
  const L = new T.Group(), R = new T.Group();
  L.add(box(wl, .002, ww, c, [wl / 2, 0, 0])); R.add(box(wl, .002, ww, c, [-wl / 2, 0, 0]));
  const g = grp(body, L, R); g.userData.w = [L, R]; return g;
}
export const bee = () => winged(grp(sc(sph(.008, '#ffd23f'), 1, 1, 1.4), box(.0165, .004, .004, '#3a3040', [0, 0, -.002]), box(.014, .004, .004, '#3a3040', [0, 0, -.007])), '#eef6ff', .012, .008);

// Arı kovanı: userData.pv dönen arı halkası, userData.bees arılar
export function hive() {
  const g = grp(cyl(.004, .005, .05, '#8f6142', [0, .025, 0]), box(.04, .004, .04, '#a8774f', [0, .051, 0]),
    sc(sph(.024, '#f4c25b', [0, .068, 0], 1), 1, .7, 1), sc(sph(.019, '#f7cd6c', [0, .082, 0], 1), 1, .7, 1), sc(sph(.012, '#f4c25b', [0, .094, 0], 1), 1, .7, 1),
    sph(.006, '#5a3d2a', [0, .066, .021]));
  const pv = new T.Group(); pv.position.y = .08; g.add(pv);
  const bees = [0, 1, 2].map(i => { const b = bee(); b.position.set(Math.cos(i * 2.1) * .055, (i - 1) * .012, Math.sin(i * 2.1) * .055); b.rotation.y = -i * 2.1; pv.add(b); return b; });
  g.userData.pv = pv; g.userData.bees = bees;
  return g;
}

export const shell = c => rot(grp(sc(cone(.014, .02, c, [0, .006, 0], 7), 1, .5, 1), sph(.004, '#fff4f8', [0, .006, .012])), -.2, 0, 0);
export function starfish() {
  const g = new T.Group();
  for (let i = 0; i < 5; i++) { const a = new T.Group(); a.rotation.y = i * 1.2566; a.add(sc(sph(.007, '#ff9a6b', [0, .003, .01]), .9, .5, 1.8)); g.add(a); }
  g.add(sc(sph(.007, '#ffae84', [0, .004, 0]), 1, .6, 1));
  return g;
}

// Deniz feneri: userData.beam dönen ışık
export function lighthouse() {
  const r = '#ff6f7d', w = '#fffaf2';
  const g = grp(cyl(.03, .036, .012, '#b9b0c4', [0, .006, 0], 8),
    cyl(.024, .028, .04, w, [0, .032, 0], 8), cyl(.021, .024, .04, r, [0, .072, 0], 8), cyl(.018, .021, .04, w, [0, .112, 0], 8),
    cyl(.024, .024, .006, '#4a4560', [0, .135, 0], 8), box(.022, .022, .022, '#fff3b0', [0, .15, 0], { emissive: '#ffcf4d' }),
    cone(.022, .022, r, [0, .172, 0], 8), sph(.005, '#ffd84d', [0, .186, 0]), box(.01, .016, .002, '#6b4a33', [0, .02, .027]));
  const beam = new T.Group(); beam.position.y = .15;
  const ray = new T.Mesh(new T.ConeGeometry(.05, .4, 8, 1, true), new T.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
  ray.rotation.z = Math.PI / 2; ray.position.x = .2; beam.add(ray); g.add(beam);
  g.userData.beam = beam;
  return g;
}

export const sailboat = () => grp(sc(sph(.03, '#ffffff', [0, .006, 0], 1), .7, .45, 1.5), box(.03, .004, .07, '#b67c50', [0, .016, 0]),
  cyl(.002, .002, .09, '#6b4a33', [0, .06, 0], 4), sc(cone(.03, .07, '#fffaf2', [0, .058, -.012], 3), .25, 1, 1),
  sc(cone(.018, .045, '#ffb3c7', [0, .045, .022], 3), .25, 1, 1), box(.012, .006, .002, '#ff6f8e', [.006, .1, 0]));

// Balina: userData.spout fışkıran su
export function whale() {
  const b = '#7fa8ff', l = '#dfe9ff';
  const g = grp(sc(sph(.04, b, [0, 0, 0], 1), .9, .7, 1.6), sc(sph(.03, l, [0, -.012, .012], 1), .8, .5, 1.4),
    rot(sc(sph(.016, b, [.014, 0, -.07]), 1.3, .25, .7), 0, .5, 0), rot(sc(sph(.016, b, [-.014, 0, -.07]), 1.3, .25, .7), 0, -.5, 0),
    rot(sc(sph(.012, b, [.036, -.012, .015]), 1.2, .25, .7), 0, 0, -.5), rot(sc(sph(.012, b, [-.036, -.012, .015]), 1.2, .25, .7), 0, 0, .5),
    sph(.004, '#2a2030', [.025, .008, .04]), sph(.004, '#2a2030', [-.025, .008, .04]), sph(.004, '#ffb3c7', [.026, -.002, .045]), sph(.004, '#ffb3c7', [-.026, -.002, .045]));
  const sp = grp(cyl(.003, .005, .03, '#e6fbff', [0, .015, 0], 5), sph(.008, '#e6fbff', [.006, .032, 0]), sph(.008, '#e6fbff', [-.006, .032, 0]));
  sp.position.set(0, .025, .02); g.add(sp); g.userData.spout = sp;
  return g;
}

// Yel değirmeni: userData.blades dönen kanatlar
export function windmill() {
  const g = grp(cyl(.018, .028, .1, '#fffaf2', [0, .05, 0], 6), cone(.026, .035, '#ff8fa3', [0, .117, 0], 6),
    box(.012, .018, .002, '#8f6142', [0, .012, .025]), box(.008, .008, .002, '#9fd3ff', [0, .07, .022]));
  const bl = new T.Group(); bl.position.set(0, .095, .03);
  for (let i = 0; i < 4; i++) { const a = new T.Group(); a.rotation.z = i * Math.PI / 2; a.add(box(.012, .06, .002, i % 2 ? '#ffffff' : '#ffd6e6', [0, .034, 0])); bl.add(a); }
  bl.add(sph(.006, '#8f6142')); g.add(bl); g.userData.blades = bl;
  return g;
}

export function cat() {
  const o = '#f3a65c', w = '#fff7ee';
  const leg = (x, z) => box(.006, .018, .006, o, [x, .009, z]);
  const g = grp(sc(sph(.022, o, [0, .03, 0], 1), .9, .8, 1.4), sc(sph(.014, w, [0, .026, .01], 1), .8, .7, 1.2),
    leg(.008, .016), leg(-.008, .016), leg(.008, -.016), leg(-.008, -.016),
    sph(.018, o, [0, .052, .028], 1), sc(sph(.009, w, [0, .047, .041]), 1.1, .7, .6),
    cone(.007, .014, o, [.009, .069, .026], 4), cone(.007, .014, o, [-.009, .069, .026], 4),
    sph(.003, '#2a2030', [.007, .056, .044]), sph(.003, '#2a2030', [-.007, .056, .044]), sph(.0025, '#ff8fa8', [0, .05, .046]));
  const tail = new T.Group(); tail.position.set(0, .036, -.028); tail.add(rot(cyl(.004, .004, .045, o, [0, .02, -.008], 5), -.4, 0, 0)); g.add(tail);
  g.userData.tail = tail;
  return g;
}

export function hedgehog() {
  const g = grp(sc(sph(.025, '#9b7b62', [0, .018, 0], 1), 1, .75, 1.2), sc(sph(.014, '#f1dcc4', [0, .016, .022], 1), .9, .8, 1.2),
    sph(.004, '#2a2030', [0, .017, .039]), sph(.0025, '#2a2030', [.006, .024, .031]), sph(.0025, '#2a2030', [-.006, .024, .031]));
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, y = .5 + (i % 4) * .14, d = new T.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y) - .25).normalize();
    const s = cone(.006, .016, i % 2 ? '#6d513f' : '#7d5f49', [d.x * .024, .018 + d.y * .018, d.z * .03], 4);
    s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); g.add(s);
  }
  return g;
}

// Üçgen çatı: tepesi yukarı, sırtı x ekseni boyunca
function roof() {
  const r = sc(cyl(.05, .05, .09, '#ff8fa3', [0, .062, 0], 3), 1, 1, .62);
  r.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)));
  return r;
}
// Kulübe: userData.smoke bacadan çıkan duman
export function cottage() {
  const g = grp(box(.08, .05, .06, '#fff1dc', [0, .025, 0]),
    roof(),
    box(.012, .03, .012, '#b9a8de', [.022, .09, -.01]), box(.016, .026, .002, '#8f6142', [-.015, .013, .031]), sph(.002, '#ffd84d', [-.01, .014, .033]),
    box(.018, .016, .002, '#fff3b0', [.018, .03, .031], { emissive: '#ffbf4d' }), box(.002, .016, .003, '#ffffff', [.018, .03, .032]),
    box(.002, .016, .018, '#fff3b0', [.041, .028, 0], { emissive: '#ffbf4d' }));
  const smoke = [0, 1, 2].map(() => { const p = new T.Mesh(new T.IcosahedronGeometry(.009, 0), new T.MeshPhongMaterial({ color: 0xf4eefa, flatShading: true })); g.add(p); return p; });
  g.userData.smoke = smoke;
  return g;
}

// Halka: gezegenin etrafında pastel bir halka (sahnede)
export function ring() {
  const g = new T.Group();
  [[1.34, 1.5, '#ffd6e6'], [1.53, 1.62, '#c9b8ff'], [1.65, 1.78, '#bdf0e6']].forEach(([a, b, c]) =>
    g.add(new T.Mesh(new T.RingGeometry(a, b, 64), M(c, { side: T.DoubleSide, transparent: true, opacity: .75, emissive: c, emissiveIntensity: .25 }))));
  g.rotation.set(-1.25, 0, .3);
  return g;
}

// Kuzey ışıkları: kuzey kutbunun üstünde dalgalanan ışık perdeleri
export function aurora() {
  const g = new T.Group();
  ['#5dffb0', '#6fc8ff', '#ff8fd8'].forEach((c, i) => {
    const r = .5 + i * .13, geo = new T.CylinderGeometry(r * 1.08, r, .2, 60, 1, true), p = geo.attributes.position;
    // dalgalı perde: kenarlar inip çıkar
    for (let v = 0; v < p.count; v++) { const a = Math.atan2(p.getZ(v), p.getX(v)); p.setY(v, p.getY(v) + Math.sin(a * 5 + i * 2) * .06 + Math.sin(a * 11 + i) * .02); }
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
    m.position.y = 1.08 - i * .07; g.add(m);
  });
  return g;
}

// Geçiş dönemi: ateş böceği ve dilek feneri
export const firefly = () => sph(.008, '#fff38a', [0, 0, 0], 0, { emissive: '#e8ff5a' });
export const lantern = () => grp(box(.018, .024, .018, '#ffb36b', [0, 0, 0], { emissive: '#ff7a1a' }), box(.02, .003, .02, '#c4475c', [0, .013, 0]));
