// Real motion capture: loads the clips, blends them, and writes the result onto a skeleton.
import * as THREE from 'three';
const ss = THREE.MathUtils.smoothstep, WALK = ['walk_slow_01', 'walk_neutral', 'walk_fast_01', 'run_slow_01'];
export class Motion {
  constructor(buf) {
    const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n; this.fps = h.fps; this.bones = h.bones; this.clips = {}; const B = h.bones.length;
    for (const k in h.clips) { const c = h.clips[k]; this.clips[k] = { n: c.n, speed: c.speed, fps: c.fps || h.fps, once: c.once, hit: c.hit, air: c.air, end: c.end, q: new Int16Array(buf, o + c.at, c.n * B * 4), p: new Float32Array(buf, o + c.at + c.n * B * 8, c.n * 3), f: new Uint8Array(buf, o + c.at + c.n * (B * 8 + 12), c.n * 2), off: 0 }; }
    for (const k of WALK) { const c = this.clips[k]; let b = 0; for (let i = 0; i < c.n; i++) if (c.f[i * 2] && !c.f[((i + c.n - 1) % c.n) * 2]) b = i; c.off = b; }   // line the walks up on the left heel
    this.stand = this.clips.idle_breathe_01.p[1];
  }
}
export class Mixer {
  constructor(m) { this.m = m; this.B = m.bones.length; this.Q = new Float32Array(this.B * 4); this.P = [0, 1, 0]; this.F = [1, 1]; this.idle = []; this.phase = 0; this.mw = 0; this.play('idle_breathe_01', 0); }
  play(name, fade = .45) { const t = this.idle[this.idle.length - 1]; if (t && t.name === name) return; let q = this.idle.find(x => x.name === name); if (q) { this.idle.splice(this.idle.indexOf(q), 1); } else q = { name, t: 0, w: 0 }; q.fade = fade; this.idle.push(q); if (!fade) { this.idle = [q]; q.w = 1; } }
  // The body's own place has moved to (x, z, turned by a) in its old frame: keep what is already playing where it was.
  rebase(x, z, a) { const c = Math.cos(a), s = Math.sin(a); for (const q of this.idle) { const o = q.at || [0, 0, 0], X = o[0] - x, Z = o[1] - z; q.at = [X * c - Z * s, X * s + Z * c, o[2] - a]; } }
  top() { return this.idle[this.idle.length - 1]; }
  add(name, fr, w, first, at) {
    const c = this.m.clips[name], n = c.n, i = Math.floor(fr) % n, j = c.once ? Math.min(i + 1, n - 1) : (i + 1) % n, k = fr - Math.floor(fr), B = this.B * 4, Q = this.Q, q = c.q, a = i * B, b = j * B;
    const ha = at ? Math.sin(at[2] / 2) : 0, hc = at ? Math.cos(at[2] / 2) : 1;
    for (let e = 0; e < B; e += 4) { const s0 = q[a + e] * q[b + e] + q[a + e + 1] * q[b + e + 1] + q[a + e + 2] * q[b + e + 2] + q[a + e + 3] * q[b + e + 3] < 0 ? -k : k, x0 = q[a + e] * (1 - k) + q[b + e] * s0, y0 = q[a + e + 1] * (1 - k) + q[b + e + 1] * s0, z0 = q[a + e + 2] * (1 - k) + q[b + e + 2] * s0, v0 = q[a + e + 3] * (1 - k) + q[b + e + 3] * s0, r = at && !e, x = r ? hc * x0 + ha * z0 : x0, y = r ? hc * y0 + ha * v0 : y0, z = r ? hc * z0 - ha * x0 : z0, v = r ? hc * v0 - ha * y0 : v0; let W = w / 32767; if (!first && x * Q[e] + y * Q[e + 1] + z * Q[e + 2] + v * Q[e + 3] < 0) W = -W; Q[e] += x * W; Q[e + 1] += y * W; Q[e + 2] += z * W; Q[e + 3] += v * W; }
    let px = c.p[i * 3] * (1 - k) + c.p[j * 3] * k, pz = c.p[i * 3 + 2] * (1 - k) + c.p[j * 3 + 2] * k; if (at) { const C = Math.cos(at[2]), S = Math.sin(at[2]), X = px * C + pz * S + at[0]; pz = pz * C - px * S + at[1]; px = X; } this.P[0] += px * w; this.P[1] += (c.p[i * 3 + 1] * (1 - k) + c.p[j * 3 + 1] * k) * w; this.P[2] += pz * w; this.F[0] += (c.f[i * 2] * (1 - k) + c.f[j * 2] * k) * w; this.F[1] += (c.f[i * 2 + 1] * (1 - k) + c.f[j * 2 + 1] * k) * w;
  }
  step(dt, v, gait) {                                       // v: how fast the body really moves, so the stride always matches the ground
    const C = this.m.clips, want = ss(v, .06, .42); this.mw += (want - this.mw) * Math.min(1, dt * 7); if (this.mw < .004) { this.mw = 0; this.phase = 0; }
    this.Q.fill(0); this.P[0] = this.P[1] = this.P[2] = 0; this.F[0] = this.F[1] = 0; let first = true, left = 1;
    if (this.mw > 0) { let i = 0; while (i < WALK.length - 2 && v > C[WALK[i + 1]].speed) i++; const a = C[gait || WALK[i]], b = C[gait || WALK[i + 1]], k = gait ? 0 : THREE.MathUtils.clamp((v - a.speed) / (b.speed - a.speed), 0, 1), stride = a.speed * a.n * (1 - k) + b.speed * b.n * k; this.phase = (this.phase + Math.max(v, .28) * this.m.fps * dt / stride * 1) % 1; for (const [c, nm, w] of [[a, gait || WALK[i], 1 - k], [b, WALK[i + 1], k]]) if (w > 0) { this.add(nm, (this.phase * c.n + c.off) % c.n, w * this.mw, first); first = false; } left = 1 - this.mw; }
    const L = this.idle, top = L[L.length - 1]; let sum = 0; for (const q of L) { q.t += dt * (q.rate ?? 1); q.w += q === top ? dt / (q.fade || .01) : -dt / (top.fade || .01); q.w = Math.min(1, Math.max(0, q.w)); } this.idle = L.filter(q => q === top || q.w > 0); for (const q of this.idle) sum += (q.s = ss(q.w, 0, 1) + 1e-5);
    if (left > 0) for (const q of this.idle) { const c = C[q.name], fr = q.t * c.fps; this.add(q.name, c.once ? Math.min(fr, c.n - 1) : fr % c.n, left * q.s / sum, first, q.at); first = false; }
    const Q = this.Q; for (let e = 0; e < Q.length; e += 4) { const l = 1 / Math.hypot(Q[e], Q[e + 1], Q[e + 2], Q[e + 3]); Q[e] *= l; Q[e + 1] *= l; Q[e + 2] *= l; Q[e + 3] *= l; }
  }
}
