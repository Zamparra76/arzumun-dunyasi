// Sesler: dosya yok, hepsi Web Audio ile anında üretilir (çan / müzik kutusu tınısı).
// iPhone'da ses ancak bir dokunuştan sonra açılabildiği için ilk dokunuşta unlock() çağrılır.
let ctx = null, master = null, bus = null, on = true, nextTwinkle = 8;

// Do majör pentatonik: hangi sırayla basılırsa basılsın kulağa hoş gelir
const P = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

// iPhone notları:
// - Telefon sessizdeyken Web Audio susturulur; 'playback' oturumu bunu aşar (iOS 17+).
//   İstenmezse Ayarlar > Ses kapatılır.
// - Uygulama arka plana gidip dönünce bağlam 'interrupted' olur; her dokunuşta yeniden uyandırılır.
// - Bağlamın gerçekten açılması için dokunuş içinde sessiz, minik bir ses çalınması gerekir.
function wake() {
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  try {
    const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start(0);
  } catch (e) {}
}

export function unlock() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (ctx) { wake(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC();
    wake();
    master = ctx.createGain(); master.gain.value = on ? .55 : 0; master.connect(ctx.destination);
    bus = ctx.createGain(); bus.connect(master);
    // hafif yankı: uzayda çınlıyormuş gibi
    const delay = ctx.createDelay(), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
    delay.delayTime.value = .24; fb.gain.value = .32; wet.gain.value = .32; lp.type = 'lowpass'; lp.frequency.value = 2600;
    bus.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(wet); wet.connect(master);
  } catch (e) { ctx = null; }
}

export function setOn(v) { on = v; if (master) master.gain.setTargetAtTime(v ? .55 : 0, ctx.currentTime, .05); }
// Bağlam henüz uyanmadıysa yine de çal: notalar uyanınca duyulur (ilk dokunuş sessiz kalmasın)
const ready = () => {
  if (!ctx || !on || ctx.state === 'closed') return false;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return true;
};

// Çan benzeri tek nota: temel ton + parlak bir üst ton
function bell(freq, t, dur = .8, vol = .2, type = 'triangle') {
  for (const [mul, v, d, ty] of [[1, vol, dur, type], [2.01, vol * .28, dur * .5, 'sine'], [3.98, vol * .08, dur * .3, 'sine']]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = ty; o.frequency.value = freq * mul;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .05);
  }
}

// Vakit işaretlendi: her vakit kendi notası, art arda basınca minik bir melodi olur
export function tick(k) { if (!ready()) return; const t = ctx.currentTime; bell(P[k], t, .7, .2); bell(P[k + 5], t + .07, .5, .06, 'sine'); }
// İşaret kaldırıldı: kısa, alçak ve yumuşak
export function untick() { if (!ready()) return; bell(392, ctx.currentTime, .25, .1, 'sine'); }
// 5 vakit tamam: sıcak bir akor
export function dayDone() {
  if (!ready()) return; const t = ctx.currentTime + .25;
  [P[0], P[2], P[3], P[5]].forEach((f, i) => bell(f, t + i * .05, 1.8, .12));
}
// Yeni bir şey açıldı: yukarı doğru tınlayan arpej ve pırıltı
export function unlocked() {
  if (!ready()) return; const t = ctx.currentTime + .1;
  [0, 2, 3, 5, 7].forEach((n, i) => bell(P[n], t + i * .09, .9, .16));
  [9, 8, 9].forEach((n, i) => bell(P[n], t + .5 + i * .07, .4, .05, 'sine'));
}
// Yeni gezegene geçildi: uzun, yükselen ve parıldayan bir melodi
export function newWorld() {
  if (!ready()) return; const t = ctx.currentTime + .1;
  [0, 2, 3, 5, 3, 5, 7, 9].forEach((n, i) => bell(P[n], t + i * .14, 1.2, .14));
  [0, 3, 5].forEach(n => bell(P[n] / 2, t + 1.2, 2.6, .1, 'sine'));
  [9, 8, 9, 8, 9].forEach((n, i) => bell(P[n], t + 1.3 + i * .08, .5, .04, 'sine'));
}
// Hadis kartı açıldı: tek, derin ve uzun bir çan
export function hadis() { if (!ready()) return; const t = ctx.currentTime; bell(392, t, 2.2, .16, 'sine'); bell(587.33, t + .02, 1.6, .07, 'sine'); }
// Koleksiyondan bir şey gösterildi
export function chime() { if (!ready()) return; const t = ctx.currentTime; bell(P[3], t, .5, .12); bell(P[5], t + .08, .6, .1); }

// Ortam: arada bir, uzaktan bir yıldız çınlaması (çok kısık)
export function ambient(dt) {
  if (!ctx || !on || ctx.state !== 'running') return;
  nextTwinkle -= dt;
  if (nextTwinkle > 0) return;
  nextTwinkle = 7 + Math.random() * 9;
  const t = ctx.currentTime, i = 5 + (Math.random() * 5 | 0);
  bell(P[i], t, 1.2, .035, 'sine'); bell(P[Math.max(5, i - 2)], t + .18, 1.2, .025, 'sine');
}
