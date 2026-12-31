// Phones: always play in landscape, fill the screen, and keep graphics memory small enough for a mobile browser.
export const touch = matchMedia('(pointer:coarse)').matches, phone = touch && Math.min(screen.width, screen.height) < 600;
export const view = { w: innerWidth, h: innerHeight, rot: false };
const cls = document.body.classList; if (touch) cls.add('touch'); if (phone) cls.add('phone');
// Held upright, the whole page is turned a quarter, so it is landscape even when the phone's rotation is locked.
export function layout() {
  const W = innerWidth, H = innerHeight, rot = phone && H > W, w = rot ? H : W, h = rot ? W : H, changed = w !== view.w || h !== view.h || rot !== view.rot;
  Object.assign(view, { w, h, rot }); cls.toggle('rot', rot); const s = document.documentElement.style; s.setProperty('--vw', w + 'px'); s.setProperty('--vh', h + 'px'); s.setProperty('--sw', W + 'px'); if (phone) scrollTo(0, 0); return changed;
}
layout();
export const onLayout = f => { const go = () => { if (layout()) f(); }, late = () => { go(); setTimeout(go, 120); setTimeout(go, 500); }; for (const e of ['resize', 'orientationchange']) addEventListener(e, late); document.addEventListener('fullscreenchange', late); window.visualViewport?.addEventListener('resize', late); };
// a finger position in the turned page
export const local = e => view.rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
export const standalone = navigator.standalone || matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches;
export const canFull = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
// Must be called from a tap. Phones that allow it also get locked to landscape; the iPhone allows neither.
export async function goFull() {
  if (!phone) return; const d = document.documentElement;
  try { if (!document.fullscreenElement && !standalone) await (d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen?.()); } catch { }
  try { await screen.orientation?.lock?.('landscape'); } catch { }
}
if (phone) {
  for (const e of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(e, v => v.preventDefault());
  // Turned pages do not scroll by themselves in every browser, so lists follow the finger here, with a little glide.
  let s = null, raf = 0; const stop = () => { s = null; };
  document.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); const el = e.target.closest?.('#hub,#pause,#end,#title'); s = el && el.scrollHeight > el.clientHeight + 1 ? { el, id: e.pointerId, y: local(e).y, v: 0, t: e.timeStamp } : null; });
  document.addEventListener('pointermove', e => { if (!s || e.pointerId !== s.id) return; const y = local(e).y, d = s.y - y; s.el.scrollTop += d; s.v = .7 * s.v + .3 * d / Math.max(1, e.timeStamp - s.t); s.y = y; s.t = e.timeStamp; });
  document.addEventListener('pointerup', e => { if (!s || e.pointerId !== s.id) return; let { el, v } = s, last = performance.now(); if (e.timeStamp - s.t > 60) v = 0; stop(); const glide = n => { const dt = n - last; last = n; el.scrollTop += v * dt; v *= Math.exp(-dt / 280); if (Math.abs(v) > .02) raf = requestAnimationFrame(glide); }; raf = requestAnimationFrame(glide); });
  document.addEventListener('pointercancel', stop);
}
// ---------- smaller pictures
// A room holds up to 900 MB of pictures at full size, which phones cannot keep. Surfaces the roach walks on stay sharper.
const SHARP = /^(floor|rug|bathmat|counter|wall|cabinet|doorwood|dining_table|WoodenTable|modern_coffee|metal_office_desk|plyw|steel$)/i, caps = new Map; let CAP = 512;
export const pics = { n: 0, of: 0, on: null };
export async function learn(blob) {                  // read which picture belongs to which surface before the loader unpacks the file
  const b = await blob.arrayBuffer(), d = new DataView(b), n = d.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))); pics.of += (j.images || []).length; if (!phone) return;
  for (const m of j.materials || []) { if (!SHARP.test(m.name)) continue; const p = m.pbrMetallicRoughness || {}; for (const t of [p.baseColorTexture, m.normalTexture]) { const T = t && j.textures[t.index], i = T && (T.extensions?.EXT_texture_webp?.source ?? T.source); if (i != null) caps.set(j.bufferViews[j.images[i].bufferView].byteLength, 1024); } }
}
{
  const make = window.createImageBitmap.bind(window), wait = []; let busy = 0;
  const next = () => { while (busy < (phone ? 3 : 12) && wait.length) { busy++; wait.shift()().finally(() => { busy--; next(); }); } };
  const shrink = async (b, o) => { const im = await make(b, o); if (!(b instanceof Blob)) return im; pics.n++; pics.on?.(); if (!phone) return im; const cap = o?.cap || caps.get(b.size) || CAP, k = cap / Math.max(im.width, im.height); if (k >= 1) return im; try { const out = await make(im, { ...o, resizeWidth: Math.max(1, Math.round(im.width * k)), resizeHeight: Math.max(1, Math.round(im.height * k)), resizeQuality: 'medium', imageOrientation: 'none' }); im.close(); return out; } catch { return im; } };
  window.createImageBitmap = (b, o) => new Promise((ok, no) => { wait.push(() => shrink(b, o).then(ok, no)); next(); });
}
