// food: tarda en comerse, no se puede usar con enemigos cerca. quick: se puede usar en combate.
export const ITEMS = {
  pan: { name: 'Pan de sal', price: 6, food: 1, hp: 35, desc: 'Crujiente. Recupera 35 de vida. No en combate.' },
  caldo: { name: 'Caldo de Elva', price: 16, food: 1, hp: 90, st: 40, desc: 'Recupera 90 de vida y 40 de stamina. No en combate.' },
  venda: { name: 'Venda de algas', price: 12, quick: 1, hp: 22, desc: 'Rápida: 22 de vida, incluso peleando.' },
  tonico: { name: 'Tónico de menta', price: 10, quick: 1, st: 70, desc: 'Rápido: 70 de stamina, incluso peleando.' },
  estano: { name: 'Barra de estaño', price: 20, blade: 65, desc: 'Repara la hoja un 65 %. No en combate.' },
};
