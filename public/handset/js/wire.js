// How a phone and the big screen reach each other. Both have a line to the site's server (backend/src/rooms/phones.js), which brings
// them together. Over it they then agree on a direct connection (WebRTC): on the same Wi-Fi that takes a few milliseconds instead of a
// trip to the server and back. Where no direct connection comes about, everything keeps going through the server, only slower.
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), API = LOCAL ? 'http://localhost:4000' : '', LIVE = LOCAL ? 'http://localhost:4000' : 'https://oolo.cloud', VERSION = 1;
const nap = ms => new Promise(r => setTimeout(r, ms));

/** The line to the server. enter: () => [event, data], said on every new connection; came(answer), refused(word), lost(); on: { event: fn }. */
export class Line {
  constructor({ enter, came, refused, lost, on }) {
    this.dead = false; const ticket = async () => { const r = await fetch(API + '/api/rooms/ticket', { method: 'POST', credentials: 'include' }); if (!r.ok) throw 0; return (await r.json()).ticket; };
    const s = this.s = window.io(LIVE + '/phone', { path: '/api/live', transports: ['websocket'], forceNew: true, autoConnect: false, reconnectionDelay: 500, reconnectionDelayMax: 4000, auth: put => ticket().then(t => put({ ticket: t, v: VERSION }), () => put({ v: VERSION })) });
    // Socket.IO tries again by itself, but not when the server ended or refused the connection.
    const retry = () => { clearTimeout(this.t); if (!this.dead && !s.active) this.t = setTimeout(() => !this.dead && s.connect(), 1500 + Math.random() * 1500); };
    const again = async wait => { await nap(wait); if (!this.dead && s.connected) s.disconnect(), s.connect(); };
    s.on('connect', async () => { let r; try { r = await s.timeout(8000).emitWithAck(...enter()); } catch { r = { error: 'offline' }; } if (this.dead || !s.connected) return; if (r.ok) came(r); else if (refused(r.error) !== false) again(2500); });
    s.on('disconnect', () => { if (!this.dead) lost(); retry(); }); s.on('connect_error', e => { if (e.message === 'old-page') { this.end(); refused('old-page'); return; } lost(); retry(); });
    for (const [k, f] of Object.entries(on)) s.on(k, f); s.connect();
  }
  say(...a) { if (this.s.connected) this.s.emit(...a); }
  end() { this.dead = true; clearTimeout(this.t); this.s.disconnect(); }
}

// Asked once per connection for the address this device has on the internet, for a phone that isn't on the same Wi-Fi. Cloudflare also carries the site's own live connection.
const ICE = { iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] };
/** The direct connection. signal(d) hands d to the other side over the line; text(string) and sample(floats) arrive; change(open) when it opens or ends. */
export class Direct {
  constructor({ signal, text, sample, change }) {
    Object.assign(this, { signal, change, ready: false, over: false }); const pc = this.pc = new RTCPeerConnection(ICE);
    const m = this.m = pc.createDataChannel('m', { negotiated: true, id: 0 }), s = this.s = pc.createDataChannel('s', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }); s.binaryType = 'arraybuffer'; // what was said must arrive; where the phone points is old news a moment later
    m.onmessage = e => text(e.data); s.onmessage = e => { if (e.data?.byteLength === 24) sample(new Float32Array(e.data)); };
    const look = () => { const on = !this.over && pc.connectionState === 'connected' && m.readyState === 'open' && s.readyState === 'open'; if (on !== this.ready) { this.ready = on; change(on); } };
    m.onopen = s.onopen = look; m.onclose = s.onclose = () => this.end(); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') this.end(); else look(); }; this.t = setTimeout(() => { if (!this.ready) this.end(); }, 15000);
  }
  /** Every way to reach this device, in one message: waits a moment for them. */
  async here() { const pc = this.pc; if (pc.iceGatheringState !== 'complete') await Promise.race([nap(1500), new Promise(ok => { pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && ok()); })]); return pc.localDescription?.sdp; }
  async offer(n) { this.n = n; try { await this.pc.setLocalDescription(); const sdp = await this.here(); if (!this.over) this.signal({ k: 'rtc', n, offer: sdp }); } catch { this.end(); } }
  async answer(n, sdp) { this.n = n; try { await this.pc.setRemoteDescription({ type: 'offer', sdp }); await this.pc.setLocalDescription(); const back = await this.here(); if (!this.over) this.signal({ k: 'rtc', n, answer: back }); } catch { this.end(); } }
  async accept(sdp) { try { await this.pc.setRemoteDescription({ type: 'answer', sdp }); } catch { this.end(); } }
  say(text) { if (!this.ready) return false; try { this.m.send(text); return true; } catch { return false; } }
  point(floats) { if (!this.ready) return false; if (this.s.bufferedAmount < 400) try { this.s.send(floats); } catch { return false; } return true; }
  end() { if (this.over) return; this.over = true; clearTimeout(this.t); const was = this.ready; this.ready = false; try { this.pc.close(); } catch { /* closed already */ } this.change(false, was); }
}
export const canDirect = typeof RTCPeerConnection === 'function' && !/[#&]relay/.test(location.hash);
