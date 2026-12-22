// Partida guardada en el dispositivo + código para pasarla a otro (iPhone → Mac, etc.)
const KEY = 'ultima-campana.v1', OPT = 'ultima-campana.opt';
export function newProfile() {
  return { v: 1, lv: 1, xp: 0, hp: 100, blade: 100, coins: 12, bag: { pan: 2 }, bagMax: 8, techs: ['b1'], sets: [['b1', null, null], [null, null, null], [null, null, null]], stBonus: 0,
    chapter: 0, seg: 0, sides: {}, visited: ['salobre'], loc: 'salobre', zone: 0, clock: 0, flags: {}, played: 0 };
}
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export function load() { const p = get(KEY); return p && p.v === 1 ? { ...newProfile(), ...p } : null; }
export const save = p => put(KEY, p);
export const options = { music: 0.6, sfx: 0.8, diff: 1, name: '', ...(get(OPT) || {}) };
export const saveOptions = () => put(OPT, options);
export const exportCode = p => btoa(unescape(encodeURIComponent(JSON.stringify(p))));
export function importCode(s) { // valida antes de pisar nada
  try { const p = JSON.parse(decodeURIComponent(escape(atob(s.trim())))); if (p.v !== 1 || !(p.lv >= 1 && p.lv < 100) || !Array.isArray(p.techs) || !Array.isArray(p.sets)) return null; return { ...newProfile(), ...p }; } catch { return null; }
}
