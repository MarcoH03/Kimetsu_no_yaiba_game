// "Forma grande": retratos de 80×80 con expresiones (normal, serio, enfado, alegre, dolor).
import { Pix, tones, mix } from './pixels.js';
import { LOOKS } from './looks.js';
import { BEASTS } from './beasts.js';
import { HEADS } from './heads.js';

const S = 80;
const lay = (out, f, sep = true) => { const l = new Pix(S, S); f(l); out.stamp(l, sep); };
const sh = t => (x, y) => (x > 0.72 ? t.l : x < 0.26 ? t.d : t.b);

const EXPR = {
  normal: { brow: 0, tilt: 0, lid: 0, mouth: 'line' }, serio: { brow: 1, tilt: 1, lid: 1, mouth: 'flat' }, enfado: { brow: 2, tilt: 3, lid: 1, mouth: 'shout' },
  alegre: { brow: -1, tilt: -1, lid: 0, mouth: 'smile' }, dolor: { brow: 0, tilt: -3, lid: 2, mouth: 'grit' }, sorpresa: { brow: -3, tilt: -1, lid: 0, mouth: 'o' },
};

function face(p, s, E, o = {}) { // rostro a tres cuartos, mirando a la derecha
  const W = o.wide || 0, hr = tones(o.hair), ink = '#1f1630';
  lay(p, l => l.poly([[31, 50], [46, 50], [48, 66], [29, 66]], null, (x, y) => (y < 0.45 ? s.d : s.b)));
  lay(p, l => {
    l.poly([[23 - W, 24], [54 + W, 24], [55 + W, 40], [53 + W, 48], [46 + W * 0.6, 57], [41, 59], [35, 57], [27 - W, 49], [23 - W, 40]], null, (x, y, px, py) => (px < 27 - W + (y > 0.7 ? (y - 0.7) * 26 : 0) ? s.d : px > 48 + W && y < 0.62 ? s.l : s.b));
    l.ellipse(23 - W, 41, 3.4, 5, s.b); l.ellipse(23 - W, 42, 1.6, 2.6, s.d);
  });
  const ey = 39, L = 33, Rr = 47 + (W >> 1), c = tones(o.eye || '#3a2a4a');
  for (const [x, w, k] of [[L, 5, -1], [Rr, 4, 1]]) {
    if (E.lid === 2) { p.line(x - w, ey + 1, x + w - 1, ey + 2, ink, 1); p.line(x - w + 1, ey + 2, x + w - 2, ey + 3, ink); }
    else {
      p.rect(x - w, ey - 2 + E.lid, w * 2, 6 - E.lid, '#f8f2e6'); p.rect(x - w, ey - 3 + E.lid, w * 2, 1, ink); p.rect(x - w - (k < 0 ? 1 : 0), ey - 2 + E.lid, w * 2 + 1, 1, ink);
      p.rect(x - 1, ey - 2 + E.lid, 4, 6 - E.lid, c.b); p.rect(x, ey - 1 + E.lid, 2, 4 - E.lid, ink); p.set(x + 2, ey - 1 + E.lid, '#ffffff'); p.rect(x - 1, ey + 2, 4, 1, c.l); p.rect(x - w + 1, ey + 4, w * 2 - 2, 1, s.d);
    }
    const by = ey - 7 + E.brow, t = E.tilt * k * -1, bw = o.brow || 2;
    p.line(x - w, by - (k < 0 ? E.tilt * 0.5 : -E.tilt * 0.5), x + w, by + (k < 0 ? E.tilt * 0.5 : -E.tilt * 0.5), hr.d, bw);
  }
  p.line(41 + W * 0.5, ey + 2, 43 + W * 0.5, ey + 7, s.d); p.set(42 + W * 0.5, ey + 8, s.d); p.set(43 + W * 0.5, ey + 6, s.l);
  const mx = 41, my = 52;
  if (E.mouth === 'line') p.line(mx - 3, my, mx + 4, my - 0.4, s.o); if (E.mouth === 'flat') { p.line(mx - 3, my, mx + 4, my, s.o); p.rect(mx - 1, my + 2, 4, 1, s.d); }
  if (E.mouth === 'smile') { p.poly([[mx - 5, my - 2], [mx + 7, my - 2.5], [mx + 4, my + 3], [mx - 1, my + 3]], '#6e2234'); p.rect(mx - 3, my - 2, 9, 2, '#fff6e6'); p.rect(mx, my + 2, 4, 1, '#d8606a'); }
  if (E.mouth === 'shout') { p.poly([[mx - 4, my - 3], [mx + 6, my - 4], [mx + 6, my + 4], [mx - 3, my + 4]], '#5a1628'); p.rect(mx - 3, my - 3, 9, 2, '#fff6e6'); p.rect(mx - 1, my + 2, 5, 2, '#d8606a'); }
  if (E.mouth === 'grit') { p.rect(mx - 4, my - 2, 10, 4, '#fff6e6'); p.rect(mx - 4, my, 10, 1, '#5a1628'); for (let i = 0; i < 4; i++) p.rect(mx - 3 + i * 3, my - 2, 1, 4, '#b79a9a'); }
  if (E.mouth === 'o') p.ellipse(mx + 1, my, 2.6, 3, '#5a1628');
  if (o.wrinkle) { p.line(29, 46, 31, 49, s.d); p.line(51, 46, 50, 49, s.d); p.line(35, 49, 34, 53, s.d); p.line(48, 49, 49, 52, s.d); p.line(30, 45, 33, 46, s.d); }
  if (o.freckles) for (const [a, b] of [[30, 47], [33, 48], [36, 47], [46, 47], [49, 48]]) p.set(a, b, s.d);
}
const shoulders = (p, t, tr, o = {}) => lay(p, l => { const w = o.w || 0; l.poly([[30, 60], [47, 60], [62 + w, 66], [70 + w, 80], [6 - w, 80], [14 - w, 66]], null, sh(t)); o.f?.(l, t, tr); });

const PEOPLE = {
  nara(p, E, L) {
    const h = tones(L.hair), a = tones(L.accent);
    lay(p, l => { for (const [x, y, r] of [[20, 26, 9], [17, 36, 8], [20, 46, 7], [58, 28, 7], [27, 16, 10], [40, 12, 11], [52, 17, 9]]) l.ellipse(x, y, r, r, null, (u, v) => (v < -0.4 ? h.l : u < -0.3 ? h.d : h.b)); });
    lay(p, l => { l.poly([[18, 26], [8, 38], [4, 52], [10, 50], [14, 58], [20, 40]], null, (x, y) => (y > 0.7 ? a.d : a.b)); });
    shoulders(p, tones(L.top), tones(L.trim), { f(l, t, tr) { l.poly([[24, 61], [54, 61], [60, 70], [38, 75], [16, 70]], t.b); for (let x = 10; x < 68; x++) { const y = 72 - Math.abs(x - 39) * 0.12 + ((x >> 2) & 1); l.rect(x, y, 1, 3, tr.b); } l.line(28, 62, 38, 72, t.d, 2); l.line(50, 62, 40, 72, t.l, 2); } });
    face(p, tones(L.skin), E, { hair: L.hair, eye: '#1f7a7c', freckles: 1 });
    lay(p, l => { for (const [x, y, r] of [[25, 31, 4], [22, 38, 4], [55, 31, 3.5], [31, 29, 4]]) l.ellipse(x, y, r, r, null, (u, v) => (v < -0.3 ? h.l : h.b)); });
    lay(p, l => l.poly([[17, 22], [30, 16], [48, 16], [60, 23], [59, 31], [46, 25], [30, 26], [18, 32]], null, (x, y) => (y < 0.3 ? a.l : x < 0.25 ? a.d : a.b)));
    p.line(22, 27, 34, 21, a.d); p.line(40, 21, 55, 25, a.l);
  },
  tomasa(p, E, L) {
    const h = tones(L.hair);
    lay(p, l => { l.ellipse(22, 11, 9, 8, null, (u, v) => (v < -0.2 ? h.l : u < -0.2 ? h.d : h.b)); l.ellipse(39, 26, 22, 18, null, (u, v) => (v < -0.6 ? h.l : u < -0.5 ? h.d : h.b)); });
    shoulders(p, tones(L.top), 0, { w: 7, f(l) { const a = tones('#d98a3a'); l.poly([[26, 66], [54, 66], [58, 80], [22, 80]], null, sh(a)); l.line(24, 60, 28, 68, a.d, 3); l.line(52, 60, 51, 68, a.l, 3); l.rect(37, 71, 6, 5, '#f0c05a'); } });
    face(p, tones(L.skin), E, { hair: L.hair, wide: 2, brow: 3, wrinkle: 1, eye: '#7a4a2a' });
    lay(p, l => { l.poly([[19, 34], [20, 20], [32, 13], [48, 13], [59, 21], [60, 34], [55, 28], [44, 24], [30, 27], [24, 33]], null, (x, y) => (y < 0.25 ? h.l : x < 0.25 ? h.d : h.b)); }); for (const x of [28, 35, 42, 49]) p.line(x, 15, x - 4, 25, h.d);
    p.ellipse(21, 48, 2, 2, '#f0c05a');
  },
  iria(p, E, L) {
    const h = tones(L.hair), T = tones(L.top), g = tones('#f1d6a0');
    lay(p, l => { l.poly([[20, 8], [10, 14], [4, 34], [6, 62], [14, 74], [16, 50], [22, 28], [28, 14]], null, (x, y) => (x > 0.6 ? h.l : x < 0.3 ? h.d : h.b)); l.ellipse(39, 26, 20, 18, h.b); });
    shoulders(p, T, 0, { f(l) { l.poly([[24, 60], [36, 60], [32, 72]], T.l); l.poly([[53, 60], [42, 60], [44, 72]], T.l); for (const y of [68, 73, 78]) { l.rect(28, y, 20, 1, g.b); l.rect(27, y - 1, 2, 3, g.l); l.rect(47, y - 1, 2, 3, g.l); } l.poly([[6, 71], [22, 65], [22, 70], [8, 77]], g.b); } });
    face(p, tones(L.skin), E, { hair: L.hair, eye: '#8a3a6a' });
    lay(p, l => { l.poly([[20, 44], [19, 24], [28, 12], [44, 9], [57, 17], [60, 34], [58, 42], [55, 28], [51, 33], [48, 24], [40, 32], [37, 25], [29, 34], [26, 30], [24, 50]], null, (x, y) => (y < 0.25 && x > 0.3 ? h.l : x < 0.22 ? h.d : h.b)); });
    lay(p, l => l.capsule(17, 13, 23, 17, 3, 3, tones('#e8e2f0')));
  },
  pio(p, E, L) {
    const h = tones(L.hair), a = tones(L.accent);
    lay(p, l => l.ellipse(37, 28, 18, 15, h.d));
    shoulders(p, tones(L.skin), 0, { f(l) { const v = tones(L.top); l.poly([[18, 65], [32, 62], [36, 80], [14, 80]], null, sh(v)); l.poly([[46, 62], [58, 65], [62, 80], [42, 80]], null, sh(v)); for (let y = 66; y < 80; y += 3) { l.line(16, y, 34, y, v.d); l.line(45, y, 61, y, v.d); } } });
    face(p, tones(L.skin), E, { hair: L.hair, eye: '#4a7a5a', freckles: 1 });
    lay(p, l => { l.poly([[24, 58], [54, 57], [57, 65], [40, 70], [20, 66]], null, (x, y) => (y > 0.7 ? a.d : a.b)); l.poly([[20, 62], [8, 70], [3, 80], [16, 80], [24, 68]], null, sh(a)); });
    lay(p, l => l.poly([[22, 30], [18, 16], [26, 18], [26, 6], [35, 12], [42, 2], [47, 11], [58, 6], [56, 15], [64, 20], [55, 27], [44, 24], [32, 26]], null, (x, y) => (y < 0.35 ? h.l : x < 0.3 ? h.d : h.b)));
    for (const [x, r] of [[33, 7.4], [48, 6.6]]) p.fill(x - 9, 30, x + 9, 50, (q, w) => { const d = Math.hypot(q - x, w - 40); return d < r + 0.4 && d > r - 1 ? '#e8e4d0' : null; }); p.line(40, 39, 41, 39, '#e8e4d0'); p.line(25, 39, 22, 38, '#e8e4d0');
  },
  gente(p, E, L, id) { // vecindario: a partir del vestuario del sprite
    const h = tones(L.hair), a = tones(L.accent || L.trim), hd = L.head, w = L.width > 1.3 ? 3 : 0;
    lay(p, l => l.ellipse(38, 28, 20 + w, 18, null, (u, v) => (v < -0.5 ? h.l : u < -0.4 ? h.d : h.b)));
    if (hd === 'mono') lay(p, l => l.ellipse(27, 9, 8, 7, null, (u, v) => (v < -0.2 ? h.l : h.b)));
    const tr = tones(L.trim); shoulders(p, tones(L.top), 0, { w: w * 2, f(l) { l.poly([[29, 61], [48, 61], [39, 73]], tr.b); l.line(29, 61, 39, 73, tr.d, 1); } });
    face(p, tones(L.skin), E, { hair: L.hair, wide: w, wrinkle: ['remedios', 'bastian'].includes(id), eye: '#5a3a2a' });
    if (hd === 'sombrero') { if (id === 'bastian') lay(p, l => l.poly([[24, 46], [34, 49], [48, 48], [56, 44], [52, 60], [40, 67], [28, 60]], null, (x, y) => (y < 0.2 ? h.l : h.b))); if (id === 'bastian') p.rect(38, 52, 7, 2, '#5a1628'); lay(p, l => { l.poly([[4, 30], [76, 28], [70, 34], [40, 31], [10, 36]], null, (x, y) => (y < 0.4 ? a.l : a.d)); l.poly([[22, 30], [25, 12], [38, 8], [54, 12], [58, 29]], null, sh(a)); l.poly([[22, 30], [23, 24], [57, 23], [58, 29]], a.d); }); }
    else if (hd === 'gorro') { lay(p, l => { l.poly([[17 - w, 31], [18, 16], [30, 8], [48, 8], [59, 18], [61 + w, 30], [40, 26]], null, sh(a)); }); p.line(18 - w, 29, 40, 25, a.d, 3); p.line(40, 25, 60 + w, 28, a.d, 3); }
    else lay(p, l => l.poly([[18, 40], [19, 22], [30, 12], [48, 12], [58, 22], [59, 36], [52, 26], [38, 23], [26, 30], [22, 42]], null, (x, y) => (y < 0.3 ? h.l : x < 0.25 ? h.d : h.b)));
  },
  posta(p, E) { // la gaviota mensajera
    const w = tones('#f3f0ea'), g = tones('#8fa3b8'), o = tones('#f2a03c'), r = tones('#c24a4e');
    lay(p, l => { l.poly([[10, 80], [14, 58], [28, 46], [54, 48], [64, 62], [66, 80]], null, sh(w)); l.poly([[4, 80], [8, 60], [22, 52], [28, 66], [26, 80]], null, sh(g)); });
    lay(p, l => l.ellipse(40, 30, 18, 17, null, (u, v) => (u < -0.45 ? w.d : v < -0.3 ? w.l : w.b)));
    lay(p, l => { l.poly([[52, 28], [66, 30], [74, 36], [73, 42], [68, 39], [52, 39]], null, (x, y) => (y < 0.3 ? o.l : y > 0.65 ? o.d : o.b)); l.line(54, 36, 69, 37, o.d); if (E.mouth !== 'line') l.poly([[53, 38], [68, 40], [58, 46], [52, 43]], '#7a2434'); });
    p.ellipse(45, 26, 4.4, 4.6, '#f6d04a'); p.ellipse(46, 26, 2.4, 2.8, '#1f1630'); p.set(47, 25, '#ffffff'); if (E.lid) p.line(40, 21 - E.tilt * 0.3, 50, 22 + E.tilt * 0.6, w.d, 3);
    lay(p, l => { l.poly([[24, 47], [56, 47], [60, 54], [40, 60], [20, 54]], null, sh(r)); l.rect(36, 55, 12, 9, '#e0a848'); l.rect(36, 55, 12, 2, '#ffe0a0'); l.line(36, 57, 42, 61, '#a3591f'); l.line(47, 57, 42, 61, '#a3591f'); });
    lay(p, l => { const c = tones('#3d6c96'); l.poly([[24, 17], [28, 6], [50, 5], [56, 15]], null, sh(c)); l.poly([[22, 19], [24, 14], [58, 12], [62, 18]], c.d); l.rect(38, 7, 5, 4, '#f2b632'); });
  },
};

function monster(id) { // ampliación con detalle del sprite de batalla
  const out = new Pix(S, S);
  if (BEASTS[id]) { const b = BEASTS[id].draw('attack', 0.15), k = id === 'madre' ? [62, 12, 1] : id === 'polilla' ? [24, 14, 2] : [12, 12, 2]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = b.get(Math.floor(x / k[2]) + k[0], Math.floor(y / k[2]) + k[1]); if (c) out.set(x, y, c); } return out; }
  const L = LOOKS[id], hd = HEADS[L.head], pal = hd.pal(L); lay(out, l => l.poly([[24, 58], [58, 58], [80, 72], [80, 80], [0, 80], [2, 70]], null, sh(tones(L.top))));
  const k = 4, ox = 10, oy = 74 - hd.rows.length * k; hd.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) out.rect(ox + i * k, oy + j * k, k, k, pal[r[i]]); });
  // suaviza los escalones de la ampliación
  const src = out.a.slice(); for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const g = (a, b) => src[(y + b) * S + x + a], m = g(0, 0); if (g(-1, 0) && g(-1, 0) === g(0, -1) && g(-1, 0) !== m && g(1, 0) === m) out.a[y * S + x] = g(-1, 0); else if (g(1, 0) && g(1, 0) === g(0, -1) && g(1, 0) !== m && g(-1, 0) === m) out.a[y * S + x] = g(1, 0); }
  return out;
}

const cache = new Map();
export function portrait(id, expr = 'normal') {
  const key = id + expr; if (cache.has(key)) return cache.get(key);
  let p = new Pix(S, S); const E = EXPR[expr] || EXPR.normal, L = LOOKS[id];
  if (PEOPLE[id] && id !== 'gente') PEOPLE[id](p, E, L); else if (BEASTS[id] || ['capucha', 'campana'].includes(L?.head)) p = monster(id); else if (L) PEOPLE.gente(p, E, L, id);
  p.outline('#1a1430'); const c = p.canvas(); cache.set(key, c); return c;
}
