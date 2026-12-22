// Música y efectos sintetizados (WebAudio). Sin archivos: todo son osciladores y ruido.
let ac, master, mus, sfxBus, noiseBuf, cur = null, timer = null;
export const vol = { music: 0.6, sfx: 0.8 };

export function unlock() { // iOS solo permite sonido tras un toque
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = 0.5; const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination);
    mus = ac.createGain(); sfxBus = ac.createGain(); mus.connect(master); sfxBus.connect(master); applyVol();
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (cur) { const n = cur; cur = null; music(n); }
  }
  if (ac.state !== 'running') ac.resume();
}
export function applyVol() { if (ac) { mus.gain.value = vol.music * 0.55; sfxBus.gain.value = vol.sfx; } }
export function suspend(on) { if (ac) on ? ac.suspend() : ac.resume(); }

const hz = n => 440 * 2 ** ((n - 69) / 12);
function tone(t, n, len, type, v, bus = mus, o = {}) {
  const os = ac.createOscillator(), g = ac.createGain(); os.type = type; os.frequency.setValueAtTime(o.f || hz(n), t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + len); if (o.det) os.detune.value = o.det;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0008, t + len); os.connect(g); g.connect(bus); os.start(t); os.stop(t + len + 0.02);
}
function noise(t, len, v, f, q = 1, bus = sfxBus, to, type = 'bandpass') {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); b.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(b); b.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}
function bell(t, f, len, v, bus = sfxBus) { for (const [r, a, l] of [[0.5, 0.5, 1], [1, 1, 0.9], [1.19, 0.6, 0.7], [1.56, 0.4, 0.5], [2, 0.5, 0.5], [2.74, 0.3, 0.3], [4.07, 0.16, 0.18]]) tone(t, 0, len * l, 'sine', v * a, bus, { f: f * r }); }

const S = {
  slash: t => noise(t, 0.12, 0.35, 2600, 1.2, sfxBus, 700), slashBig: t => { noise(t, 0.2, 0.45, 2200, 0.9, sfxBus, 380); tone(t, 0, 0.14, 'sawtooth', 0.06, sfxBus, { f: 420, to: 120 }); },
  hit: t => { noise(t, 0.09, 0.5, 900, 0.7); tone(t, 0, 0.1, 'square', 0.16, sfxBus, { f: 210, to: 70 }); }, hitBig: t => { noise(t, 0.2, 0.6, 600, 0.6); tone(t, 0, 0.24, 'square', 0.24, sfxBus, { f: 170, to: 42 }); },
  hurt: t => { noise(t, 0.1, 0.4, 500, 0.8); tone(t, 0, 0.16, 'triangle', 0.35, sfxBus, { f: 260, to: 110 }); },
  block: t => { tone(t, 0, 0.09, 'square', 0.12, sfxBus, { f: 880, to: 620 }); noise(t, 0.06, 0.3, 3200, 2); }, parry: t => bell(t, 988, 1.1, 0.16),
  bronce: t => bell(t, 392, 1.2, 0.17), cuerda: t => { for (const [i, n] of [76, 79, 83].entries()) tone(t + i * 0.03, n, 0.3, 'sawtooth', 0.08); }, cana: t => { tone(t, 0, 0.26, 'sine', 0.24, sfxBus, { f: 900, to: 1500 }); noise(t, 0.22, 0.12, 3000, 3); }, cuero: t => { tone(t, 0, 0.3, 'sine', 0.6, sfxBus, { f: 150, to: 46 }); noise(t, 0.07, 0.35, 300, 0.8); }, lana: t => noise(t, 0.26, 0.4, 420, 1.2, sfxBus, 160),
  final: t => { bell(t, 196, 2.6, 0.24); bell(t + 0.06, 294, 2, 0.12); noise(t, 0.7, 0.2, 300, 0.6, sfxBus, 4000); }, tell: t => tone(t, 0, 0.12, 'square', 0.06, sfxBus, { f: 520, to: 760 }), danger: t => { tone(t, 0, 0.1, 'square', 0.12, sfxBus, { f: 300, to: 620 }); tone(t + 0.1, 0, 0.12, 'square', 0.12, sfxBus, { f: 300, to: 620 }); },
  charge: t => tone(t, 0, 0.8, 'triangle', 0.09, sfxBus, { f: 160, to: 640, att: 0.2 }), charged: t => bell(t, 784, 0.5, 0.12), breath: t => noise(t, 0.4, 0.1, 700, 1.4, sfxBus, 1500), jump: t => tone(t, 0, 0.12, 'triangle', 0.16, sfxBus, { f: 260, to: 520 }), deny: t => tone(t, 0, 0.1, 'square', 0.07, sfxBus, { f: 150, to: 120 }), swap: t => { tone(t, 84, 0.06, 'square', 0.06, sfxBus); tone(t + 0.05, 88, 0.08, 'square', 0.06, sfxBus); },
  broken: t => { noise(t, 0.5, 0.5, 3500, 1, sfxBus, 500); for (const [i, f] of [1240, 930, 700].entries()) tone(t + i * 0.05, 0, 0.3, 'square', 0.08, sfxBus, { f, to: f / 2 }); }, ko: t => { noise(t, 0.5, 0.4, 500, 0.7, sfxBus, 90); tone(t, 0, 0.5, 'triangle', 0.3, sfxBus, { f: 220, to: 40 }); }, coin: t => { tone(t, 88, 0.07, 'square', 0.07, sfxBus); tone(t + 0.06, 95, 0.18, 'square', 0.07, sfxBus); },
  ui: t => tone(t, 81, 0.05, 'square', 0.05, sfxBus), ok: t => { tone(t, 76, 0.06, 'square', 0.06, sfxBus); tone(t + 0.05, 83, 0.1, 'square', 0.06, sfxBus); }, talk: t => tone(t, 70 + Math.random() * 5, 0.035, 'square', 0.022, sfxBus), heal: t => [72, 76, 79].forEach((n, i) => tone(t + i * 0.07, n, 0.22, 'triangle', 0.18, sfxBus)), level: t => [67, 71, 74, 79, 83].forEach((n, i) => { tone(t + i * 0.08, n, 0.34, 'square', 0.08, sfxBus); tone(t + i * 0.08, n - 12, 0.34, 'triangle', 0.15, sfxBus); }), dull: t => { tone(t, 0, 0.18, 'sine', 0.4, sfxBus, { f: 120, to: 70 }); noise(t, 0.12, 0.2, 260, 1); }, bigbell: t => { bell(t, 147, 5, 0.32); bell(t + 1.6, 147, 5, 0.32); bell(t + 3.2, 147, 6, 0.36); },
};
const last = {};
export function sfx(n) { if (!ac || ac.state !== 'running' || !S[n]) return; const t = ac.currentTime; if (t - (last[n] || 0) < 0.035) return; last[n] = t; S[n](t + 0.001); }

// ---------- Secuenciador ----------
// mel: [nota, duración en semicorcheas]; 0 = silencio. ch: acordes por compás.
const SONGS = {
  titulo: { bpm: 84, lead: 'triangle', arp: 1, drum: 0, ch: [[50, 57, 62, 65], [46, 53, 58, 62], [53, 60, 65, 69], [48, 55, 60, 64]], mel: [[74, 6], [72, 2], [69, 8], [70, 6], [69, 2], [65, 8], [69, 4], [72, 4], [77, 6], [76, 2], [74, 4], [72, 4], [67, 8], [74, 6], [77, 2], [81, 8], [79, 6], [77, 2], [74, 8], [72, 4], [74, 4], [77, 4], [69, 4], [72, 6], [71, 2], [72, 8]] },
  pueblo: { bpm: 104, lead: 'square', arp: 2, drum: 1, ch: [[55, 59, 62, 67], [52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66]], mel: [[71, 3], [74, 1], [79, 4], [78, 2], [74, 2], [71, 4], [67, 3], [71, 1], [76, 4], [74, 4], [71, 4], [72, 3], [76, 1], [79, 4], [76, 2], [72, 2], [67, 4], [69, 3], [74, 1], [78, 4], [76, 2], [74, 2], [69, 4]] },
  noche: { bpm: 76, lead: 'triangle', arp: 1, drum: 0, ch: [[45, 52, 57, 60], [41, 48, 57, 60], [43, 50, 58, 62], [40, 47, 56, 59]], mel: [[0, 4], [76, 4], [72, 2], [71, 2], [69, 4], [0, 4], [69, 4], [72, 4], [65, 4], [0, 2], [70, 2], [74, 4], [77, 2], [74, 2], [70, 4], [0, 4], [71, 4], [68, 4], [64, 4]] },
  combate: { bpm: 138, lead: 'square', arp: 3, drum: 2, ch: [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [40, 52, 56, 59]], mel: [[69, 2], [72, 2], [76, 3], [74, 1], [72, 2], [74, 2], [69, 4], [67, 2], [71, 2], [74, 3], [76, 1], [74, 2], [71, 2], [67, 4], [65, 2], [69, 2], [72, 3], [74, 1], [76, 2], [77, 2], [81, 4], [80, 3], [76, 1], [71, 2], [76, 2], [80, 4], [83, 4]] },
  jefe: { bpm: 152, lead: 'sawtooth', arp: 3, drum: 3, ch: [[38, 50, 53, 57], [39, 51, 55, 58], [36, 48, 52, 55], [37, 49, 52, 57]], mel: [[62, 2], [0, 1], [62, 1], [65, 2], [68, 2], [69, 4], [65, 4], [63, 2], [0, 1], [63, 1], [67, 2], [70, 2], [75, 4], [70, 4], [72, 3], [67, 1], [64, 2], [67, 2], [72, 4], [76, 4], [73, 2], [76, 2], [81, 2], [79, 2], [76, 4], [73, 4]] },
};
export function music(name) {
  if (cur === name) return; cur = name; clearInterval(timer); timer = null; if (!ac || !name) return;
  const s = SONGS[name], step = 60 / s.bpm / 4; let i = 0, t = ac.currentTime + 0.08, mi = 0, ml = 0, loop = 0;
  const tick = () => {
    if (ac.state !== 'running') return; if (t < ac.currentTime - 0.3) t = ac.currentTime + 0.05;
    while (t < ac.currentTime + 0.22) {
      const bar = Math.floor(i / 16) % s.ch.length, c = s.ch[bar], q = i % 16;
      if (ml <= 0) { const [n, l] = s.mel[mi]; ml = l; if (n && !(loop % 3 === 2 && s.arp < 3)) { tone(t, n, step * l * 0.95, s.lead, s.lead === 'triangle' ? 0.2 : s.lead === 'square' ? 0.065 : 0.055); tone(t + step * 1.5, n, step * l * 0.6, s.lead, s.lead === 'triangle' ? 0.05 : 0.016); } mi = (mi + 1) % s.mel.length; if (!mi) loop++; } ml--;
      if (s.arp === 1 && q % 2 === 0) tone(t, c[[1, 2, 3, 2, 1, 3, 2, 3][q / 2]] + 12, step * 3, 'sine', 0.09); if (s.arp === 2 && q % 4 === 2) for (const n of c.slice(1)) tone(t, n + 12, step * 1.2, 'square', 0.018); if (s.arp === 3) tone(t, c[1 + (q * 3) % 3] + 12, step * 0.9, 'square', 0.022);
      if (s.arp === 3 ? q % 2 === 0 : q % 8 === 0 || q === 6 && s.arp === 2) tone(t, c[0] - (s.arp === 3 && q % 4 === 2 ? 0 : 12) + (c[0] < 40 ? 12 : 0), step * (s.arp === 3 ? 1.7 : 5), 'triangle', 0.27);
      if (s.drum) { if (q % 8 === 0 || (s.drum > 1 && q === 6) || (s.drum > 2 && q % 4 === 0)) tone(t, 0, 0.13, 'sine', s.drum > 1 ? 0.5 : 0.28, mus, { f: 130, to: 42 }); if (q % 8 === 4 && s.drum > 1) noise(t, 0.11, 0.22, 1700, 0.7, mus); if (q % (s.drum > 1 ? 2 : 4) === 0) noise(t, 0.03, 0.07, 7500, 1, mus, 0, 'highpass'); }
      i++; t += step;
    }
  }; timer = setInterval(tick, 60); tick();
}
