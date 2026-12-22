// Mundo libre: lugares, vecinos, tiendas y misiones secundarias.
export const PLACES = {
  salobre: { name: 'Salobre', x: 17, y: 66, zones: [{ theme: 'salobre', w: 900 }, { theme: 'playa', w: 900 }], spawns: [[], [['pelusa', 2], ['polilla', 1]]], max: [0, 2], near: ['camino'], desc: 'Tu pueblo. Sal, gaviotas y una torre vacía.' },
  camino: { name: 'Camino de Sal', x: 48, y: 44, zones: [{ theme: 'camino', w: 1000 }, { theme: 'camino', w: 1000, opt: { seed: 2 } }], spawns: [[['pelusa', 3], ['polilla', 2], ['embozado', 1]], [['pelusa', 2], ['polilla', 2], ['embozado', 2], ['tejedor', 1]]], max: [3, 3], near: ['salobre', 'cobre'], desc: 'Molinos de día. De noche, el campo es suyo.' },
  cobre: { name: 'Cobre Alto', x: 80, y: 24, zones: [{ theme: 'cobre', w: 1000 }, { theme: 'fundicion', w: 700 }], spawns: [[['polilla', 1], ['tejedor', 1]], []], max: [1, 0], near: ['camino'], desc: 'Ciudad de hornos y tejados verdes.' },
};
export const NPCS = [ // when: día (d), noche (n) o siempre
  { id: 'elva', look: 'elva', loc: 'salobre', zone: 0, x: 655, when: 'd', shop: ['pan', 'caldo', 'venda', 'tonico'], name: 'Elva', say: p => p.chapter > 2 ? '¡La campana nueva suena a gloria! ¿Algo para el camino?' : 'Caldo caliente, pan de sal. La valentía va aparte.' },
  { id: 'bastian', look: 'bastian', loc: 'salobre', zone: 0, x: 210, when: 'd', name: 'Bastián', say: p => ['Con cazuelas, dicen. Cuarenta años de pescador y ahora toco la sartén.', 'De día no hay sordinas. La luz hace ruido, aunque tú no la oigas.', 'Si la hoja se te rompe, pega la mitad y bloquea peor. Llévala al herrero o usa estaño.'][p.played % 3] },
  { id: 'lucio', look: 'lucio', loc: 'salobre', zone: 0, x: 480, when: 'd', name: 'Lucio', side: 'correo', say: () => '¡De mayor voy a ser campana! Campanero, digo. Bueno, campana.' },
  { id: 'remedios', look: 'remedios', loc: 'salobre', zone: 1, x: 300, when: 'd', name: 'Doña Remedios', inn: 1, say: () => 'Siéntate un rato conmigo a mirar el mar. El tiempo pasa solo.' },
  { id: 'salinera', look: 'salinera', loc: 'camino', zone: 0, x: 560, when: 'd', name: 'Salinera', shop: ['pan', 'venda', 'tonico', 'estano'], say: () => 'Media carreta por poco dinero. La otra media me la tejieron.' },
  { id: 'posada', look: 'elva', loc: 'camino', zone: 1, x: 700, when: 'a', name: 'Posadera', inn: 1, say: () => 'Una cama, una vela y ninguna pregunta.' },
  { id: 'herrero', look: 'herrero', loc: 'cobre', zone: 0, x: 370, when: 'd', name: 'Hernán', smith: 1, shop: ['estano', 'tonico', 'venda'], say: () => 'Trae esa hoja. La próxima vez bloquea a tiempo y vendrás menos.' },
  { id: 'abuela', look: 'remedios', loc: 'cobre', zone: 0, x: 610, when: 'd', name: 'Abuela Tina', deliver: 'correo', shop: ['caldo', 'pan', 'venda'], say: () => 'Mi nieto Lucio vive en Salobre. Nunca escribe.' },
  { id: 'iria', look: 'iria', loc: 'cobre', zone: 0, x: 850, when: 'a', name: 'Iria', from: 3, spar: 'iria', say: () => 'Los hornos no se apagan y yo no me oxido. ¿Un duelo?' },
  { id: 'tomasa', look: 'tomasa', loc: 'cobre', zone: 1, x: 460, when: 'a', name: 'Tomasa', from: 3, spar: 'tomasa', inn: 1, say: () => 'Aquí dentro siempre es la hora del metal. ¿Practicamos?' },
  { id: 'pio', look: 'pio', loc: 'camino', zone: 0, x: 820, when: 'a', name: 'Pío', from: 2, spar: 'pio', say: () => 'Fiuuu. Tranquila, hoy silbo bajito. ¿Peleamos un poco?' },
];
export const SIDES = {
  pelusas: { name: 'Lana en los molinos', desc: 'Derrota a 6 pelusas en el Camino de Sal, de noche.', kill: 'pelusa', loc: 'camino', n: 6, from: 1, xp: 60, coins: 35 },
  correo: { name: 'La carta de Lucio', desc: 'Lucio, en Salobre, quiere enviar una carta a su abuela de Cobre Alto.', talk: 1, from: 1, xp: 50, coins: 10, bag: 4, reward: 'Mochila más grande (+4)' },
  altas: { name: 'Sombras altas', desc: 'Derrota a 4 embozados, en cualquier lugar.', kill: 'embozado', n: 4, from: 2, xp: 110, coins: 45, st: 15, reward: '+15 de stamina máxima' },
  telar: { name: 'Romper el telar', desc: 'Derrota a 4 tejedores.', kill: 'tejedor', n: 4, from: 3, xp: 150, coins: 70, teach: 'u1', reward: 'Técnica: Golpe de parche' },
};
