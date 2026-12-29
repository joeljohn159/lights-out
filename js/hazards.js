// Extra dangers and goals: robot vacuum, mousetraps, bug spray, starvation, "the floor is lava", touching shoes, staying close.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = THREE.MathUtils.clamp, HOME = V(2.1, 0, 1.2);
export class Hazards {
  constructor(o) {                                    // o: everything the game shares with us
    Object.assign(this, o); const P = (c, r, m = 0) => this.patch(new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), 'dyn', this.dvis);
    this.m = { wood: P('#b98d56', .75), wire: P('#a8abb0', .28, 1), body: P('#24272b', .3), ring: P('#8d9299', .25, .9), rub: P('#0c0d0f', .8), cheese: P('#e0b23c', .5), led: new THREE.MeshBasicMaterial({ color: '#4dff9a' }) };
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); this.fog = new THREE.CanvasTexture(c); this.clear();
  }
  clear() { this.snaps = []; this.clouds = []; this.bot = null; }
  free(r, far, others = []) { for (let k = 0; k < 400; k++) { const x = -1.35 + Math.random() * 3.1, z = -1.1 + Math.random() * 2.3; if (!this.blocked(x, z, r) && Math.hypot(x - 2, z - 1.2) > far && others.every(o => Math.hypot(o.x - x, o.z - z) > .3)) { const y = this.flat(x, z, r * .9); if (y >= 0) return { x, z, y }; } } return null; }
  floor(x, z) { const h = this.world.ray(V(x, .3, z), V(0, -1, 0), .4); return h ? h.point.y : 0; }
  flat(x, z, r) { const a = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * .7, r * .7], [-r * .7, -r * .7]].map(([i, j]) => this.floor(x + i, z + j)), y = Math.max(...a); return y - Math.min(...a) < .003 && y < .02 ? y : -1; }   // bare, level floor only
  tube(p, r = .0011) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(a => V(...a)), false, 'catmullrom', .1), 40, r, 6); }
  setup(m) {
    this.clear(); const G = this.G, T = this.m, mesh = (g, t) => { const o = new THREE.Mesh(g, t); o.castShadow = o.receiveShadow = true; return o; }; Object.assign(G, { hi: 0, gasK: 0, shoeT: 0, left: m.clock || 0 });
    for (let i = 0; i < (m.snaps || 0); i++) {
      const p = this.free(.07, .4, [...this.snaps, ...G.traps]); if (!p) break; const g = this.add(new THREE.Group), base = mesh(new THREE.BoxGeometry(.055, .007, .11), T.wood); base.position.y = .0035; const bar = new THREE.Group; bar.position.y = .0085; const loop = mesh(this.tube([[-.022, 0, 0], [-.022, 0, .025], [-.021, 0, .046], [0, 0, .048], [.021, 0, .046], [.022, 0, .025], [.022, 0, 0]]), T.wire); bar.add(loop); bar.rotation.x = Math.PI; const co = mesh(this.tube(Array.from({ length: 60 }, (_, i) => [-.02 + i / 59 * .04, .0085 + .0032 * Math.sin(i * 1.2), .0032 * Math.cos(i * 1.2)]), .0007), T.wire), ch = mesh(new THREE.BoxGeometry(.012, .008, .012), T.cheese), pl = mesh(new THREE.BoxGeometry(.018, .0012, .022), T.ring); ch.position.set(0, .013, .03); pl.position.set(0, .0085, .03); g.add(base, bar, co, ch, pl); const a = Math.random() * 6.28; g.position.set(p.x, p.y + .0002, p.z); g.rotation.y = a; this.snaps.push({ ...p, a, st: 0, t: 0, bar });
    }
    for (let i = 0; i < (m.gas || 0); i++) { const p = this.free(.05, 1.1, this.clouds) || { x: 0, z: 0 }, s = Array.from({ length: 16 }, () => { const q = this.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: this.fog, color: '#b9c7a2', transparent: true, depthWrite: false, opacity: 0 }))); q.o = V((Math.random() - .5) * .62, .12 + Math.random() * .1, (Math.random() - .5) * .62); q.k = Math.random() * 6; return q; }); this.clouds.push({ ...p, a: Math.random() * 6.28, r: .36, s }); }
    if (m.robot) {
      const g = this.add(new THREE.Group), b = mesh(new THREE.LatheGeometry([[0, .012], [.15, .012], [.163, .02], [.165, .055], [.158, .072], [.14, .078], [0, .079]].map(p => new THREE.Vector2(...p)), 56), T.body), r = mesh(new THREE.TorusGeometry(.1, .004, 10, 48), T.ring), bt = mesh(new THREE.CylinderGeometry(.022, .022, .006, 28), T.ring), led = new THREE.Mesh(new THREE.TorusGeometry(.028, .002, 8, 32), T.led), bu = mesh(new THREE.TorusGeometry(.163, .009, 8, 40, Math.PI), T.rub), tw = mesh(new THREE.CylinderGeometry(.03, .032, .016, 28), T.body); r.rotation.x = led.rotation.x = Math.PI / 2; r.position.y = .079; bt.position.set(0, .081, .06); led.position.set(0, .082, .06); tw.position.set(0, .086, -.04); bu.rotation.x = Math.PI / 2; bu.position.y = .038; g.add(b, r, bt, led, bu, tw); this.brush = mesh(new THREE.BoxGeometry(.11, .003, .006), T.rub); this.brush.position.set(.11, .006, .11); g.add(this.brush);
      const p = this.free(.2, 1.2) || { x: 0, z: 0 }; g.position.set(p.x, 0, p.z); this.bot = { g, a: Math.random() * 6.28, turn: 0, n: 0, v: 0 };
    }
  }
  step(dt, m) {
    const { G, roach, human, ev, say, hud, au, end } = this, p = roach.pos, alive = !roach.dead, home = this.atHome();
    // starvation: every delivery buys time
    if (m.clock) { const w = Math.ceil(G.left); G.left -= dt; if (Math.ceil(G.left) !== w) { hud(); if (w === 11) say('Starving. Bring something home!', 2); if (w <= 11) au.pick(); } if (G.left <= 0) return end(false, 'You starved. Every piece you bring home buys more time.'); }
    // the floor is lava
    if (m.high && !G.touched) { if (p.y > .25) { if (!G.hi) { G.hi = 1; say('Good. From now on, don’t touch the floor.', 3); hud(); } } else if (G.hi && p.y < .03 && alive) { G.hi = 0; for (const s of G.spots) s.ok = 0; say('You touched the floor. Climb up and start again.', 3); au.sting(); hud(); } }
    // touch their shoe
    if (m.shoe && !G.touched && (G.shoeT -= dt) < 0 && alive && human.root.visible) for (const f of human.foot) if (Math.hypot(f.p.x - p.x, f.p.z - p.z) < .13 && p.y < .16 + f.h) { G.shoeT = 2.2; G.prog++; au.drop(); say(G.prog >= m.shoe ? 'Done. Now get home.' : `${G.prog} of ${m.shoe}. Back off, then go again.`, 2); if (G.prog >= m.shoe) G.touched = 1; hud(); break; }
    // stay close to them
    if (m.brave && !G.touched && alive && human.root.visible && human.foot.some(f => Math.hypot(f.p.x - p.x, f.p.z - p.z) < .5)) { const w = Math.floor(G.fed); G.fed += dt; if (Math.floor(G.fed) !== w) { hud(); au.pick(); } if (G.fed >= m.brave) { G.touched = 1; au.drop(); say('Nerves of steel. Now get home.'); hud(); } }
    for (const s of this.snaps) {
      if (s.st === 0) { const x = p.x - s.x, z = p.z - s.z, c = Math.cos(s.a), n = Math.sin(s.a), lx = x * c - z * n, lz = x * n + z * c; if (alive && !roach.air && p.y - s.y < .035 && Math.abs(lx) < .034 && Math.abs(lz) < .062) { s.st = 1; s.t = .34; au.click2?.(V(s.x, .01, s.z)); say('Click…', .6); } }
      else if (s.st === 1) { s.t -= dt; if (s.t <= 0) { s.st = 2; s.t = 0; au.slap(V(s.x, .01, s.z)); ev('shake', .7); const x = p.x - s.x, z = p.z - s.z, c = Math.cos(s.a), n = Math.sin(s.a); if (alive && !home && p.y - s.y < .045 && Math.abs(x * c - z * n) < .034 && Math.abs(x * n + z * c) < .064) ev('squash', roach); else if (alive && Math.hypot(x, z) < .3) ev('near', V(s.x, 0, s.z), roach); } }
      else { s.t = Math.min(1, s.t + dt * 16); s.bar.rotation.x = Math.PI * (1 - s.t); }
    }
    if (this.clouds.length) {
      let inn = 0; for (const c of this.clouds) { c.a += Math.sin(G.t * .4 + c.r * 9 + c.x) * dt * .8; const nx = c.x + Math.sin(c.a) * .075 * dt, nz = c.z + Math.cos(c.a) * .075 * dt; if (Math.abs(nx) > 1.6 || Math.abs(nz) > 1.35 || Math.hypot(nx - 2, nz - 1.2) < .75) c.a += 2.4 * dt + .05; else { c.x = nx; c.z = nz; } if (Math.hypot(p.x - c.x, p.z - c.z) < c.r && p.y < .3) inn = 1; for (const q of c.s) { q.position.set(c.x + q.o.x + Math.sin(G.t * .5 + q.k) * .05, q.o.y + Math.sin(G.t * .7 + q.k * 2) * .012, c.z + q.o.z + Math.cos(G.t * .45 + q.k) * .05); q.scale.setScalar(.27 + .03 * Math.sin(G.t + q.k)); const d = q.position.distanceTo(this.cam.position); q.material.opacity = .13 * cl((d - .06) / .25, .12, 1); q.material.color.setScalar(human.lamp > .5 ? .62 : .16).multiply(this.tint ||= new THREE.Color('#cfe0b0')); } }
      const w = G.gasK; G.gasK = cl(G.gasK + (inn && alive && !home ? dt * .42 : -dt * .3), 0, 1); if (inn && w < .15 && G.gasK >= .15) { say('Bug spray! Hold your breath and get out.', 2); au.sting(); } if (G.gasK >= 1 && alive) { G.gasK = 0; ev('squash', roach); say('Too much spray.', 2); }
    }
    if (this.bot) this.robot(dt, p, alive, home);
  }
  robot(dt, p, alive, home) {
    const b = this.bot, g = b.g.position, { ev, au, G, human, food } = this, ah = (d, a = b.a) => { const x = g.x + Math.sin(a) * d, z = g.z + Math.cos(a) * d; return this.blocked(x, z, .165) || Math.hypot(x - HOME.x, z - HOME.z) < .42 || human.root.visible && Math.hypot(x - human.pos.x, z - human.pos.z) < .38; };
    if (b.turn) { const s = Math.min(Math.abs(b.turn), dt * 1.9) * Math.sign(b.turn); b.a += s; b.turn -= s; if (Math.abs(b.turn) < 1e-4) { b.turn = 0; if (ah(.06)) b.turn = (Math.random() < .5 ? -1 : 1) * (.7 + Math.random() * 1.6); } b.v = 0; }
    else { b.v = Math.min(.3, b.v + dt * .5); if (ah(b.v * dt + .02)) { b.turn = (Math.random() < .5 ? -1 : 1) * (.8 + Math.random() * 1.7); if (Math.hypot(g.x - p.x, g.z - p.z) < 1) au.click2?.(g); } else { g.x += Math.sin(b.a) * b.v * dt; g.z += Math.cos(b.a) * b.v * dt; } }
    b.g.rotation.y = b.a; { const f = this.floor(g.x, g.z); g.y += ((f < .04 ? f : 0) - g.y) * Math.min(1, dt * 8); } this.brush.rotation.y -= dt * 14; if ((b.n -= dt) < 0) { b.n = .16; const d = g.distanceTo(p); if (d < 2.6) au.motor?.(g, cl(1.1 - d * .4, .08, 1)); }
    const d = Math.hypot(p.x - g.x, p.z - g.z); if (alive && !home && d < .17 && p.y - g.y < .075) { ev('squash', this.roach); if (this.roach.dead) this.say('Vacuumed up.', 2); } else if (alive && d < .5 && !b.w) { b.w = 1; this.say('Robot vacuum! It can’t climb, and it can’t reach under furniture.', 3); }
    let left = 0; for (const f of food) if (!f.gone && !f.held) left++; if (left > G.need - G.prog + 6) for (const f of food) if (!f.gone && !f.held && f.val === 1 && f !== G.carry && f.m.position.y < .03 && Math.hypot(f.m.position.x - g.x, f.m.position.z - g.z) < .14) { f.gone = 1; f.m.visible = false; au.pick(); break; }
  }
  goal(m) { const G = this.G; return m.shoe ? (G.touched ? 'Now get home' : `Shoe touched ${G.prog} / ${m.shoe}`) : m.brave ? (G.touched ? 'Now get home' : `Close to their feet ${Math.floor(G.fed)} / ${m.brave} s`) : m.high && !G.touched ? (G.hi ? 'Off the floor. ' : 'Climb first. ') : ''; }
}
