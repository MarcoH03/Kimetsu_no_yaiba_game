import { sfx } from '../audio.js';
import { MOVES } from '../sim/moves.js';
import { KINDS } from '../sim/kinds.js';
export function sound(e, f, me) {
  const m = e.mv && MOVES[e.mv];
  switch (e.e) {
    case 'swing': sfx(m.basic ? 'slash' : 'slashBig'); if (m.fx === 'impacto' || m.fx === 'corazon' || m.fx === 'campana') sfx('hitBig'); break; case 'tech': sfx(m.timbre); break; case 'final': sfx('final'); break; case 'shoot': if (!m.tech) sfx('lana'); break;
    case 'hit': sfx(f === me ? 'hurt' : e.big ? 'hitBig' : 'hit'); if (e.big) sfx(e.timbre || 'hit'); break; case 'tell': sfx(e.unb ? 'danger' : 'tell'); break; case 'ko': sfx('ko'); break; case 'guardbreak': sfx('broken'); break; case 'deny': if (f === me) sfx('deny'); break; case 'swap': if (f === me) sfx('swap'); break; case 'stagger': sfx('charged'); break;
    case 'charge': case 'charged': case 'block': case 'parry': case 'broken': case 'jump': case 'breath': sfx(e.e); break;
  }
  if (e.e === 'hit' && f && KINDS[f.kind].hero && f === me && navigator.vibrate) navigator.vibrate(e.big ? 40 : 15);
}
