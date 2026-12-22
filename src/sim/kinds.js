// Fichas de combatientes. hp/st base a nivel 1.
export const KINDS = {
  nara: { name: 'Nara', hero: 1, timbre: 'bronce', hp: 100, st: 100, spd: 1.35, w: 18, h: 42, combo: 'nara', techs: ['b1', 'b2', 'b3', 'b4', 'bF'], blurb: 'Campanera de Salobre. Equilibrada, con golpes que resuenan.' },
  iria: { name: 'Iria', hero: 1, timbre: 'cuerda', hp: 86, st: 105, spd: 1.6, w: 17, h: 44, combo: 'iria', techs: ['c1', 'c2', 'c3', 'c4', 'cF'], blurb: 'Guardiana de Cobre Alto. Velocísima, de gran alcance y poca vida.' },
  pio: { name: 'Pío', hero: 1, timbre: 'cana', hp: 90, st: 120, spd: 1.45, w: 17, h: 42, combo: 'pio', techs: ['k1', 'k2', 'k3', 'k4', 'kF'], blurb: 'Cartero y silbador. Mantiene la distancia y nunca se cansa.' },
  tomasa: { name: 'Tomasa', hero: 1, timbre: 'cuero', hp: 128, st: 92, spd: 1.1, w: 22, h: 44, combo: 'tomasa', techs: ['u1', 'u2', 'u3', 'u4', 'uF'], blurb: 'Maestra fundidora. Lenta, dura y demoledora.' },

  pelusa: { name: 'Pelusa', hp: 26, spd: 0.7, w: 20, h: 20, xp: 10, coins: [1, 4], moves: [['pel_bite', 0, 74, 1]], cool: [50, 120], hop: 1 },
  polilla: { name: 'Polilla sorda', hp: 22, spd: 1, w: 22, h: 24, xp: 13, coins: [2, 5], fly: 28, moves: [['pol_dive', 40, 130, 2], ['pol_dust', 60, 190, 1]], cool: [70, 140], keep: 80 },
  embozado: { name: 'Embozado', hp: 62, spd: 0.95, w: 20, h: 44, xp: 26, coins: [4, 9], moves: [['emb_claw', 0, 50, 3], ['emb_double', 0, 54, 2], ['emb_leap', 60, 130, 1]], cool: [40, 95], guard: 0.25 },
  tejedor: { name: 'Tejedor', hp: 50, spd: 0.85, w: 20, h: 42, xp: 28, coins: [5, 10], moves: [['tej_wool', 70, 230, 3], ['emb_claw', 0, 46, 2]], cool: [60, 120], keep: 120 },
  sacristan: { name: 'El Sacristán', boss: 1, hp: 205, spd: 0.8, w: 30, h: 62, xp: 120, coins: [40, 40], moves: [['sac_swing', 0, 84, 3], ['sac_slam', 30, 110, 2], ['sac_hush', 0, 220, 1.3]], cool: [62, 112], poise: 20 },
  madre: { name: 'Madre Polilla', boss: 1, hp: 300, spd: 1.15, w: 40, h: 56, xp: 260, coins: [90, 90], fly: 10, moves: [['mad_scythe', 0, 92, 3], ['mad_swoop', 90, 280, 1.5], ['mad_dust', 70, 260, 1.7], ['mad_brood', 0, 300, 0.5]], cool: [52, 100], poise: 26 },
};
