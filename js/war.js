// Revenge missions. Each room lists its plots ("jobs") in rooms.js; a mission picks some of them. Every hit adds fear; enough fear and they run.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = THREE.MathUtils.clamp, UP = V(0, 1, 0), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), pick = a => a[Math.random() * a.length | 0];
const SAY = {
  sick: ['It is working…', 'Down the hatch.'], slip: ['And down they go!', 'Timber!'], snap: ['Right on the toes!', 'Snap!'], scare: ['BOO.', 'They screamed first.'], itch: ['Scratch, scratch, scratch.', 'It is everywhere.'], sneeze: ['Bless you.', 'Achoo!'], shock: ['Zzzap!', 'What a hairstyle.'],
  bonk: ['Bonk!', 'Bullseye!'], toe: ['Right on the toes!', 'That will bruise.'], stuck: ['Stuck like a fly.', 'Those shoes are going nowhere.'], sting: ['Right in the seat!', 'Sharp!'], hot: ['Too hot to handle.', 'Their mouth is on fire!'], spit: ['Not what they ordered.', 'Pfffft!'], rage: ['They are losing it.', 'Priceless.'], deaf: ['LOUDER!', 'My ears! says the giant.'],
  spook: ['They heard that.', 'They are not alone.'], stink: ['Who did that?!', 'What a smell!'], sleep: ['Sweet dreams.', 'Out cold.'], wake: ['Good morning!', 'Surprise!'], faint: ['And they are gone.', 'That was too much.'], swarm: ['We are many.', 'Everybody, climb!']
}, LONG = { sick: 6, slip: 5, stink: 4.4, itch: 4.2, sneeze: 4.2, shock: 3.6, hot: 4.4, spit: 4, rage: 3.7, sting: 3, faint: 6.6, sleep: 4.8, wake: 4.6, swarm: 3.6, bonk: 3.2 };
// how things on the floor behave: r is how close a foot must come, step means the foot has to come down on it
const FLOOR = { butter: { hit: 'slip', c: '#e6c04a', on: 'Butter on the floor.' }, trap: { hit: 'snap', on: 'Trap set.' }, lego: { hit: 'snap', step: 1, r: .1, on: 'A brick, right in the way.' }, glue: { hit: 'stuck', c: '#e9e2c4', R: .1, step: 1, r: .12, on: 'A puddle of glue.' }, stink: { hit: 'stink', step: 1, r: .11, on: 'One stink bomb, ready to pop.' }, wet: { hit: 'slip', r: .17 }, foam: { hit: 'slip', r: .18 } };
export class War {
  constructor(o) { Object.assign(this, o); this.on = false; this.jobs = []; }
  // nothing works through a table, a cloth or a wall: there must be a clear line between the two points
  clear(a, b) { const d = V().subVectors(b, a), l = d.length(); return l < .004 || !this.world.ray(a, d, l - .003, true); }
  // can the roach get at something lying at p? A crease in the cloth or a rough patch between them does not count, so it may also look over the top
  reach(p) { const r = this.roach, a = this.from(); if (this.clear(a, p)) return true; const b = a.clone().addScaledVector(r.n, .02), q = p.clone().add(V(0, .018, 0)); return this.clear(a, b) && this.clear(b, q) && this.clear(q, p); }
  from() { const r = this.roach; return r.c ? r.c.clone() : r.pos.clone().addScaledVector(r.n, .008); }
  setup(m) {
    const G = this.G, cur = this.cur(), D = cur.def.war || { jobs: {} }, h = this.human; this.on = !!m.war; this.scT = 0; this.spots = []; this.traps = []; this.items = []; this.sinks = []; this.watch = null; this.won = 0; this.jobs = []; this.dim = null; this.mk = []; this.hm = null; h.lure = m.war ? (p, max) => this.lure(p, max) : null; h.burst = (k, p, y) => this.burst(k, p, y); h.onHit = p => this.impact(p); h.wail = null; G.fear = 0; this.drops ||= this.makeDrops(); for (const d of this.drops.d) d.life = 0; this.add(this.drops.m); for (const s of this.drops.s) { s.life = 0; s.material.opacity = 0; this.add(s); }
    for (const k in cur.extra) { const L = cur.extra[k].userData.liquid; if (L) L.color.copy(L.userData.c0 ||= L.color.clone()); } if (!this.on) return; const W = m.war; G.need = W.need;
    for (const name of W.jobs) { const j = { name, ...D.jobs[name], hits: 0, ready: 0 }; this.jobs.push(j); for (const [kind, spots] of Object.entries(j.items || {})) for (const [x, z, y = .3] of spots) this.loose(kind, x, z, y, j); this['new_' + j.t]?.(j); }
  }
  mark(p, c = '#ff6a5a') { const s = this.marker(c); s.position.copy(p); s.visible = false; (this.mk ||= []).push(s); return this.add(s); }
  marks() { return this.mk || []; }
  loose(kind, x, z, y, job) { const L = this.props.loose[kind], g = this.add(L.make()), h = this.world.ray(V(x, y, z), V(0, -1, 0), 2), mk = this.marker('#ffcf5a'); g.position.copy(h.point); g.rotation.y = Math.random() * 6; this.add(mk); const f = { m: g, r: L.r, far: L.far, val: 3, key: kind, kind, job, flat: L.flat, y: L.y, s: mk, home: [x, z, y] }; this.food.push(f); this.items.push(f); return f; }
  target(j, k) { const e = this.cur().extra[k.e], p = k.p ? V(...k.p) : e.position.clone().add(V(...(k.o || [0, .05, 0]))); return { e, p, r: k.r || .1, lo: k.lo ?? -.06, hi: k.hi ?? .13, n: 0, ok: false, s: this.mark(p.clone().add(V(0, .03, 0))) }; }
  finish(j) { const W = this.M().war; return W.any ? j.hits > 0 : this.G.fear >= this.G.need; }
  // ---- plot: put something into something, then let them use it
  new_put(j) { j.to = j.into.map(k => this.target(j, k)); j.loads = 0; }
  do_put(j, dt) {
    const G = this.G, r = this.roach, f = G.carry; if (j.ready || this.finish(j)) { for (const T of j.to) T.s.visible = false; return; } const c = this.from();
    for (const T of j.to) { T.s.visible = !T.ok && !!f && f.job === j; if (T.ok || r.dead || !f || f.job !== j) continue; if (flat(r.pos, T.p) > T.r || r.pos.y < T.p.y + T.lo || r.pos.y > T.p.y + T.hi || !this.reach(T.p)) continue;
      G.carry = null; f.gone = f.held = 1; const n = ++T.n; this.sinks.push({ m: f.m, t: 0, a: f.m.position.clone(), b: T.p.clone().add(V(...(j.rest || [0, -.02, 0]))), keep: j.keep, col: j.tint && T.e?.userData.liquid, tint: new THREE.Color(j.tint || '#fff') }); f.m.visible = true; (j.snd ? this.au[j.snd] : this.au.plop).call(this.au, T.p); j.loads++; if (n >= (j.n || 1)) T.ok = true;
      const left = j.to.reduce((a, q) => a + Math.max(0, (j.n || 1) - q.n), 0); if (left) this.say(`${left} more to go.`, 2.4); else this.arm(j); this.hud(); break; }
  }
  arm(j) { j.ready = 1; if (j.foam) { for (const [x, z] of j.foam) { const g = this.add(this.props.foam()); g.position.set(x, .0006, z); g.scale.setScalar(.01); this.spots.push({ m: g, p: g.position, j, kind: 'foam', grow: 0 }); } this.au.splash?.(j.to[0].p); } if (j.use) this.queue(j); this.say(j.done || 'Done. Now hide and watch.', 4.5); }
  queue(j) { const h = this.human, u = j.use, [x, z, yaw] = u.at; h.meals.push({ x, z, yaw, job: j, act: u.act, T: u.T, drink: u.drink, flat: u.flat, prop: u.prop && this.cur().extra[u.prop], start: () => this.begin(j) }); if (h.st === 'away') h.t = Math.min(h.t, 6); }
  begin(j) { if (j.name === 'sock') { this.cur().extra.whites.userData.liquid.color.set('#e2557f'); } if (j.snd2) this.au.clip(this.human.eye, j.snd2, .8); if (j.onuse) this.say(j.onuse, 2.2); }
  used(j) { j.ready = 0; if (j.to) for (const T of j.to) { T.ok = false; T.n = 0; const L = T.e?.userData.liquid; if (L && !j.stay) L.color.copy(L.userData.c0); } if (j.t === 'chew') j.at.forEach((_, i) => j.cut[i] = j.need); if (j.t === 'write') j.over = 1; if (j.hit === 'shock') this.zapAt = j.zap ? V(...j.zap) : null; this.hit(j, j.hit, { from: this.zapAt }); this.zapAt = null; if (j.hit === 'sleep' && this.human.hurt) { j.nap = 1; this.human.hurt.T = 24; } }
  // ---- plot: leave something on the floor for a foot
  drop(f) {
    const r = this.roach, K = FLOOR[f.kind], floor = r.n.y > .9 && r.pos.y < .03 && !r.air; if (!K) return; if (!floor) return this.say('That only works on the floor.', 2); const p = r.pos, tip = ' Now make them walk over it: press E to call them.';
    if (f.kind === 'trap') { f.held = 1; f.m.position.set(p.x + r.f.x * .06, p.y, p.z + r.f.z * .06); f.m.rotation.set(0, Math.atan2(r.f.x, r.f.z), 0); this.traps.push({ m: f.m, p: f.m.position, st: 0, t: 0, j: f.job }); f.s.visible = false; f.gone = 1; this.au.click2(p); return this.say(K.on + tip, 4); }
    f.gone = 1; f.held = 1; f.s.visible = false; const s = { p: p.clone(), j: f.job, kind: f.kind }; if (K.c) { s.m = this.add(this.props.smear(K.c, K.R, .06)); s.m.position.copy(p).y += .0006; s.m.rotation.y = Math.random() * 6; if (f.kind === 'butter') f.m.visible = false; else { f.m.position.set(p.x, p.y + .001, p.z); f.m.rotation.set(0, Math.random() * 6, 0); s.x = f.m; } } else { f.m.position.set(p.x, p.y + .0008, p.z); f.m.rotation.set(0, Math.random() * 6, 0); s.m = f.m; } this.spots.push(s); this.au.pick(); this.say(K.on + tip, 4);
  }
  feet(dt) {
    const h = this.human, go = h.root.visible && !h.hurt && !h.run && !h.grace && h.pos.x > -1.8; for (const s of this.spots) if (s.grow !== undefined && s.grow < 1) { s.grow = Math.min(1, s.grow + dt * .6); s.m.scale.set(s.grow, Math.min(1, s.grow * 1.2), s.grow); }
    if (go) for (const s of this.spots) { const K = FLOOR[s.kind], r = K.r || .15; if (s.grow < 1 || !(K.step ? h.foot.some(f => f.h < .05 && Math.hypot(f.p.x + Math.sin(f.y) * .09 - s.p.x, f.p.z + Math.cos(f.y) * .09 - s.p.z) < r) : h.vel.length() > .22 && (flat(h.pos, s.p) < r || h.foot.some(f => f.h < .05 && flat(f.p, s.p) < r - .04)))) continue;
      this.spots = this.spots.filter(q => q !== s); if (s.kind === 'stink') { s.m.visible = false; this.au.pop(s.p); this.au.clip(s.p, 'glass', .5); this.burst('stink', s.p.clone(), 0); } if (s.kind === 'wet' || s.kind === 'foam') this.burst('splash', s.p.clone(), h.yaw); this.hit(s.j, K.hit); if (K.hit === 'stuck') { const f = h.foot[0].p, g = h.foot[1].p; s.m.position.set((f.x + g.x) / 2, .0008, (f.z + g.z) / 2); s.m.scale.set(1.5, 1, 1.5); } break; }
    for (const t of this.traps) { if (!t.st && go && !h.hurt && h.foot.some(f => { const x = f.p.x + Math.sin(f.y) * .1 - t.p.x, z = f.p.z + Math.cos(f.y) * .1 - t.p.z; return f.h < .06 && Math.hypot(x, z) < .12; })) { t.st = 1; t.t = 0; t.f = flat(h.foot[0].p, t.p) < flat(h.foot[1].p, t.p) ? 0 : 1; this.au.slap(t.p); this.hit(t.j, 'snap'); this.traps = this.traps.filter(q => q === t || !q.st); } if (t.st) { t.t = Math.min(1, t.t + dt * 16); t.m.userData.bar.rotation.x = Math.PI * (1 - t.t); const c = t.f ? 'r' : 'l', b = h.b['ball_' + c], y = h.foot[t.f].y; if (h.hurt || h.run || !t.off) { b.getWorldPosition(t.m.position); t.m.position.x += Math.sin(y) * .06; t.m.position.z += Math.cos(y) * .06; t.m.position.y = Math.max(.001, t.m.position.y - .03); t.m.rotation.set(0, y + Math.PI, 0); t.off = 1; if (!h.root.visible) t.m.visible = false; } else t.m.position.y = Math.max(.001, t.m.position.y - dt); } }
  }
  // something on the floor that is roughly on the way gets walked over
  lure(p, max) { const h = this.human, b = h.grace ? null : [...this.spots.filter(s => !(s.grow < 1)), ...this.traps.filter(t => !t.st)].map(t => ({ p: t.p, c: flat(h.pos, t.p) + flat(t.p, p) - flat(h.pos, p) })).sort((a, b) => a.c - b.c)[0]; return b && b.c < max ? b.p : null; }
  // ---- plot: chew through cables, for darkness or for a nasty surprise
  new_chew(j) { j.need = j.T || 3.5; j.cut = j.at.map(() => 0); j.marks = j.at.map(p => this.mark(V(...p))); }
  do_chew(j, dt) {
    const r = this.roach, h = this.human; if (!j.ready) { let any = 0; j.at.forEach((q, i) => { const p = j.marks[i].position, open = j.cut[i] < j.need; j.marks[i].visible = open; if (!open || r.dead || r.pos.distanceTo(p) > .09 || !this.clear(this.from(), p.clone().addScaledVector(V(...(j.out || [0, 1, 0])), .012))) return; any = 1; const w = Math.floor(j.cut[i] * 5); j.cut[i] += dt; if (Math.floor(j.cut[i] * 5) !== w) { this.au.pick(); this.hud(); if (Math.random() < .5) { this.au.spark(p); this.burst('spark', p, 0, 3); } } if (!j.say) { j.say = 1; this.say('Keep chewing…', 1.5); } if (j.cut[i] >= j.need) { this.au.spark(p, 1); this.ev('shake', .4); const left = j.cut.filter(c => c < j.need).length; if (left) this.say(`${left} more cable${left > 1 ? 's' : ''}.`, 2); } }); if (!any) j.say = 0;
      if (j.cut.every(c => c >= j.need) && !this.finish(j)) { j.ready = 1; if (j.use) this.queue(j); else h.lightsOut(); this.say(j.done, 4.5); this.hud(); } }
    if (j.dark && j.ready && !h.hurt) this.boo(j, 'scare');
  }
  boo(j, kind) { const h = this.human, p = this.roach.pos; if (this.scT < 0 && h.root.visible && !h.run && !h.grace && h.pos.x > -1.8 && !this.roach.dead && h.foot.some(f => flat(f.p, p) < .13) && p.y < .2) { this.scT = 4; this.hit(j, kind); } }
  // ---- plot: shove something heavy off a high place while they stand below
  new_push(j) { const K = this.props.push[j.what]; j.K = K; j.list = j.from.map(([x, y, z]) => { const m = this.add(K.make()), h = this.world.ray(V(x, y + .1, z), V(0, -1, 0), .4), o = { m, p0: V(x, (h ? h.point.y : y) + K.hl, z), p: m.position, s: 0, st: 0, v: V(), a: Math.random() * .6 - .3, k: this.mark(V(x, y, z)) }; o.p.copy(o.p0); m.rotation.y = o.a; return o; }); }
  do_push(j, dt) {
    const r = this.roach, K = j.K, d = V(j.dir[0], 0, j.dir[1]), h = this.human, over = this.finish(j);
    for (const o of j.list) {
      o.k.visible = o.st === 0 && !over; o.k.position.copy(o.p).y += K.hl + .05;
      if (o.st === 0) {
        const x = V().subVectors(o.p, r.pos).setY(0), l = x.length(), near = K.r + .02, dy = r.pos.y - (o.p.y - K.hl); if (r.dead || l > near || dy < -.02 || dy > K.hl * 2 || l < 1e-4 || r.air) continue; x.divideScalar(l); const push = near - l, k = x.dot(d), go = this.shove && this.shove.dot(x) > .35;
        if (go && k > .45) { const a = Math.min(.09 * dt * (1 + .3 * this.G.up.jaws), push + .002); o.s += a; o.p.addScaledVector(d, a); if ((j.sc = (j.sc || 0) - dt) < 0) { j.sc = .14; this.au.scrape(o.p); } } else if (go && k < .2 && !(this.tip > 0)) { this.tip = 4; this.say('Push it from behind, towards the edge.', 2); }
        const q = Math.min(push, .004); r.pos.addScaledVector(x, -q); r.c?.addScaledVector(x, -q);
        const u = o.s > .03 && this.world.ray(o.p, V(0, -1, 0), K.hl + .06); if (o.s > .03 && !u) { o.st = 1; o.v.copy(d).multiplyScalar(.42); o.w = V(d.z * 5, 0, -d.x * 5); o.top = o.p.y; this.au.scrape(o.p); this.ev('shake', .1); }
      } else if (o.st === 1) {
        o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); o.m.rotation.x += o.w.x * dt; o.m.rotation.z += o.w.z * dt; const see = h.root.visible && !h.hurt && !h.run && h.pos.x > -1.8, dd = flat(h.pos, o.p);
        if (!o.hit && see && o.top > 1.3 && o.p.y < 1.72 && dd < .46) { o.hit = 1; this.strike(j, o, 'bonk'); o.v.set((o.p.x - h.pos.x) * 1.6, 1.1, (o.p.z - h.pos.z) * 1.6); o.p.y = 1.74; }
        const g = this.world.ray(o.p.clone().setY(o.p.y + .05), V(0, -1, 0), 3), y = (g ? g.point.y : 0) + (j.what === 'flour' ? .04 : K.r * .9); if (o.p.y <= y) { o.p.y = y; if (o.v.y < -1.6 && !o.b) { o.b = 1; o.v.multiplyScalar(.35); o.v.y = Math.abs(o.v.y) * .6; o.w.multiplyScalar(.5); this.land(j, o, see && !o.hit && dd < .5); } else { o.st = 2; o.t = 0; o.m.rotation.set(Math.PI / 2 * Math.sign(o.w.x || 1), o.a, 0); if (j.what === 'crate' || j.what === 'flour') o.m.rotation.set(0, o.a, 0); } }
      } else o.t += dt;
    }
    if (!over && j.list.every(o => o.st === 2 && o.t > 5) && !h.hurt) for (const o of j.list) { o.st = o.s = o.b = o.hit = 0; o.p.copy(o.p0); o.m.rotation.set(0, o.a, 0); o.m.visible = true; if (o === j.list[0]) this.say('There is another one up there.', 2.5); }
  }
  strike(j, o, kind) { const h = this.human; this.au.clip(o.p, j.what === 'crate' ? 'box' : 'plate', .9); this.au.slap(o.p); if (j.what === 'paint') { this.burst('paint', o.p.clone(), 0); h.dye.head = [.28, .75, 1.25]; h.dye.wear = [.6, .85, 1.25]; } if (j.what === 'flour') { this.burst('flour', o.p.clone(), 0); this.au.pop(o.p); h.dye.head = [2, 2.1, 2.3]; h.dye.wear = [3.4, 3.4, 3.4]; o.m.visible = false; } this.hit(j, kind); if (h.hurt) h.hurt.dust = j.what === 'flour'; }
  land(j, o, feet) {
    const au = this.au, p = o.p; if (j.what === 'crate') { au.clip(p, 'box', 1.2); } else if (j.what === 'flour') { au.pop(p); this.burst('flour', p.clone(), 0); o.m.visible = false; } else { au.stomp(p); au.clip(p, j.what === 'weight' ? 'plate' : 'box', .8); } this.ev('shake', .5); this.ev('dust', p.clone());
    if (j.spill) { const s = this.add(this.props.smear(j.spill, .15, .05)); s.position.set(p.x, .0008, p.z); this.spots.push({ m: s, p: s.position.clone(), j, kind: 'wet' }); this.burst('splash', p.clone(), 0); }
    if (feet && !j.spill) return this.hit(j, 'toe'); if (o.hit) return; const h = this.human; if (h.st === 'away') h.t = Math.min(h.t, .4); this.say(j.spill ? 'A big slippery puddle. Call them over it with E.' : h.root.visible && !h.hurt ? 'Missed. Wait until they are right below.' : 'That was loud. Here they come.', 3); if (!j.spill && (h.st === 'walk' || h.st === 'task')) { h.st = 'search'; h.t2 = 0; h.seen = p.clone().setY(0); h.go(h.seen); }
  }
  // ---- plot: noises from the dark
  new_scratch(j) { j.marks = j.at.map(p => this.mark(V(...p))); j.used = j.at.map(() => 0); }
  do_scratch(j) { j.at.forEach((_, i) => j.marks[i].visible = !j.used[i] && !this.finish(j)); if (j.used.every(Boolean) && !this.finish(j)) j.used.fill(0); }
  // ---- plot: things that make a racket, or switch the light off
  new_ring(j) { j.mk = this.mark(V(...j.p)); j.cd = 0; }
  do_ring(j, dt) { j.cd -= dt; j.mk.visible = !this.finish(j) && j.cd < 0; if (this.dim && this.dim.j === j) { const h = this.human; this.dim.t += dt; const k = this.dim.t; if (!h.dark) h.lamp = k < 1.9 ? (k < .5 && Math.random() > .5 ? .6 : .02) : k < 2.4 ? (Math.random() > .4 ? 1 : .1) : 1; if (k > 2.4) { this.dim = null; if (h.sw && !h.dark) h.lamp = 1; } } }
  // ---- plot: write on the wall with chalky feet
  new_write(j) { j.dust0 = this.mark(V(...j.dust), '#ffffff'); j.chalk = 0; j.l = [...j.text].map((c, i) => { if (c === ' ') return null; const [x, y, z] = j.from, p = V(x + i * j.gap, y, z), m = this.add(this.props.words(c)); m.position.copy(p).z += .002; m.scale.setScalar(j.gap / .1); m.visible = false; return { p, m, s: this.mark(p), ok: 0 }; }).filter(Boolean); }
  do_write(j, dt) {
    const r = this.roach, p = r.pos; j.dust0.visible = !j.chalk && !j.ready; if (j.over || this.finish(j)) return; const d = V(...j.dust); if (!j.chalk && p.distanceTo(d) < .07 && this.clear(this.from(), d.clone().add(V(0, .015, .01)))) { j.chalk = 1; this.au.chalk(p); this.say('Chalky feet. Now walk over the glowing spots on the board.', 4); this.hud(); }
    for (const l of j.l) { l.s.visible = !!j.chalk && !l.ok && !j.ready; if (j.chalk && !l.ok && !r.dead && p.distanceTo(l.p) < .062) { l.ok = 1; l.m.visible = true; this.au.chalk(p); this.hud(); if (j.l.every(q => q.ok)) { j.ready = 1; this.queue(j); this.say(j.done, 4.5); } } }
  }
  // ---- plot: bring the whole family
  // how thick each leg is, by height (4 cm steps) and direction, so the climbers sit on the cloth and not in it or in the air
  shins() {
    const h = this.human, v = V(), T = {}; for (const c of ['l', 'r']) T[c] = { a: h.b['foot_' + c].getWorldPosition(V()), k: h.b['calf_' + c].getWorldPosition(V()), m: Array.from({ length: 18 }, () => new Float32Array(16)) };
    h.root.traverse(o => { if (!o.isSkinnedMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (v.y > .7 || v.y < 0) continue; const y = Math.min(17, v.y / .04 | 0); let b = null, bd = .3, ba = 0; for (const c in T) { const q = T[c], l = cl((v.y - q.a.y) / (q.k.y - q.a.y), 0, 1.3), x = v.x - q.a.x - (q.k.x - q.a.x) * l, z = v.z - q.a.z - (q.k.z - q.a.z) * l, d = Math.hypot(x, z); if (d < bd) { bd = d; b = q; ba = Math.atan2(x, z) - h.yaw; } } if (b) { const k = ((Math.round(ba / Math.PI * 8) % 16) + 16) % 16; b.m[y][k] = Math.max(b.m[y][k], bd); } } });
    for (const c in T) for (const [y, q] of T[c].m.entries()) for (let k = 0; k < 16; k++) if (!q[k]) q[k] = Math.max(q[(k + 1) % 16], q[(k + 15) % 16], y ? T[c].m[y - 1][k] * .95 : 0, .06); return T;
  }
  new_lead(j) { for (const [x, z, y] of j.at) this.baby(x, z, y); }
  do_lead(j, dt) {
    const G = this.G, h = this.human, r = this.roach, n = G.trail.length; if (j.sw) { j.t += dt; j.sw.forEach((b, i) => { const f = h.foot[i % 2], a = j.t * (2.2 + i * .3) * (i % 2 ? 1 : -1) + i * 1.3, up = Math.min(.24 + (i * 7 % 10) * .05, Math.max(0, j.t - .3 - i * .07) * .4), sd = i % 2 ? 'r' : 'l', kn = h.b['calf_' + sd].getWorldPosition(V()), an = h.b['foot_' + sd].getWorldPosition(V()), k = cl(up / .42, 0, 1.4), l = cl((up - an.y) / Math.max(.1, kn.y - an.y), 0, 1.3), x = an.x + (kn.x - an.x) * l, z = an.z + (kn.z - an.z) * l, A = ((a - h.yaw) / Math.PI * 8 % 16 + 16) % 16, tb = j.shin[sd].m[Math.min(17, (up + .01) / .04 | 0)], A0 = Math.floor(A), R = Math.max(.05, tb[A0 % 16] + (tb[(A0 + 1) % 16] - tb[A0 % 16]) * (A - A0)) + .004; b.m.position.lerp(V(x + Math.sin(a) * R, .002 + up, z + Math.cos(a) * R), Math.min(1, dt * 12)); const o = V(Math.sin(a), k > .05 ? 0 : 1, Math.cos(a)); if (k > .05) { o.normalize(); b.m.quaternion.setFromUnitVectors(UP, o); } else b.m.rotation.set(0, a, 0); b.up = o; b.w.step(dt, o); }); if (!h.root.visible || h.pos.x < -1.9) { for (const b of j.sw) b.w.visible = false; j.sw = null; } return; }
    if (n !== j.was) { j.was = n; this.hud(); } if (n >= j.n && h.root.visible && !h.hurt && !h.run && !h.grace && h.pos.x > -1.8 && !r.dead && r.pos.y < .1 && h.foot.some(f => flat(f.p, r.pos) < .2)) { j.sw = G.trail.splice(0); for (const b of j.sw) { b.st = 3; if (b.s) b.s.visible = false; } for (let i = 0; i < 9; i++) { const q = h.foot[i % 2].p; j.sw.push(this.friend(V(q.x + Math.sin(i * .7) * .4, .002, q.z + Math.cos(i * .7) * .4))); } j.t = 0; j.shin = this.shins(); this.hit(j, 'swarm'); }
  }
  // ---- plot: make them break it themselves
  new_smash(j) { j.mk = this.mark(V(...j.p)); const c = j.c = this.add(this.props.crack()); c.position.set(...j.screen.p); c.scale.set(j.screen.w, j.screen.h, 1); c.rotation.set(j.screen.tilt || 0, j.screen.a, 0, 'YXZ'); c.visible = false; }
  do_smash(j) { j.mk.visible = !j.broke && this.human.st !== 'chase'; }
  impact(p) { if (!this.on || this.watch) return; for (const j of this.jobs) if (j.t === 'smash' && !j.broke && p.distanceTo(V(...j.p)) < j.r) { j.broke = 1; j.c.visible = true; this.au.clip(p, 'tv', 1.5); this.au.spark(p, 1); this.burst('spark', p.clone(), 0); this.burst('smoke', p.clone(), 0); this.hit(j, 'rage'); } }
  // ---- E: chirp. Next to something that makes noise it uses that, otherwise it calls the human over
  call() {
    if (!this.on || this.watch) return; const h = this.human, p = this.roach.pos, c = this.from(), here = h.root.visible && !h.hurt && !h.run && h.pos.x > -1.7, awake = here && ['walk', 'task', 'search', 'chase', 'eat'].includes(h.st);
    for (const j of this.jobs) if (!this.finish(j)) {
      if (j.t === 'scratch') for (const [i, q] of j.at.entries()) if (!j.used[i] && p.distanceTo(V(...q)) < j.r && this.clear(c, V(...q).add(V(0, .012, 0)))) { this.au.scratch(p); if (!awake || h.grace) { if (h.st === 'away') h.t = Math.min(h.t, .4); return this.say(h.st === 'away' ? 'Nobody is here yet. They heard you, though.' : 'Not yet. Let them calm down first.', 2.5); } j.used[i] = 1; h.eating = null; if (h.st === 'eat') h.st = 'walk'; this.hit(j, 'spook', { from: V(...q) }); return; }
      if (j.t === 'ring' && p.distanceTo(V(...j.p)) < j.r) { if (j.cd > 0) return this.say('Give it a moment.', 1.5); const q = V(...j.p); j.cd = 5; if (j.snd === 'riff') this.au.riff(q); else if (j.snd === 'bell') this.au.clip(q, 'bell', 1.6); else { this.au.spark(q, 1); this.au.click2(q); }
        if (j.dim && awake) this.dim = { j, t: 0 }; if (awake && !h.grace && (j.near === undefined || flat(h.pos, q) < j.near)) { h.eating = null; this.hit(j, j.hit, { from: q }); return; } if (h.st === 'away') { h.t = Math.min(h.t, .4); return this.say('They heard that! Get ready.', 2.5); } if (awake && h.st !== 'chase') { h.st = 'search'; h.t2 = 0; h.seen = q.clone().setY(0); h.go(h.seen); return this.say(h.grace ? 'They are still shaken. Try again in a moment.' : 'Too far away. They are coming to look. Do it again when they are close.', 3); } return; }
    }
    if (h.st === 'away') { h.t = Math.min(h.t, .4); this.say('They heard you. Here they come.', 2); }
    else if ((h.st === 'walk' || h.st === 'task' || h.st === 'search') && !h.eating) { h.st = 'search'; h.t2 = 0; h.seen = p.clone(); const b = this.lure(p, .45); if (b) h.goVia(b, p); else h.go(p); this.say('They heard that. They are walking to you.', 2); }
  }
  // ---- what to do next, in words
  todo(j, short) {
    const c = this.G.carry, mine = c && c.job === j, h = this.human; if (short) return j.ready || this.spots.some(s => s.j === j) || this.traps.some(t => t.j === j && !t.st) ? j.wait || 'call them with E' : j.s;
    switch (j.t) {
      case 'put': if (h.hurt?.k === 'sleep') return h.lie < 1 ? 'They are falling asleep. Get ready' : 'They are asleep on the floor. Run to their face and touch it'; if (j.ready) return j.foam ? 'Call them through the foam with E' : 'Done. Hide and watch them'; { const all = j.to.length * (j.n || 1), n = j.to.reduce((a, T) => a + T.n, 0); return (mine ? j.act : j.find + '. Touch to pick up') + (all > 1 ? ` ${n} / ${all}` : ''); }
      case 'floor': if (h.hurt?.k === 'stuck') return 'They are stuck. Run onto their shoe!'; return this.spots.length || this.traps.some(t => !t.st) ? 'Get them to step on it. E calls them' : mine ? 'Drop it in their path with F' : j.find;
      case 'chew': return j.ready ? (j.dark ? 'Run at their feet in the dark' : 'Hide and watch') : `${j.act} ${Math.round(j.cut.reduce((a, b) => a + Math.min(b, j.need), 0) / j.need / j.at.length * 100)}%`;
      case 'push': return this.spots.length ? 'Call them over the puddle with E' : j.act;
      case 'write': return j.ready ? 'Let them read it' : j.chalk ? `${j.act} ${j.l.filter(l => l.ok).length} / ${j.l.length}` : j.find;
      case 'lead': return this.G.trail.length >= j.n ? 'Lead them to the giant’s feet' : `${j.find} ${this.G.trail.length} / ${j.n}`;
      default: return j.act;
    }
  }
  goal(m) { if (this.G.fear >= this.G.need) return 'They are running away. You won!'; if (m.war.any) { const c = this.G.carry, l = this.jobs.filter(j => !j.hits), a = c && l.find(j => j === c.job); return a ? this.todo(a) : l.length > 1 ? `Do these, in any order` : this.todo(l[0] || this.jobs[0]); } return this.todo(this.jobs[0]); }
  steps(m) { return m.war.any ? this.jobs.map(j => ({ ok: !!j.hits, t: this.todo(j, 1) })) : []; }
  hit(j, kind, o = {}) {
    const { G, human: h } = this; if ((h.hurt && !o.over) || h.run || this.won) return false; const W = this.M().war, free = kind === 'sleep', fresh = !j.hits; if (!free && (!W.any || fresh)) { G.fear++; j.hits++; } const final = G.fear >= G.need; h.hurtBy(kind, final && !free, o.from || this.roach.pos); G.danger = 0; if (final) this.won = .01; this.say(pick(SAY[kind]), 2.2); this.watch = { t: 0, T: final ? 14 : LONG[kind] || 2.8, p: null }; this.hud(); return true;
  }
  skip() { if (this.watch && this.watch.t > .8 && !this.won) { this.watch = null; return true; } return !!this.watch; }
  step(dt, m) {
    this.flyDrops(dt); if (!this.on) return; const { G, human: h, roach: r } = this; this.scT -= dt; this.tip = (this.tip || 0) - dt;
    if (this.watch) { this.watch.t += dt; G.inv = Math.max(G.inv, 1.2); if (this.watch.t > this.watch.T && !this.won) this.watch = null; }
    if (this.won) { this.won += dt; for (const j of this.jobs) if (j.sw) this.do_lead(j, dt); this.settle(dt); this.feet(dt); if (h.st === 'away' || h.fled || this.won > 15) this.end(true); return; }
    for (const j of this.jobs) { this['do_' + j.t]?.(j, dt); if (h.ate === j) { h.ate = 0; this.used(j); } if (this.won) return; }
    // asleep: a face within reach. Stuck: a shoe that cannot run away
    if (h.hurt?.k === 'sleep' && h.lie === 1 && !r.dead) { const f = h.b.head.getWorldPosition(V()), j = this.jobs.find(j => j.nap); if (!this.hm) { this.hm = this.mark(f); } this.hm.visible = !this.watch; this.hm.position.copy(f).y += .1; if (j && !this.watch && flat(f, r.pos) < .17 && r.pos.y < .3) { j.nap = 0; this.hit(j, 'wake', { over: 1 }); } } else if (this.hm) { this.hm.visible = false; this.hm = null; }
    if (h.hurt?.k === 'stuck' && h.hurt.t > 1 && !m.war.any && !this.watch && this.scT < 0 && !r.dead && h.foot.some(f => flat(f.p, r.pos) < .13) && r.pos.y < .2) { this.scT = 3; this.hit(this.jobs.find(j => j.items?.glue), 'scare', { over: 1 }); }
    if (!h.hurt) for (const j of this.jobs) j.nap = 0;
    // a plan is never forgotten, even if they leave the room before they get to it
    if (!h.hurt && !h.eating) for (const j of this.jobs) if (j.ready && j.use && h.ate !== j && !this.finish(j) && !h.meals.some(m => m.job === j)) this.queue(j);
    this.settle(dt); this.feet(dt); this.refill(dt);
  }
  settle(dt) { this.sinks = this.sinks.filter(s => { s.t += dt; const k = Math.min(1, s.t / .3); s.m.position.lerpVectors(s.a, s.b, k).y += Math.sin(k * Math.PI) * .03; if (s.t > .3 && !s.keep) s.m.position.y = s.b.y - Math.min(.012, (s.t - .3) * .01); if (s.col) s.col.color.lerp(s.tint, dt * .7); if (s.t > 2.4) { if (!s.keep) s.m.visible = false; return false; } return true; }); }
  // never run out: when a plot has nothing left to work with, more turns up where it was found
  refill(dt) { if ((this.rf = (this.rf || 0) - dt) > 0) return; this.rf = 2.5; for (const j of this.jobs) if (j.items && !j.ready && !this.finish(j) && !this.human.hurt && !this.spots.some(s => s.j === j) && !this.traps.some(t => t.j === j && !t.st)) { const L = this.items.filter(f => f.job === j); if (L.every(f => f.gone)) for (const f of L.slice(0, Math.max(1, j.n || 1))) { this.items.splice(this.items.indexOf(f), 1); this.loose(f.kind, ...f.home, j); } } }
  // ---- drops, sparks and clouds
  makeDrops() { const g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.InstancedMesh(g, this.props.M('#ffffff', .25), 150); m.frustumCulled = false; m.count = 150; m.setColorAt(0, new THREE.Color('#fff')); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.5, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return { m, i: 0, k: 0, d: Array.from({ length: 150 }, () => ({ p: V(), v: V(), life: 0, s: 0 })), s: Array.from({ length: 34 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); s.v = V(); s.life = 0; return s; }) }; }
  burst(kind, p, yaw = 0, n0) {
    const D = this.drops, R = () => Math.random() - .5, f = V(Math.sin(yaw), 0, Math.cos(yaw)), K = { sneeze: [34, '#dfe8ec', .0022, 2.4, .5, 3], spit: [60, '#4a2a14', .0042, 2, .7, 0], spark: [n0 || 12, '#ffd76a', .0024, 1.6, .5, 0], smoke: [0, 0, 0, 0, 0, 9, '#6f6a66', .3], paint: [70, '#1f8fd6', .0075, 1.5, .8, 0], flour: [46, '#f6f1e6', .0035, 1.1, .8, 15, '#efe8da', .75], stink: [10, '#86a51c', .003, .9, .4, 14, '#8fae2a', .5], splash: [44, '#d8e6ee', .005, 1.2, .6, 0] }[kind]; const [n, c, s, v, w, m, sc = '#ffffff', so = .3] = K, dir = kind === 'sneeze' || kind === 'spit', col = new THREE.Color(c || '#fff'); if (kind === 'spark') { col.multiplyScalar(4); this.au.spark(p, n > 8); }
    for (let i = 0; i < n; i++) { const d = D.d[D.i = (D.i + 1) % 150]; d.p.copy(p).add(V(R() * .05, R() * .04, R() * .05)); d.v.set(R() * v * w * 1.6, dir ? R() * .9 + .2 : Math.random() * v * .9, R() * v * w * 1.6); if (dir) d.v.addScaledVector(f, v * (.5 + Math.random() * .7)); d.life = .5 + Math.random() * .7; d.s = s * (.5 + Math.random()); D.m.setColorAt(D.i, col); } if (D.m.instanceColor) D.m.instanceColor.needsUpdate = true;
    for (let i = 0; i < m; i++) { const q = D.s[D.k = (D.k + 1) % 34]; q.position.copy(p).add(V(R() * .16, R() * .12, R() * .16)); q.v.set(R() * .5, kind === 'stink' ? .12 + Math.random() * .25 : .05 + Math.random() * .2, R() * .5); if (dir) q.v.addScaledVector(f, 1); q.life = q.L = kind === 'stink' || kind === 'flour' ? 3.4 : 1.6; q.o = so; q.g = kind === 'flour' ? 1.5 : kind === 'stink' ? 1.3 : .8; q.material.color.set(sc); }
  }
  flyDrops(dt) {
    const D = this.drops; if (!D) return; const M = this.mx ||= new THREE.Matrix4, lit = .1 + .9 * Math.max(this.human.lamp || 0, this.human.torch ? .3 : 0); let any = 0; D.d.forEach((d, i) => { if (d.life > 0) { any = 1; d.life -= dt; d.v.y -= 6 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < .003) { d.p.y = .003; d.v.set(0, 0, 0); } } const s = d.life > 0 ? d.s * Math.min(1, d.life * 5) : 0; M.makeScale(s, s, s).setPosition(d.p); D.m.setMatrixAt(i, M); }); D.m.visible = !!any; D.m.instanceMatrix.needsUpdate = true;
    for (const s of D.s) { if (s.life > 0) { s.life -= dt; const k = 1 - s.life / s.L; s.position.addScaledVector(s.v, dt); s.v.multiplyScalar(Math.exp(-dt * 2.2)); s.scale.setScalar(s.g * (.12 + k * .36)); s.material.opacity = s.o * lit * Math.min(1, k * 8) * (1 - k); s.visible = true; } else s.visible = false; }
  }
  // the camera that shows you what you did
  shot(dt, cam) {
    const w = this.watch, h = this.human; if (!w) return false; const c = (h.chest || V(h.pos.x, 1, h.pos.z)).clone(), k = h.hurt?.k; if (k === 'snap' || k === 'toe') c.y *= .6; const low = k === 'swarm' && w.t < 2.6, lying = h.lie > .05 || k === 'faint' || k === 'sleep' || k === 'slip', body = ['head', 'spine_03', 'foot_l', 'foot_r'].map(n => h.b[n].getWorldPosition(V())), near = q => body.some(b => b.distanceTo(q) < .5); if (low) c.set((h.foot[0].p.x + h.foot[1].p.x) / 2, .38, (h.foot[0].p.z + h.foot[1].p.z) / 2); if (low !== w.low) { w.low = low; w.p = null; } if ((k === 'sneeze' || k === 'spit' || k === 'hot' || k === 'shock') && h.b.head) c.lerp(h.eye, .5);
    // somebody on the floor stands up again a step further on: keep that place out of the lens
    const L = lying ? (h.body?.clip === 'fall_slip' ? 1.25 : .8) : 0, sx = Math.sin(h.body?.to && h.body.phase === 'fall' ? h.body.to.yaw : h.yaw) * L, sz = Math.cos(h.body?.to && h.body.phase === 'fall' ? h.body.to.yaw : h.yaw) * L, rise = q => { if (!L) return 0; const u = cl(((q.x - h.pos.x) * sx + (q.z - h.pos.z) * sz) / (L * L), 0, 1); return Math.max(0, .85 - Math.hypot(q.x - h.pos.x - sx * u, q.z - h.pos.z - sz * u)) * 6; };
    if (!w.p || !low && h.pos.x > -1.6 && near(w.p) || (w.re = (w.re || 0) - dt) < 0 && h.pos.x > -1.6 && this.world.ray(w.p, V().subVectors(c, w.p), w.p.distanceTo(c) - .15, true)) { w.re = .8; let bs = -1e9; const best = V(), q = V(), d = V(); for (let i = 0; i < 88; i++) { const a = i * 2.4, R = (low ? .75 : lying ? 1.15 : 1.3) + (i % 5) * (low ? .12 : .28), y = (low ? [.2, .34, .5, .12] : lying ? [.8, 1.15, 1.5, .45] : [.28, .7, 1.25, .14])[i % 4]; q.set(cl(h.pos.x + Math.sin(a) * R, -1.95, 1.95), y, cl(h.pos.z + Math.cos(a) * R, -1.65, 1.65)); if (this.world.nearest(q, .07)) continue; let s = 0; for (const t of [c, V(h.pos.x, .25, h.pos.z), h.eye]) { d.subVectors(t, q); const l = d.length(); s += this.world.ray(q, d, l - .08, true) ? -2 : 1; } if (this.world.ray(V(q.x, .02, q.z), V(0, 1, 0), y, true)) s -= 1; s += .6 * Math.cos(a - h.yaw) - Math.abs(q.distanceTo(c) - (low ? .95 : 1.75)) * 1.2 - (!low && near(q) ? 4 : 0) - rise(q); if (s > bs) { bs = s; best.copy(q); } } w.p = best; w.l = c.clone(); }
    w.l.lerp(c, Math.min(1, dt * 5)); cam.position.copy(w.p); cam.up.set(0, 1, 0); cam.lookAt(w.l); cam.fov += (58 - cam.fov) * Math.min(1, dt * 8); cam.updateProjectionMatrix(); return true;
  }
}
