// Voices and crashes are real recordings (credits in assets/sound/CREDITS.md); footsteps, clicks and hums are synthesised live.
import * as THREE from 'three';
export class Sound {
  constructor() { this.on = false; this.muted = false; this.vol = 1; this.idle = 0; this.mode = ''; this.last = {}; this.pack = Promise.all([fetch('assets/sound/voices.json').then(r => r.json()), fetch('assets/sound/voices.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))]).catch(() => null); }
  start() {
    this.unpack();
    if (this.on) { this.c.resume(); return; } const c = this.c = new (window.AudioContext || window.webkitAudioContext)(); this.on = true; const L = c.sampleRate; this.out = c.createGain(); this.out.gain.value = .9; const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; this.out.connect(cp).connect(c.destination);
    this.nz = c.createBuffer(1, L * 2, L); { const d = this.nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const ir = c.createBuffer(2, L * .9, L); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.5); } this.rv = c.createConvolver(); this.rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .22; this.rv.connect(rg).connect(this.out);
    const hum = (f, g, type = 'sine') => { const o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.value = f; v.gain.value = g; o.connect(v); o.start(); return [o, v]; }; this.fr = this.pan(new THREE.Vector3(-1.7, .3, -1.5), .5); for (const [f, g] of [[60, .1], [120, .05], [180, .018], [50.3, .05]]) hum(f, g)[1].connect(this.fr); 
    this.bz = c.createGain(); this.bz.gain.value = 0; for (const [f, g] of [[120, .02], [240, .012], [6100, .0015]]) hum(f, g, 'sawtooth')[1].connect(this.bz); const bf = c.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.value = 2400; this.bz.connect(bf).connect(this.pan(new THREE.Vector3(0, 2.4, -.36), 1));
    this.wing = c.createGain(); this.wing.gain.value = 0; const w = hum(58, .5, 'sawtooth'), wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = .6; w[1].connect(wf).connect(this.wing).connect(this.out);
    this.sk = c.createGain(); this.sk.gain.value = 0; this.skT = 0; this.hb = 0; this.tk = 0;
    this.dr = c.createGain(); this.dr.gain.value = 0; const df = c.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 300; for (const f of [55, 58.3, 82.6, 110.8]) hum(f, .11, 'sawtooth')[1].connect(df); df.connect(this.dr).connect(this.out);
  }
  pan(p, ref = .4) { const n = this.c.createPanner(); n.panningModel = 'HRTF'; n.refDistance = ref; n.rolloffFactor = 1.1; n.positionX.value = p.x; n.positionY.value = p.y; n.positionZ.value = p.z; n.connect(this.out); n.connect(this.rv); return n; }
  env(node, g, a, d, t = this.c.currentTime) { const v = this.c.createGain(); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0001, t + a + d); node.connect(v); return v; }
  noise(p, type, f, q, g, a, d, f2, dl = 0) { if (!this.on) return; const c = this.c, t = c.currentTime + dl, s = c.createBufferSource(); s.buffer = this.nz; const b = c.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + d); b.Q.value = q; s.connect(b); this.env(b, g, a, d, t).connect(p ? this.pan(p) : this.out); s.start(t, Math.random()); s.stop(t + a + d + .05); }
  tone(p, f, f2, g, a, d, type = 'sine', dl = 0) { if (!this.on) return; const c = this.c, t = c.currentTime + dl, o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + a + d); this.env(o, g, a, d, t).connect(p ? this.pan(p) : this.out); o.start(t); o.stop(t + a + d + .05); }
  step(p, g) { this.tone(p, 78, 34, 1.1 * g, .004, .2); this.noise(p, 'lowpass', 420, .5, .55 * g, .003, .11, 120); this.noise(p, 'bandpass', 2600, 2, .05 * g, .01, .09, 1500, .05); }
  stomp(p) { this.tone(p, 96, 26, 2.6, .002, .42); this.noise(p, 'lowpass', 1600, .5, 2, .001, .16, 160); this.noise(p, 'highpass', 3000, .5, .12, .02, .3); }
  slap(p) { this.noise(p, 'bandpass', 1500, .6, 2.4, .001, .09, 500); this.tone(p, 170, 60, 1.1, .001, .12); }
  whoosh(p, g) { this.noise(p, 'bandpass', 500, 1.4, .5 * g, .16, .22, 1500); }
  click2(p) { this.noise(p, 'highpass', 3000, 1, .9, .001, .015); this.noise(p, 'bandpass', 1700, 4, .7, .001, .03); }
  motor(p, g) { this.noise(p, 'bandpass', 520, 1.2, .3 * g, .05, .22); this.noise(p, 'bandpass', 2300, 3, .1 * g, .05, .22); this.tone(p, 176, 172, .12 * g, .05, .2, 'sawtooth'); }
  click() { const p = new THREE.Vector3(-2, 1.1, -.9); this.noise(p, 'highpass', 2200, 1, 1.1, .001, .02); this.noise(p, 'bandpass', 1200, 3, .8, .001, .03, 700, .035); }
  door() { const p = new THREE.Vector3(-2.1, 1, -.3); this.noise(p, 'bandpass', 900, 3, .8, .001, .05); for (let i = 0; i < 9; i++) this.tone(p, 240 + i * 22 + Math.random() * 60, 200 + i * 26, .07, .02, .09, 'sawtooth', .12 + i * .085); }
  shut() { const p = new THREE.Vector3(-2.1, 1, -.3); this.tone(p, 90, 40, 1.4, .002, .22); this.noise(p, 'lowpass', 900, .5, .9, .001, .1, 200); }
  water(g) { this.noise(null, 'lowpass', 500 + Math.random() * 500, .8, .16 * g, .12, .4, 300); this.noise(null, 'bandpass', 1400 + Math.random() * 1800, 4, .04 * g, .01, .12, 700, Math.random() * .2); }
  crunch() { for (let i = 0; i < 7; i++) this.noise(null, 'bandpass', 1400 + Math.random() * 3200, 2.5, .55, .001, .03, null, i * .017 + Math.random() * .01); this.noise(null, 'lowpass', 500, 1, .8, .002, .16, 90); }
  // cut the recordings out of one small file
  async unpack() {
    if (this.clips || this.busy) return; this.busy = 1; const p = await this.pack; if (!p) return; const [h, b] = p, pcm = new Int16Array(b), out = {};
    for (const k in h.clips) out[k] = h.clips[k].map(([o, n]) => { const u = this.c.createBuffer(1, n, h.rate), d = u.getChannelData(0); for (let i = 0; i < n; i++) d[i] = pcm[o + i] / 32768; return u; }); this.clips = out;
  }
  // play one take, never the same one twice in a row; returns how long it lasts
  clip(p, name, g = 1, ref = .9, rate = 1) {
    const L = this.on && this.clips?.[name]; if (!L) return 0; let i = Math.random() * L.length | 0; if (L.length > 1 && i === this.last[name]) i = (i + 1) % L.length; this.last[name] = i; const s = this.c.createBufferSource(), v = this.c.createGain(); s.buffer = L[i]; s.playbackRate.value = rate * (.97 + Math.random() * .06); v.gain.value = g; s.connect(v).connect(p ? this.pan(p, ref) : this.out); s.start(); (this.live ||= new Set).add(s); s.onended = () => this.live.delete(s); return L[i].duration / s.playbackRate.value;
  }
  hush() { for (const s of this.live || []) try { s.stop(); } catch { } }
  // the giant's voice
  voice(p, kind, f = false) { const n = ['gulp', 'burp'].includes(kind) ? kind : kind + (f ? '_f' : '_m'), g = { scream: 1.5, rage: 1.25, ouch: 1.3, gulp: .55, gasp: .8, groan: .9, snore: .75 }[kind] || 1; return this.clip(p, n, g, 1.1); }
  scrape(p) { this.noise(p, 'bandpass', 700 + Math.random() * 500, 1.6, .5, .01, .07, 400); }
  scratch(p) { for (let i = 0; i < 6; i++) this.noise(p, 'bandpass', 2300 + Math.random() * 900, 3, .8, .004, .05, 1500, i * .085 + Math.random() * .02); }
  chalk(p) { this.noise(p, 'bandpass', 3600, 6, .35, .01, .12, 2800); this.tone(p, 2100, 2500, .03, .01, .1, 'triangle'); }
  pop(p) { this.tone(p, 300, 70, .9, .002, .12); this.noise(p, 'lowpass', 1800, .6, 1, .002, .14, 200); }
  // a short loud riff from the boombox
  riff(p) { const B = [55, 55, 82.4, 55, 65.4, 55, 98, 73.4]; for (let i = 0; i < 16; i++) { const t = i * .15; this.tone(p, B[i % 8], B[i % 8] * .995, 1.3, .004, .13, 'sawtooth', t); if (i % 4 === 0) this.tone(p, 130, 38, 3, .002, .16, 'sine', t); if (i % 4 === 2) this.noise(p, 'bandpass', 1900, .7, 2, .002, .12, 900, t); this.noise(p, 'highpass', 7500, 1, .5, .001, .03, null, t); if (i % 2 === 0) for (const k of [4, 6, 8]) this.tone(p, B[i % 8] * k, B[i % 8] * k, .22, .004, .2, 'square', t); } }
  plop(p) { this.tone(p, 380, 900, .5, .004, .07); this.tone(p, 220, 120, .3, .004, .12, 'sine', .06); this.noise(p, 'bandpass', 1500, 2, .25, .005, .1, 600); }
  spark(p, big) { for (let i = 0; i < (big ? 14 : 3); i++) this.noise(p, 'highpass', 3500 + Math.random() * 3000, 2, big ? 1 : .35, .001, .02 + Math.random() * .03, null, i * .03 * Math.random()); if (big) this.tone(p, 60, 48, 1.4, .002, .4, 'sawtooth'); }
  fallDown(p) { this.tone(p, 70, 24, 3, .002, .6); this.noise(p, 'lowpass', 900, .5, 2.4, .002, .3, 90); this.noise(p, 'bandpass', 420, 1, 1.1, .01, .22, 180, .09); }
  pick() { this.noise(null, 'bandpass', 3400, 5, .22, .001, .03); this.noise(null, 'bandpass', 2500, 5, .2, .001, .035, null, .05); }
  drop() { this.noise(null, 'bandpass', 1700, 3, .3, .001, .05); [523, 659, 784].forEach((f, i) => this.tone(null, f, f, .05, .01, .3, 'triangle', i * .07)); }
  sting() { for (const f of [92, 138, 195, 277]) this.tone(null, f, f * .93, .16, .01, 1.1, 'sawtooth'); this.noise(null, 'highpass', 4000, 1, .1, .002, .5); }
  chirp() { for (let i = 0; i < 4; i++) this.noise(null, 'bandpass', 5200, 9, .1, .004, .025, null, i * .045); }
  // outside play the room stays audible for 10 seconds, then fades to silence until something happens
  frame(dt, o) {
    if (!this.on) return; if (o.mode !== this.mode) { this.mode = o.mode; this.idle = 0; if (this.c.state === 'suspended' && !document.hidden) this.c.resume(); } this.idle = o.mode === 'play' ? 0 : this.idle + dt;
    this.vol = this.idle > 10 ? Math.max(0, this.vol - dt / 1.5) : Math.min(1, this.vol + dt * 4); this.out.gain.value = this.muted ? 0 : .9 * this.vol * this.vol; if (this.vol === 0 && this.c.state === 'running') this.c.suspend(); if (this.c.state !== 'running') return;
    if (o.mode !== 'play') { o.chase = o.meter = o.speed = 0; o.glide = false; } const c = this.c, l = c.listener, k = o.cam, f = o.dir, u = o.up; if (l.positionX) { l.positionX.value = k.x; l.positionY.value = k.y; l.positionZ.value = k.z; l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; l.upX.value = u.x; l.upY.value = u.y; l.upZ.value = u.z; }
    this.bz.gain.value = o.lamp; this.wing.gain.value += ((o.glide ? .22 : 0) - this.wing.gain.value) * .3; this.dr.gain.value += (o.chase * .16 + o.meter * .05 - this.dr.gain.value) * Math.min(1, dt * 3);
    this.skT -= dt * (6 + o.speed * 62); if (o.speed > .02 && this.skT < 0) { this.skT = 1; this.noise(null, 'bandpass', 3600 + Math.random() * 3000, 4, .035 + o.speed * .05, .001, .012); }
    this.tk -= dt; if (this.tk < 0) { this.tk += 1; this.tkk = !this.tkk; this.noise(new THREE.Vector3(-.2, 1.85, 1.78), 'bandpass', this.tkk ? 2900 : 2300, 7, .22, .001, .02); }
    if (o.meter > .25) { this.hb -= dt * (1.1 + o.meter * 1.5); if (this.hb < 0) { this.hb = 1; this.tone(null, 62, 38, .45 * o.meter, .005, .13); this.tone(null, 54, 34, .32 * o.meter, .005, .13, 'sine', .15); } }
  }
}
