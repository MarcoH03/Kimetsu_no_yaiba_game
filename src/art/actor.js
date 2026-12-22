// Elige la animación de cada combatiente y dibuja su cuadro horneado.
import { drawRig, FX, FY } from './rig.js';
import { LOOKS } from './looks.js';
import { ANIMS } from './poses.js';
import { BEASTS } from './beasts.js';
import { MOVES } from '../sim/moves.js';
import { KINDS } from '../sim/kinds.js';

const cache = new Map(), queue = [];
function frame(kind, anim, i, n) {
  const k = kind + '|' + anim + '|' + i; let c = cache.get(k);
  if (!c) { const b = BEASTS[kind], loop = ANIMS[anim]?.loop; c = { im: b ? b.draw(anim, i / n).canvas() : drawRig(LOOKS[kind], anim, loop ? i / n : n > 1 ? i / (n - 1) : 0).canvas() }; cache.set(k, c); }
  return c;
}
const white = c => { if (!c.w) { c.w = document.createElement('canvas'); c.w.width = c.im.width; c.w.height = c.im.height; const g = c.w.getContext('2d'); g.drawImage(c.im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fffdf0'; g.fillRect(0, 0, c.w.width, c.w.height); } return c.w; };
// Hornea poco a poco lo que se va a necesitar para evitar tirones
export function warm(kind) {
  if (BEASTS[kind]) for (const a of ['idle', 'windup', 'attack', 'hurt', 'down']) for (let i = 0; i < BEASTS[kind].n; i++) queue.push([kind, a, i, BEASTS[kind].n]);
  else for (const a of ['idle', 'walk', 'run', 'slash', 'rise', 'slam', 'block', 'hurt', 'thrust', 'spin', 'cast', 'jump', 'fall', 'charge', 'focus', 'stun', 'down']) { const n = ANIMS[a].n || 9; for (let i = 0; i < n; i++) queue.push([kind, a, i, n]); }
}
export function warmStep(ms = 3) { const t = performance.now(); while (queue.length && performance.now() - t < ms) frame(...queue.shift()); return queue.length; }

function pick(f, tick) {
  const k = KINDS[f.kind], m = f.mv && MOVES[f.mv], B = BEASTS[f.kind];
  if (B) {
    const i = Math.floor(tick / (f.kind === 'polilla' ? 3 : 5) + f.id * 3) % B.n;
    if (f.s === 'dead' || f.s === 'down') return ['down', 0, B.n]; if (f.s === 'hurt' || f.s === 'stun') return ['hurt', i, B.n];
    if (f.s === 'move') { const end = Math.max(m.start + 8, ...m.hits.map(h => h.t + h.len)); return [f.t < m.start - 1 ? (f.t > 6 ? 'windup' : 'idle') : f.t < end ? 'attack' : 'idle', i, B.n]; }
    return [f.y < 0 && !k.fly && BEASTS[f.kind].n ? 'air' : 'idle', i, B.n];
  }
  const loop = (a, sp) => [a, Math.floor(tick / sp + f.id * 2) % ANIMS[a].n, ANIMS[a].n], once = (a, u) => { const n = ANIMS[a].n || 9; return [a, Math.min(n - 1, Math.floor(Math.max(0, u) * n)), n]; };
  switch (f.s) {
    case 'move': {
      const t = f.t; let u; // preparación → impacto → recuperación, repetido en golpes múltiples
      const beats = [m.start, m.at2, m.at3, m.at4].filter(Boolean); let b = 0; while (b + 1 < beats.length && t >= beats[b + 1] - 4) b++;
      if (t < beats[b]) { const from = b ? beats[b] - 4 : 0; u = (b ? 0.3 : 0) + (b ? 0.16 : 0.46) * (t - from) / (beats[b] - from); } else u = 0.5 + 0.5 * Math.min(1, (t - beats[b]) / Math.max(10, (b + 1 < beats.length ? beats[b + 1] - 4 : m.dur) - beats[b]));
      if (m.spinLoop && t > m.start && t < 40) { return once('spin', (Math.floor(t / 4) % 2 ? 0.5 : 0.75)); }
      const a = m.anim; return ANIMS[a].n ? loop(a, 6) : once(a, u);
    }
    case 'charge': return loop('charge', 5); case 'block': return loop('block', 10); case 'focus': return loop('focus', 9); case 'stun': return loop('stun', 8);
    case 'hurt': return f.y < -3 && f.air ? ['down', 0, 1] : once('hurt', f.t / 12); case 'down': case 'dead': return f.y < -4 ? once('hurt', 1) : ['down', 0, 1];
  }
  if (f.y < 0) return f.vy < 0 ? once('jump', 1 + f.vy / 5) : once('fall', f.vy / 5);
  if (Math.abs(f.vx) > 0.2 && f.walk) { const run = Math.abs(f.vx) > k.spd * 1.3, a = run ? 'run' : 'walk', n = ANIMS[a].n; return [a, Math.floor(f.walk / (run ? 6.5 : 4.4)) % n, n]; }
  return loop(f.pose || (f.tame ? 'stand' : 'idle'), 9);
}
export function drawActor(g, f, cam, gy, tick) {
  if (f.s === 'dead' && !KINDS[f.kind].hero && f.t > 24 && f.t % 4 < 2 + (f.t > 50 ? 1 : 0)) return;
  if (f.s !== 'dead' && f.inv > 1 && f.s === 'free' && tick % 4 < 2) return;
  const [a, i, n] = pick(f, tick), c = frame(f.kind, a, i, n), b = BEASTS[f.kind], ox = b ? b.fx : FX, oy = b ? b.fy : FY, jit = f.stop > 0 && f.flash > 0 ? (tick % 2 ? 1 : -1) : 0;
  const x = Math.round(f.x - cam) + jit, y = Math.round(f.y + gy), im = f.flash > 4 ? white(c) : c.im;
  if (f.face < 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(im, -ox - 1, y - oy); g.restore(); } else g.drawImage(im, x - ox, y - oy);
}
export function drawShadow(g, f, cam, gy) { const w = Math.max(6, KINDS[f.kind].w * 0.95 + f.y * 0.08) | 0, x = Math.round(f.x - cam); g.fillStyle = 'rgba(16,12,32,.34)'; g.fillRect(x - w + 2, gy, w * 2 - 4, 3); g.fillRect(x - w + 5, gy - 1, w * 2 - 10, 5); }
export function drawNpc(g, n, cam, gy, tick) {
  const a = n.walking ? 'walk' : n.pose || (n.talk ? 'talk' : 'stand'), k = ANIMS[a].n || 1, c = frame(n.look, a, Math.floor(tick / (n.walking ? 6 : 14) + (n.x | 0)) % k, k), x = Math.round(n.x - cam);
  if (n.face < 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(c.im, -FX - 1, gy - FY); g.restore(); } else g.drawImage(c.im, x - FX, gy - FY);
}
