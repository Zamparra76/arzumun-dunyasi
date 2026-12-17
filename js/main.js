// Giriş noktası: sahne, kamera, dokunma, ana döngü ve parçaları birbirine bağlama.
import { T, D2R, clamp, clock } from './util.js';
import { createPlanet, rebuild, tweenTerrain, snapTerrain, C } from './planet.js';
import { updatePops, finishPops } from './place.js';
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
const pg = new T.Group(); world.add(pg);
createPlanet(pg);
initGame(pg, world);
const tickSpace = createSpace(scene);

/* açılma */
function commit(announce) {
  st.save();
  const fresh = sync(st.total());
  if (announce && fresh) { toast(fresh); snd.unlocked(); if (fresh.at) { focusOn(fresh.at); burst(fresh.at); } }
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
  reset: () => { st.reset(); commit(false); },
  show: s => { if (s.at) { focusOn(s.at); burst(s.at); } snd.chime(); },
  sound: () => { st.S.sound = !st.S.sound; snd.unlock(); snd.setOn(st.S.sound); st.save(); render(); snd.chime(); },
});

// iPhone sesi ancak ilk dokunuşta açar
for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(ev, snd.unlock, true);

/* dokunma: sürükle = çevir, iki parmak / tekerlek = yakınlaş */
const pts = new Map(); let vx = 0, vy = 0, zoom = 1, idle = 0, dist = 4;
const AY = new T.Vector3(0, 1, 0), AX = new T.Vector3(1, 0, 0), qa = new T.Quaternion();
function spin(ax, ay) { qa.setFromAxisAngle(AY, ax); pg.quaternion.premultiply(qa); qa.setFromAxisAngle(AX, ay); pg.quaternion.premultiply(qa); }
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); cancelFocus(); idle = 0; vx = vy = 0; });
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
const up = e => pts.delete(e.pointerId);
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

/* döngü */
let last = 0;
function frame(ms) {
  const dt = Math.min(.05, (ms - last) / 1000); last = ms; clock.now += dt;
  if (tweenTerrain(dt)) rebuild();
  updatePops();
  tickStages(dt);
  tickSpace(clock.now, dt);
  snd.ambient(dt);
  if (!tickFx(dt) && !pts.size) {
    idle += dt; vx *= .93; vy *= .93;
    if (Math.abs(vx) + Math.abs(vy) > 1e-4) spin(vx, vy);
    if (idle > 2.5 && !reduce) spin(dt * .08, 0);
  }
  world.position.y = reduce ? 0 : Math.sin(clock.now * .8) * .03;
  camera.position.set(0, 0, dist * zoom); camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

/* yedekten dönünce her şeyi baştan kur */
initBackup(() => { snd.setOn(st.S.sound); commit(false); });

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
$('ver').textContent = 'v4';

/* başlat */
function start(data) {
  st.load(data);
  snd.setOn(st.S.sound);
  pg.quaternion.setFromUnitVectors(C.oasis, VIEW);
  sync(st.total()); snapTerrain(); finishPops();
  render(); resize(); $('loading').remove();
  requestAnimationFrame(t => { last = t; frame(t); });
}
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => st.S);
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data || {});
