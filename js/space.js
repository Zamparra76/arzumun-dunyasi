// Tatlı uzay: parıldayan yıldızlar, uzaktaki pastel gezegenler, arada bir kayan yıldız.
import { T, rng, sph, grp, M } from './util.js';

function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}

export function createSpace(scene) {
  const sky = new T.Group(); scene.add(sky);
  const tex = dotTexture(), layers = [];
  [[420, .22, '#ffffff', 1], [160, .38, '#ffe9a8', 2], [70, .55, '#ffc4e1', 3], [40, .5, '#bcd7ff', 4]].forEach(([count, size, color, seed]) => {
    const r = rng(seed), p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1, th = r() * 6.2832, s = Math.sqrt(1 - u * u), R = 26 + r() * 12;
      p[i * 3] = s * Math.cos(th) * R; p[i * 3 + 1] = u * R; p[i * 3 + 2] = s * Math.sin(th) * R;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    const mat = new T.PointsMaterial({ size, map: tex, color, transparent: true, depthWrite: false, opacity: .9 });
    sky.add(new T.Points(g, mat)); layers.push({ mat, ph: seed * 1.7 });
  });

  // uzaktaki minik gezegenler
  const ringed = grp(sph(1.1, '#ffb4d0', [0, 0, 0], 1, { emissive: '#5a2f48' }),
    new T.Mesh(new T.RingGeometry(1.5, 2.1, 32), M('#ffe3a3', { side: T.DoubleSide, emissive: '#6a5a30', transparent: true, opacity: .85 })));
  ringed.children[1].rotation.x = 1.25; ringed.position.set(-9, 6, -20); sky.add(ringed);
  const blue = sph(.75, '#9fc6ff', [11, -5, -18], 1, { emissive: '#2a3c60' }); sky.add(blue);
  const tiny = sph(.35, '#d9c8ff', [7, 8, -22], 1, { emissive: '#40355e' }); sky.add(tiny);

  // kayan yıldız
  const shoot = new T.Mesh(new T.BoxGeometry(1.6, .03, .03), new T.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0 }));
  scene.add(shoot);
  let next = 4, life = -1; const v = new T.Vector3();

  return (t, dt) => {
    sky.rotation.y += dt * .004;
    for (const l of layers) l.mat.opacity = .65 + .35 * Math.sin(t * 1.3 + l.ph);
    ringed.rotation.y += dt * .05; blue.rotation.y += dt * .08;
    next -= dt;
    if (next < 0 && life < 0) {
      life = 0; next = 8 + Math.random() * 10;
      shoot.position.set(-6 + Math.random() * 6, 3 + Math.random() * 3, -10);
      v.set(7, -3.2, 0); shoot.rotation.z = Math.atan2(v.y, v.x);
    }
    if (life >= 0) {
      life += dt; shoot.position.addScaledVector(v, dt);
      shoot.material.opacity = Math.sin(Math.min(1, life / 1.1) * Math.PI) * .9;
      if (life > 1.1) { life = -1; shoot.material.opacity = 0; }
    }
  };
}
