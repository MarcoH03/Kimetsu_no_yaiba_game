// De curvas a píxel limpio: se dibuja a 3× con sombreado por capas y cada píxel final
// toma el color más repetido de su celda. Resultado: siluetas suaves, sin bloques ni borrones.
export const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const memo = new Map();
// Rampa de cinco tonos: contorno, sombra, base, luz, brillo
export function ramp(c) { if (!memo.has(c)) memo.set(c, { o: mix(c, '#120a22', 0.8), d: mix(c, '#2a1a48', 0.46), b: c, l: mix(c, '#fff0c8', 0.3), h: mix(c, '#fffbe8', 0.62) }); return memo.get(c); }

export class Art {
  constructor(w, h, ss = 3) { this.w = w; this.h = h; this.ss = ss; this.cv = document.createElement('canvas'); this.cv.width = w * ss; this.cv.height = h * ss; this.g = this.cv.getContext('2d', { willReadFrequently: true }); this.g.scale(ss, ss); this.g.lineJoin = this.g.lineCap = 'round'; this.px = []; }
  // Pieza con contorno propio, sombra y luz recortadas a la silueta. path: Path2D
  part(path, color, o = {}) {
    const g = this.g, C = typeof color === 'string' ? ramp(color) : color, sh = o.sh ?? 1.5, hi = o.hi ?? 1, lx = o.lx ?? 0.7, ly = o.ly ?? -0.75;
    if (o.line !== 0) { g.strokeStyle = o.o || C.o; g.lineWidth = 2 * (o.line ?? 1); g.stroke(path); }
    g.fillStyle = C.b; g.fill(path); g.save(); g.clip(path);
    const cres = (k, c, w) => { const p = new Path2D(); p.rect(-2000, -2000, 6000, 6000); p.addPath(path, new DOMMatrix([1, 0, 0, 1, lx * k * w, ly * k * w])); g.fillStyle = c; g.fill(p, 'evenodd'); };
    if (hi) cres(-1, C.l, hi); if (sh) cres(1, C.d, sh); o.in?.(g, C); g.restore(); return this;
  }
  line(pts, c, w = 1) { const g = this.g; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); return this; }
  stamp(x, y, c) { this.px.push([Math.round(x), Math.round(y), c]); } // detalle de un píxel, encima de todo
  bake() {
    const { w, h, ss } = this, W = w * ss, src = new Uint32Array(this.g.getImageData(0, 0, W, h * ss).data.buffer), out = document.createElement('canvas'); out.width = w; out.height = h; const q = out.getContext('2d'), im = q.createImageData(w, h), dst = new Uint32Array(im.data.buffer), n = ss * ss, cell = new Uint32Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let m = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const v = src[(y * ss + j) * W + x * ss + i]; if (v >>> 24 > 200) cell[m++] = v; }
      if (m * 2 < n) continue; let best = 0, bn = 0; for (let i = 0; i < m; i++) { let c = 0; for (let j = 0; j < m; j++) if (cell[i] === cell[j]) c++; if (c > bn) { bn = c; best = cell[i]; } } dst[y * w + x] = best | 0xff000000;
    }
    for (const [x, y, c] of this.px) if (x >= 0 && y >= 0 && x < w && y < h) { const [r, g, b] = hex(c); dst[y * w + x] = 0xff000000 | b << 16 | g << 8 | r; }
    q.putImageData(im, 0, 0); this.cv.width = 1; return out;
  }
}

// ---------- Constructores de siluetas ----------
export const R = Math.PI / 180;
export const dir = (a, l = 1) => [Math.sin(a * R) * l, Math.cos(a * R) * l]; // 0 abajo, 90 delante, 180 arriba
export const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
export function smooth(pts, closed = true, t = 0.5) { // Catmull-Rom → Bézier
  const p = new Path2D(), n = pts.length, P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; p.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), k = t / 3 * 2; p.bezierCurveTo(b[0] + (c[0] - a[0]) * k / 2, b[1] + (c[1] - a[1]) * k / 2, c[0] - (d[0] - b[0]) * k / 2, c[1] - (d[1] - b[1]) * k / 2, c[0], c[1]); } if (closed) p.closePath(); return p;
}
export function poly(pts) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); return p; }
export function oval(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, 7); return p; }
// Tubo de grosor variable a lo largo de una cadena de puntos: brazos, perneras, coletas...
export function tube(pts, rad, cap = 1) {
  const L = [], Q = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; L.push([pts[i][0] + nx * rad[i], pts[i][1] + ny * rad[i]]); Q.unshift([pts[i][0] - nx * rad[i], pts[i][1] - ny * rad[i]]); if (cap && (i === 0 || i === n - 1)) { const s = i ? 1 : -1, e = [pts[i][0] + dx / l * rad[i] * 0.8 * s, pts[i][1] + dy / l * rad[i] * 0.8 * s]; if (i) L.push(e); else L.unshift(e); } } return smooth([...L, ...Q]);
}
// Cadena que cuelga y se retrasa con el movimiento
export function chain(o, a0, a1, len, n, wave = 0, ph = 0) { const p = [o]; for (let i = 0; i < n; i++) { const u = (i + 1) / n, a = a0 + (a1 - a0) * u + Math.sin(ph + u * 3.4) * wave * u; p.push(add(p[i], dir(a, len / n))); } return p; }
