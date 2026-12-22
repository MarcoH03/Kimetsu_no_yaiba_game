// Vestuario: colores y piezas de cada personaje.
import { tones } from './pixels.js';

const stripe = (l, c, p, col, w = 1, th = 1) => { // cruza el pecho en diagonal
  l.line(p.neck[0] - 3 * w, p.neck[1] + 2, p.hip[0] + 3 * w, p.hip[1] - 2, tones(col).b, th);
};

export const LOOKS = {
  nara: { head: 'nara', hair: '#5a2440', skin: '#a8674a', accent: '#f2b632', eye: '#17303a', top: '#1f8a8c', trim: '#f3e6c8', pants: '#54406e', boots: '#8a4b32', fore: 'skin', metal: '#e09a3e', weapon: 'cuarto', poncho: 12.5, flare: 2.6 },
  tomasa: { head: 'tomasa', hair: '#b9b6c0', skin: '#c98a62', accent: '#d8572a', top: '#8c3b2e', trim: '#f0c05a', pants: '#3d3a4c', boots: '#2e2636', fore: 'top', cuff: 2.4, metal: '#8a5a44', weapon: 'mazo', width: 1.5, scale: 1.08, flare: 2.6,
    torso(l, p) { const a = tones('#d98a3a'); l.poly([[p.neck[0] - 2, p.neck[1] + 3], [p.neck[0] + 5, p.neck[1] + 3], [p.hip[0] + 7, p.hip[1] + 1], [p.hip[0] - 1, p.hip[1] + 1]], a.b); l.line(p.neck[0] - 1, p.neck[1] + 3, p.hip[0], p.hip[1], a.d); } },
  iria: { head: 'iria', hair: '#27386e', skin: '#e3b48c', accent: '#e8e2f0', top: '#b22a4c', trim: '#f1d6a0', pants: '#e9e2ec', boots: '#3a2540', fore: 'top', metal: '#cfe3ee', weapon: 'aguja', tail: 13, coat: 15, width: 0.88, flare: 2, scale: 1.04,
    torso(l, p) { stripe(l, 0, p, '#f1d6a0', 1); } },
  pio: { head: 'pio', hair: '#3f9e58', skin: '#d99c74', accent: '#e07a3c', top: '#e9dcae', trim: '#e07a3c', pants: '#2f5a64', boots: '#c9a04e', sleeve: 'skin', fore: 'skin', metal: '#b9c25a', weapon: 'cana', scarf: 9, width: 0.85, flare: 3.1,
    torso(l, p) { l.line(p.neck[0] + 1, p.neck[1] + 2, p.hip[0] + 1, p.hip[1] - 2, tones('#e07a3c').b); } },

  // Enemigos humanoides
  embozado: { head: 'capucha', hair: '#000000', skin: '#6d6580', accent: '#6d6580', eye: '#ff7a5c', top: '#7a7192', trim: '#4a4264', pants: '#4a4264', boots: '#332c4a', fore: 'skin', metal: '#efe6d6', weapon: 'garra', arm: 1.35, poncho: 13, flare: 3, scale: 1.08, outline: '#120e22' },
  tejedor: { head: 'capucha', hair: '#000000', skin: '#8a5a70', accent: '#8a5a70', eye: '#a5f0c5', top: '#9a4f6b', trim: '#5c2f52', pants: '#5c2f52', boots: '#3a2140', fore: 'skin', metal: '#efe6d6', weapon: 'garra', arm: 1.25, poncho: 12, flare: 3, outline: '#160b1e' },
  sacristan: { head: 'campana', hair: '#000000', skin: '#5a5276', accent: '#b98a3c', eye: '#ffd24a', top: '#4b4468', trim: '#b98a3c', pants: '#352f50', boots: '#221d38', fore: 'top', cuff: 2.4, metal: '#9c7a3a', grip: '#3a2a30', weapon: 'esquila', arm: 1.2, poncho: 15, coat: 17, width: 1.35, scale: 1.42, flare: 3.4, outline: '#0f0b1c' },

  // Gente
  elva: { head: 'mono', hair: '#4a2d25', skin: '#c58a64', trim: '#f0d8a0', top: '#d9704a', pants: '#7b3f5c', boots: '#3a2a3a', flare: 4.2, coat: 12 },
  bastian: { head: 'sombrero', hair: '#8e8a92', skin: '#9c6246', accent: '#d8b25a', trim: '#d8b25a', top: '#3f6c8c', pants: '#5a4a44', boots: '#33283a', width: 1.2 },
  lucio: { head: 'gorro', hair: '#2a1d28', skin: '#8a5238', accent: '#c2483c', trim: '#f0e4c4', top: '#e2c06a', pants: '#3f5a80', boots: '#402c34', scale: 0.82 },
  remedios: { head: 'mono', hair: '#d9d3d6', skin: '#b67c58', trim: '#8e5aa0', top: '#6e4a8e', pants: '#4c3464', boots: '#2e2238', flare: 4.4, coat: 13, scale: 0.94 },
  herrero: { head: 'gorro', hair: '#3a2420', skin: '#a4664a', accent: '#4a4a5e', trim: '#d08a3a', top: '#6b4a3c', pants: '#3c3a50', boots: '#241e30', width: 1.45, scale: 1.05 },
  salinera: { head: 'sombrero', hair: '#5a3226', skin: '#b67650', accent: '#efe6cc', trim: '#c04c5a', top: '#c04c5a', pants: '#49638a', boots: '#6a4636' },
};
