// Efectos: tajos, ondas, impactos y partículas. Todo se hornea por cuadros.
import { Pix, mix } from './pixels.js';
import { TIMBRES, MOVES } from '../sim/moves.js';

const cache = new Map();
const bake = (key, f) => { if (!cache.has(key)) cache.set(key, f()); return cache.get(key); };

// Media luna con cola: a0→a1 en grados (0 = delante, -90 = arriba)
function crescent(r, a0, a1, th, p, C) {
  const s = r * 2 + 6, c = s / 2, x = new Pix(s, s), rot = a1 > a0 ? 1 : -1;
  x.fill(0, 0, s - 1, s - 1, (i, j) => {
    const dx = i - c, dy = (j - c) * 1.12, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx) * 57.3; while ((a - a0) * rot < 0) a += 360 * rot; const u = (a - a0) / (a1 - a0); if (u < 0 || u > 1) return null;
    const head = Math.min(1, p * 2.2), tail = Math.max(0, (p - 0.35) / 0.65); if (u > head || u < tail) return null;
    const v = (u - tail) / (head - tail || 1), w = th * Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.62) * (1 - tail * 0.5), o = r - d; if (o < 0 || o > w) return null;
    const q = o / w; if (v < 0.35 && (i + j) % 2) return null; return q < 0.22 ? '#ffffff' : q < 0.5 ? C.color2 : q < 0.82 ? C.color : C.dark;
  });
  return x.canvas();
}
function ring(rx, ry, p, C) { const w = Math.ceil(rx) * 2 + 6, h = Math.ceil(ry) * 2 + 6, x = new Pix(w, h), e = Math.sqrt(p); x.fill(0, 0, w - 1, h - 1, (i, j) => { const d = Math.hypot((i - w / 2) / rx, (j - h / 2) / ry) / (e || 0.01), t = 0.3 * (1 - p) + 0.05; if (d > 1 || d < 1 - t) return null; const q = (1 - d) / t; if (p > 0.55 && (i + j) % 2) return null; return q < 0.25 ? '#ffffff' : q < 0.6 ? C.color2 : q < 0.85 ? C.color : C.dark; }); return x.canvas(); }
function star(r, p, C, n = 4) { const s = r * 2 + 4, x = new Pix(s, s); x.fill(0, 0, s - 1, s - 1, (i, j) => { const dx = i - s / 2, dy = j - s / 2, d = Math.hypot(dx, dy) / r, a = Math.atan2(dy, dx), k = Math.abs(Math.cos(a * n / 2)) ** 5 * (1 - p * 0.4) + 0.2 * (1 - p); if (d > k || d < p * 0.75 * k) return null; return d < k * 0.45 ? '#ffffff' : d < k * 0.75 ? C.color2 : C.color; }); return x.canvas(); }
function bell(C) { const x = new Pix(110, 112); x.poly([[42, 10], [67, 10], [76, 26], [82, 66], [98, 96], [11, 96], [27, 66], [33, 26]], null, (a, b) => (b > 0.9 ? C.dark : b > 0.8 && b < 0.84 ? C.dark : a > 0.72 ? '#ffffff' : a > 0.56 ? C.color2 : a < 0.24 ? C.dark : C.color)); x.ellipse(55, 8, 7, 6, C.color); x.ellipse(55, 8, 3, 3, C.dark); x.ellipse(55, 101, 9, 7, C.dark); x.outline(mix(C.dark, '#1a0f20', 0.6)); return x.canvas(); }

const PROJ = {
  anillo: (f, C) => { const x = new Pix(34, 44); x.fill(0, 0, 33, 43, (i, j) => { const d = Math.hypot((i - 15) / (9 + (f & 1)), (j - 22) / 20); return d < 1 && d > 0.62 ? (i > 18 ? '#ffffff' : i > 12 ? C.color2 : C.color) : d >= 1 && d < 1.12 ? C.dark : null; }); return x; },
  corte: (f, C) => { const x = new Pix(28, 36); x.fill(0, 0, 27, 35, (i, j) => { const a = Math.hypot(i - 6, j - 18), b = Math.hypot(i + 2, j - 18); return a < 18 && b > 19 + (f & 1) ? (a > 15.5 ? '#ffffff' : a > 12.5 ? C.color2 : C.color) : null; }); return x; },
  soplo: (f, C) => { const x = new Pix(38, 18); x.fill(0, 0, 37, 17, (i, j) => { const y = j - 9 - Math.sin(i * 0.4 + f * 1.57) * 1.8, w = i > 26 ? (37 - i) * 0.55 : i * 0.2; return Math.abs(y) < w ? (Math.abs(y) < w * 0.4 ? '#ffffff' : i > 20 ? C.color2 : (i + j) % 3 ? C.color : null) : null; }); return x; },
  onda: (f, C) => { const x = new Pix(38, 36); x.fill(0, 0, 37, 35, (i, j) => { const h = 30 * Math.max(0, Math.sin((i / 37) ** 1.4 * Math.PI)) * (0.8 + 0.25 * Math.sin(i * 1.7 + f * 2)); const y = 35 - j; return y < h ? (y > h * 0.75 ? '#ffffff' : y > h * 0.5 ? C.color2 : y > h * 0.22 ? C.color : C.dark) : null; }); return x; },
  torbellino: (f, C) => { const x = new Pix(48, 72); x.fill(0, 0, 47, 71, (i, j) => { const w = 7 + j * -0.0 + (71 - j) * 0.22, c = 24 + Math.sin(j * 0.12 + f * 1.57) * 3, d = (i - c) / w; if (Math.abs(d) > 1) return null; const s = (j * 0.55 + d * 5 + f * 2.2) % 5; return s < 1.1 ? '#ffffff' : s < 2.3 ? C.color2 : s < 3.3 ? C.color : null; }); return x; },
  lana: (f, C) => { const x = new Pix(22, 22); x.ellipse(11, 11, 8, 8, null, (u, v) => { const q = Math.sin(u * 7 + v * 5 + f * 1.57) * 0.5 - v * 0.6; return q > 0.4 ? C.color2 : q < -0.4 ? C.dark : C.color; }); x.line(3, 14, 0, 17, C.color); return x.outline('#1c1430'); },
  polvillo: (f, C) => { const x = new Pix(22, 22); x.fill(0, 0, 21, 21, (i, j) => { const d = Math.hypot(i - 11, j - 11), n = Math.sin(i * 12.9 + j * 78.2 + f * 3) * 43758; return d < 10 && (n - Math.floor(n)) > d / 11 ? (d < 4 ? '#fff0b8' : d < 7 ? '#f2b03c' : '#b5523c') : null; }); return x; },
};

export class Fx {
  constructor() { this.list = []; this.parts = []; this.texts = []; this.shake = 0; this.flash = 0; this.flashC = '#fff'; }
  add(o) { this.list.push({ t: 0, n: 14, ...o }); if (this.list.length > 60) this.list.shift(); }
  burst(x, y, n, cols, o = {}) { for (let i = 0; i < n; i++) { const a = o.a !== undefined ? o.a + (Math.random() - 0.5) * (o.spread ?? 1.4) : Math.random() * 6.283, v = (o.v || 2.4) * (0.35 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0.1, life: (o.life || 24) * (0.6 + Math.random() * 0.7), c: cols[Math.random() * cols.length | 0], s: Math.random() < 0.3 ? 2 : 1 }); } if (this.parts.length > 260) this.parts.splice(0, this.parts.length - 260); }
  text(x, y, s, c, big) { this.texts.push({ x, y, s, c, t: 0, big }); if (this.texts.length > 24) this.texts.shift(); }
  // Traduce un evento de la simulación a imagen
  on(e, w, f) {
    const L = TIMBRES.lana, m = e.mv && MOVES[e.mv], hero = f && TIMBRES[m?.timbre] || (f && TIMBRES[f.timbre]) || L, y = e.y;
    switch (e.e) {
      case 'swing': {
        const d = e.face, k = m.fx, C = m.tech ? TIMBRES[m.timbre] : m.basic ? { color: '#ffe2a0', color2: '#fffbe6', dark: mix(hero.color, '#ffffff', 0.2) } : L, g = 1 + 0.3 * (e.c || 0), at = (o) => this.add({ x: e.x, y, face: d, C, ...o });
        if (k === 'arco') at({ k: 'cres', r: 30, a: [-120, 60], th: 11, ox: 6, oy: -24, n: 11 }); if (k === 'arcoUp') at({ k: 'cres', r: Math.round(34 * g), a: [80, -110], th: 13, ox: 6, oy: -26, n: 12 });
        if (k === 'arcoBig' || k === 'arcoGris') at({ k: 'cres', r: Math.round((k === 'arcoGris' ? 50 : 40) * g), a: e.n ? [80, -120] : [-140, 70], th: 17, ox: 6, oy: k === 'arcoGris' ? -30 : -24, n: 14 });
        if (k === 'garra') for (const i of [0, 1, 2]) at({ k: 'cres', r: 26 - i * 5, a: [-110, 50], th: 4, ox: 12, oy: -24 + i * 3, n: 11 });
        if (k === 'linea') { at({ k: 'line', len: 74 * g, w: 7, ox: 4, oy: -25, n: 12 }); at({ k: 'star', r: 13, ox: 60, oy: -25, n: 9 }); }
        if (k === 'cuerdaLarga') { at({ k: 'line', len: 175 * g, w: 11, ox: 4, oy: -24, n: 18 }); at({ k: 'line', len: 150 * g, w: 3, ox: 10, oy: -30, n: 22 }); at({ k: 'line', len: 150 * g, w: 3, ox: 10, oy: -18, n: 22 }); this.shake = 4; }
        if (k === 'impacto' || k === 'corazon' || k === 'campana') { const R = k === 'impacto' ? 38 : k === 'campana' ? 110 : 90 + e.n * 40; at({ k: 'ring', rx: Math.round(R * g), ry: Math.round(R * 0.26), ox: k === 'corazon' ? 0 : k === 'campana' ? 46 : 26, oy: 0, abs: 1, n: 18 }); if (k === 'impacto') at({ k: 'cres', r: 40, a: [-150, 60], th: 16, ox: 4, oy: -22, n: 13 }); this.shake = k === 'impacto' ? 5 : 11; this.burst(e.x + d * 28, 0, k === 'impacto' ? 14 : 34, ['#d9c8a8', C.color2, C.color], { a: -1.57, spread: 2.2, v: 3.4, g: 0.16 }); }
        if (k === 'corona') { at({ k: 'ring', rx: Math.round(58 * g), ry: Math.round(24 * g), ox: 0, oy: -20, n: 17 }); at({ k: 'ring', rx: Math.round(44 * g), ry: Math.round(15 * g), ox: 0, oy: -30, n: 21 }); }
        if (k === 'destello') at({ k: 'star', r: 16, ox: 20, oy: -24, n: 11 });
        if (k === 'polvo') this.burst(e.x, 0, 12, ['#d9c8a8', '#a99880'], { a: d > 0 ? 3.6 : -0.4, v: 2.6 });
        if (k === 'cuerdaFinal') { at({ k: 'line', len: 330, w: 5, ox: -20, oy: -26, n: 30 }); this.after = { t: 26, x: e.x, d, C }; }
        if (k === 'vendaval') this.flashOn(C.color2, 8);
        if (m.final) this.flashOn('#ffffff', 7); break;
      }
      case 'final': { const C = TIMBRES[m.timbre]; this.flashOn(C.color2, 10); if (m.fx === 'campana') this.add({ k: 'bell', x: e.x + f.face * 46, y: 0, C, n: 58, face: 1 }); this.add({ k: 'ring', x: e.x, y: e.y - 22, ox: 0, oy: 0, rx: 80, ry: 60, C, n: 24, face: 1 }); break; }
      case 'hit': { const C = TIMBRES[e.timbre] || (f?.hero ? L : { color: '#ffd27a', color2: '#fff6d8', dark: '#c2664a' }); this.add({ k: 'star', x: e.x, y, r: e.big ? 24 : 15, C, n: e.big ? 13 : 9, face: 1, ox: 0, oy: 0, spikes: e.big ? 6 : 4 }); this.burst(e.x, y, e.big ? 14 : 7, f?.hero ? ['#ffffff', C.color] : ['#cfc4e0', '#8f86a6', C.color2], { a: e.dir > 0 ? -0.3 : 3.44, spread: 1.8, v: e.big ? 4 : 2.8 }); this.text(e.x, y - 16, String(Math.max(1, Math.round(e.n))), f?.hero ? '#ff8a7a' : e.big ? '#ffd24a' : '#fff6e0', e.big); this.shake = Math.max(this.shake, e.big ? 6 : 2); break; }
      case 'block': this.add({ k: 'star', x: e.x, y, r: 10, C: { color: '#9fc4e0', color2: '#e8f6ff', dark: '#4a6a90' }, n: 8, face: 1, ox: 0, oy: 0 }); this.burst(e.x, y, 5, ['#ffe9a0', '#ffffff'], { v: 2.4 }); break;
      case 'parry': { const C = { color: '#7fe0e0', color2: '#e6ffff', dark: '#2c7a94' }; this.add({ k: 'ring', x: e.x, y, rx: 40, ry: 40, C, n: 18, face: 1, ox: 0, oy: 0 }); this.add({ k: 'star', x: e.x, y, r: 26, C, n: 14, face: 1, ox: 0, oy: 0, spikes: 6 }); this.text(e.x, y - 26, '¡PERFECTO!', '#9ff5f0', 1); this.shake = 4; break; }
      case 'guardbreak': this.text(e.x, y - 54, 'GUARDIA ROTA', '#ff9a6a', 1); this.shake = 6; break;
      case 'broken': this.text(e.x, y - 58, '¡HOJA ROTA!', '#ff6a5a', 1); this.burst(e.x, y - 26, 20, ['#e09a3e', '#fff1b8', '#a3591f'], { v: 3.4, g: 0.18, life: 40 }); this.shake = 7; break;
      case 'stagger': this.text(e.x, y - 78, '¡SE TAMBALEA!', '#ffd24a', 1); break;
      case 'tell': this.add({ k: 'star', x: e.x, y: y - (f?.h || 30) - 6, r: e.unb ? 13 : 8, C: e.unb ? { color: '#ff4a4a', color2: '#ffc0a8', dark: '#8a1c2c' } : { color: '#ffd24a', color2: '#fff8d0', dark: '#a3591f' }, n: 16, face: 1, ox: 0, oy: 0 }); break;
      case 'charged': this.add({ k: 'ring', x: e.x, y: y - 22, rx: 26, ry: 30, C: hero, n: 14, face: 1, ox: 0, oy: 0 }); this.flashF = e.id; break;
      case 'breath': this.add({ k: 'ring', x: e.x, y: y - 14, rx: 22, ry: 18, C: { color: '#8fd0c0', color2: '#e0fff4', dark: '#3a7a80' }, n: 20, face: 1, ox: 0, oy: 0 }); break;
      case 'jump': case 'land': this.burst(e.x, 0, 5, ['#d9d0c0', '#a99e94'], { a: -1.57, spread: 3, v: 1.2, g: 0.04, life: 16 }); break;
      case 'thud': this.burst(e.x, 0, 10, ['#d9d0c0', '#a99e94'], { a: -1.57, spread: 3, v: 2, g: 0.06 }); this.shake = Math.max(this.shake, 3); break;
      case 'fizz': this.burst(e.x, y, 6, e.k === 'lana' || e.k === 'polvillo' ? ['#b7a6d8', '#f2b03c'] : ['#ffffff', '#ffe2a0'], { v: 1.6, life: 14 }); break;
      case 'ko': if (!f?.hero) this.burst(e.x, y - 20, 34, ['#cfc4e0', '#8f86a6', '#efe9ff', '#4b3a70'], { v: 2.6, g: -0.02, life: 46 }); this.shake = 6; break;
      case 'heal': this.text(e.x, y - 50, '+' + e.n, '#9be08a', 1); this.burst(e.x, y - 20, 12, ['#9be08a', '#e6ffd8'], { a: -1.57, v: 1.6, g: -0.03, life: 34 }); break;
    }
  }
  flashOn(c, n) { this.flash = n; this.flashC = c; }
  step() {
    for (const o of this.list) o.t++; this.list = this.list.filter(o => o.t < o.n);
    for (const p of this.parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.96; p.life--; if (p.y > 0 && p.g > 0) { p.y = 0; p.vy *= -0.4; } } this.parts = this.parts.filter(p => p.life > 0);
    for (const t of this.texts) t.t++; this.texts = this.texts.filter(t => t.t < 46); if (this.shake > 0) this.shake *= 0.84; if (this.shake < 0.4) this.shake = 0; if (this.flash > 0) this.flash--;
    if (this.after && --this.after.t <= 0) { const a = this.after; this.after = null; for (let i = 0; i < 9; i++) this.add({ k: 'line', x: a.x + a.d * (20 + i * 22), y: 0, face: a.d, C: a.C, len: 90, w: 7, ox: -45, oy: -14 - (i * 17) % 60, n: 14 + i }); this.shake = 11; this.flashOn('#ffffff', 5); }
  }
  draw(g, cam, gy) {
    for (const o of this.list) {
      const p = o.t / o.n, q = Math.floor(p * 8), C = o.C, k = [o.k, q, C.color, o.r, o.rx, o.a, o.th, o.len | 0, o.w, o.spikes].join(); let im, cx = o.x + o.ox * o.face - cam, cy = (o.abs ? 0 : o.y) + o.oy + gy;
      if (o.k === 'cres') im = bake(k, () => crescent(o.r, o.a[0], o.a[1], o.th, (q + 0.6) / 8, C)); else if (o.k === 'ring') im = bake(k, () => ring(o.rx, o.ry, (q + 0.8) / 8, C)); else if (o.k === 'star') im = bake(k, () => star(o.r, q / 8, C, o.spikes));
      else if (o.k === 'bell') { im = bake('bell' + C.color, () => bell(C)); const y = Math.min(0, -190 + Math.max(0, o.t - 12) ** 2 * 0.42); if (o.t > 40 && o.t % 2) continue; g.drawImage(im, cx - 55 | 0, gy + y - 108 | 0); continue; }
      else if (o.k === 'line') { const w = Math.max(1, Math.round(o.w * (1 - p))), L = Math.round(o.len), x = (o.face > 0 ? cx : cx - L) | 0; g.fillStyle = C.dark; g.fillRect(x, cy - (w >> 1) - 1 | 0, L, w + 2); g.fillStyle = C.color; g.fillRect(x, cy - (w >> 1) | 0, L, w); g.fillStyle = '#ffffff'; g.fillRect(x + 4, cy | 0, L - 8, Math.max(1, w >> 1)); continue; }
      if (o.face < 0) { g.save(); g.translate(cx | 0, 0); g.scale(-1, 1); g.drawImage(im, -im.width / 2 | 0, cy - im.height / 2 | 0); g.restore(); } else g.drawImage(im, cx - im.width / 2 | 0, cy - im.height / 2 | 0);
    }
    for (const p of this.parts) { g.fillStyle = p.c; g.fillRect(p.x - cam | 0, p.y + gy | 0, p.s, p.s); }
  }
}
export function drawProj(g, p, cam, gy, tick) {
  const C = TIMBRES[MOVES[p.mv]?.timbre] || TIMBRES.lana, f = (tick >> 2) & 3, im = bake('p' + p.k + f + C.color, () => PROJ[p.k](f, C).canvas()), s = 1 + 0.4 * (p.c || 0), w = im.width * s | 0, h = im.height * s | 0, x = p.x - cam | 0, y = p.ground ? gy - h : p.y + gy - h / 2 | 0;
  g.save(); g.translate(x, y); if (p.face < 0) g.scale(-1, 1); g.drawImage(im, -w / 2 | 0, 0, w, h); g.restore();
}
