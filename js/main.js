// Giriş noktası: sahne, kamera, dokunma, ana döngü ve parçaları birbirine bağlama.
import { T, D2R, clamp, clock } from './util.js';
import { makePlanet } from './planet.js';
import { DEF1, C } from './terrain1.js';
import { DEF2, C2 } from './terrain2.js';
import { updatePops, finishPops } from './place.js';
import { setW2, worldAt, approach } from './worlds.js';
import { initGame, sync, tickStages, burst, focusOn, cancelFocus, tickFx, VIEW } from './game.js';
import { createSpace } from './space.js';
import * as st from './state.js';
import { initUI, render, toast } from './ui.js';
import * as snd from './sound.js';
import { initBackup } from './backup.js';
import { initCalendar } from './calendar.js';

const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* sahne */
const canvas = $('c');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { $('loading').textContent = 'Bu cihaz 3D çizimi desteklemiyor.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(35, 1, .1, 100);
scene.add(new T.HemisphereLight(0xffffff, 0x9a86d6, .72));
const sun = new T.DirectionalLight(0xfff0db, .62); sun.position.set(-1.2, 1.5, 1.6); scene.add(sun);
const rim = new T.DirectionalLight(0xff9ed8, .35); rim.position.set(1.4, -.6, -1.2); scene.add(rim);
const world = new T.Group(); scene.add(world);
// İki gezegen: ortadaki "aktif" olan, diğeri gökyüzünde küçük bir top
const PL = [makePlanet(DEF1), makePlanet(DEF2)];
PL.forEach(P => world.add(P.holder));
initGame(PL);
const tickSpace = createSpace(scene);

/* açılma */
let visit = null; // gökteki gezegene dokunulunca onu ziyaret et (null: nura göre olağan gezegen)
const activeW = () => visit ?? worldAt(st.total());
function setVisit(w) { visit = w === worldAt(st.total()) ? null : w; cancelFocus(); }

function commit(announce) {
  setW2(st.ensureW2()); st.ensureH2();
  st.save();
  const fresh = sync(st.total());
  if (announce && fresh) {
    visit = null; toast(fresh);
    if (fresh.newWorld) snd.newWorld(); else snd.unlocked();
    if (fresh.at) { focusOn(PL[fresh.w], fresh.at); burst(PL[fresh.w], fresh.at); }
  }
  render();
}
function toggleDay(key, k) {
  const was = st.dayOf(key)[k]; st.toggleDay(key, k);
  if (was) snd.untick(); else { snd.tick(k); if (st.dayOf(key).every(Boolean)) snd.dayDone(); }
  commit(true);
}
initCalendar({ toggleDay });
initUI({
  toggle: k => toggleDay(st.todayKey(), k),
  add: n => { st.addSim(n); commit(true); },
  reset: () => { st.reset(); visit = null; commit(false); },
  show: s => { setVisit(s.w); if (s.at) { focusOn(PL[s.w], s.at); burst(PL[s.w], s.at); } snd.chime(); },
  sound: () => { st.S.sound = !st.S.sound; snd.unlock(); snd.setOn(st.S.sound); st.save(); render(); snd.chime(); },
});

// iPhone sesi ancak ilk dokunuşta açar
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(ev, snd.unlock, true);

/* dokunma: sürükle = çevir, iki parmak / tekerlek = yakınlaş */
const pts = new Map(); let vx = 0, vy = 0, zoom = 1, idle = 0, dist = 4;
const AY = new T.Vector3(0, 1, 0), AX = new T.Vector3(1, 0, 0), qa = new T.Quaternion();
function spin(ax, ay, pg = PL[activeW()].pg) { qa.setFromAxisAngle(AY, ax); pg.quaternion.premultiply(qa); qa.setFromAxisAngle(AX, ay); pg.quaternion.premultiply(qa); }
let tap = null;
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); cancelFocus(); idle = 0; vx = vy = 0;
  tap = pts.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
});
canvas.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId); if (!p) return;
  if (pts.size === 2) {
    const [a, b] = [...pts.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y);
    p.x = e.clientX; p.y = e.clientY;
    const d1 = Math.hypot(a.x - b.x, a.y - b.y); if (d1 > 0) zoom = clamp(zoom * d0 / d1, .45, 1.5);
    return;
  }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  vx = dx * .007; vy = dy * .007; spin(vx, vy);
});
// Gökteki küçük gezegene dokununca ona geç (bir daha dokununca geri)
const ray = new T.Raycaster(), ndc = new T.Vector2();
function tapAt(x, y) {
  const other = PL[1 - activeW()]; if (!other.holder.visible) return;
  ndc.set(x / innerWidth * 2 - 1, -y / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObject(other.holder, true)[0]; if (!hit) return;
  const near = ray.intersectObject(PL[activeW()].holder, true)[0];
  if (near && near.distance < hit.distance) return;
  const tot = st.total();
  if (worldAt(tot) === 0 && 1 - activeW() === 1) { toast({ name: 'Az kaldı', msg: 'Yeni gezegen yaklaşıyor. Biraz daha sabır...' }, 'Uzaktaki gezegen'); snd.chime(); return; }
  setVisit(1 - activeW()); snd.chime();
  toast(visit === 0 ? { name: 'Yeşil Gezegen', msg: 'İlk gezegenini ziyaret ediyorsun. Dönmek için gökteki gezegene dokun.' } : { name: 'Kiraz Gezegeni', msg: 'Yeni gezegenine döndün.' }, 'Ziyaret');
}
const up = e => {
  if (tap && pts.size === 1 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && performance.now() - tap.t < 500) tapAt(e.clientX, e.clientY);
  tap = null; pts.delete(e.pointerId);
};
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * (1 + e.deltaY * .001), .45, 1.5); }, { passive: false });

/* gezegeni üst başlık ile alt kart arasındaki boşluğa sığdır */
function resize() {
  const W = innerWidth, H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H;
  const sh = $('sheet').getBoundingClientRect();
  const top = 96, bottom = Math.min(H, sh.top) - 8, free = Math.max(160, bottom - top), cy = (top + bottom) / 2;
  const tan = Math.tan(camera.fov * D2R / 2), need = 2.95;
  dist = Math.max(need * H / (2 * tan * free), need * H / (2 * tan * W * .92));
  camera.setViewOffset(W, H, 0, H / 2 - cy, W, H); camera.updateProjectionMatrix();
  $('toast').style.bottom = (H - sh.top + 12) + 'px';
}
addEventListener('resize', resize);
new ResizeObserver(resize).observe($('sheet'));

/* yerleşim: aktif gezegen ortada, diğeri sağ üstte, ana gezegenin arkasında küçük bir top */
const tp = new T.Vector3(), tv = new T.Vector3();
function skyAnchor(px, py, rpx) {
  const D = 2.6, camZ = camera.position.z;
  tv.set(px / innerWidth * 2 - 1, -py / innerHeight * 2 + 1, .5).unproject(camera).sub(camera.position).normalize();
  tp.copy(camera.position).addScaledVector(tv, (camZ + D) / -tv.z);
  return rpx * (camZ + D) * 2 * Math.tan(camera.fov * D2R / 2) / innerHeight;
}
function layout(dt) {
  const tot = st.total(), a = activeW(), k = dt < 0 ? 1 : 1 - Math.exp(-dt * 2.6);
  const W = innerWidth, sx = W - Math.min(64, W * .17), sy = 150;
  PL.forEach((P, i) => {
    let s, show = true;
    if (i === a) { tp.set(0, 0, 0); s = 1; }
    else {
      let r = 26;
      if (i === 1 && worldAt(tot) === 0) { const p = approach(tot); show = p >= 0; r = 9 + 17 * p; }
      s = skyAnchor(sx, sy, r);
    }
    P.holder.visible = show;
    P.holder.position.lerp(tp, k);
    P.holder.scale.setScalar(P.holder.scale.x + (s - P.holder.scale.x) * k);
  });
}

/* döngü */
let last = 0;
function frame(ms) {
  const dt = Math.min(.05, (ms - last) / 1000); last = ms; clock.now += dt;
  for (const P of PL) if (P.tween(dt)) P.rebuild();
  updatePops();
  tickStages(clock.now, dt);
  tickSpace(clock.now, dt);
  snd.ambient(dt);
  if (!tickFx(dt) && !pts.size) {
    idle += dt; vx *= .93; vy *= .93;
    if (Math.abs(vx) + Math.abs(vy) > 1e-4) spin(vx, vy);
    if (idle > 2.5 && !reduce) spin(dt * .08, 0);
  }
  const other = PL[1 - activeW()].pg; if (!reduce) spin(dt * .12, 0, other);
  world.position.y = reduce ? 0 : Math.sin(clock.now * .8) * .03;
  camera.position.set(0, 0, dist * zoom); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  layout(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

/* yedekten dönünce her şeyi baştan kur */
initBackup(() => { snd.setOn(st.S.sound); visit = null; commit(false); layout(-1); });

/* gece yarısı geçince (uygulama açıkken ya da arka plandan dönünce) yeni güne geç */
let dayKey = st.todayKey();
function checkDay() { if (st.todayKey() !== dayKey) { dayKey = st.todayKey(); render(); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDay(); });
setInterval(checkDay, 30000);

/* deneme araçları sadece adresin sonuna #deneme yazılınca görünür */
const showTest = () => { $('testTools').hidden = location.hash !== '#deneme'; };
addEventListener('hashchange', showTest); showTest();

/* internetsiz çalışma ve kalıcı depolama */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ayarlarda sürüm numarasını göster (sw.js ile aynı tutulur) */
$('ver').textContent = 'v8';

/* başlat */
function start(data) {
  st.load(data);
  snd.setOn(st.S.sound);
  PL[0].pg.quaternion.setFromUnitVectors(C.oasis, VIEW);
  PL[1].pg.quaternion.setFromUnitVectors(C2.meadow, VIEW);
  setW2(st.ensureW2()); st.ensureH2(); st.save();
  sync(st.total()); PL.forEach(P => P.snap()); finishPops();
  render(); resize();
  camera.position.set(0, 0, dist * zoom); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(); layout(-1);
  $('loading').remove();
  requestAnimationFrame(t => { last = t; frame(t); });
}
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => st.S);
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data || {});
