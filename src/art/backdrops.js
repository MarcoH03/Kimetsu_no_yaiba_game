// Escenarios en pixel art con parallax. Cada tema se dibuja una vez por hora del día.
import { mix, tones, Pix } from './pixels.js';

export const VH = 216, GROUND = 178;
const rng = s => () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };

export const TIMES = {
  dia: { sky: ['#4fa3c7', '#79c2d0', '#b5ddd0', '#f3ecc8'], far: '#8fb9bd', mid: '#6d97a0', tint: null, lamp: 0, sun: ['#fff6d2', '#ffe9a0'], fog: '#f3ecc8' },
  ocaso: { sky: ['#3a3568', '#83477c', '#d9645f', '#ffb765'], far: '#8a5177', mid: '#5d3d68', tint: '#e09a8c', lamp: 0.7, sun: ['#fff0b8', '#ffd070'], fog: '#ffb765' },
  noche: { sky: ['#0f1130', '#1a1f4a', '#2a3668', '#456088'], far: '#27335f', mid: '#1b2349', tint: '#5866ac', lamp: 1, sun: ['#f3f0dc', '#cfd6e6'], fog: '#5d7ba0' },
  alba: { sky: ['#35427c', '#7a6aa0', '#e59a94', '#ffe0a3'], far: '#7d7aa8', mid: '#575c8c', tint: '#d6b8c4', lamp: 0.4, sun: ['#fffbe0', '#ffe28a'], fog: '#ffe0a3' },
};

function sky(T, W, seed) {
  const [c, g] = cv(W, VH), n = T.sky.length - 1, H = GROUND - 14, B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], R = rng(seed);
  for (let y = 0; y < VH; y++) { // degradado con tramado ordenado
    const p = Math.min(0.999, y / H) * n * 3, i = Math.floor(p), f = p - i, a = mix(T.sky[Math.floor(i / 3)], T.sky[Math.floor(i / 3) + 1], (i % 3) / 3), j = i + 1, b = j >= n * 3 ? T.sky[n] : mix(T.sky[Math.floor(j / 3)], T.sky[Math.floor(j / 3) + 1], (j % 3) / 3);
    g.fillStyle = a; g.fillRect(0, y, W, 1);
    if (f > 0.05) { g.fillStyle = b; for (let x = 0; x < W; x++) if (f * 16 > B[y & 3][x & 3] + 0.5) g.fillRect(x, y, 1, 1); }
  }
  if (T === TIMES.noche || T === TIMES.alba) for (let i = 0; i < (T === TIMES.noche ? 110 : 30); i++) { const x = R() * W | 0, y = R() * 105 | 0; g.fillStyle = R() > 0.75 ? '#fff8d8' : '#8fa3d0'; g.fillRect(x, y, 1, 1); if (R() > 0.94) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
  const sx = W * 0.7 | 0, sy = T === TIMES.dia ? 40 : T === TIMES.noche ? 46 : 122, r = T === TIMES.noche ? 15 : 19, p = new Pix(90, 90);
  p.ellipse(45, 45, r + 8, r + 8, mix(T.sky[sy > 90 ? 2 : 1], T.sun[1], 0.25)); p.ellipse(45, 45, r + 3, r + 3, mix(T.sky[1], T.sun[1], 0.5)); p.ellipse(45, 45, r, r, T.sun[1]); p.ellipse(44, 43, r - 3, r - 3, T.sun[0]);
  if (T === TIMES.noche) { for (const [x, y, q] of [[39, 40, 3], [50, 47, 4], [43, 52, 2]]) p.ellipse(x, y, q, q, T.sun[1]); }
  g.drawImage(p.canvas(), sx - 45, sy - 45);
  for (let i = 0; i < 7; i++) { // nubes planas
    const x = R() * W, y = 24 + R() * 80, w = 40 + R() * 70, col = mix(T.sky[1], T.sun[0], T === TIMES.noche ? 0.13 : 0.5), sh = mix(T.sky[1], T.sun[0], T === TIMES.noche ? 0.06 : 0.28);
    for (let k = 0; k < 5; k++) { const q = w * (1 - k * 0.18), o = (R() - 0.5) * 16; g.fillStyle = k < 1 ? sh : col; g.fillRect(x - q / 2 + o | 0, y - k * 3 | 0, q | 0, 3); }
  }
  return c;
}
function ridge(W, base, amp, col, lit, seed, rough = 1) {
  const [c, g] = cv(W, VH), R = rng(seed), ph = [R() * 6, R() * 6, R() * 6]; let prev = 0;
  for (let x = 0; x < W; x++) {
    const u = x / W * 6.283, h = amp * (0.55 + 0.45 * Math.sin(u * 2 + ph[0])) + amp * 0.35 * Math.sin(u * 5 + ph[1]) + rough * amp * 0.16 * Math.abs(Math.sin(u * 13 + ph[2])), y = base - h | 0;
    g.fillStyle = col; g.fillRect(x, y, 1, VH - y); if (y < prev) { g.fillStyle = lit; g.fillRect(x, y, 1, 3 + (x * 7 % 5)); } prev = y;
  }
  return [c, g];
}

// ---------- Piezas del pueblo ----------
function windows(g, L, x, y, w, h) { g.fillStyle = '#2c2440'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#4d6b86'; g.fillRect(x, y, w, h); g.fillStyle = '#7fa3b4'; g.fillRect(x, y, w, 1); g.fillStyle = '#2c2440'; g.fillRect(x + (w >> 1), y, 1, h); L.push([x, y, w, h]); }
function house(g, L, x, w, h, wall, roof, R) {
  const t = tones(wall), r = tones(roof), y = GROUND - h;
  g.fillStyle = t.b; g.fillRect(x, y, w, h); g.fillStyle = t.l; g.fillRect(x + w - 4, y, 4, h); g.fillStyle = t.d; g.fillRect(x, y, 3, h); g.fillRect(x, GROUND - 5, w, 5);
  for (let i = 0; i < w * h / 90; i++) { g.fillStyle = R() > 0.5 ? t.l : mix(t.b, t.d, 0.5); g.fillRect(x + 4 + R() * (w - 12) | 0, y + 4 + R() * (h - 12) | 0, 3 + R() * 3 | 0, 1); }
  const rh = 11 + (w >> 3); // tejado curvo de teja
  for (let j = 0; j < rh; j++) { const q = 6 * (j / rh) ** 1.5 + 0, i = (rh - j) * 0.85; g.fillStyle = j > rh - 3 ? r.d : r.b; g.fillRect(x - q + i * 0.5 | 0, y - rh + j, w + q * 2 - i | 0, 1); }
  for (let k = 0; k < w + 4; k += 5) { g.fillStyle = r.d; g.fillRect(x - 2 + k, y - rh + 3, 1, rh - 4); g.fillStyle = r.l; g.fillRect(x - 1 + k, y - rh + 3, 1, 3); }
  const dx = x + (w * (0.2 + R() * 0.15) | 0); g.fillStyle = '#2c2030'; g.fillRect(dx - 1, GROUND - 27, 16, 27); g.fillStyle = '#7a4a35'; g.fillRect(dx, GROUND - 26, 14, 26); g.fillStyle = '#5a3428'; for (let k = 3; k < 14; k += 4) g.fillRect(dx + k, GROUND - 26, 1, 26); g.fillStyle = '#e0a848'; g.fillRect(dx + 11, GROUND - 13, 2, 2);
  windows(g, L, x + (w * 0.62 | 0), GROUND - 28, 12, 12); if (h > 58) { windows(g, L, x + (w * 0.22 | 0), y + 10, 9, 11); windows(g, L, x + (w * 0.62 | 0), y + 10, 9, 11); }
}
function belltower(g, L, x, h, wall, roof, bell) {
  const t = tones(wall), r = tones(roof), y = GROUND - h, w = 38;
  g.fillStyle = t.b; g.fillRect(x, y, w, h); g.fillStyle = t.l; g.fillRect(x + w - 6, y, 6, h); g.fillStyle = t.d; g.fillRect(x, y, 5, h);
  for (let j = y + 4; j < GROUND; j += 7) { g.fillStyle = mix(t.b, t.d, 0.4); g.fillRect(x + 5, j, w - 11, 1); for (let i = (j / 7 & 1) * 5; i < w - 12; i += 10) g.fillRect(x + 6 + i, j, 1, 7); }
  g.fillStyle = r.b; g.fillRect(x - 4, y + 34, w + 8, 4); g.fillStyle = r.l; g.fillRect(x - 4, y + 34, w + 8, 1);
  g.fillStyle = '#1b1734'; g.fillRect(x + 8, y + 8, w - 16, 26); g.fillRect(x + 10, y + 5, w - 20, 3);
  if (bell) { const m = tones(bell); const p = new Pix(24, 24); p.poly([[8, 3], [15, 3], [18, 13], [21, 18], [2, 18], [5, 13]], null, (a) => a > 0.62 ? m.l : a < 0.3 ? m.d : m.b); p.rect(10, 0, 3, 3, m.d); p.ellipse(11.5, 20, 2, 2, m.d); if (bell === '#8d8a7a') { p.line(10, 6, 13, 11, '#241c33'); p.line(13, 11, 10, 17, '#241c33'); } g.drawImage(p.canvas(), x + 7, y + 9); }
  for (let j = 0; j < 22; j++) { g.fillStyle = j > 18 ? r.d : r.b; const q = (j / 22) ** 1.6 * 25; g.fillRect(x + w / 2 - q | 0, y - 22 + j, q * 2 | 0, 1); g.fillStyle = r.l; g.fillRect(x + w / 2 + q * 0.4 | 0, y - 22 + j, 2, 1); }
  g.fillStyle = '#e0a848'; g.fillRect(x + w / 2 - 1, y - 29, 2, 8); g.fillRect(x + w / 2 - 2, y - 31, 4, 3);
  windows(g, L, x + 14, y + 52, 9, 13);
}
function chimney(g, x, h, w, col) { const t = tones(col), y = GROUND - h; g.fillStyle = t.b; g.fillRect(x, y, w, h); g.fillStyle = t.l; g.fillRect(x + w - 3, y, 3, h); g.fillStyle = t.d; g.fillRect(x, y, 3, h); for (let j = y; j < GROUND; j += 16) g.fillRect(x, j, w, 1); g.fillStyle = tones('#c8743c').b; g.fillRect(x - 2, y, w + 4, 5); g.fillStyle = tones('#c8743c').l; g.fillRect(x - 2, y, w + 4, 1); }
function saltpile(g, x, w, h) { for (let j = 0; j < h; j++) { const q = w * (0.12 + 0.88 * (j / h) ** 1.15); g.fillStyle = '#cfe0e4'; g.fillRect(x - q / 2 | 0, GROUND - h + j, q | 0, 1); g.fillStyle = '#ffffff'; g.fillRect(x + q * 0.02 | 0, GROUND - h + j, q * 0.4 | 0, 1); g.fillStyle = '#9fbccb'; g.fillRect(x - q / 2 | 0, GROUND - h + j, q * 0.18 | 0, 1); } }
function lamp(g, L, x) { g.fillStyle = '#2b2440'; g.fillRect(x, GROUND - 44, 2, 44); g.fillRect(x - 2, GROUND - 3, 6, 3); g.fillRect(x - 3, GROUND - 52, 8, 9); g.fillStyle = '#c9b27a'; g.fillRect(x - 2, GROUND - 50, 6, 6); L.push([x - 2, GROUND - 50, 6, 6, 1]); }
function mill(g, x, h) { const t = tones('#e6dcc6'), y = GROUND - h; for (let j = 0; j < h; j++) { const q = 13 + j / h * 8; g.fillStyle = t.b; g.fillRect(x - q | 0, y + j, q * 2 | 0, 1); g.fillStyle = t.l; g.fillRect(x + q * 0.4 | 0, y + j, q * 0.5 | 0, 1); g.fillStyle = t.d; g.fillRect(x - q | 0, y + j, 5, 1); } g.fillStyle = tones('#3d6c96').b; for (let j = 0; j < 14; j++) g.fillRect(x - j | 0, y - 14 + j, j * 2, 1); g.fillStyle = '#2c2440'; g.fillRect(x - 5, GROUND - 20, 10, 20); const p = new Pix(100, 100); for (let i = 0; i < 4; i++) { const a = 0.5 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); p.poly([[50 + c * 8 - s * 1, 50 + s * 8 + c * 1], [50 + c * 44 - s * 1, 50 + s * 44 + c * 1], [50 + c * 44 - s * 11, 50 + s * 44 + c * 11], [50 + c * 12 - s * 9, 50 + s * 12 + c * 9]], '#e9d9b4'); p.line(50, 50, 50 + c * 46, 50 + s * 46, '#5b3a2e', 2); } p.ellipse(50, 50, 3, 3, '#5b3a2e'); g.drawImage(p.canvas(), x - 50, y - 46); }
function lighthouse(g, L, x, h) { for (let j = 0; j < h; j++) { const q = 10 + j / h * 8, red = Math.floor(j / 22) % 2; const t = tones(red ? '#c24a4e' : '#f0e6d0'); g.fillStyle = t.b; g.fillRect(x - q | 0, GROUND - h + j, q * 2 | 0, 1); g.fillStyle = t.d; g.fillRect(x - q | 0, GROUND - h + j, 5, 1); g.fillStyle = t.l; g.fillRect(x + q - 6 | 0, GROUND - h + j, 4, 1); } g.fillStyle = '#2c2440'; g.fillRect(x - 14, GROUND - h, 28, 3); g.fillRect(x - 8, GROUND - h - 16, 16, 16); g.fillStyle = '#ffe9a0'; g.fillRect(x - 6, GROUND - h - 14, 12, 11); L.push([x - 6, GROUND - h - 14, 12, 11, 1]); g.fillStyle = '#3d6c96'; for (let j = 0; j < 9; j++) g.fillRect(x - j - 1, GROUND - h - 25 + j, j * 2 + 2, 1); }
function grass(g, x, R, cols) { for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % cols.length]; const h = 3 + R() * 7 | 0; g.fillRect(x + i * 2 + (R() * 2 | 0), GROUND - h, 1, h); } }
function fence(g, x, n) { g.fillStyle = '#6d4a3c'; for (let i = 0; i < n; i++) g.fillRect(x + i * 12, GROUND - 15, 3, 15); g.fillStyle = '#8c6048'; g.fillRect(x - 2, GROUND - 12, n * 12, 2); g.fillRect(x - 2, GROUND - 6, n * 12, 2); }
function cart(g, x) { g.fillStyle = '#7a4a35'; g.fillRect(x, GROUND - 20, 40, 11); g.fillStyle = '#a5683f'; g.fillRect(x, GROUND - 20, 40, 2); g.fillStyle = '#e9f1f0'; g.fillRect(x + 4, GROUND - 26, 32, 6); g.fillRect(x + 10, GROUND - 29, 20, 3); const p = new Pix(16, 16); p.ellipse(7, 7, 7, 7, '#3b2a34'); p.ellipse(7, 7, 5, 5, '#b98a5a'); p.line(7, 1, 7, 13, '#3b2a34'); p.line(1, 7, 13, 7, '#3b2a34'); g.drawImage(p.canvas(), x + 5, GROUND - 14); g.drawImage(p.canvas(), x + 23, GROUND - 14); }
function mailbox(g, x) { g.fillStyle = '#4a3340'; g.fillRect(x + 5, GROUND - 18, 3, 18); g.fillStyle = '#c24a4e'; g.fillRect(x, GROUND - 30, 14, 13); g.fillStyle = '#e88070'; g.fillRect(x, GROUND - 30, 14, 2); g.fillStyle = '#2c2440'; g.fillRect(x + 3, GROUND - 25, 8, 2); g.fillStyle = '#f2b632'; g.fillRect(x + 14, GROUND - 31, 2, 8); }
function stall(g, x, col) { g.fillStyle = '#5b3a2e'; g.fillRect(x, GROUND - 42, 2, 42); g.fillRect(x + 46, GROUND - 42, 2, 42); g.fillStyle = '#7a4a35'; g.fillRect(x, GROUND - 19, 48, 19); g.fillStyle = '#a5683f'; g.fillRect(x - 1, GROUND - 20, 50, 3); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#f4ead0' : col; g.fillRect(x - 4 + i * 8, GROUND - 50, 8, 9); g.fillRect(x - 3 + i * 8, GROUND - 41, 6, 2); } for (const [i, c] of ['#e0a848', '#c24a4e', '#8fb84e', '#e9d9b4', '#d9704a'].entries()) { g.fillStyle = c; g.fillRect(x + 4 + i * 8, GROUND - 25, 6, 5); g.fillStyle = tones(c).l; g.fillRect(x + 5 + i * 8, GROUND - 25, 2, 1); } }

function ground(g, W, top, body, R, kind) {
  const t = tones(top), b = tones(body); g.fillStyle = b.b; g.fillRect(0, GROUND, W, VH - GROUND); g.fillStyle = t.b; g.fillRect(0, GROUND, W, 7); g.fillStyle = t.l; g.fillRect(0, GROUND, W, 2);
  for (let x = 0; x < W; x += 1) if (R() > 0.5) { g.fillStyle = t.b; g.fillRect(x, GROUND + 7, 1, 1 + R() * 3 | 0); }
  if (kind === 'losa') for (let j = 0; j < 4; j++) for (let x = (j & 1) * 12 - 12; x < W; x += 24) { const y = GROUND + 7 + j * 9; g.fillStyle = b.d; g.fillRect(x, y, 24, 1); g.fillRect(x, y, 1, 9); g.fillStyle = R() > 0.6 ? b.l : mix(b.b, b.l, 0.3); g.fillRect(x + 2, y + 2, 12 + R() * 8 | 0, 1); }
  else for (let i = 0; i < W / 3; i++) { const y = GROUND + 10 + R() * 26 | 0; g.fillStyle = R() > 0.5 ? b.d : b.l; g.fillRect(R() * W | 0, y, 2 + R() * 7 | 0, 1); }
  if (kind === 'sal') for (let i = 0; i < W / 26; i++) { const x = R() * W | 0, y = GROUND + 11 + R() * 20 | 0, w = 14 + R() * 26 | 0; g.fillStyle = '#a9cbd6'; g.fillRect(x, y, w, 2); g.fillStyle = '#dff0f0'; g.fillRect(x + 3, y, w * 0.4 | 0, 1); }
}

const SCENES = {
  salobre: { ground: ['#d8c9a4', '#a48a74', 'losa'], back(g, L, W, R) { for (let x = 0; x < W;) { const w = 34 + R() * 30 | 0; house(g, L, x, w, 44 + R() * 34 | 0, ['#efe4cd', '#e6d3b8', '#f3ece0'][R() * 3 | 0], ['#3d7398', '#4c86a0', '#c2664a'][R() * 3 | 0], R); x += w + 8 + R() * 44 | 0; } },
    front(g, L, W, R, z) { belltower(g, L, W * (z.tower ?? 0.42) | 0, 146, '#f0e4cb', '#3a6c94', z.bell || '#8d8a7a'); for (let x = 60; x < W; x += 170) lamp(g, L, x + (R() * 20 | 0)); fence(g, W * 0.04 | 0, 5); mailbox(g, W * 0.3 | 0); stall(g, W * 0.7 | 0, '#c24a4e'); cart(g, W * 0.86 | 0); } },
  playa: { sea: 1, ground: ['#eef4ee', '#c3cfd0', 'sal'], back(g, L, W, R) { for (let x = 30; x < W; x += 90 + R() * 60) saltpile(g, x, 60 + R() * 40, 20 + R() * 14); },
    front(g, L, W, R, z) { if (!z.nofaro) lighthouse(g, L, W * 0.78 | 0, 122); for (let x = 40; x < W; x += 120 + R() * 110) { const k = R(); if (k < 0.45) saltpile(g, x, 40 + R() * 24, 16 + R() * 14); else if (k < 0.7) cart(g, x | 0); else fence(g, x | 0, 4); } } },
  camino: { ground: ['#b9b56a', '#8a6f52', ''], back(g, L, W, R) { for (let x = 50; x < W; x += 230 + R() * 120) mill(g, x | 0, 74 + R() * 14 | 0); },
    front(g, L, W, R) { for (let x = 10; x < W; x += 26 + R() * 40) grass(g, x | 0, R, ['#7e9a4c', '#a8b45a', '#d9c878']); fence(g, W * 0.2 | 0, 8); fence(g, W * 0.7 | 0, 6); cart(g, W * 0.5 | 0); lamp(g, L, W * 0.12 | 0); lamp(g, L, W * 0.62 | 0); mailbox(g, W * 0.9 | 0); } },
  cobre: { ground: ['#b98a68', '#74525a', 'losa'], back(g, L, W, R) { for (let x = 10; x < W; x += 80 + R() * 70) chimney(g, x | 0, 90 + R() * 44 | 0, 14 + R() * 6 | 0, '#8a5a5c'); for (let x = 0; x < W;) { const w = 40 + R() * 30 | 0; house(g, L, x, w, 50 + R() * 34 | 0, ['#c98a62', '#b8736a', '#d9a878'][R() * 3 | 0], ['#3f9a88', '#4aa394', '#2f8478'][R() * 3 | 0], R); x += w + 4 + R() * 24 | 0; } },
    front(g, L, W, R) { belltower(g, L, W * 0.8 | 0, 132, '#c4876a', '#3f9a88', '#e0a040'); for (let x = 50; x < W; x += 150) lamp(g, L, x); mailbox(g, W * 0.18 | 0); stall(g, W * 0.34 | 0, '#2f8478'); stall(g, W * 0.56 | 0, '#d08a3a'); } },
  fundicion: { indoor: 1, ground: ['#7c5a52', '#4a3644', 'losa'], back(g, L, W, R) {
    g.fillStyle = '#3a2a3e'; g.fillRect(0, 0, W, GROUND); for (let y = 6; y < GROUND; y += 11) for (let x = (y / 11 & 1) * 13; x < W; x += 26) { g.fillStyle = R() > 0.7 ? '#4d374c' : '#43304a'; g.fillRect(x, y, 24, 9); }
    for (let x = 40; x < W; x += 150) { g.fillStyle = '#1b1530'; g.fillRect(x, 34, 44, 66); g.fillRect(x + 6, 28, 32, 6); L.push([x + 3, 38, 38, 60, 2]); g.fillStyle = '#5b4358'; g.fillRect(x + 21, 30, 2, 70); g.fillRect(x, 66, 44, 2); } },
    front(g, L, W, R) {
      for (let x = 20; x < W; x += 210) { g.fillStyle = '#2a1e30'; g.fillRect(x, 0, 12, GROUND); g.fillStyle = '#5e4250'; g.fillRect(x + 8, 0, 3, GROUND); g.fillStyle = '#b5703c'; g.fillRect(x - 2, 60, 16, 5); g.fillRect(x - 2, GROUND - 8, 16, 8); }
      const x = W * 0.5 | 0; g.fillStyle = '#5a4048'; g.fillRect(x - 46, 74, 92, 104); g.fillStyle = '#7a5654'; g.fillRect(x - 46, 74, 92, 4); g.fillRect(x + 38, 74, 8, 104); g.fillStyle = '#3d2a38'; g.fillRect(x - 46, 74, 6, 104); g.fillStyle = '#8a5a44'; g.fillRect(x - 20, 0, 40, 74); g.fillStyle = '#b5703c'; g.fillRect(x - 24, 66, 48, 8);
      g.fillStyle = '#241322'; g.fillRect(x - 28, 112, 56, 50); g.fillRect(x - 22, 106, 44, 6); const f = new Pix(50, 44); f.fill(0, 0, 49, 43, (a, b) => { const q = b / 44 + 0.25 * Math.sin(a * 0.5) + 0.2 * Math.sin(a * 0.21 + 2) - 0.1 * Math.abs(a - 25) / 25; return q > 0.85 ? '#fff0a0' : q > 0.55 ? '#ffb43c' : q > 0.25 ? '#f0642c' : '#8c2430'; }); g.drawImage(f.canvas(), x - 25, 116); L.push([x - 25, 114, 50, 46, 3]);
      for (const q of [0.24, 0.76]) { const m = tones('#a8763c'), p = new Pix(50, 54), bx = W * q | 0; p.poly([[16, 8], [33, 8], [39, 32], [46, 46], [3, 46], [10, 32]], null, a => a > 0.64 ? m.l : a < 0.28 ? m.d : m.b); p.line(9, 38, 40, 38, m.d); p.rect(21, 2, 7, 6, m.d); p.outline('#1a1430'); g.drawImage(p.canvas(), bx, GROUND - 47); g.fillStyle = '#1a1430'; for (let y = 0; y < GROUND - 45; y += 5) g.fillRect(bx + 24 + (y / 5 & 1), y, 2, 4); } } },
};

const cache = new Map();
export function backdrop(theme, time, W, opt = {}) {
  const key = [theme, time, W, JSON.stringify(opt)].join(); if (cache.has(key)) return cache.get(key);
  if (cache.size > 6) cache.delete(cache.keys().next().value);
  const S = SCENES[theme], T = TIMES[time], seed = 77 + theme.length * 991 + (opt.seed || 0) * 37, R = rng(seed), layers = [], lights = [];
  const night = (c, g) => { if (T.tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = T.tint; g.fillRect(0, 0, c.width, VH); g.globalCompositeOperation = 'destination-in'; } };
  const paint = (w, f, sp) => { const [c, g] = cv(w, VH), L = []; f(g, L); if (T.tint && !S.indoor) { const [m, mg] = cv(w, VH); mg.drawImage(c, 0, 0); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = T.tint; mg.fillRect(0, 0, w, VH); g.globalCompositeOperation = 'multiply'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-over'; }
    if (T.lamp && !S.indoor) for (const [x, y, a, b, k] of L) if (k || (x * 7 + y) % 3) { g.fillStyle = '#ffd27a'; g.fillRect(x, y, a, b); g.fillStyle = '#fff0b8'; g.fillRect(x + 1, y + 1, Math.max(1, a >> 1), Math.max(1, b >> 1)); }
    layers.push({ c, sp }); for (const l of L) lights.push({ x: l[0] + l[2] / 2, y: l[1] + l[3] / 2, k: l[4] || 0, sp, on: S.indoor ? l[4] === 3 : T.lamp > 0 && (l[4] || (l[0] * 7 + l[1]) % 3) }); return c; };
  if (!S.indoor) {
    layers.push({ c: sky(T, 640, seed), sp: 0.04 });
    layers.push({ c: ridge(760, 158, 46, T.far, mix(T.far, T.sun[1], 0.3), seed + 3)[0], sp: 0.14 });
    if (S.sea) { const [c, g] = cv(700, VH), R2 = rng(5); g.fillStyle = mix(T.mid, '#1f6f8c', 0.45); g.fillRect(0, 138, 700, 50); for (let i = 0; i < 260; i++) { const y = 139 + R2() * 40 | 0; g.fillStyle = R2() > 0.6 ? mix(T.mid, T.sun[0], 0.6) : mix(T.mid, '#0e2a4a', 0.3); g.fillRect(R2() * 700 | 0, y, 3 + (y - 136) * 0.4 | 0, 1); } layers.push({ c, sp: 0.2 }); }
    else layers.push({ c: ridge(900, 172, 30, T.mid, mix(T.mid, T.sun[1], 0.22), seed + 9, 0.6)[0], sp: 0.28 });
  }
  paint(Math.round(W * 0.6 + 260), (g, L) => S.back(g, L, Math.round(W * 0.6 + 260), R), 0.6);
  const main = paint(W, (g, L) => { S.front(g, L, W, R, opt); ground(g, W, ...S.ground.slice(0, 2), R, S.ground[2]); }, 1);
  const o = { layers, lights, T, indoor: S.indoor, main, W }; cache.set(key, o); return o;
}

let glow; // halo de luz tramado
export function drawBackdrop(g, b, cam, VW, tick) {
  for (const l of b.layers) {
    let x = -Math.round(cam * l.sp);
    if (l.sp < 0.5) { x = ((x % l.c.width) - l.c.width) % l.c.width; while (x < VW) { g.drawImage(l.c, x, 0); x += l.c.width; } } else g.drawImage(l.c, x, 0);
  }
  if (!glow) { const p = new Pix(64, 64); p.fill(0, 0, 63, 63, (x, y) => { const d = Math.hypot(x - 32, y - 32) / 31; return d < 1 && (x + y) % 2 === 0 && d < 0.92 ? '#ffc870' + (d < 0.4 ? '40' : d < 0.7 ? '26' : '12') : null; }); glow = p.canvas(); }
  for (const l of b.lights) { if (!l.on) continue; const x = l.x - cam * l.sp, s = (l.k === 3 ? 170 : l.k ? 74 : 40) + (l.k === 3 ? Math.sin(tick * 0.13) * 6 : 0); if (x > -90 && x < VW + 90) g.drawImage(glow, x - s / 2 | 0, l.y - s / 2 | 0, s | 0, s | 0); }
}
