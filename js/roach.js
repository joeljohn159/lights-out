// The cockroach: body, walking legs, antennae, and crawling on any surface.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { patch } from './render.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MM = .001, C = h => new THREE.Color(h);
const noise = (x, y) => { const f = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b; };
let LOD = 1;                                         // background roaches are built with fewer triangles
function surf(nu, nv, fn, col, flip) {                // fn(u,v) -> [x,y,z] in millimetres
  if (LOD !== 1) { nu = Math.max(1, Math.round(nu * LOD)); nv = Math.max(3, Math.round(nv * LOD)); }
  const p = [], c = [], uv = [], id = [], k = new THREE.Color;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, q = fn(u, v); p.push(q[0] * MM, q[1] * MM, q[2] * MM); k.copy(col(u, v, q)); c.push(k.r, k.g, k.b); uv.push(u, v); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; flip ? id.push(a, a + 1, b, b, a + 1, b + 1) : id.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
const TAU = Math.PI * 2;
const ell = (x, y, z, rx, ry, rz, col, n = 14, bump = 0) => surf(n, n * 2, (u, v) => { const a = u * Math.PI, b = v * TAU, s = Math.sin(a) * (1 + bump * noise(u * 9, v * 12)); return [x + rx * s * Math.cos(b), y + ry * s * Math.sin(b), z + rz * Math.cos(a)]; }, typeof col === 'function' ? col : () => col, true);
const limb = (r0, r1, flat, col, spines = 0) => {     // unit-length limb along +Z
  const g = [surf(8, 8, (u, v) => { const r = (r0 + (r1 - r0) * u) * Math.sin(Math.min(1, u * 9 + .25) * Math.PI / 2) * Math.sin(Math.min(1, (1 - u) * 9 + .2) * Math.PI / 2), a = v * TAU; return [r * flat * Math.cos(a), r * Math.sin(a), u * 1000]; }, u => col.clone().multiplyScalar(.75 + .5 * u), true)];
  for (let i = 0; i < spines; i++) { const u = .15 + .8 * i / spines, s = i % 2 ? 1 : -1, w = i % 3 - 1; g.push(surf(1, 4, (t, v) => { const a = v * TAU, r = .13 * (1 - t); return [s * (r1 * .6 + 1.5 * t) + r * Math.cos(a), w * .5 * t + r * Math.sin(a), (u + t * .11) * 1000]; }, () => C('#2a0f05'), true)); }
  return mergeGeometries(g);
};
const red = C('#3c1407'), dk = C('#1d0a04'), amber = C('#6e3512'), pale = C('#a98046');
const wingCol = (u, v, q) => { const vein = Math.pow(Math.abs(Math.sin(v * 26 + u * 5 * (v - .5))), 14) * .35 + Math.pow(Math.abs(Math.sin(u * 40 + v * 9)), 20) * .12; return C('#3d1306').lerp(C('#6b2c0d'), .2 + .35 * u + .3 * noise(u * 6, v * 5) * v).multiplyScalar(1 - vein).lerp(pale, Math.pow(v, 9) * .35); };
// wing: long branching veins with fine cross veins, painted once into a colour map and a relief map
function wingTex() {
  const W = 1024, H = 512, c = document.createElement('canvas'), h = document.createElement('canvas'); c.width = h.width = W; c.height = h.height = H; const x = c.getContext('2d'), y = h.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a1c0a'); g.addColorStop(.55, '#6d300f'); g.addColorStop(.86, '#8f5522'); g.addColorStop(1, '#c69a5c'); x.fillStyle = g; x.fillRect(0, 0, W, H); const d = x.createLinearGradient(0, 0, W, 0); d.addColorStop(0, 'rgba(25,8,3,.75)'); d.addColorStop(.3, 'rgba(25,8,3,.2)'); d.addColorStop(1, 'rgba(60,24,8,.25)'); x.fillStyle = d; x.fillRect(0, 0, W, H);
  y.fillStyle = '#777'; y.fillRect(0, 0, W, H); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, line = (p, w, a) => { for (const [q, col] of [[x, `rgba(28,9,3,${a})`], [y, `rgba(255,255,255,${a})`]]) { q.strokeStyle = col; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); p.forEach((k, i) => q[i ? 'lineTo' : 'moveTo'](k[0], k[1])); q.stroke(); } };
  for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${R() > .5 ? '190,120,60' : '20,6,2'},${R() * .13})`; x.fillRect(R() * W, R() * H, 1 + R() * 5, 1 + R() * 2); }
  const rows = []; for (let k = 0; k < 15; k++) { const p = [], e = Math.pow((k + .5) / 15, .85) * H, b = H * (.12 + .3 * k / 15); for (let i = 0; i <= 40; i++) { const u = i / 40, m = 1 - Math.pow(1 - u, 2.2); p.push([u * W, b + (e - b) * m + Math.sin(u * 9 + k) * 3]); } rows.push(p); line(p, k % 5 === 2 ? 4.5 : 2.2, k % 5 === 2 ? .75 : .55); if (k % 2) { const f = p.slice(18 + (R() * 8 | 0)).map(([a, q], i) => [a, q + i * .9]); line(f, 1.6, .45); } }
  for (let k = 0; k < 14; k++) for (let i = 1; i < 40; i++) if (R() < .8) { const a = rows[k][i], b = rows[k + 1][i], o = (R() - .5) * 12; line([[a[0] + o, a[1]], [b[0] + o + R() * 6, b[1]]], 1, .3); }
  const im = y.getImageData(0, 0, W, H), D = im.data, o = new Uint8ClampedArray(D.length), at = (i, j) => D[(((j + H) % H) * W + (i + W) % W) * 4]; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = (j * W + i) * 4, a = (at(i - 1, j) - at(i + 1, j)) / 255 * 1.5, b = (at(i, j - 1) - at(i, j + 1)) / 255 * 1.5, l = Math.hypot(a, b, 1); o[n] = 128 + 127 * a / l; o[n + 1] = 128 + 127 * b / l; o[n + 2] = 128 + 127 / l; o[n + 3] = 255; } im.data.set(o); y.putImageData(im, 0, 0);
  return [c, h].map((q, i) => { const t = new THREE.CanvasTexture(q); t.flipY = false; t.anisotropy = 8; if (!i) t.colorSpace = THREE.SRGBColorSpace; return t; });
}
const prof = z => Math.pow(Math.max(0, 1 - Math.pow(Math.abs((z + 5) / 14.5), 2.6)), .5);
const wing = s => surf(34, 16, (u, v) => { const z = 8.2 - u * 29, w = 6.7 * Math.pow(Math.max(0, 1 - Math.pow(u, 5)), .5) * (.84 + .16 * Math.sin(Math.min(1, u * 2) * Math.PI / 2)), x = -1.2 * (1 - u * .4) + (w + 1.2) * v, r = Math.min(1, Math.abs(x) / 7.3); return [s * x, 4.1 + 3.3 * Math.pow(1 - r * r, .55) * (1 - .3 * u * u) + (s > 0 ? .28 : 0) * (1 - v) + .05 * Math.sin(v * 26), z]; }, wingCol, s > 0);
const hind = s => surf(12, 16, (u, v) => { const a = -.25 + v * 1.9, r = 24 * u * (1 - .14 * Math.pow(Math.abs(Math.sin(v * 22)), 3)); return [s * r * Math.cos(a), .5 * Math.sin(v * 44) * u, -r * Math.sin(a)]; }, (u, v) => C('#7a5a35').multiplyScalar(.5 + .5 * Math.pow(Math.abs(Math.sin(v * 22)), .3)), s > 0);
export function bodyGeo(withWings) {
  const g = [
    surf(40, 20, (u, v) => { const z = 9 - u * 27, k = prof(z), a = v * TAU, seg = 1 + .035 * Math.sin(z * 2.6); return [6.1 * k * seg * Math.cos(a), 4 + (Math.sin(a) > 0 ? 2.9 : 2.1) * k * seg * Math.sin(a), z]; }, (u, v, q) => (q[1] < 4 ? C('#5a2a10') : dk).clone().multiplyScalar(.7 + .5 * Math.abs(Math.sin(q[2] * 1.3))), true),
    surf(16, 32, (u, v) => { const a = v * TAU, x = 6.6 * u * Math.cos(a), zz = 5.3 * u * Math.sin(a); return [x, 3.6 + 4.2 * Math.pow(1 - u * u * .93, .6) - (zz > 0 ? zz * .24 : 0), 11 + zz]; }, (u, v) => { const a = v * TAU, m = .5 + .5 * Math.sin(3 * Math.abs(Math.cos(a)) + 1.2), b = THREE.MathUtils.smoothstep(u, .48 + .15 * m, .74 + .1 * m); return dk.clone().lerp(red, .35 + .5 * noise(u * 5, Math.abs(v - .5) * 14)).lerp(pale, b * .85).lerp(red, THREE.MathUtils.smoothstep(u, .92, 1)); }, false),
    ell(0, 3.6, 9, 4, 2, 5, C('#4a2410')), ell(0, 3.2, 15, 2.5, 2.7, 1.9, u => C('#4a1c0a').lerp(amber, u * .3), 14),
    ell(1.9, 4, 15.4, .85, 1.35, .95, C('#050303'), 10), ell(-1.9, 4, 15.4, .85, 1.35, .95, C('#050303'), 10), ell(0, 1.3, 16, 1.1, .8, .9, C('#2a0e05'), 8)];
  for (const s of [1, -1]) {
    for (const z of [10, 5, 0]) g.push(ell(s * 2.4, 2.5, z, 1.7, 1.1, 2.7, amber, 8));
    g.push(surf(10, 6, (u, v) => { const a = v * TAU, r = .55 * (1 - u) + .05 + .08 * Math.sin(u * 60); return [s * (2 + 3 * u) + r * Math.cos(a), 4.2 + u * .9 + r * Math.sin(a), -16.5 - 6 * u]; }, () => dk, true));
    for (const k of [0, 1]) g.push(surf(6, 5, (u, v) => { const a = v * TAU, r = .24; return [s * (.9 + k * .7 + .6 * Math.sin(u * 3)) + r * Math.cos(a), 1.6 - u * 1.1 + r * Math.sin(a), 16.2 + u * (2.4 - k * .6)]; }, () => amber, true));
    if (withWings) g.push(wing(s));
  }
  return mergeGeometries(g);
}
const vis = new THREE.Vector4(1, 1, 1, 1), nvis = new THREE.Vector4(1, .15, 1, .55);
const shell = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .27, side: THREE.DoubleSide }), 'dyn', vis, 1, .05, 'chitin'), legM = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38 }), 'dyn', vis, 1, .04);
const [wt, wn] = wingTex(), tegM = patch(new THREE.MeshStandardMaterial({ map: wt, normalMap: wn, normalScale: new THREE.Vector2(.8, .8), roughness: .3, side: THREE.DoubleSide }), 'dyn', vis, 1, .06, 'chitin');
const wingM = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, side: THREE.DoubleSide, transparent: true, opacity: .5, depthWrite: false }), 'dyn', vis, 0, .1);
const nshell = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, side: THREE.DoubleSide }), 'dyn', nvis, 0, .03);
export const roachVis = vis, npcVis = nvis;
export function evolve(level) {                       // the shell darkens, then turns to polished bronze
  const c = ['#ffffff', '#e8c9b8', '#c98f78', '#b0705c', '#8c6a86', '#e0a640'][level]; for (const m of [shell, legM, tegM]) { m.color.set(c); m.metalness = [0, .05, .12, .25, .5, .7][level]; } shell.roughness = .27 - level * .015;
}
export const fakeRoach = s => { const m = new THREE.Mesh(bodyGeo(true), nshell); m.scale.setScalar(s); m.castShadow = true; return m; };
const LEG = [[2.5, 10.5, 9, 21, 6.2, 6.5], [3.2, 5, 14.5, 4, 8, 9], [3, 0, 12.5, -18, 10, 12.5]];
const X = V(), Y = V(), Z = V(), T = V(), Q = new THREE.Matrix4, S = V();
function stick(im, i, a, b, w = 1, up) { Z.subVectors(b, a); const l = Z.length() || 1e-6; Z.divideScalar(l); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X); Q.makeBasis(X.multiplyScalar(w), Y.multiplyScalar(w), Z.multiplyScalar(l)); Q.setPosition(a); im.setMatrixAt(i, Q); }
class Legs {                                          // drives the instanced legs of many roaches
  constructor(n, mat) { this.parts = [limb(1.05, .7, .7, red), limb(.55, .32, .8, C('#5a240d'), n > 1 ? 0 : 11), limb(.26, .16, 1, C('#7a3d1a'))].map(g => { const m = new THREE.InstancedMesh(g, mat, n * 6); m.frustumCulled = false; m.castShadow = n === 1; m.receiveShadow = n === 1; return m; }); }
  pose(i, leg, hip, foot, up, L, s) {
    const out = T.subVectors(foot, hip).addScaledVector(up, -T.dot(up)).normalize().clone(), ank = foot.clone().addScaledVector(out, -3.4 * MM * s).addScaledVector(up, .9 * MM * s), d = ank.clone().sub(hip), l = Math.min(d.length(), (L[4] + L[5]) * MM * s * .985), a = L[4] * MM * s, b = L[5] * MM * s; d.normalize();
    const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), k = up.clone().addScaledVector(out, .35).addScaledVector(d, -up.clone().addScaledVector(out, .35).dot(d)).normalize(), knee = hip.clone().addScaledVector(d, x).addScaledVector(k, h), n = i * 6 + leg;
    stick(this.parts[0], n, hip, knee, s, up); stick(this.parts[1], n, knee, ank, s, up); stick(this.parts[2], n, ank, foot, s, up);
  }
  flush() { this.parts.forEach(p => p.instanceMatrix.needsUpdate = true); }
}
class Gait {
  constructor() { this.ph = Math.random(); this.f = Array.from({ length: 6 }, () => ({ p: null, a: V() })); }
  step(legs, i, pos, q, up, speed, dt, s, lift = 0, air = false) {
    const stride = Math.min(.03, .011 + speed * .035) * s, hz = Math.min(15, speed / stride); this.ph = (this.ph + dt * hz) % 1; const fw = V(0, 0, 1).applyQuaternion(q);
    for (let k = 0; k < 6; k++) {
      const L = LEG[k % 3], sd = k < 3 ? 1 : -1, F = this.f[k], hip = V(sd * L[0], 2.8 + lift, L[1]).multiplyScalar(MM * s).applyQuaternion(q).add(pos), rest = V(sd * L[2], 0, L[3]).multiplyScalar(MM * s);
      if (air) { rest.set(sd * L[2] * .8, -3 + Math.sin(performance.now() * .02 + k) * 1, L[3] * .9 - 3).multiplyScalar(MM * s); F.p = rest.applyQuaternion(q).add(pos); legs.pose(i, k, hip, F.p, up, L, s); continue; }
      rest.applyQuaternion(q).add(pos); const g = (this.ph + ((k % 3 === 1) !== (k < 3) ? .5 : 0)) % 1; let h = 0;
      if (!F.p) F.p = rest.clone();
      if (speed > .004 && g < .5) { const t = g * 2; if (!F.sw) { F.sw = 1; F.a.copy(F.p); } T.copy(rest).addScaledVector(fw, stride * .5); F.p.copy(F.a).lerp(T, t * t * (3 - 2 * t)); h = Math.sin(t * Math.PI) * 2.4 * MM * s; }
      else { F.sw = 0; const e = F.p.distanceTo(rest); if (e > stride * .9) F.p.lerp(rest, Math.min(1, dt * 30)); if (speed < .004) F.p.lerp(rest, Math.min(1, dt * 9)); }
      { const e = F.p.distanceTo(rest), mx = .009 * s; if (e > mx) F.p.lerp(rest, 1 - mx / e); } F.p.addScaledVector(up, -T.subVectors(F.p, pos).dot(up)); T.copy(F.p).addScaledVector(up, h); legs.pose(i, k, hip, T.clone(), up, L, s);
    }
  }
}
class Antenna {
  constructor(scene, side) { this.s = side; this.n = 18; this.p = Array.from({ length: this.n }, () => V()); this.g = new THREE.BufferGeometry; this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.n * 15), 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n * 15), 3)); const c = []; for (let i = 0; i < this.n; i++) for (let j = 0; j < 5; j++) c.push(.2 + i * .006, .075 + i * .004, .03); this.g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const id = []; for (let i = 0; i < this.n - 1; i++) for (let j = 0; j < 5; j++) { const a = i * 5 + j, b = i * 5 + (j + 1) % 5; id.push(a, b, a + 5, b, b + 5, a + 5); } this.g.setIndex(id); this.m = new THREE.Mesh(this.g, legM); this.m.frustumCulled = false; this.m.castShadow = true; scene.add(this.m); }
  step(pos, q, t, dt, alert, first) {
    const o = V(this.s * 1.1, 4.7, 16.4).multiplyScalar(MM).applyQuaternion(q).add(pos), L = 2.7 * MM, sw = Math.sin(t * (2.3 + this.s * .4) + this.s) * .32 + Math.sin(t * 7.1 + this.s * 2) * .08 * (1 + alert * 2), li = Math.sin(t * 1.7 + this.s * 1.3) * .25;
    for (let i = 0; i < this.n; i++) { const k = i / this.n, a = this.s * (.42 + sw + k * .55), e = .62 + li - k * 1.15; T.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).applyQuaternion(q); if (i) T.multiplyScalar(L).add(this.p[i - 1]); else T.copy(o); first || !i ? this.p[i].copy(T) : this.p[i].lerp(T, 1 - Math.exp(-dt * (60 - 38 * k))); if (i) { S.subVectors(this.p[i], this.p[i - 1]).setLength(L); this.p[i].copy(this.p[i - 1]).add(S); } }
    const P = this.g.attributes.position, N = this.g.attributes.normal, u = V(0, 1, 0).applyQuaternion(q); for (let i = 0; i < this.n; i++) { Z.subVectors(this.p[Math.min(i + 1, this.n - 1)], this.p[Math.max(i - 1, 0)]).normalize(); X.crossVectors(u, Z).normalize(); Y.crossVectors(Z, X); const r = (.24 - .17 * i / this.n) * MM; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU, c = Math.cos(a), s = Math.sin(a), nx = X.x * c + Y.x * s, ny = X.y * c + Y.y * s, nz = X.z * c + Y.z * s; P.setXYZ(i * 5 + j, this.p[i].x + nx * r, this.p[i].y + ny * r, this.p[i].z + nz * r); N.setXYZ(i * 5 + j, nx, ny, nz); } } P.needsUpdate = N.needsUpdate = true;
  }
}
const mt = new THREE.Matrix4, UPV = V(0, 1, 0);
export class Roach {
  constructor(scene, world) {
    this.w = world; this.pos = V(1.9, 0, 1.2); this.n = V(0, 1, 0); this.f = V(-1, 0, 0); this.q = new THREE.Quaternion; this.vel = V(); this.speed = 0; this.air = false; this.st = 1; this.g = new THREE.Group; scene.add(this.g);
    LOD = 1.6; this.body = new THREE.Mesh(bodyGeo(false), shell); LOD = 1; this.g.add(this.body); this.w1 = new THREE.Mesh(wing(1), tegM); this.w2 = new THREE.Mesh(wing(-1), tegM); this.h1 = new THREE.Mesh(hind(1), wingM); this.h2 = new THREE.Mesh(hind(-1), wingM);
    this.wp = [this.w1, this.w2, this.h1, this.h2].map((m, i) => { const p = new THREE.Group, s = i % 2 ? -1 : 1; p.position.set(s * 2 * MM, 6.6 * MM, 7 * MM); m.position.set(i < 2 ? -s * 2 * MM : 0, i < 2 ? -6.6 * MM : -.3 * MM, i < 2 ? -7 * MM : 0); p.add(m); this.g.add(p); return p; });
    this.g.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== wingM; o.receiveShadow = true; } });
    this.legs = new Legs(1, legM); this.legs.parts.forEach(p => scene.add(p)); this.gait = new Gait; this.an = [new Antenna(scene, 1), new Antenna(scene, -1)]; this.open = 0; this.first = true; this.dead = 0; this.up = V(0, 1, 0); this.orient(1);
  }
  parts() { return [this.g, ...this.legs.parts, ...this.an.map(a => a.m)]; }
  orient(k) { this.f.addScaledVector(this.n, -this.f.dot(this.n)).normalize(); X.crossVectors(this.n, this.f).normalize(); mt.makeBasis(X, this.n, this.f); const t = new THREE.Quaternion().setFromRotationMatrix(mt); this.q.slerp(t, k); }
  place(p, n, f) { this.pos.copy(p); this.n.copy(n); this.f.copy(f); this.vel.set(0, 0, 0); this.air = false; this.c = null; this.jam = 0; this.first = true; this.dead = 0; this.gait = new Gait; this.g.scale.set(1, 1, 1); this.legs.parts.forEach(p => p.visible = true); this.an.forEach(a => a.m.visible = true); this.orient(1); }
  jump(boost) { if (this.air) return; this.air = true; const up = this.n.y; this.vel.copy(this.f).multiplyScalar(this.speed * .8 + .35).addScaledVector(this.n, up > .5 ? 1.35 : up < -.5 ? .15 : .9); if (Math.abs(up) < .5) this.vel.y += .35; if (this.c) this.pos.copy(this.c); else this.pos.addScaledVector(this.n, .004); this.c = null; }
  // want: desired direction in world space (length 0..1)
  move(want, speed, dt, glide) {
    const w = this.w, H = .006, B = .017;
    this.sT = (this.sT || 0) + dt;                    // safety net: barely moving in mid-air means trapped, so go back to the last good spot
    if (this.sT > .5) { const mv = this.sp ? this.pos.distanceTo(this.sp) : 1; if (this.air && this.wasAir && mv < .02 && this.safe) { const k = this.safe; this.place(k.p, k.n, k.f); } else if (!this.air && this.c && mv > .04 && this.c.distanceTo(this.pos) > .0055) { this.safe2 && (this.safe = this.safe2); this.safe2 = { p: this.pos.clone(), n: this.n.clone(), f: this.f.clone() }; } this.wasAir = this.air; this.sp = this.pos.clone(); this.sT = 0; }
    if (this.air) {
      this.vel.y -= 9.8 * dt * (glide && this.vel.y < .1 ? .16 : .75); if (glide) { this.vel.y = Math.max(this.vel.y, -.45); T.copy(want).setY(0).multiplyScalar(1.25); this.vel.x += (T.x - this.vel.x) * Math.min(1, dt * 3); this.vel.z += (T.z - this.vel.z) * Math.min(1, dt * 3); }
      if (this.vel.lengthSq() > 16) this.vel.setLength(4); const l = this.vel.length() * dt; T.copy(this.vel).normalize(); const h = w.ray(this.pos, T, l + .008);
      const lc = h && this.centre(h.point, h.n); if (h && (!lc || !this.clear(this.pos, lc))) { this.vel.reflect(h.n).multiplyScalar(.45).addScaledVector(h.n, .12); return; }
      if (h) { this.pos.copy(h.point); this.n.copy(h.n); this.c = lc; this.air = false; T.copy(this.vel).addScaledVector(this.n, -this.vel.dot(this.n)); if (T.lengthSq() > .002) this.f.copy(T); this.f.addScaledVector(this.n, -this.f.dot(this.n)); if (this.f.lengthSq() < 1e-6) this.f.set(0, Math.abs(h.n.y) < .5 ? 1 : 0, Math.abs(h.n.y) < .5 ? 0 : 1); this.landed = Math.abs(this.vel.dot(h.n)); this.vel.set(0, 0, 0); this.orient(1); }
      else { this.pos.addScaledVector(this.vel, dt); this.n.lerp(V(0, 1, 0), Math.min(1, dt * 7)).normalize(); T.copy(this.vel).setY(this.vel.y * .3); if (T.lengthSq() > .01) this.f.lerp(T.normalize(), Math.min(1, dt * 8)); this.orient(Math.min(1, dt * 14)); }
      this.speed = Math.hypot(this.vel.x, this.vel.z); return;
    }
    T.copy(want).addScaledVector(this.n, -want.dot(this.n)); const m = Math.min(1, T.length());
    if (m > .05) { T.normalize(); const a = Math.atan2(S.crossVectors(this.f, T).dot(this.n), this.f.dot(T)), r = Math.sign(a) * Math.min(Math.abs(a), dt * 13); this.f.applyAxisAngle(this.n, r); this.speed += (speed * m * (Math.abs(a) > 1.4 ? .3 : 1) - this.speed) * Math.min(1, dt * 16); } else this.speed *= Math.exp(-dt * 22);
    let d = this.speed * dt; if (d < 1e-6) { this.orient(Math.min(1, dt * 16)); return; }
    const x0 = this.pos.clone();
    while (d > 0) {                                   // small steps; the body centre (c) may never cross a surface
      const s = Math.min(d, .006); d -= s; const c = this.c || (this.c = this.centre(this.pos, this.n) || this.pos.clone().addScaledVector(this.n, H)), fh = w.ray(c, this.f, B * .55 + s);
      if (fh && fh.n.dot(this.f) < -.25 && this.settle(fh.point, fh.n, .002)) continue;
      const o = c.clone().addScaledVector(this.f, s), g = this.clear(c, o) && w.ray(o, S.copy(this.n).negate(), H + .014);
      if (g && this.settle(g.point, this.n.clone().lerp(this.around(o, g.n), .3).normalize(), 0)) continue;
      const u = this.pos.clone().addScaledVector(this.f, s + .004).addScaledVector(this.n, -.007), e = w.ray(u, S.copy(this.f).negate(), .03);   // wrap over the edge
      if (e && e.n.dot(this.f) > .2 && this.settle(e.point, e.n, .003)) continue;
      const q = w.nearest(c, .02); if (q && this.settle(q.point, q.n, .001)) continue;
      if (!g && this.clear(c, o)) { this.air = true; this.pos.copy(c); this.c = null; this.vel.copy(this.f).multiplyScalar(this.speed); }
      break;
    }
    this.jam = !this.air && m > .5 && this.pos.distanceTo(x0) < this.speed * dt * .2 ? (this.jam || 0) + dt : 0;
    if (this.jam > .3) { this.jam = 0; this.free(); }  // wedged: hop back out
    this.orient(Math.min(1, dt * 17));
  }
  clear(a, b) { const v = b.clone().sub(a), l = v.length(); return l < 1e-7 || !this.w.ray(a, v.divideScalar(l), l + .0006, true); }
  centre(p, n) { const h = this.w.ray(p.clone().addScaledVector(n, .0006), n, .0125, true), g = h ? h.distance : .0125; return g < .0045 ? null : p.clone().addScaledVector(n, Math.min(.006, g * .5)); }
  settle(p, n, push) {                                // stand on point p, but only if the way there is open
    const c = this.centre(p, n); if (!c || (this.c && !this.clear(this.c, c))) return false; const old = this.n.clone(); this.pos.copy(p); this.n.copy(n); this.c = c; this.turn(old);
    if (push) { const q = c.clone().addScaledVector(this.f, push); if (this.clear(c, q)) { this.c = q; this.pos.addScaledVector(this.f, push); } } return true;
  }
  free() { const c = this.c || this.pos.clone(); let best = null, bd = 0; for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, r = Math.sqrt(1 - y * y), v = V(r * Math.cos(i * 2.4), y, r * Math.sin(i * 2.4)), h = this.w.ray(c, v, .4, true), d = (h ? h.distance : .4) + Math.max(0, v.dot(this.n)) * .05; if (d > bd) { bd = d; best = v; } } this.pos.copy(c); this.c = null; this.air = true; this.vel.copy(best).multiplyScalar(.8).addScaledVector(UPV, .5); }
  turn(old) { const q = new THREE.Quaternion().setFromUnitVectors(old, this.n); this.f.applyQuaternion(q); this.f.addScaledVector(this.n, -this.f.dot(this.n)).normalize(); }
  around(o, n0) { const r = n0.clone(), sd = V().crossVectors(this.n, this.f), dn = this.n.clone().negate(); for (const [a, b] of [[.012, 0], [-.012, 0], [0, .007], [0, -.007]]) { const h = this.w.ray(o.clone().addScaledVector(this.f, a).addScaledVector(sd, b), dn, .018); if (h) r.add(h.n); } return r.normalize(); }
  draw(t, dt, alert, glide) {
    if (this.dead) return; const s = this.speed, b = this.air ? 0 : Math.sin(this.gait.ph * TAU * 2) * Math.min(1, s * 4) * .25 * MM, lift = 1.1;
    this.vp = (this.vp || this.pos.clone()); this.air || this.first ? this.vp.copy(this.pos) : this.vp.lerp(this.pos, Math.min(1, dt * 40));
    this.g.position.copy(this.vp).addScaledVector(T.set(0, 1, 0).applyQuaternion(this.q), lift * MM + b); this.g.quaternion.copy(this.q); if (!this.air) this.g.rotateY(Math.sin(this.gait.ph * TAU) * Math.min(1, s * 3) * .05);
    this.open += ((this.air && glide ? 1 : 0) - this.open) * Math.min(1, dt * 18); const o = this.open, fl = Math.sin(t * 190) * .75 * o;
    this.wp.forEach((p, i) => { const s = i % 2 ? -1 : 1; if (i < 2) p.rotation.set(-.25 * o, s * 1.05 * o, s * .5 * o + s * fl * .3); else { p.visible = o > .05; p.rotation.set(0, 0, s * (fl + .2)); p.scale.setScalar(Math.max(.01, o)); } });
    const up = V(0, 1, 0).applyQuaternion(this.q); this.gait.step(this.legs, 0, this.vp, this.q, up, s, dt, 1, lift, this.air); this.legs.flush(); this.an.forEach(a => a.step(this.g.position, this.g.quaternion, t, dt, alert, this.first)); this.first = false;
  }
  squash() { this.dead = 1; this.speed = 0; this.g.scale.set(1.35, .16, 1.2); this.legs.parts.forEach(p => p.visible = false); this.an.forEach(a => a.m.visible = false); }
}
const rivalM = patch(new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffb08a', roughness: .24, metalness: .15, side: THREE.DoubleSide }), 'dyn', nvis, 0, .09, 'chitin');
export class Walker {                                 // a roach that walks on the floor by itself: the rival and the babies
  constructor(scene, s, rival) { this.s = s; this.m = new THREE.Mesh(bodyGeo(true), rival ? rivalM : nshell); this.m.scale.setScalar(s); this.m.castShadow = true; this.legs = new Legs(1, rival ? rivalM : nshell); this.g = new Gait; this.all = [this.m, ...this.legs.parts]; scene.add(...this.all); this.pos = V(); this.a = 0; this.v = 0; this.last = V(); }
  set visible(v) { this.all.forEach(o => o.visible = v); }
  step(dt, up = V(0, 1, 0)) { const m = this.m; const v = dt > 0 ? Math.min(.9, m.position.distanceTo(this.last) / dt) : 0; this.v += (v - this.v) * Math.min(1, dt * 12); this.last.copy(m.position); this.g.step(this.legs, 0, m.position, m.quaternion, up, this.v, dt, this.s, 1); this.legs.flush(); }
}
let HIDE = []; export const setHide = l => HIDE = l.map(p => V(p[0], 0, p[1]));
export class Colony {                                 // the other roaches, who scatter when the light comes on
  constructor(scene, n, blocked) { this.b = blocked; LOD = .45; this.m = new THREE.InstancedMesh(bodyGeo(true), nshell, n); this.m.castShadow = false; this.m.frustumCulled = false; this.legs = new Legs(n, nshell); LOD = 1; scene.add(this.m, ...this.legs.parts); this.r = Array.from({ length: n }, (_, i) => ({ p: V(-1.2 + Math.random() * 2.6, 0, -.95 + Math.random() * .8), a: Math.random() * TAU, s: 0, t: Math.random() * 3, go: null, g: new Gait, k: .55 + Math.random() * .4 })); }
  step(dt, lit) {
    this.r.forEach((r, i) => {
      r.t -= dt; if (lit && !r.flee) { r.flee = 1; r.t = .05 + Math.random() * .35; r.go = null; } if (!lit && r.flee) { r.flee = 0; r.t = 5 + Math.random() * 9; r.go = null; }
      if (r.t < 0 && !r.go) { if (r.flee) r.go = HIDE.slice().sort((a, b) => a.distanceTo(r.p) - b.distanceTo(r.p))[0].clone().add(V(Math.random() * .1 - .05, 0, Math.random() * .06 - .03)); else { const q = V(-1.3 + Math.random() * 3, 0, -1.1 + Math.random() * 1); if (!this.b(q.x, q.z)) r.go = q; } }
      let v = 0; if (r.go) { T.subVectors(r.go, r.p); const d = T.length(), a = Math.atan2(T.x, T.z) + Math.sin(performance.now() * .004 + i * 7) * .35 * Math.min(1, d * 4); let e = ((a - r.a + Math.PI) % TAU + TAU) % TAU - Math.PI; r.a += e * Math.min(1, dt * 14); v = r.flee ? .95 : .2; if (d < .03) { r.go = null; r.t = r.flee ? 99 : .5 + Math.random() * 4; } }
      r.s += (v - r.s) * Math.min(1, dt * 14); r.p.x += Math.sin(r.a) * r.s * dt; r.p.z += Math.cos(r.a) * r.s * dt; const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r.a); mt.compose(T.copy(r.p).setY(1.1 * MM), q, S.setScalar(r.k)); this.m.setMatrixAt(i, mt); r.g.step(this.legs, i, r.p, q, V(0, 1, 0), r.s, dt, r.k, 1);
    }); this.m.instanceMatrix.needsUpdate = true; this.legs.flush();
  }
}
