// The big screen's end of the connection: opens a room, tracks phones, receives motion.
import { Line, Direct, canDirect } from './wire.js';
const QUIET = 7000; // a phone says something at least every 1.5 seconds while its page is open
// The first direct connection of a freshly started Chrome can take seconds, while it looks at the video hardware, and the page stands still meanwhile. So that happens in the menu, not when a phone joins in the middle of a game.
let warmed = !canDirect; const warm = () => { if (warmed) return; warmed = true; setTimeout(() => { try { new RTCPeerConnection().close(); } catch { /* everything goes through the server */ } }, 300); };
const parse = s => { try { const d = JSON.parse(s); return d && typeof d === 'object' ? d : null; } catch { return null; } };
export class Link {
  constructor(on) {
    this.on = on; this.code = null; this.phones = new Map(); this.n = 0;
    this.line = new Line({
      enter: () => { const had = parse(sessionStorage.getItem('handset.room') || '{}') || {}; return ['screen', { code: had.code, key: had.key }]; },
      came: m => { this.code = m.code; sessionStorage.setItem('handset.room', JSON.stringify({ code: m.code, key: m.key })); for (const [id, p] of this.phones) if (p.direct?.ready && !m.phones.some(q => q.id === id && q.on)) m.phones = [...m.phones.filter(q => q.id !== id), { id, name: p.name, on: true }]; on.room(m); on.link(true); warm(); for (const p of m.phones) { this.met(p.id, p.name); on.join(p.id, p.name, p.on); if (p.on && !this.phones.get(p.id).direct?.ready) this.reach(p.id); } },
      refused: () => on.link(false), lost: () => on.link(false),
      on: {
        join: (id, name) => { const p = this.met(id, name); p.quiet = false; on.join(id, name, true); },
        away: id => { if (!this.phones.get(id)?.direct?.ready) on.away(id); }, left: id => { const p = this.phones.get(id); if (p?.direct?.ready) return; p?.direct?.end(); this.phones.delete(id); on.left(id); },
        m: (id, s) => this.take(id, s), s: (id, v) => { this.heard(id); on.sample(id, [id, ...v]); },
        moved: () => { this.end(); on.moved(); }, closed: () => on.link(false),
      },
    });
    setInterval(() => { const now = performance.now(); for (const [id, p] of this.phones) if (!p.quiet && now - p.at > QUIET) { p.quiet = true; p.direct?.end(); on.away(id); } }, 1000);
    addEventListener('pagehide', () => this.end()); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  }
  end() { this.line.end(); for (const p of this.phones.values()) p.direct?.end(); }
  met(id, name) { let p = this.phones.get(id); if (!p) this.phones.set(id, p = { direct: null, tries: 0 }); p.name = name; p.at = performance.now(); return p; }
  heard(id) { const p = this.phones.get(id); if (!p) return; p.at = performance.now(); if (p.quiet) { p.quiet = false; this.on.join(id, p.name, true); } }
  /** Offers a phone the direct connection. */
  reach(id) {
    const p = this.phones.get(id); if (!canDirect || !p) return; p.direct?.end(); const n = ++this.n;
    const d = p.direct = new Direct({ signal: m => this.line.say('to', id, JSON.stringify(m)), text: s => this.take(id, s), sample: f => { this.heard(id); this.on.sample(id, [id, ...f]); },
      change: (open, was) => { if (p.direct !== d) return; if (open) p.tries = 0; else { p.direct = null; if (was) this.on.again?.(id); if (!this.line.dead && !p.quiet && p.tries++ < 3) setTimeout(() => { if (!p.direct && !p.quiet && this.phones.get(id) === p) this.reach(id); }, 4000 * p.tries); } } });
    d.offer(n);
  }
  take(id, s) {
    const d = parse(s); if (!d) return; this.heard(id); const p = this.phones.get(id);
    if (d.k === 'rtc') { if (d.want) { p && (p.tries = 0); this.reach(id); } else if (p?.direct && d.n === p.direct.n && typeof d.answer === 'string') p.direct.accept(d.answer); }
    else if (d.k === 'ping') this.send(id, { k: 'pong', t: d.t, d: p?.direct?.ready ? 1 : 0 }); else this.on.msg(id, d);
  }
  // A direct message can overtake one that went through the server, so what a phone has to show carries the time: it never goes back to an older one.
  send(id, d) { const s = JSON.stringify(d.k === 'pad' ? { ...d, z: performance.timeOrigin + performance.now() } : d); if (!this.phones.get(id)?.direct?.say(s)) this.line.say('to', id, s); }
  isDirect(id) { return !!this.phones.get(id)?.direct?.ready; }
}
