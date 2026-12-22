// De estado a fotograma: elige la animación, la hornea una vez y la guarda.
import { drawBody, skeleton, FX, FY } from './body.js';
import { BASE, poseAt } from './poses.js';
import { PEOPLE } from '../moves.js';
import { dir } from './raster.js';
import { disc } from './px.js';
const frames = new Map(), LEN = { nara: 43, iria: 57, pio: 47, tomasa: 42, sacristan: 47 };
const face = k => /^(down|hurt|fly|stun|gdhit)$/.test(k) ? 'x' : /^(idle|walk|back|guard|focus|jup|jdn|land|getup|hop)$/.test(k) ? 'n' : 'a';
export function animOf(f) { // → [clave, línea de tiempo, tick]
  const b = (k, t, st = 4) => { const [tl, d, loop] = BASE[k], u = loop ? t % d : Math.min(t, d - 0.01); return [k, tl, Math.floor(u / st) * st]; };
  switch (f.s) {
    case 'move': return [f.mv, PEOPLE[f.kind].m[f.mv].tl, Math.floor(f.t / 3) * 3 + 1]; case 'walk': return b(f.vx * f.face < -0.2 ? 'back' : 'walk', f.t); case 'dash': return b(f.dx * f.face < -0.3 ? 'hop' : 'dash', f.t, 6);
    case 'jump': case 'air': return f.vy > 0 ? b('jup', Math.max(0, 6.3 - f.vy) * 2.6) : b('jdn', -f.vy * 2.4); case 'guard': return f.bs > 0 ? b('gdhit', 10 - f.bs) : b('guard', 0); case 'fly': return b('fly', f.vy > 0 ? 0 : -f.vy * 3.6);
    case 'land': case 'focus': case 'hurt': case 'stun': case 'down': case 'getup': case 'win': return b(f.s, f.t); default: return b('idle', f.t, 6);
  }
}
export function frame(id, k, tl, t) { const q = id + k + '|' + t; let im = frames.get(q); if (!im) { if (frames.size > 1400) for (const o of [...frames.keys()].slice(0, 400)) frames.delete(o); im = drawBody(id, poseAt(tl, t), { ph: t * 0.131, ex: face(k) }); frames.set(q, im); } return im; }
export function* warm(id) { // hornea los fotogramas de un personaje, de los más usados a los menos
  for (const [k, [tl, d]] of Object.entries(BASE)) { const s = k === 'idle' || k === 'dash' ? 6 : 4; for (let t = 0; t < d; t += s) { frame(id, k, tl, t); yield; } } for (const [k, m] of Object.entries(PEOPLE[id].m)) for (let t = 1; t <= m.dur; t += 3) { frame(id, k, m.tl, t); yield; }
}
export function drawFighter(g, f, X, Y, o = {}) { const [k, tl, t] = animOf(f), im = frame(f.kind, k, tl, t); g.save(); g.translate(Math.round(X), Math.round(Y)); if (f.face < 0) g.scale(-1, 1); if (o.a) g.globalAlpha = o.a; g.drawImage(im, -FX, -FY); if (o.tint) g.drawImage(tinted(im, o.tint), -FX, -FY); g.restore(); }
const tc = new WeakMap(); function tinted(im, c) { let m = tc.get(im); if (!m) tc.set(im, m = {}); if (m[c]) return m[c]; const e = document.createElement('canvas'); e.width = im.width; e.height = im.height; const q = e.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, e.width, e.height); return m[c] = e; }
export function shadow(g, X, Y, y, k = 1) { const s = Math.max(0.35, 1 - y / 150) * k; g.globalAlpha = 0.4; disc(g, X, Y, 21 * s, 5 * s, '#120a22'); g.globalAlpha = 1; }
// Recorrido de la punta del arma durante los últimos ticks, relativo a los pies
export function trail(f, n = 7) { const m = PEOPLE[f.kind].m[f.mv], out = []; for (let i = n; i >= -0.01; i -= 0.25) { const t = f.t - i; if (t < 0) continue; const p = poseAt(m.tl, t), J = skeleton(p, { s: { iria: 1.03, tomasa: 1.05, sacristan: 1.2 }[f.kind] || 1 }), d = dir(p[10]), L = LEN[f.kind] * (J.s > 1.1 ? 1 : 1); out.push([[J.haN[0] + d[0] * L - FX, J.haN[1] + d[1] * L - FY], [J.haN[0] + d[0] * L * 0.45 - FX, J.haN[1] + d[1] * L * 0.45 - FY]]); } return out; }
