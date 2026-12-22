// Teclado, mandos y táctil para el duelo. Cada jugador produce un entero de botones.
import { B } from './sim.js';
import { K } from '../sim/world.js';
import { readTouch } from '../input.js';
export const LAYOUT = {
  solo: { map: { KeyW: B.U, KeyS: B.D, KeyA: B.L, KeyD: B.R, ArrowUp: B.U, ArrowDown: B.D, ArrowLeft: B.L, ArrowRight: B.R, KeyJ: B.A, KeyZ: B.A, KeyK: B.B, KeyX: B.B, KeyL: B.G, KeyC: B.G, Space: B.J, ShiftLeft: B.DASH, ShiftRight: B.DASH, KeyO: B.DASH, KeyI: B.FOC, KeyV: B.FOC }, labs: { A: 'J', B: 'K', G: 'L' }, help: [['W A S D o flechas', 'Moverse: a los lados, alejarse y acercarse'], ['Espacio', 'Saltar'], ['J', 'Golpe'], ['K', 'Golpe fuerte'], ['L', 'Guardia. Pulsada justo a tiempo, bloqueo perfecto'], ['Mayús, o dos toques', 'Impulso'], ['I', 'Recuperar el aliento']] },
  p1: { map: { KeyW: B.U, KeyS: B.D, KeyA: B.L, KeyD: B.R, KeyF: B.A, KeyG: B.B, KeyH: B.G, Space: B.J, ShiftLeft: B.DASH, KeyR: B.FOC }, labs: { A: 'F', B: 'G', G: 'H' }, help: [['W A S D', 'Moverse'], ['Espacio', 'Saltar'], ['F', 'Golpe'], ['G', 'Golpe fuerte'], ['H', 'Guardia'], ['Mayús izq.', 'Impulso'], ['R', 'Aliento']] },
  p2: { map: { ArrowUp: B.U, ArrowDown: B.D, ArrowLeft: B.L, ArrowRight: B.R, Comma: B.A, Period: B.B, Slash: B.G, ShiftRight: B.J, Enter: B.DASH, KeyM: B.FOC, Numpad1: B.A, Numpad2: B.B, Numpad3: B.G, Numpad0: B.J, NumpadEnter: B.DASH, Numpad5: B.FOC }, labs: { A: ',', B: '.', G: '-' }, help: [['Flechas', 'Moverse'], ['Mayús der. (o 0)', 'Saltar'], [', (o 1)', 'Golpe'], ['. (o 2)', 'Golpe fuerte'], ['- (o 3)', 'Guardia'], ['Intro', 'Impulso'], ['M (o 5)', 'Aliento']] },
};
const PAD = { 0: B.J, 1: B.G, 2: B.A, 3: B.B, 4: B.DASH, 5: B.G, 6: B.FOC, 7: B.DASH, 12: B.U, 13: B.D, 14: B.L, 15: B.R }, DIR = B.L | B.R | B.U | B.D;
const held = new Set(), hit = new Set(), later = new Set(); let on = false; // hit: toques más cortos que un fotograma
addEventListener('keydown', e => { if (!on || e.target.matches?.('input, textarea')) return; if (!document.querySelector('.choice, .panel') && /^(Arrow|Space|Slash|Tab|Enter|Numpad)/.test(e.code)) e.preventDefault(); if (!e.repeat) { held.add(e.code); hit.add(e.code); } });
addEventListener('keyup', e => held.delete(e.code)); addEventListener('blur', () => { held.clear(); hit.clear(); });
export const listen = v => { on = v; held.clear(); hit.clear(); };
const pads = () => [...(navigator.getGamepads?.() || [])].filter(p => p && p.connected);
const padBits = p => { let b = 0; if (!p) return 0; p.buttons.forEach((q, i) => { if (q.pressed) b |= PAD[i] || 0; }); const [x, y] = p.axes; if (x < -0.45) b |= B.L; if (x > 0.45) b |= B.R; if (y < -0.5) b |= B.U; if (y > 0.5) b |= B.D; return b; };
const TOUCH = [[K.L, B.L], [K.R, B.R], [K.U, B.U], [K.D, B.D], [K.ATK, B.A], [K.T1, B.B], [K.T2, B.G], [K.T3, B.J], [K.SWAP, B.DASH], [K.FOCUS, B.FOC]];
export class Player { // layout: 'solo' | 'p1' | 'p2'; pad: número de mando
  constructor(layout, pad = 0) { this.L = LAYOUT[layout]; this.pad = pad; this.touch = layout !== 'p2'; this.prev = 0; this.tap = {}; this.n = 0; this.dash = 0; }
  // Dos toques en un mismo fotograma: suelta la tecla un tick y la repite, para no perder ninguno
  read() { let b = padBits(pads()[this.pad]); let again = 0; for (const c of held) b |= this.L.map[c] || 0; for (const c of hit) { const v = this.L.map[c] || 0; if (v & this.prev) { again |= v; later.add(c); } else b |= v; } b &= ~again; if (this.touch) { const t = readTouch(); for (const [k, v] of TOUCH) if (t & k) b |= v; } this.n++; const d = b & ~this.prev & DIR; if (b & B.G) this.lastG = this.n; if (d && this.n - (this.lastG ?? -99) > 40) { if (this.n - (this.tap[d] ?? -99) < 15) { this.dash = 3; this.tap[d] = -99; } else this.tap = { [d]: this.n }; } this.prev = b; if (this.dash > 0) { this.dash--; b |= B.DASH; } return b; }
}
export const endRead = () => { hit.clear(); for (const c of later) hit.add(c); later.clear(); };
