// Todos los golpes y técnicas del juego, como datos. 60 ticks = 1 segundo.
// hits: [{t, len, x, y, w, h, dmg, kx, ky, stun}]  x hacia delante, y negativa hacia arriba, desde los pies.
// proj: [{t, k(tipo), x, y, vx, vy, w, h, dmg, life, pierce, ground}]
// move: [{a, b, vx, vy}] · armor/inv: [desde, hasta]

const M = {};
const add = (id, o) => { M[id] = { id, start: 8, dur: 26, hits: [], proj: [], move: [], anim: 'slash', cost: 0, cd: 0, ...o }; };

// ---------- Golpe normal: combo de tres + aéreo, por héroe ----------
function combo(k, r, dmg, sp, an) {
  const s = n => Math.round(n * sp), h = (y, hh, o) => ({ t: s(6), len: 4, x: r / 2 + 6, y, w: r, h: hh, dmg, kx: 1.6, ky: 0, stun: 16, ...o });
  add(k + '1', { anim: an[0], start: s(6), dur: s(19), chain: k + '2', chainAt: s(11), cost: 2, fx: 'arco', hits: [h(-22, 30)], move: [{ a: s(4), b: s(8), vx: 1.8 }], basic: 1 });
  add(k + '2', { anim: an[1], start: s(6), dur: s(20), chain: k + '3', chainAt: s(12), cost: 2, fx: 'arcoUp', hits: [h(-26, 36)], move: [{ a: s(4), b: s(8), vx: 2 }], basic: 1 });
  add(k + '3', { anim: an[2], start: s(9), dur: s(30), cost: 3, fx: 'arcoBig', hits: [h(-20, 38, { t: s(9), dmg: dmg * 1.6, kx: 3.6, ky: -2.6, stun: 26, w: r + 8 })], move: [{ a: s(6), b: s(12), vx: 3 }], basic: 1 });
  add(k + 'A', { anim: 'slash', start: s(5), dur: s(20), cost: 2, fx: 'arcoBig', air: 1, hits: [h(-16, 40, { t: s(5), len: 6, dmg: dmg * 1.1, stun: 18 })], basic: 1 });
}
combo('nara', 34, 7, 1, ['slash', 'rise', 'slam']);
combo('iria', 42, 5.6, 0.86, ['thrust', 'slash', 'thrust']);
combo('pio', 38, 5.4, 0.9, ['spin', 'rise', 'spin']);
combo('tomasa', 36, 9.6, 1.3, ['slash', 'rise', 'slam']);

// ---------- Técnicas ----------
export const TECHS = [];
const tech = (id, timbre, name, desc, o) => { add(id, { cd: 90, tech: 1, timbre, name, desc, ...o }); TECHS.push(id); };

tech('b1', 'bronce', 'Repique', 'Dos tajos seguidos que avanzan. Rápida y barata.', { cost: 14, cd: 70, start: 8, dur: 38, anim: 'slash', fx: 'arcoBig', at2: 19,
  hits: [{ t: 8, len: 4, x: 26, y: -24, w: 46, h: 36, dmg: 10, kx: 1.4, ky: 0, stun: 20 }, { t: 19, len: 5, x: 28, y: -24, w: 52, h: 40, dmg: 13, kx: 4, ky: -2, stun: 24 }], move: [{ a: 5, b: 11, vx: 3.2 }, { a: 16, b: 22, vx: 3.6 }] });
tech('b2', 'bronce', 'Badajo', 'Salto en péndulo que cae con todo el peso y derriba.', { cost: 20, cd: 120, start: 22, dur: 46, anim: 'slam', fx: 'impacto', armor: [6, 24],
  hits: [{ t: 21, len: 5, x: 24, y: -22, w: 50, h: 52, dmg: 27, kx: 3.4, ky: -4.2, stun: 34 }], move: [{ a: 4, b: 5, vx: 3, vy: -4.6 }, { a: 6, b: 21, vx: 3 }], drop: 21 });
tech('b3', 'bronce', 'Onda de bronce', 'Un anillo de sonido que viaja y atraviesa enemigos.', { cost: 18, cd: 110, start: 13, dur: 34, anim: 'cast', fx: 'destello',
  proj: [{ t: 13, k: 'anillo', x: 18, y: -22, vx: 4.2, vy: 0, w: 20, h: 34, dmg: 17, life: 48, pierce: 1, kx: 3, ky: -1.5 }] });
tech('b4', 'bronce', 'Corona', 'Giro completo que aparta todo lo que te rodea.', { cost: 26, cd: 160, start: 11, dur: 42, anim: 'spin', fx: 'corona', inv: [0, 9],
  hits: [{ t: 11, len: 5, x: 0, y: -24, w: 92, h: 46, dmg: 12, kx: 0.8, ky: 0, stun: 20 }, { t: 21, len: 6, x: 0, y: -24, w: 112, h: 52, dmg: 14, kx: 5, ky: -3, stun: 30 }] });
tech('bF', 'bronce', 'Última campanada', 'Técnica final. Solo con la Resonancia llena: una campana inmensa cae y barre el campo.', { cost: 35, cd: 420, final: 1, start: 34, dur: 78, anim: 'slam', fx: 'campana', inv: [0, 44],
  hits: [{ t: 34, len: 8, x: 46, y: -40, w: 110, h: 96, dmg: 46, kx: 6, ky: -6, stun: 50 }],
  proj: [{ t: 38, k: 'onda', x: 40, y: -14, vx: 5, vy: 0, w: 26, h: 30, dmg: 20, life: 60, pierce: 1, ground: 1, kx: 4, ky: -3 }, { t: 38, k: 'onda', x: -10, y: -14, vx: -5, vy: 0, w: 26, h: 30, dmg: 20, life: 60, pierce: 1, ground: 1, kx: 4, ky: -3 }] });

tech('c1', 'cuerda', 'Punteo', 'Estocada relámpago que cruza la distancia.', { cost: 13, cd: 70, start: 9, dur: 30, anim: 'thrust', fx: 'linea',
  hits: [{ t: 9, len: 8, x: 26, y: -24, w: 50, h: 20, dmg: 16, kx: 3, ky: -1, stun: 22 }], move: [{ a: 8, b: 16, vx: 8 }] });
tech('c2', 'cuerda', 'Arpegio', 'Cuatro puntazos encadenados; el último lanza.', { cost: 20, cd: 120, start: 8, dur: 50, anim: 'thrust', fx: 'linea', at2: 16, at3: 24, at4: 34,
  hits: [8, 16, 24].map(t => ({ t, len: 3, x: 30, y: -24, w: 52, h: 26, dmg: 6, kx: 0.7, ky: 0, stun: 18 })).concat({ t: 34, len: 5, x: 32, y: -26, w: 58, h: 32, dmg: 12, kx: 3, ky: -4.6, stun: 32 }), move: [{ a: 6, b: 34, vx: 1.2 }] });
tech('c3', 'cuerda', 'Cuerda tensa', 'Tensa una línea larguísima y la suelta: gran alcance.', { cost: 22, cd: 140, start: 18, dur: 42, anim: 'thrust', fx: 'cuerdaLarga',
  hits: [{ t: 18, len: 5, x: 86, y: -24, w: 164, h: 12, dmg: 24, kx: 4.6, ky: -2, stun: 28 }] });
tech('c4', 'cuerda', 'Trémolo', 'Retrocede de un salto y dispara dos cortes vibrantes.', { cost: 18, cd: 120, start: 10, dur: 36, anim: 'rise', fx: 'destello', inv: [0, 12], move: [{ a: 1, b: 10, vx: -4.4 }],
  proj: [14, 22].map((t, i) => ({ t, k: 'corte', x: 14, y: -20 - i * 12, vx: 5.6, vy: 0, w: 16, h: 24, dmg: 10, life: 42, kx: 2, ky: -1 })) });
tech('cF', 'cuerda', 'Última cuerda', 'Técnica final. Con la Resonancia llena: cruza el campo en un trazo y todo suena después.', { cost: 35, cd: 420, final: 1, start: 28, dur: 76, anim: 'thrust', fx: 'cuerdaFinal', inv: [0, 60],
  hits: [{ t: 28, len: 10, x: 0, y: -26, w: 70, h: 44, dmg: 16, kx: 0.2, ky: 0, stun: 46 }, { t: 54, len: 6, x: -80, y: -34, w: 260, h: 80, dmg: 50, kx: 4, ky: -5, stun: 46 }], move: [{ a: 28, b: 39, vx: 15 }] });

tech('k1', 'cana', 'Soplo', 'Dardo de aire rápido. Cuesta muy poco.', { cost: 10, cd: 50, start: 9, dur: 26, anim: 'cast', fx: 'destello',
  proj: [{ t: 9, k: 'soplo', x: 20, y: -24, vx: 6.4, vy: 0, w: 18, h: 12, dmg: 11, life: 48, kx: 2.4, ky: -0.5 }] });
tech('k2', 'cana', 'Remolino', 'La vara gira y arrastra a quien toque.', { cost: 20, cd: 130, start: 8, dur: 48, anim: 'spin', fx: 'corona', spinLoop: 1,
  hits: [8, 15, 22, 29].map(t => ({ t, len: 4, x: 8, y: -22, w: 72, h: 42, dmg: 6, kx: 0.9, ky: -0.6, stun: 18 })).concat({ t: 37, len: 4, x: 10, y: -24, w: 80, h: 46, dmg: 9, kx: 4, ky: -3, stun: 26 }), move: [{ a: 6, b: 38, vx: 1.9 }] });
tech('k3', 'cana', 'Silbido', 'Barrido ascendente: te eleva y lanza al rival.', { cost: 17, cd: 110, start: 8, dur: 36, anim: 'rise', fx: 'arcoUp', inv: [2, 9],
  hits: [{ t: 8, len: 8, x: 18, y: -34, w: 40, h: 62, dmg: 18, kx: 1.4, ky: -6, stun: 34 }], move: [{ a: 8, b: 9, vx: 1.4, vy: -5.2 }] });
tech('k4', 'cana', 'Tres notas', 'Tres dardos en abanico.', { cost: 22, cd: 140, start: 12, dur: 36, anim: 'cast', fx: 'destello',
  proj: [-1.6, 0, 1.1].map((vy, i) => ({ t: 12 + i * 4, k: 'soplo', x: 20, y: -24, vx: 5.4, vy, w: 16, h: 12, dmg: 10, life: 50, kx: 2, ky: -1.4 })) });
tech('kF', 'cana', 'Vendaval de cañas', 'Técnica final. Con la Resonancia llena: un muro de viento recorre el campo.', { cost: 35, cd: 420, final: 1, start: 30, dur: 80, anim: 'cast', fx: 'vendaval', inv: [0, 40],
  proj: [30, 38, 46, 54, 62].map((t, i) => ({ t, k: 'torbellino', x: 24, y: -30, vx: 4.6 + i * 0.3, vy: 0, w: 34, h: 60, dmg: 15, life: 70, pierce: 1, kx: 2.4, ky: -3.4 })) });

tech('u1', 'cuero', 'Golpe de parche', 'Mazazo lento y brutal. Rompe guardias.', { cost: 18, cd: 110, start: 17, dur: 44, anim: 'slam', fx: 'impacto', gb: 1, armor: [4, 20],
  hits: [{ t: 17, len: 5, x: 30, y: -20, w: 52, h: 46, dmg: 26, kx: 5, ky: -3, stun: 34 }], move: [{ a: 12, b: 18, vx: 2 }] });
tech('u2', 'cuero', 'Redoble', 'Dos ondas que corren por el suelo.', { cost: 20, cd: 130, start: 13, dur: 46, anim: 'slam', fx: 'impacto', at2: 26,
  proj: [13, 26].map(t => ({ t, k: 'onda', x: 26, y: -10, vx: 4.4, vy: 0, w: 22, h: 22, dmg: 12, life: 50, pierce: 1, ground: 1, kx: 1.6, ky: -3.4 })) });
tech('u3', 'cuero', 'Contratiempo', 'Embestida con el hombro que aguanta golpes.', { cost: 18, cd: 120, start: 10, dur: 40, anim: 'block', fx: 'polvo', armor: [0, 30],
  hits: [{ t: 10, len: 18, x: 14, y: -22, w: 34, h: 42, dmg: 20, kx: 5.4, ky: -2.6, stun: 30 }], move: [{ a: 8, b: 28, vx: 4.6 }] });
tech('u4', 'cuero', 'Trueno bajo', 'Un golpe al suelo que levanta a todos alrededor.', { cost: 28, cd: 180, start: 20, dur: 50, anim: 'slam', fx: 'corona', armor: [4, 24],
  hits: [{ t: 20, len: 6, x: 0, y: -16, w: 170, h: 34, dmg: 25, kx: 1, ky: -6.4, stun: 42 }] });
tech('uF', 'cuero', 'Corazón de la tierra', 'Técnica final. Con la Resonancia llena: tres latidos parten el suelo.', { cost: 35, cd: 420, final: 1, start: 26, dur: 96, anim: 'slam', fx: 'corazon', inv: [0, 70], at2: 46, at3: 66,
  hits: [26, 46].map((t, i) => ({ t, len: 6, x: 0, y: -24, w: 180 + i * 40, h: 60, dmg: 17, kx: 0.4, ky: -2, stun: 40 })).concat({ t: 66, len: 8, x: 0, y: -40, w: 280, h: 100, dmg: 40, kx: 5, ky: -7, stun: 50 }) });

// ---------- Sordinas ----------
add('pel_bite', { tell: 22, start: 24, dur: 48, hits: [{ t: 24, len: 12, x: 8, y: -12, w: 24, h: 22, dmg: 7, kx: 2, ky: -1, stun: 16 }], move: [{ a: 22, b: 23, vx: 3.4, vy: -3.2 }, { a: 24, b: 40, vx: 3.2 }] });
add('pol_dive', { tell: 24, start: 26, dur: 62, hits: [{ t: 26, len: 20, x: 8, y: -14, w: 26, h: 22, dmg: 8, kx: 2.4, ky: -1, stun: 16 }], move: [{ a: 4, b: 22, vx: -0.8, vy: -0.5 }, { a: 24, b: 46, vx: 4.2, vy: 1.7 }, { a: 48, b: 62, vx: 0.5, vy: -2 }] });
add('pol_dust', { tell: 26, start: 30, dur: 56, proj: [{ t: 30, k: 'polvillo', x: 12, y: -12, vx: 2.6, vy: 1, w: 14, h: 14, dmg: 7, life: 70, kx: 1.6, ky: -0.5 }] });
add('emb_claw', { tell: 20, start: 22, dur: 50, anim: 'slash', fx: 'garra', hits: [{ t: 22, len: 5, x: 24, y: -24, w: 42, h: 34, dmg: 11, kx: 2.6, ky: -1, stun: 18 }], move: [{ a: 18, b: 25, vx: 2.6 }] });
add('emb_double', { tell: 22, start: 24, dur: 66, anim: 'slash', fx: 'garra', at2: 40, hits: [{ t: 24, len: 4, x: 24, y: -24, w: 42, h: 34, dmg: 8, kx: 1, ky: 0, stun: 22 }, { t: 40, len: 5, x: 26, y: -26, w: 46, h: 40, dmg: 12, kx: 3.4, ky: -2, stun: 24 }], move: [{ a: 20, b: 27, vx: 2.6 }, { a: 36, b: 43, vx: 3 }] });
add('emb_leap', { tell: 28, start: 44, dur: 76, anim: 'slam', fx: 'garra', unb: 1, hits: [{ t: 40, len: 10, x: 16, y: -22, w: 46, h: 46, dmg: 16, kx: 3.4, ky: -3, stun: 28 }], move: [{ a: 26, b: 27, vx: 3.4, vy: -5.4 }, { a: 28, b: 46, vx: 3.6 }] });
add('tej_wool', { tell: 26, start: 30, dur: 60, anim: 'cast', fx: 'destello', proj: [0, 10].map((d, i) => ({ t: 30 + d, k: 'lana', x: 18, y: -26, vx: 3.4 + i, vy: -0.6, w: 16, h: 14, dmg: 10, life: 80, kx: 1.8, ky: -1 })) });
add('sac_swing', { tell: 28, start: 31, dur: 70, anim: 'slash', fx: 'arcoGris', hits: [{ t: 31, len: 6, x: 42, y: -30, w: 74, h: 52, dmg: 15, kx: 4, ky: -2, stun: 26 }], move: [{ a: 26, b: 34, vx: 2.6 }] });
add('sac_slam', { tell: 38, start: 42, dur: 92, anim: 'slam', fx: 'impacto', unb: 1, hits: [{ t: 42, len: 6, x: 46, y: -26, w: 66, h: 60, dmg: 22, kx: 4, ky: -5, stun: 36 }], proj: [{ t: 44, k: 'lana', x: 60, y: -10, vx: 3.8, vy: 0, w: 20, h: 18, dmg: 10, life: 70, ground: 1, kx: 2, ky: -2 }] });
add('sac_hush', { tell: 34, start: 38, dur: 84, anim: 'cast', fx: 'corona', hits: [{ t: 38, len: 6, x: 0, y: -30, w: 120, h: 60, dmg: 9, kx: 5, ky: -2, stun: 24 }], proj: [0, 8, 16].map((d, i) => ({ t: 40 + d, k: 'lana', x: 24, y: -44 + i * 12, vx: 3, vy: 0.2, w: 16, h: 14, dmg: 8, life: 90, kx: 1.6, ky: -1 })) });
add('mad_scythe', { tell: 30, start: 34, dur: 76, fx: 'arcoGris', at2: 50, hits: [{ t: 34, len: 6, x: 46, y: -30, w: 70, h: 56, dmg: 14, kx: 1.4, ky: 0, stun: 26 }, { t: 50, len: 6, x: 50, y: -30, w: 78, h: 60, dmg: 16, kx: 4.4, ky: -3, stun: 28 }], move: [{ a: 28, b: 38, vx: 3.4 }, { a: 46, b: 54, vx: 3 }] });
add('mad_swoop', { tell: 40, start: 44, dur: 104, unb: 1, hits: [{ t: 44, len: 30, x: 20, y: -26, w: 76, h: 52, dmg: 20, kx: 4, ky: -4, stun: 34 }], move: [{ a: 8, b: 36, vx: -1.2, vy: -0.6 }, { a: 42, b: 74, vx: 6.4 }] });
add('mad_dust', { tell: 34, start: 38, dur: 96, fx: 'destello', proj: [-1.4, -0.7, 0, 0.7, 1.4].map((vy, i) => ({ t: 38 + i * 5, k: 'polvillo', x: 30, y: -44, vx: 3.1, vy: vy * 0.8 + 0.5, w: 16, h: 16, dmg: 9, life: 100, kx: 1.8, ky: -1 })) });
add('mad_brood', { tell: 40, start: 46, dur: 90, fx: 'corona', summon: { t: 46, kind: 'polilla', n: 2 } });

export const MOVES = M;
export const TIMBRES = {
  bronce: { name: 'Bronce', color: '#ffc24a', color2: '#fff1b8', dark: '#a3591f' },
  cuerda: { name: 'Cuerda', color: '#ff5f86', color2: '#ffe0e8', dark: '#8c2450' },
  cana: { name: 'Caña', color: '#8fe07a', color2: '#f0ffd0', dark: '#2f7a5a' },
  cuero: { name: 'Cuero', color: '#ff8a3c', color2: '#ffe2a8', dark: '#8a3420' },
  lana: { name: 'Lana', color: '#b7a6d8', color2: '#efe9ff', dark: '#4b3a70' },
};
