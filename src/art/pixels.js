// Lienzo de píxeles: dibuja formas sin suavizado y las hornea en un <canvas>.
// Todo el arte del juego sale de aquí; no hay imágenes externas.

export function hex(c) {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
}
const toHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

export function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

// Tres tonos por color: las sombras viran a azul, las luces a crema.
const toneCache = new Map();
export function tones(c) {
  if (!toneCache.has(c)) toneCache.set(c, { b: c, d: mix(c, '#1d1838', 0.42), l: mix(c, '#fff3d0', 0.34), o: mix(c, '#130f24', 0.78) });
  return toneCache.get(c);
}

export class Pix {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.a = new Array(w * h).fill(null);
  }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = c;
  }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.a[y * this.w + x] : null; }
  rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (th - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (th === 1) this.set(x, y, c); else this.rect(x - o, y - o, th, th, c);
    }
  }
  // f(x, y) devuelve un color o null
  fill(x0, y0, x1, y1, f) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const c = f(x, y); if (c) this.set(x, y, c);
    }
  }
  ellipse(cx, cy, rx, ry, c, shade) {
    this.fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const dx = (x - cx) / (rx + 0.2), dy = (y - cy) / (ry + 0.2);
      if (dx * dx + dy * dy > 1) return null;
      return shade ? shade(dx, dy) : c;
    });
  }
  poly(pts, c, shade) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    this.fill(x0, y0, x1, y1, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y + 0.01) !== (yj > y + 0.01) && x < (xj - xi) * (y + 0.01 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (shade ? shade((x - x0) / (x1 - x0 || 1), (y - y0) / (y1 - y0 || 1), x, y) : c) : null;
    });
  }
  // Extremidad con sombreado: luz desde arriba y delante
  capsule(x0, y0, x1, y1, r0, r1, t) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, R = Math.max(r0, r1);
    this.fill(Math.min(x0, x1) - R - 1, Math.min(y0, y1) - R - 1, Math.max(x0, x1) + R + 1, Math.max(y0, y1) + R + 1, (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
      const ex = x - (x0 + dx * u), ey = y - (y0 + dy * u), r = r0 + (r1 - r0) * u;
      if (ex * ex + ey * ey > r * r + 0.25) return null;
      const s = (ex * 0.6 - ey * 0.8) / (r || 1);
      return s > 0.45 ? t.l : s < -0.35 ? t.d : t.b;
    });
  }
  // Pega otra capa dejando un contorno oscuro donde pisa lo que ya había
  stamp(o, sep) {
    if (sep) for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.a[y * this.w + x] && !o.a[y * o.w + x] && (o.get(x - 1, y) || o.get(x + 1, y) || o.get(x, y - 1) || o.get(x, y + 1)))
        this.a[y * this.w + x] = sep === true ? mix(this.a[y * this.w + x], '#130f24', 0.55) : sep;
    }
    for (let i = 0; i < o.a.length; i++) if (o.a[i]) this.a[i] = o.a[i];
    return this;
  }
  outline(c) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.a[y * this.w + x]) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push(y * this.w + x);
    }
    for (const i of add) this.a[i] = c;
    return this;
  }
  map(rows, pal, ox, oy) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) this.set(ox + i, oy + j, c); } });
    return this;
  }
  canvas() {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const g = cv.getContext('2d'), im = g.createImageData(this.w, this.h);
    for (let i = 0; i < this.a.length; i++) {
      const c = this.a[i]; if (!c) continue;
      const [r, gg, b] = hex(c);
      im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b;
      im.data[i * 4 + 3] = c.length === 9 ? parseInt(c.slice(7), 16) : 255;
    }
    g.putImageData(im, 0, 0);
    return cv;
  }
}
