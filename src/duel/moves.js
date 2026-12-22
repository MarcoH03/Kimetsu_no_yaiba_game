// Golpes y técnicas. Solo datos: los usan la simulación, el dibujo y la guía de comandos.
// tl: animación [[tick, pose, curva]] · hits: ventanas de golpe · mot: empujes [desde, hasta, vx]
// golpe: a,b ticks · x0,x1 alcance · dz profundidad a cada lado · y0,y1 alturas · d daño · kb empuje · ky elevación · hs aturdimiento
const H = (a, b, x1, d, o = {}) => ({ a, b, x0: -8, x1, dz: 13, y0: 0, y1: 72, d, kb: 2.2, ky: 0, hs: 17, ...o });
const M = (name, dur, tl, hits, o = {}) => ({ name, dur, tl, hits, cost: 0, cd: 0, mot: [], ...o });
const slash = (r, k, p = 0) => ({ // cadena corta común, adaptada al alcance r y al peso k de cada arma
  a1: M('Golpe', 22 + k * 7, [[0, 'st1'], [4 + k * 2, 's1a', 'o'], [8 + k * 2, 's1b', 'x'], [14 + k * 3, 's1c', 'o'], [22 + k * 7, 'st1']], [H(7 + k * 2, 11 + k * 2, r, 9 + p + k * 1.6)], { mot: [[3, 9, 1.6]], next: 'a2', from: 11 + k * 3 }),
  a2: M('Golpe', 24 + k * 7, [[0, 's1c'], [4 + k * 2, 's2a', 'o'], [9 + k * 2, 's2b', 'x'], [15 + k * 3, 's2c', 'o'], [24 + k * 7, 'st1']], [H(7 + k * 2, 12 + k * 2, r, 9 + p + k * 1.6)], { mot: [[3, 9, 1.8]], next: 'a3', from: 12 + k * 3 }),
  a3: M('Golpe', 34 + k * 6, [[0, 's2c'], [8 + k * 3, 's3a', 'o'], [13 + k * 3, 's3b', 'x'], [22 + k * 3, 's3c', 'o'], [34 + k * 6, 'st1']], [H(12 + k * 3, 17 + k * 3, r + 4, 16 + p + k * 3.5, { kb: 4.6, ky: 2.6, hs: 26 })], { mot: [[8, 14, 3]] }),
  b1: M('Golpe fuerte', 40 + k * 6, [[0, 'st1'], [13 + k * 4, 'r1', 'o'], [19 + k * 4, 'r2', 'x'], [28 + k * 4, 'r2'], [40 + k * 6, 'st1']], [H(17 + k * 4, 22 + k * 4, r, 22 + p * 2 + k * 5, { kb: 1.6, ky: 6.4, hs: 30, y1: 100 })], { cost: 6, mot: [[13, 18, 2.4]], hold: 12 }),
  ja: M('Golpe aéreo', 24, [[0, 'jtop'], [6, 'a1', 'o'], [11, 'a2', 'x'], [24, 'jdn']], [H(9, 17, r - 4, 14 + k * 4, { y0: -46, y1: 50, kb: 2.6, hs: 22, dz: 15 })], { air: 1 }),
  da: M('Embestida', 34, [[0, 'dash'], [5, 't1a', 'o'], [10, 't1b', 'x'], [18, 't1c', 'o'], [34, 'st1']], [H(9, 15, r + 6, 15 + k * 5, { kb: 5, ky: 2, hs: 24 })], { mot: [[0, 12, 5]] }),
});
const P = (t, kind, o = {}) => ({ t, kind, x: 30, y: 26, vx: 4.6, vz: 0, life: 70, r: 10, dz: 13, h: 18, d: 24, kb: 3, ky: 0, hs: 22, ...o });
const C = (tl, dur) => tl || [[0, 'st1'], [10, 'c1', 'o'], [16, 'c2', 'x'], [30, 'c3', 'o'], [dur, 'st1']];

export const PEOPLE = {
  nara: { name: 'Nara', role: 'Campanera errante', say: 'Equilibrada. Buen alcance y elevación.', sound: 'bronce', color: '#f0a83c', pale: '#ffe9b0', deep: '#b8562a', hp: 310, walk: 1.95, dash: 5.4, wt: 1, m: {
    ...slash(62, 0),
    t1: M('Toque de alba', 40, [[0, 'st1'], [10, 'iai', 'o'], [15, 'iai2', 'x'], [27, 'iai2'], [40, 'st1']], [H(13, 20, 74, 30, { kb: 5, ky: 2.4, hs: 26 })], { key: 'GFA', cost: 16, cd: 80, mot: [[10, 18, 7]], hold: 9, fx: 'arc' }),
    t2: M('Badajo', 46, [[0, 'st1'], [9, 'r1', 'o'], [15, 'r2', 'x'], [34, 'a1'], [46, 'land']], [H(12, 17, 58, 20, { ky: 7, kb: 1.4, hs: 34, y1: 110 }), H(20, 26, 54, 16, { ky: 4.5, kb: 2, hs: 30, y1: 100 })], { key: 'GUB', cost: 20, cd: 110, jump: [13, 5.6, 1.4], hold: 8, fx: 'rise' }),
    t3: M('Media campana', 52, [[0, 'st1'], [9, 'g1', 'o'], [15, 'g2'], [21, 'g3'], [27, 'g2'], [33, 'g3'], [40, 'g1', 'o'], [52, 'st1']], [H(13, 18, 66, 17, { x0: -66, dz: 30, hs: 22, kb: 1 }), H(28, 34, 66, 24, { x0: -66, dz: 30, ky: 3, kb: 6, hs: 28 })], { key: 'GDFA', cost: 26, cd: 160, hold: 8, fx: 'spin' }),
    t4: M('Repique', 78, [[0, 'st1'], [10, 's1a', 'o'], [15, 's1b', 'x'], [21, 's2a', 'o'], [26, 's2b', 'x'], [32, 's1a', 'o'], [37, 's1b', 'x'], [50, 's3a', 'o'], [56, 's3b', 'x'], [66, 's3c'], [78, 'st1']], [H(13, 17, 68, 14, { hs: 24, kb: 1.6 }), H(24, 28, 68, 14, { hs: 24, kb: 1.6 }), H(35, 39, 68, 14, { hs: 30, kb: 1 }), H(54, 60, 78, 28, { ky: 4.4, kb: 6, hs: 34 })], { key: 'GBFFB', cost: 34, cd: 260, mot: [[11, 16, 4], [22, 27, 4], [33, 38, 4], [50, 57, 4]], hold: 9, fx: 'arc' }),
    t5: M('Campana mayor', 96, [[0, 'st1'], [16, 'gnd1', 'o'], [34, 'gnd1'], [42, 'gnd2', 'x'], [72, 'gnd2'], [96, 'st1']], [H(41, 48, 110, 110, { x0: -34, dz: 40, y1: 120, ky: 7, kb: 5, hs: 50, unb: 1 })], { key: 'GFDBUB', final: 1, cost: 30, cd: 60, jump: [14, 6.4, 2.2], fx: 'bell' }),
  } },
  iria: { name: 'Iria', role: 'Guardiana de la cuerda', say: 'Rápida y precisa. Largo alcance, poca vida.', sound: 'cuerda', color: '#e86a9c', pale: '#ffe0ec', deep: '#8a2a6a', hp: 270, walk: 2.15, dash: 6, wt: 0.94, m: {
    ...slash(70, -0.3),
    t1: M('Arco largo', 38, [[0, 'st1'], [10, 't1a', 'o'], [14, 't1b', 'x'], [25, 't1b'], [38, 'st1']], [H(12, 18, 100, 27, { dz: 9, kb: 5, ky: 1.6, hs: 26 })], { key: 'GFA', cost: 15, cd: 70, mot: [[10, 15, 6]], hold: 9, fx: 'lance' }),
    t2: M('Pizzicato', 46, null, [], { key: 'GDA', cost: 20, cd: 130, hold: 9, fx: 'cast', proj: [P(15, 'note', { d: 15, vz: 0, vx: 5.4, dz: 11 }), P(19, 'note', { d: 15, vz: -0.55, vx: 5.2, dz: 11 }), P(23, 'note', { d: 15, vz: 0.55, vx: 5.2, dz: 11 })] }),
    t3: M('Contrapunto', 54, [[0, 'st1'], [6, 'c1', 'o'], [34, 'c1'], [54, 'st1']], [], { key: 'GBFB', cost: 14, cd: 170, counter: [4, 34], fx: 'veil' }),
    r3: M('Respuesta', 40, [[0, 'c1'], [5, 'iai', 'o'], [9, 'iai2', 'x'], [26, 'iai2'], [40, 'st1']], [H(8, 15, 96, 46, { dz: 18, kb: 6, ky: 4, hs: 36 })], { mot: [[4, 12, 8]], fx: 'lance', inv: [0, 14] }),
    t4: M('Trémolo', 74, [[0, 'st1'], [10, 't1a', 'o'], ...[0, 1, 2, 3, 4].flatMap(i => [[13 + i * 7, 't1b', 'x'], [17 + i * 7, 't1c', 'o']]), [52, 't1a', 'o'], [57, 't1b', 'x'], [66, 't1b'], [74, 'st1']], [...[0, 1, 2, 3, 4].map(i => H(12 + i * 7, 15 + i * 7, 84, 8, { hs: 20, kb: 0.9, dz: 12 })), H(55, 61, 98, 26, { kb: 6.5, ky: 3.4, hs: 32 })], { key: 'GFDFA', cost: 32, cd: 240, mot: [[10, 48, 1.4], [52, 58, 5]], hold: 9, fx: 'lance' }),
    t5: M('Última cuerda', 98, [[0, 'st1'], [18, 'iai', 'o'], [34, 'iai'], [38, 'iai2', 'x'], [70, 'iai2'], [98, 'st1']], [H(36, 44, 150, 34, { x0: -20, dz: 26, hs: 60, kb: 0, unb: 1 }), H(62, 66, 260, 72, { x0: -260, dz: 40, ky: 7, kb: 3, hs: 50, unb: 1, y1: 130 })], { key: 'GBDFUB', final: 1, cost: 30, cd: 60, mot: [[35, 43, 17]], ghost: 1, fx: 'strings' }),
  } },
  pio: { name: 'Pío', role: 'Cartero silbador', say: 'El mejor en el aire. Controla la distancia con viento.', sound: 'cana', color: '#58c890', pale: '#e4ffe0', deep: '#2c7a78', hp: 315, walk: 2.2, dash: 6, wt: 0.98, jump: 7, m: {
    ...slash(70, 0, 1.6),
    t1: M('Silbo', 40, null, [], { key: 'GFA', cost: 14, cd: 75, hold: 9, fx: 'cast', proj: [P(13, 'gust', { d: 29, vx: 5, r: 13, h: 26, kb: 4 })] }),
    t2: M('Remolino', 62, [[0, 'st1'], [8, 'g1', 'o'], ...[0, 1, 2, 3, 4, 5].map(i => [13 + i * 6, i % 2 ? 'g3' : 'g2']), [52, 'g1', 'o'], [62, 'st1']], [0, 1, 2, 3].map(i => H(12 + i * 9, 16 + i * 9, 56, i === 3 ? 24 : 11, { x0: -56, dz: 24, hs: 20, kb: i === 3 ? 5.5 : 2.6, ky: i === 3 ? 4 : 0 })), { key: 'GDFB', cost: 26, cd: 170, mot: [[10, 44, 2.7]], hold: 7, fx: 'spin' }),
    t3: M('Salto de junco', 58, [[0, 'st1'], [8, 'land', 'o'], [14, 'jup', 'o'], [28, 'a1', 'o'], [34, 'a2', 'x'], [44, 'land'], [58, 'st1']], [H(31, 44, 56, 38, { y0: -70, y1: 50, dz: 18, kb: 4.5, ky: 3, hs: 28 })], { key: 'GUA', cost: 18, cd: 110, jump: [9, 7.4, 3.6], dive: 30, fx: 'arc' }),
    t4: M('Ventolera', 66, [[0, 'st1'], [10, 'c1', 'o'], [30, 'c1'], [37, 'c2', 'x'], [50, 'c3'], [66, 'st1']], [H(35, 42, 96, 46, { dz: 30, kb: 8.5, ky: 4, hs: 34 })], { key: 'GFBFB', cost: 30, cd: 240, pull: [10, 35, 2.5, 230], fx: 'wind' }),
    t5: M('Temporal', 90, [[0, 'st1'], [14, 'g1', 'o'], ...[0, 1, 2, 3, 4, 5].map(i => [20 + i * 5, i % 2 ? 'g3' : 'g2']), [56, 'c2', 'x'], [74, 'c3'], [90, 'st1']], [], { key: 'GUFDBA', final: 1, cost: 30, cd: 60, fx: 'wind', proj: [P(48, 'storm', { vx: 2.3, life: 130, r: 26, dz: 26, h: 90, y: 0, d: 21, n: 7, every: 9, kb: 1.5, ky: 2.4, hs: 30, home: 0.6, unb: 1 })] }),
  } },
  tomasa: { name: 'Tomasa', role: 'Maestra fundidora', say: 'Lenta y demoledora. Aguanta golpes mientras ataca.', sound: 'cuero', color: '#e8743c', pale: '#ffe4b8', deep: '#8a2f2a', hp: 300, walk: 1.55, dash: 4.6, wt: 1.25, m: {
    ...slash(57, 1.15),
    t1: M('Redoble', 50, [[0, 'st1'], [10, 's1a', 'o'], [16, 's1b', 'x'], [24, 's2a', 'o'], [31, 's2b', 'x'], [40, 's2c'], [50, 'st1']], [H(14, 19, 64, 16, { hs: 26, kb: 1.4 }), H(29, 34, 68, 24, { kb: 6, ky: 2.6, hs: 28 })], { key: 'GFA', cost: 17, cd: 80, mot: [[10, 16, 4], [25, 31, 4]], hold: 9, fx: 'thud' }),
    t2: M('Temblor', 58, [[0, 'st1'], [14, 'gnd1', 'o'], [20, 'gnd2', 'x'], [40, 'gnd2'], [58, 'st1']], [H(19, 24, 60, 18, { dz: 22, ky: 4.4, kb: 2, hs: 28 })], { key: 'GDB', cost: 21, cd: 130, hold: 13, fx: 'quake', proj: [P(21, 'wave', { y: 0, h: 12, d: 20, dz: 34, r: 11, vx: 4, life: 60, ky: 4.6, kb: 2 })] }),
    t3: M('Piel dura', 56, [[0, 'st1'], [12, 'sh1', 'o'], [17, 'sh2', 'x'], [40, 'sh2'], [56, 'st1']], [H(15, 40, 34, 36, { kb: 7.5, ky: 3.4, hs: 30, dz: 15 })], { key: 'GBFA', cost: 24, cd: 160, mot: [[14, 38, 5.6]], armor: [6, 40], fx: 'thud' }),
    t4: M('Gran caja', 76, [[0, 'st1'], [10, 'land', 'o'], [18, 'gnd1', 'o'], [36, 'gnd1'], [42, 'gnd2', 'x'], [60, 'gnd2'], [76, 'st1']], [H(40, 47, 70, 54, { x0: -48, dz: 32, ky: 5.6, kb: 5.5, hs: 36 })], { key: 'GUDFB', cost: 34, cd: 250, jump: [11, 7.2, 3.2], dive: 34, armor: [8, 40], fx: 'quake' }),
    t5: M('Tambor mayor', 112, [[0, 'st1'], [16, 'gnd1', 'o'], [22, 'gnd2', 'x'], [38, 'gnd1', 'o'], [44, 'gnd2', 'x'], [66, 'gnd1', 'o'], [74, 'gnd2', 'x'], [94, 'gnd2'], [112, 'st1']], [H(21, 26, 110, 26, { x0: -80, dz: 34, hs: 40, kb: -1.5, unb: 1 }), H(43, 48, 130, 30, { x0: -100, dz: 44, hs: 48, kb: -1.5, unb: 1 }), H(73, 79, 170, 60, { x0: -150, dz: 60, ky: 8, kb: 6, hs: 50, unb: 1 })], { key: 'GDBUFB', final: 1, cost: 30, cd: 60, armor: [0, 90], fx: 'quake' }),
  } },
  sacristan: { name: 'El Sacristán', role: 'Villano · apaga lo que suena', say: 'Enorme. Engaña, arrastra y roba el aliento.', sound: 'lana', color: '#9a7ae0', pale: '#f0e4ff', deep: '#4a2f86', hp: 308, walk: 1.65, dash: 5, wt: 1.2, m: {
    ...slash(68, 0.7),
    t1: M('Mazazo sordo', 48, [[0, 'st1'], [15, 's3a', 'o'], [21, 's3b', 'x'], [34, 's3c'], [48, 'st1']], [H(19, 25, 80, 34, { kb: 5.5, ky: 3.6, hs: 28 })], { key: 'GFB', cost: 17, cd: 90, mot: [[13, 21, 5]], hold: 14, fx: 'arc' }),
    t2: M('Hebra', 52, null, [], { key: 'GFA', cost: 17, cd: 120, fx: 'cast', proj: [P(16, 'thread', { d: 14, vx: 6.4, life: 40, r: 9, kb: -7, hs: 30, dz: 12 })] }),
    t3: M('Manto', 56, [[0, 'st1'], [8, 'land', 'o'], [22, 's2a'], [29, 's2b', 'x'], [40, 's2c'], [56, 'st1']], [H(27, 33, 70, 30, { kb: 5, ky: 3, hs: 28, dz: 16 })], { key: 'GDUA', cost: 25, cd: 190, blink: 16, inv: [7, 24], fx: 'arc' }),
    t4: M('Campanada muda', 72, [[0, 'st1'], [18, 'gnd1', 'o'], [26, 'gnd2', 'x'], [50, 'gnd2'], [72, 'st1']], [H(25, 32, 100, 40, { x0: -100, dz: 46, ky: 4, kb: 5, hs: 34, drain: 45 })], { key: 'GDBFB', cost: 32, cd: 250, hold: 16, armor: [6, 26], fx: 'mute' }),
    t5: M('Toque de difuntos', 104, [[0, 'st1'], [14, 'c1', 'o'], [84, 'c1'], [104, 'st1']], [], { key: 'GBUFDB', final: 1, cost: 30, cd: 60, armor: [0, 84], fx: 'mute', proj: [0, 1, 2, 3, 4].map(i => P(20 + i * 14, 'toll', { sky: 1, y: 150, h: 40, r: 22, dz: 20, vx: 0, life: 44, d: i === 4 ? 46 : 22, ky: i === 4 ? 6.5 : 1.5, kb: 1, hs: 34, unb: 1 })) }),
  } },
};
for (const p of Object.values(PEOPLE)) for (const m of Object.values(p.m)) m.tl ||= C(null, m.dur);
export const IDS = Object.keys(PEOPLE), TECHS = ['t1', 't2', 't3', 't4', 't5'];
// Orden de la guía: del comando más corto al más largo
export const guide = id => TECHS.map(k => ({ k, ...PEOPLE[id].m[k] })).sort((a, b) => a.key.length - b.key.length || a.cost - b.cost);
