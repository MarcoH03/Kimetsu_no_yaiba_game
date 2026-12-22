// Experiencia y niveles
import { RULES } from './world.js';
export const xpFor = lv => Math.round(40 + 32 * (lv - 1) + 9 * (lv - 1) ** 2);
export const maxHpAt = (base, lv) => Math.round(base * (1 + 0.09 * (lv - 1)));
export const maxStAt = (base, lv, bonus = 0) => base + 3 * (lv - 1) + bonus;
export const xpWorth = (xp, lvEnemy, lv) => Math.max(2, Math.round(xp * (1 + 0.12 * (lvEnemy - 1)) * Math.max(0.35, 1 + 0.08 * (lvEnemy - lv))));
// Técnicas que Nara aprende por nivel
export const LEARN = { 1: ['b1'], 2: ['b3'], 3: ['b2'], 5: ['b4'], 6: ['bF'] };

export function gainXp(p, n) { // p: {lv, xp, hp}. Devuelve los niveles ganados
  p.xp += n; const ups = [];
  while (p.xp >= xpFor(p.lv)) {
    p.xp -= xpFor(p.lv); const before = maxHpAt(100, p.lv); p.lv++; const now = maxHpAt(100, p.lv);
    p.hp = RULES.levelUpHealsAll ? now : Math.min(now, p.hp + now - before);
    const t = (LEARN[p.lv] || []).filter(id => !p.techs.includes(id)); p.techs.push(...t);
    ups.push({ lv: p.lv, techs: t });
  }
  return ups;
}
