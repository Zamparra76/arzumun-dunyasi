// Low-poly modeller. Hepsi +z yönüne bakar, +y yukarıdır, gezegen yarıçapı 1.
import { T, M, sph, box, cyl, cone, grp, sc, rot } from './util.js';

export const FLOWERS = ['#ff8fb5', '#ffd84d', '#ffffff', '#c9a7ff', '#ff9f6b'];
export const PINES = ['#3f8f55', '#4a9e5c', '#357d4b'];

export const sprout = () => grp(cyl(.004, .005, .04, '#6cbf4f', [0, .02, 0]),
  rot(sc(sph(.017, '#86d95e', [.014, .042, 0]), 1, .35, .6), 0, 0, -.5),
  rot(sc(sph(.017, '#86d95e', [-.014, .042, 0]), 1, .35, .6), 0, 0, .5));

export const tree = () => grp(cyl(.014, .02, .1, '#9a6b4a', [0, .05, 0]),
  sph(.065, '#6fc46b', [0, .14, 0], 1), sph(.045, '#80d077', [.035, .17, .02], 1), sph(.04, '#62b862', [-.04, .16, -.01], 1),
  sph(.012, '#ff6f6f', [.05, .12, .04]), sph(.012, '#ff6f6f', [-.03, .11, .055]), sph(.012, '#ff6f6f', [.01, .2, .04]), sph(.012, '#ff6f6f', [-.05, .15, .03]));

export function palm() {
  const g = new T.Group(); let x = 0;
  for (let i = 0; i < 5; i++) { x += .004 * i; g.add(rot(cyl(.008, .011, .034, '#b88d5c', [x, .017 + i * .031, 0]), 0, 0, -.07 * i)); }
  const top = new T.Group(); top.position.set(x + .01, .165, 0); g.add(top);
  for (let i = 0; i < 7; i++) {
    const p = new T.Group(); p.rotation.y = i * .897;
    const l = sc(cone(.018, .11, i % 2 ? '#5cbf5f' : '#4fae55', [.045, -.012, 0], 4), 1, 1, .3); l.rotation.z = -2;
    p.add(l); top.add(p);
  }
  top.add(sph(.011, '#8a5a32', [.008, -.012, .006]), sph(.011, '#8a5a32', [-.006, -.014, -.005]));
  return g;
}

export const pine = c => grp(cyl(.009, .012, .05, '#8a5a3c', [0, .025, 0]), cone(.055, .09, c, [0, .08, 0], 7), cone(.043, .08, c, [0, .12, 0], 7), cone(.03, .07, c, [0, .16, 0], 7));
export const flower = c => grp(cyl(.002, .002, .03, '#5aa94a', [0, .015, 0], 4), sc(sph(.011, c, [0, .033, 0]), 1, .6, 1), sph(.004, '#ffd84d', [0, .039, 0]));
export const reed = () => grp(cyl(.002, .002, .07, '#6aa84f', [0, .035, 0], 4), cyl(.005, .005, .02, '#8a5a3c', [0, .07, 0], 5));
export const mushroom = () => grp(cyl(.008, .01, .03, '#fff4e6', [0, .015, 0]), sc(sph(.024, '#ff6b6b', [0, .034, 0], 1), 1, .6, 1),
  sph(.004, '#ffffff', [.01, .044, .008]), sph(.004, '#ffffff', [-.008, .045, -.006]), sph(.0035, '#ffffff', [.002, .047, .014]));
export const rocks = () => grp(sc(sph(.03, '#b9b0c4', [0, .01, 0]), 1.2, .8, 1), sc(sph(.02, '#a79fb5', [.035, .006, .01]), 1, .8, 1.1), sc(sph(.014, '#c7bfd1', [-.03, .005, .015]), 1, .8, 1));

export function rabbit(w = '#fcf7f1') {
  return grp(sc(sph(.032, w, [0, .032, 0], 1), 1, .9, 1.25), sph(.023, w, [0, .06, .032], 1),
    rot(box(.009, .036, .005, w, [.009, .09, .026]), 0, 0, -.15), rot(box(.009, .036, .005, w, [-.009, .09, .026]), 0, 0, .15),
    rot(box(.004, .024, .002, '#f7b3c2', [.009, .09, .029]), 0, 0, -.15), rot(box(.004, .024, .002, '#f7b3c2', [-.009, .09, .029]), 0, 0, .15),
    sph(.0035, '#3a3040', [.011, .064, .051]), sph(.0035, '#3a3040', [-.011, .064, .051]), sph(.003, '#f38fa8', [0, .057, .055]), sph(.011, '#ffffff', [0, .04, -.042]));
}

export function deer() {
  const b = '#c08659', d = '#8f6142', a = '#efe0c2';
  const leg = (x, z) => box(.007, .048, .007, d, [x, .024, z]);
  return grp(box(.032, .03, .072, b, [0, .062, 0]), leg(.011, .026), leg(-.011, .026), leg(.011, -.026), leg(-.011, -.026),
    rot(box(.013, .038, .013, b, [0, .088, .032]), -.35, 0, 0), box(.02, .02, .03, b, [0, .106, .048]), box(.009, .008, .006, '#3a3040', [0, .104, .064]),
    box(.013, .004, .006, b, [.015, .113, .04]), box(.013, .004, .006, b, [-.015, .113, .04]),
    rot(cyl(.002, .002, .03, a, [.008, .13, .044], 4), 0, 0, -.4), rot(cyl(.002, .002, .03, a, [-.008, .13, .044], 4), 0, 0, .4),
    rot(cyl(.002, .002, .014, a, [.016, .137, .05], 4), .6, 0, 0), rot(cyl(.002, .002, .014, a, [-.016, .137, .05], 4), .6, 0, 0),
    sph(.006, '#ffffff', [0, .072, -.038]), sph(.004, '#f7ead8', [.008, .078, .01]), sph(.004, '#f7ead8', [-.006, .078, -.012]),
    sph(.0035, '#3a3040', [.009, .11, .058]), sph(.0035, '#3a3040', [-.009, .11, .058]));
}

export function fox() {
  const o = '#f08a3c', k = '#4a3328';
  const leg = (x, z) => box(.006, .022, .006, k, [x, .011, z]);
  return grp(box(.026, .024, .056, o, [0, .032, 0]), leg(.008, .018), leg(-.008, .018), leg(.008, -.018), leg(-.008, -.018),
    box(.026, .022, .024, o, [0, .05, .034]), box(.011, .009, .014, '#fff7ee', [0, .044, .052]), sph(.003, '#2a2030', [0, .047, .06]),
    cone(.007, .016, o, [.008, .068, .03], 4), cone(.007, .016, o, [-.008, .068, .03], 4),
    sph(.003, '#2a2030', [.007, .055, .046]), sph(.003, '#2a2030', [-.007, .055, .046]),
    rot(sc(sph(.017, o, [0, .044, -.046]), .8, .8, 1.8), .5, 0, 0), sph(.009, '#fff7ee', [0, .054, -.072]));
}

export function penguin() {
  const k = '#2f3747';
  return grp(sc(sph(.026, k, [0, .036, 0], 1), 1, 1.45, .9), sc(sph(.02, '#ffffff', [0, .032, .012], 1), 1, 1.3, .6),
    sph(.005, '#ffffff', [.008, .064, .019]), sph(.005, '#ffffff', [-.008, .064, .019]), sph(.0025, '#1a1a22', [.008, .064, .023]), sph(.0025, '#1a1a22', [-.008, .064, .023]),
    rot(cone(.005, .012, '#ffa630', [0, .056, .027], 4), Math.PI / 2, 0, 0), box(.01, .003, .013, '#ffa630', [.008, .002, .008]), box(.01, .003, .013, '#ffa630', [-.008, .002, .008]),
    rot(box(.004, .028, .016, k, [.026, .036, 0]), 0, 0, .2), rot(box(.004, .028, .016, k, [-.026, .036, 0]), 0, 0, -.2));
}

export function duck() {
  const y = '#ffe27a';
  return grp(sc(sph(.022, y, [0, .012, 0], 1), 1, .75, 1.3), sph(.014, y, [0, .034, .02], 1), box(.013, .004, .012, '#ff9d3a', [0, .032, .035]),
    sph(.0028, '#2a2030', [.008, .038, .028]), sph(.0028, '#2a2030', [-.008, .038, .028]), rot(cone(.008, .014, y, [0, .02, -.03], 4), -1.1, 0, 0));
}

// Kanatlı (kuş, kelebek): userData.w = [sol, sağ] kanat
function winged(body, c, wl, ww) {
  const L = new T.Group(), R = new T.Group();
  L.add(box(wl, .002, ww, c, [wl / 2, 0, 0])); R.add(box(wl, .002, ww, c, [-wl / 2, 0, 0]));
  const g = grp(body, L, R); g.userData.w = [L, R]; return g;
}
export const bird = c => winged(grp(sc(sph(.013, c), 1, 1, 1.6), sph(.009, c, [0, .006, .016]), rot(cone(.003, .009, '#ffb347', [0, .006, .027], 4), Math.PI / 2, 0, 0)), c, .034, .016);
export const butterfly = c => winged(rot(cyl(.002, .002, .02, '#4a3b5a', [0, 0, 0], 4), Math.PI / 2, 0, 0), c, .022, .02);

const cloudM = { emissive: '#2e2838' };
export const cloud = () => grp(sc(sph(.075, '#ffffff', [0, 0, 0], 1, cloudM), 1.2, .7, 1), sc(sph(.058, '#ffffff', [.075, -.012, .01], 1, cloudM), 1, .75, 1),
  sc(sph(.052, '#ffffff', [-.07, -.016, 0], 1, cloudM), 1, .7, 1), sc(sph(.042, '#fdfbff', [.02, .036, 0], 1, cloudM), 1, .8, 1));

export function corner() {
  const w = '#b67c50', d = '#6b4a33', m = '#4a4560';
  const leg = (x, z) => box(.004, .026, .004, d, [x, .013, z]);
  const g = grp(box(.08, .006, .028, w, [0, .026, 0]), box(.08, .024, .005, w, [0, .044, -.013]),
    leg(.034, .01), leg(-.034, .01), leg(.034, -.01), leg(-.034, -.01),
    cyl(.003, .004, .13, m, [.07, .065, 0]), box(.022, .026, .022, '#ffe7a3', [.07, .135, 0], { emissive: '#ffb84d' }), cone(.019, .014, m, [.07, .155, 0], 4),
    box(.055, .002, .088, '#c4475c', [-.018, .002, .065]), box(.036, .0025, .064, '#f0c75e', [-.018, .0025, .065]), box(.022, .003, .046, '#c4475c', [-.018, .003, .065]));
  const l = new T.PointLight(0xffc970, .9, .7); l.position.set(.07, .135, .02); g.add(l);
  return g;
}

export const moon = () => grp(sph(.14, '#fff1c4', [0, 0, 0], 1, { emissive: '#3a3320' }), sph(.03, '#ead69c', [.08, .07, .1]), sph(.022, '#ead69c', [-.06, -.04, .12]), sph(.018, '#ead69c', [.02, -.09, .1]));

export function rainbow() {
  const g = new T.Group();
  ['#ff8a8a', '#ffb36b', '#ffe27a', '#9be38a', '#8ccaff', '#c3a2ff'].forEach((c, i) =>
    g.add(new T.Mesh(new T.TorusGeometry(1.62 - i * .045, .022, 6, 48, Math.PI), M(c, { transparent: true, opacity: .75, emissive: c, emissiveIntensity: .35 }))));
  return g;
}
