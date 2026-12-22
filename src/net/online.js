// Multijugador sin servidor propio: WebRTC directo entre dos navegadores (PeerJS solo los presenta).
// El anfitrión manda: simula y envía el estado. El invitado predice su jugada en local y,
// cuando llega el estado real, rebobina y vuelve a aplicar sus entradas pendientes.
import { stepDuel as stepMatch } from '../duel/sim.js';
const PREFIX = 'ultima-campana-2-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const VERSION = 2;
export const makeCode = () => [...crypto.getRandomValues(new Uint8Array(5))].map(v => ABC[v % ABC.length]).join('');

function loadPeer() { return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('No se pudo cargar el módulo en línea.')); document.head.append(s); }); }
const peerOpts = () => { const q = new URLSearchParams(location.search).get('peer'); if (!q) return {}; const [host, port] = q.split(':'); return { host, port: +port, path: '/', config: { iceServers: [] } }; }; // ?peer=localhost:9000 para pruebas
const ERR = { 'peer-unavailable': 'No hay ninguna sala con ese código.', 'unavailable-id': 'Ese código está ocupado. Prueba otra vez.', network: 'Sin conexión con el servicio de salas.', 'browser-incompatible': 'Este navegador no permite conexiones directas.', 'server-error': 'El servicio de salas no responde.', webrtc: 'No se pudo abrir la conexión directa.' };

export class Link {
  constructor() { this.on = {}; this.q = []; this.pend = []; this.seq = 0; this.ack = 0; this.lastBits = 0; this.last = performance.now(); this.rtt = 0; this.closed = false; }
  async open(code) { // con código: unirse; sin código: crear sala
    await loadPeer(); this.host = !code; this.code = code || makeCode();
    return new Promise((ok, no) => {
      const bad = e => { const m = ERR[e.type] || 'Error de conexión: ' + (e.message || e.type); if (this.conn?.open) return; no(new Error(m)); this.on.fail?.(m); };
      const p = this.peer = this.host ? new window.Peer(PREFIX + this.code, peerOpts()) : new window.Peer(peerOpts()); p.on('error', bad);
      p.on('open', () => { if (this.host) { ok(this.code); p.on('connection', c => { if (this.conn) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 400); }); return; } this.bind(c); }); }
        else { const c = p.connect(PREFIX + this.code, { reliable: true, serialization: 'json' }); const to = setTimeout(() => bad({ type: 'webrtc' }), 15000); c.on('open', () => { clearTimeout(to); ok(this.code); }); this.bind(c); } });
      p.on('disconnected', () => { if (!this.closed && !p.destroyed && !this.conn) p.reconnect(); });
    });
  }
  bind(c) {
    this.conn = c; c.on('open', () => { this.last = performance.now(); this.on.open?.(); this.ping = setInterval(() => { this.send({ t: 'ping', n: performance.now() }); if (performance.now() - this.last > 8000) this.lost(); }, 1000); });
    c.on('data', d => { if (!d || typeof d !== 'object') return; this.last = performance.now(); if (d.t === 'ping') this.send({ t: 'pong', n: d.n }); else if (d.t === 'pong') this.rtt = this.rtt * 0.7 + (performance.now() - d.n) * 0.3; else if (d.t === 'in') { if (this.q.length < 240 && Number.isInteger(d.b)) this.q.push(d); } else if (d.t === 'snap') this.snap = d; else this.on[d.t]?.(d); });
    c.on('close', () => this.lost()); c.on('error', () => this.lost());
  }
  send(o) { if (this.conn?.open) this.conn.send(o); }
  lost() { if (this.closed) return; this.close(); this.on.lost?.(); }
  close() { this.closed = true; clearInterval(this.ping); try { this.conn?.close(); } catch {} setTimeout(() => this.peer?.destroy(), 200); }
  resetMatch() { this.q = []; this.pend = []; this.seq = this.ack = this.lastBits = 0; this.snap = null; }

  // Un tick de partida. Devuelve el match (puede ser otro objeto tras una corrección)
  tick(m, bits) {
    if (this.host) {
      while (this.q.length > 8) { const d = this.q.shift(); this.ack = d.s; this.carry = (this.carry || 0) | (d.b & ~this.lastBits); this.lastBits = d.b; } // se puso al día sin perder pulsaciones
      const d = this.q.shift(); if (d) { this.ack = d.s; this.lastBits = d.b; } const b = this.lastBits | (this.carry || 0); this.carry = 0;
      stepMatch(m, bits, b); this.n = (this.n || 0) + 1; if (this.n % 3 === 0 || m.w.ev.some(e => e.e === 'roundend')) { const ev = m.w.ev; m.w.ev = []; this.send({ t: 'snap', m: { ...m, w: { ...m.w } }, a: this.ack, r: this.lastBits, h: bits }); m.w.ev = ev; }
      return m;
    }
    this.seq++; this.pend.push([this.seq, bits]); this.send({ t: 'in', s: this.seq, b: bits }); let ev = null;
    if (this.snap) { const s = this.snap; this.snap = null; this.hostBits = s.h; const r = s.m; r.w.ev = []; this.pend = this.pend.filter(p => p[0] > s.a); if (this.pend.length > 40) this.pend = this.pend.slice(-40); const round = m.round, phase = m.phase; const last = this.pend.length - 1; this.pend.forEach((p, i) => { stepMatch(r, this.hostBits, p[1]); if (i === last) ev = r.w.ev; }); r.w.ev = ev || []; if (r.round !== round) r.w.ev.push({ e: 'round' }); else if (r.phase === 'end' && phase === 'fight' && !r.w.ev.some(e => e.e === 'roundend')) r.w.ev.push({ e: 'roundend', winner: r.winner }); return r; }
    if (this.pend.length < 40) stepMatch(m, this.hostBits || 0, bits); else m.w.ev = []; return m;
  }
}
