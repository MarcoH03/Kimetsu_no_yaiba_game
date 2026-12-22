// Sordinas sin forma humana: pelusas, polillas y la Madre Polilla.
import { Pix, tones, mix } from './pixels.js';

const noise = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return n - Math.floor(n); };

function pelusa(st, u) {
  const p = new Pix(56, 48), cx = 26, w = Math.sin(u * 6.283);
  let sq = w * 0.8, y = 34, open = 0, tilt = 0;
  if (st === 'windup') { sq = 3; } if (st === 'attack') { sq = -2.5; open = 1; tilt = 3; y = 30; } if (st === 'hurt') { sq = -1; tilt = -3; } if (st === 'air') sq = -2;
  const rx = 10 + sq * 0.7, ry = 9.5 - sq * 0.8, t = tones('#8f86a6'), b = 41 - ry;
  if (st === 'down') { p.ellipse(cx, 40, 13, 3.4, null, (x, yy) => yy < -0.2 ? t.l : t.b); return p.outline('#161026'); }
  const yy = Math.min(y, b);
  for (const s of [-5, 4]) p.capsule(cx + s, yy + ry - 2, cx + s + (st === 'attack' ? 3 : 0), Math.min(43, yy + ry + 3), 1.8, 2.2, tones('#4b4264'));
  p.fill(cx - 15, yy - 15, cx + 15, yy + 15, (x, q) => {
    const dx = (x - cx - tilt * (yy - q) / 14) / rx, dy = (q - yy) / ry, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
    const edge = 1 + 0.11 * Math.sin(a * 9 + 1) + 0.06 * Math.sin(a * 17 + u * 6);
    if (r > edge) return null;
    const l = -dy * 0.8 + dx * 0.45 + (noise(x, q) - 0.5) * 0.55;
    return l > 0.5 ? t.l : l < -0.25 ? t.d : t.b;
  });
  // hebras sueltas y botones por ojos
  p.line(cx - 7, yy - ry, cx - 11, yy - ry - 5, t.b); p.line(cx - 2, yy - ry - 1, cx - 3, yy - ry - 6, t.l);
  for (const ex of [2, 7]) { p.ellipse(cx + ex + tilt / 2, yy - 2, 1.8, 2, st === 'hurt' ? '#f6efe2' : '#ffb347'); p.set(cx + ex + tilt / 2, yy - 2, '#241531'); }
  if (open) { p.ellipse(cx + 6, yy + 4, 4.5, 3.6, '#2a1230'); for (const k of [3, 6, 9]) { p.set(cx + k, yy + 1, '#f6efe2'); p.set(cx + k, yy + 2, '#f6efe2'); p.set(cx + k - 1, yy + 6, '#f6efe2'); } }
  else p.line(cx + 2, yy + 3, cx + 8, yy + 3, '#2a1230');
  return p.outline('#161026');
}

function wing(p, x, y, len, ang, t, spot, chord) {
  const c = Math.cos(ang), s = Math.sin(ang);
  p.fill(x - len, y - len, x + len, y + len, (px, py) => {
    const dx = px - x, dy = py - y, a = (dx * c + dy * s) / len, b = (-dx * s + dy * c) / (len * chord);
    if (a < 0 || a > 1) return null;
    const lim = Math.sin(Math.min(1, a * 1.12 + 0.05) * Math.PI * 0.72) * (1 - 0.06 * Math.sin(a * 24));
    if (Math.abs(b) > lim * 0.5) return null;
    const e = Math.hypot((a - 0.66) * 1.6, b * 0.9);
    if (e < 0.09) return '#1c1228'; if (e < 0.17) return spot; if (e < 0.21) return t.d;
    return a > 0.88 ? t.l : Math.abs(b) > lim * 0.38 ? t.d : (Math.round(a * 14) % 4 === 0 ? t.d : t.b);
  });
}

function polilla(st, u) {
  const p = new Pix(64, 56), f = Math.sin(u * 6.283), cx = 32, cy = 30;
  const t = tones('#a58fa0'), b = tones('#d9cdb8');
  const sp = st === 'attack' ? -0.5 : f * 0.75, dn = st === 'down';
  wing(p, cx - 2, cy - 2, 21, dn ? 2.9 : -2.6 + sp, { b: t.d, d: mix(t.d, '#120e22', 0.4), l: t.b }, '#b5523c', 0.75);
  p.capsule(cx - 6, cy + 5, cx + 1, cy - 1, 3.6, 4.2, b);
  p.capsule(cx + 4, cy - 4, cx + 5, cy - 4, 3.8, 3.4, b);
  for (const k of [0, 3, 6]) p.line(cx - 6 + k * 1.2, cy + 5 - k * 0.8, cx - 3 + k * 1.2, cy + 8 - k * 0.8, b.d);
  p.line(cx + 6, cy - 7, cx + 9, cy - 13, b.d); p.line(cx + 7, cy - 7, cx + 13, cy - 11, b.d);
  p.ellipse(cx + 6, cy - 4, 1.7, 2, st === 'hurt' ? '#f6efe2' : '#ff7a5c');
  if (st === 'attack') p.line(cx + 8, cy - 2, cx + 17, cy + 3, '#f6efe2', 1);
  for (const k of [0, 3]) p.line(cx - 1 + k, cy + 2, cx + 2 + k, cy + 8, '#4b3a50');
  wing(p, cx - 2, cy - 3, 21, dn ? 0.25 : -2.05 + sp * 0.9, t, '#e8743c', 0.72);
  return p.outline('#160f24');
}

function madre(st, u) {
  const p = new Pix(176, 136), f = Math.sin(u * 6.283), cx = 84, cy = 68;
  const t = tones('#6b4a78'), t2 = tones('#8f5a7c'), b = tones('#d8c9b0'), dn = st === 'down';
  let sp = f * 0.3, head = 0, claw = 0;
  if (st === 'windup') { sp = 0.55 + f * 0.05; head = -4; claw = -1; } if (st === 'attack') { sp = -0.45; head = 6; claw = 1; } if (st === 'hurt') { sp = 0.8; head = -6; }
  if (dn) sp = 1.5;
  const td = { b: t.d, d: mix(t.d, '#120e22', 0.45), l: t.b };
  wing(p, cx - 4, cy - 12, 70, -2.5 + sp, td, '#d99a3a', 0.72); wing(p, cx - 4, cy + 2, 46, 2.6 - sp * 0.6, td, '#b5523c', 0.8);
  wing(p, cx - 2, cy - 10, 66, -2.12 + sp * 0.9, t2, '#f2b03c', 0.7); wing(p, cx - 3, cy + 3, 44, 2.25 - sp * 0.6, t, '#d8683c', 0.78);
  // abdomen trenzado como cuerda
  for (let i = 9; i >= 0; i--) { const a = i / 9, x = cx - 4 - a * 14 + Math.sin(u * 6.283 + a * 2) * 2 * a, y = cy + 6 + a * 38; p.capsule(x - 3, y, x + 4, y - 3, 7.5 - a * 5, 7.5 - a * 5, i % 2 ? b : tones('#b99a86')); }
  p.capsule(cx - 4, cy + 4, cx + 4, cy - 14, 10, 11.5, b);
  p.fill(cx - 16, cy - 28, cx + 18, cy - 4, (x, y) => { // gola de fieltro
    const d = Math.hypot((x - cx - 2) / 16, (y - cy + 14) / 9), a = Math.atan2(y - cy + 14, x - cx - 2);
    return d < 1 + 0.12 * Math.sin(a * 13) && d > 0.35 ? (y < cy - 16 ? b.l : noise(x, y) > 0.6 ? b.d : b.b) : null;
  });
  const hx = cx + 9 + head, hy = cy - 27 + Math.abs(head) * 0.3;
  p.ellipse(hx, hy, 9.5, 8.5, null, (x, y) => y < -0.45 ? t2.l : x < -0.4 ? t2.d : t2.b);
  for (const [dx, k] of [[-3, 0], [3, 1]]) for (let i = 0; i < 16; i++) { // antenas plumosas
    const x = hx + dx + i * (k ? 1.1 : 0.35), y = hy - 7 - i * 1.2 + i * i * 0.025 + f; p.set(x, y, b.l); if (i % 2) { p.set(x - 2, y - 1, b.b); p.set(x - 1, y, b.b); p.set(x + 2, y - 1, b.b); p.set(x + 1, y, b.b); }
  }
  const ec = st === 'hurt' ? '#f6efe2' : '#ffd24a';
  for (const [ex, ey, r] of [[4, -1, 2.6], [-2, 0, 2], [7, -4, 1.4], [1, -5, 1.4]]) { p.ellipse(hx + ex, hy + ey, r, r, ec); p.set(hx + ex + 0.4, hy + ey, '#3a1020'); }
  p.line(hx + 3, hy + 6, hx + 9, hy + 5, '#2a1230', 2); for (const k of [3, 6, 9]) p.set(hx + k, hy + 7, '#f6efe2');
  for (const [ox, oy, l] of [[6, -8, 1], [2, 0, 0.8]]) { // brazos-guadaña
    const a = [cx + ox, cy + oy], e = claw < 0 ? [a[0] + 10 * l, a[1] - 12] : claw > 0 ? [a[0] + 20 * l, a[1] - 2] : [a[0] + 14 * l, a[1] + 6 + f];
    const h = claw < 0 ? [e[0] + 2, e[1] - 20 * l] : claw > 0 ? [e[0] + 24 * l, e[1] + 9] : [e[0] + 9 * l, e[1] - 15 * l];
    p.capsule(a[0], a[1], e[0], e[1], 3, 2.4, tones('#5a3a5c')); p.capsule(e[0], e[1], h[0], h[1], 2.8, 0.6, tones('#efe6d6'));
  }
  return p.outline('#130c20');
}

// fx, fy: punto del suelo dentro del cuadro. n: cuadros por estado.
export const BEASTS = {
  pelusa: { draw: pelusa, fx: 26, fy: 44, n: 6 },
  polilla: { draw: polilla, fx: 32, fy: 42, n: 6 },
  madre: { draw: madre, fx: 84, fy: 118, n: 8 },
};
