/*
 * Playing a game with friends, each on their own device: the invitation, the waiting room, the connection and the order of
 * things during a game. A game loads this after gshell.js and calls Online.game(). It brings its own board and says what a
 * player does; the server (backend/src/rooms) decides what happens. How to connect a game: docs/multiplayer.md.
 *
 *   const net = Online.game({ slug, title, options, face, start, step, ask, seats, end, home });
 *
 *   options  [{ key, label, values: [[value, text, small]] }], as the game's server part knows them
 *   preset   () => options: how a new room starts, if not with the server's own choice (optional)
 *   face     (i, bot, n) => html: a picture for the i-th of n players in the waiting room
 *   start    async (match) => {}: puts this game on the board. match: { me, chairs: [{ name, bot, left, away }], state,
 *            options, fresh }. Also called in the middle of a game, after the page was loaded again; `fresh` tells
 *   step     async (step, match) => {}: shows one thing that happened. The next one waits until it is done
 *   ask      (match) => {}: it is this player's turn. Answer with net.act(move). May be called again for the same turn
 *   clock    (match) => {}: this player's time changed without a step, to match.until (optional)
 *   news     (room) => {}: something about the room changed, such as who won how often (optional)
 *   seats    (match) => {}: a player left, lost the connection or came back
 *   end      (match) => {}: the game is over; match.over has each chair's place, 0 for the winner
 *   home     () => {}: the player is no longer in a room; show the game as it opens without friends
 *
 *   look     () => number: the avatar this player likes, where the game has them (`looks` in its server part)
 *   looked   (look) => {}: they chose another one in the waiting room
 *   said     (chair, what) => {}: somebody said the line with this number (net.say, `phrases` in the server part)
 *
 *   A match in real time has no steps and turns. Instead of `step` and `ask`:
 *   live     (frame, match) => {}: what the server says 15 times a second. Between them the game shows what it expects
 *   wait     (match) => {}: it is somebody else's turn now, until match.until (optional, turn by turn only)
 *   hint     a line for the waiting room, such as who takes the free places (optional, for every game)
 *   net.steer(seq, value)   what the player does now. It may get lost, so it is sent again and again. null: a bot takes over
 *   net.sync()              the whole game again, after the page was in the background
 *
 *   net.open()    the waiting room, or the way to it          net.active    a game with friends is on the board
 *   net.quick()   a table with whoever wants to play right now, where the game has that (rules.quick on the server)
 *   net.act(m)    what this player does                       net.invited   the page was opened with an invitation
 *   net.again()   wants the next game in this room            net.more()    needs longer for this turn, if the game allows it
 *   net.say(n)    a line from the game's list                 net.tell(t)   shows something in the line at the top
 */
(function () {
  'use strict';
  // ACCOUNT: who is signed in on this browser, written by the site (src/lib/player/account.ts).
  const VERSION = 1, STORE = 'oolo.online.v1', SEAT = 'oolo.online.seat', ACCOUNT = 'oolo.me.v1';
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  // The site passes /api on to the server, but not a connection that stays open: that one goes there directly.
  const API = LOCAL ? 'http://localhost:4000' : '', LIVE = LOCAL ? 'http://localhost:4000' : 'https://oolo.cloud';
  const sheetCss = document.createElement('link');
  sheetCss.rel = 'stylesheet';
  sheetCss.href = '/shared/online.css';
  document.head.append(sheetCss);

  const SAYS = {
    gone: 'This room is closed. Ask for a new link, or create a room yourself.',
    'no-seat': 'The game started without you. Ask your friends for a link to the next one.',
    playing: 'They are in the middle of a game. You can join when it is over.',
    full: 'This room is full.',
    alone: 'You need at least one friend in the room to start.',
    busy: 'Too many people are playing right now. Try again in a few minutes.',
    'too-many': 'That was a lot of tries. Wait a few minutes, then try again.',
    'old-page': 'There is a newer version of this game. Load the page again.',
    removed: 'The host has removed you from this room.',
    taken: 'Somebody has just taken that avatar.',
    replaced: 'You are playing in another window now.',
    offline: 'No connection to the server. Check your internet and try again.',
  };
  const says = (error) => SAYS[error] || 'Something went wrong. Try again.';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const read = (box, key) => { try { return JSON.parse(box().getItem(key)) || {}; } catch (e) { return {}; } };
  const write = (box, key, value) => { try { box().setItem(key, JSON.stringify(value)); } catch (e) { /* storage is full or off */ } };
  const forever = () => localStorage, thisTab = () => sessionStorage;

  // The page around the game's frame has the address that people share.
  const page = (() => { try { return parent.location.origin === location.origin ? parent : window; } catch (e) { return window; } })();
  const codeInAddress = () => (new URL(page.location.href).searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  function markAddress(code) {
    const url = new URL(page.location.href);
    if (code) url.searchParams.set('room', code); else url.searchParams.delete('room');
    if (url.href !== page.location.href) page.history.replaceState(null, '', url);
  }

  function game(def) {
    let sock = null, seat = null; // { code, secret }: the place in a room, also while the connection is away
    let room = null, match = null, queue = [], run = 0, busy = false, asked = false, live = false;
    let view = 'start', trouble = '', waiting = false, invite = null, suggested = '';
    let sure = '', againUntil = 0, wasMine = false; // sure: the player the host is about to remove
    let renaming = false, finding = false, returning = false, search = 0, drawn = 0;

    // ---------- remembering ----------
    const memory = () => { const m = read(forever, STORE); return { name: typeof m.name === 'string' ? m.name : '', alias: m.alias && typeof m.alias.name === 'string' ? m.alias : null, seats: m.seats && typeof m.seats === 'object' ? m.seats : {} }; };
    /** The first name of whoever is signed in, or ''. */
    const account = () => { const { name } = read(forever, ACCOUNT); return (typeof name === 'string' && name.trim().split(/\s+/)[0].slice(0, 14)) || suggested; };
    /** The name to play under: the account's, or what its owner chose instead. A guest's is the one they typed last. */
    function myName() {
      const of = account(), m = memory();
      return of ? (m.alias?.of === of && m.alias.name) || of : m.name;
    }
    function remember(code, secret) {
      const m = memory(), now = Date.now();
      for (const [k, s] of Object.entries(m.seats)) if (!(now - s.at < 2 * 3600e3)) delete m.seats[k];
      if (secret) m.seats[code] = { secret, game: def.slug, at: now }; else delete m.seats[code];
      write(forever, STORE, m);
      write(thisTab, SEAT, secret ? { code, secret } : {});
    }
    /** This browser's place in a room. In another tab only when nobody sits there: two tabs can be two players. */
    function placeIn(code) {
      const own = read(thisTab, SEAT);
      if (own.code === code) return { secret: own.secret };
      const kept = memory().seats[code];
      return kept ? { secret: kept.secret, soft: true } : null;
    }
    /** A room of this game that the player was in not long ago. */
    const lastRoom = () => Object.entries(memory().seats).filter(([, s]) => s.game === def.slug && Date.now() - s.at < 30 * 60e3).sort((a, b) => b[1].at - a[1].at)[0]?.[0];

    // ---------- the connection ----------
    let loading = null;
    const library = () => loading ||= new Promise((done, fail) => {
      if (window.io) return done();
      const s = document.createElement('script');
      s.src = '/shared/socket.io.min.js';
      s.onload = done;
      s.onerror = () => { loading = null; s.remove(); fail(new Error('offline')); };
      document.head.append(s);
    });
    async function ticket() {
      const r = await fetch(`${API}/api/rooms/ticket`, { method: 'POST', credentials: 'include' });
      if (!r.ok) throw new Error(r.status === 429 ? 'too-many' : 'offline');
      const { ticket: t, name } = await r.json();
      if (suggested !== (name || '')) { suggested = name || ''; if (sheet.open && !seat) draw(); }
      return t;
    }
    let again = 0;
    /** Connects, once. Rejects with a word for `says` when that doesn't work now. */
    async function connect() {
      await library();
      if (sock?.connected) return;
      if (!sock) {
        sock = window.io(LIVE, {
          path: '/api/live', transports: ['websocket'], autoConnect: false, reconnectionDelay: 500, reconnectionDelayMax: 4000,
          auth: (put) => ticket().then((t) => put({ ticket: t, v: VERSION }), () => put({ v: VERSION })),
        });
        sock.on('connect', comeBack);
        sock.on('disconnect', () => { setLive(false); retry(); });
        sock.on('connect_error', (e) => { if (e.message === 'old-page' && seat) return over('old-page'); retry(); });
        sock.on('room', (r) => { if (seat && r.code === seat.code) gotRoom(r); });
        sock.on('match', (m) => { if (seat) load(m); });
        sock.on('step', gotStep);
        sock.on('live', gotLive);
        sock.on('gone', () => over('gone'));
        sock.on('removed', () => over('removed'));
        sock.on('said', (s) => { if (match && match.chairs[s.chair]) def.said?.(s.chair, s.what); });
        sock.on('replaced', () => over('replaced', true));
      }
      await new Promise((done, fail) => {
        const end = (f, v) => { clearTimeout(timer); sock.off('connect', ok); sock.off('connect_error', no); f(v); };
        const ok = () => end(done), no = (e) => end(fail, new Error(SAYS[e.message] ? e.message : 'offline'));
        const timer = setTimeout(() => no({}), 12000);
        sock.on('connect', ok);
        sock.on('connect_error', no);
        sock.connect();
      });
    }
    /** Socket.IO tries again by itself, but not after the server ended the connection or refused it. */
    function retry() {
      clearTimeout(again);
      if (!seat || !sock || sock.active) return;
      again = setTimeout(() => { if (seat && !sock.connected) sock.connect(); }, 1500 + Math.random() * 1500);
    }
    async function call(name, data) {
      if (!sock?.connected) return { error: 'offline' };
      try { return await sock.timeout(8000).emitWithAck(name, data || {}); } catch (e) { return { error: 'offline' }; }
    }
    function setLive(on) { if (live !== on) { live = on; note(); } }
    /** Connected again while in a room: take the seat again, and catch up. */
    async function comeBack() {
      if (!seat || live) return;
      const mine = seat, r = await call('join', { code: mine.code, secret: mine.secret, seen: match ? match.n : undefined });
      if (seat !== mine) return;
      if (r.ok) entered(r);
      else if (r.error === 'offline' || r.error === 'failed' || r.error === 'too-many') { setTimeout(comeBack, 2000); }
      else over(r.error);
    }
    /** In a room now, or again. */
    function entered(r) {
      seat = { code: r.room.code, secret: r.secret };
      remember(seat.code, seat.secret);
      markAddress(seat.code);
      setLive(true);
      gotRoom(r.room);
      if (!r.match) return;
      // Nothing was missed: the board stays as it is, and a move that got lost is asked for again.
      if (match && !match.over && r.match.n === match.n) { clock(r.match); asked = false; next(); } else load(r.match);
    }
    /** No longer in a room, and why. */
    function over(why, quiet) {
      const code = seat?.code;
      seat = null; room = null; invite = null; sure = '';
      stop();
      // The other window goes on with this place.
      if (!quiet) { if (code) remember(code, null); markAddress(''); } else write(thisTab, SEAT, {});
      setLive(false);
      sock?.disconnect();
      view = 'start';
      trouble = why ? says(why) : '';
      if (why) { def.home(); show(); } else { hide(); def.home(); }
    }

    // ---------- the game ----------
    function stop() { quiet(); wasMine = false; run++; match = null; queue = []; busy = false; asked = false; }
    function clock(t) {
      const now = performance.now();
      match.turn = t.turn;
      match.readyAt = now + t.ready;
      match.until = now + t.left;
      match.busy = !!t.busy;
    }
    // ---------- "your turn", for someone who is looking elsewhere ----------
    let blink = 0, title = '';
    /** The title of the browser's tab, back and forth, until they come back or the turn is over. */
    function attend(turn) {
      if (!document.hidden || !match?.playing || !turn.includes(match.me) || match.chairs[match.me]?.away) return quiet();
      if (blink) return;
      let on = false;
      title = page.document.title;
      const flip = () => { on = !on; page.document.title = on ? `🔔 Your turn! ${def.title}` : title; };
      flip();
      blink = setInterval(flip, 1200);
    }
    function quiet() { if (blink) { clearInterval(blink); blink = 0; page.document.title = title; } }
    function buzz() { try { if (!document.hidden && matchMedia('(pointer: coarse)').matches) navigator.vibrate?.([60, 50, 60]); } catch (e) { /* not on this device */ } }
    /** Puts a whole game on the board: a new one, or one we come back to. */
    async function load(m) {
      stop();
      const mine = run;
      match = m;
      match.playing = true;
      clock(m);
      attend(m.turn);
      if (m.fresh) hide(); else if (view === 'room') hide();
      busy = true;
      note();
      await def.start(match);
      if (mine !== run) return;
      busy = false;
      for (const f of queue.splice(0, def.live ? Infinity : 0)) gotLive(f);
      next();
    }
    /** A frame of a match in real time. One that is missing would leave the game wrong for good. */
    function gotLive(f) {
      if (!match || f.n <= match.n) return;
      if (busy) { queue.push(f); return; }
      if (f.n !== match.n + 1) { sync(); return; }
      match.n = f.n;
      match.over = f.over;
      def.live(f.f, match);
      if (f.over) next();
    }
    function gotStep(s) {
      if (!match) return;
      attend(s.turn);
      // A step is missing, or many wait because this tab was in the background: start again from how it stands.
      if (s.n !== match.n + 1 || queue.length > 5) { sync(); return; }
      match.n = s.n;
      queue.push(s);
      asked = false;
      next();
    }
    let syncing = false;
    async function sync() {
      if (syncing) return;
      syncing = true;
      const r = await call('sync');
      syncing = false;
      if (r.ok && r.match && seat) load(r.match);
    }
    async function next() {
      if (busy || !match) return;
      const mine = run;
      while (queue.length) {
        const s = queue.shift();
        busy = true;
        clock(s);
        note();
        await def.step(s.step, match);
        if (mine !== run) return;
        busy = false;
        match.over = s.over;
      }
      if (match.over) { wasMine = false; if (match.playing) { match.playing = false; note(); def.end(match); } return; }
      if (!match.turn.includes(match.me)) { wasMine = false; def.wait?.(match); }
      else if (!asked && live) { asked = true; if (!wasMine) { wasMine = true; buzz(); } def.ask(match); }
      note();
    }
    async function act(move) {
      const m = match;
      if (!m) return;
      const r = await call('act', { n: m.n, move });
      // "late": a bot was quicker, and its step is on the way. Without a connection it is asked again afterwards.
      if (m !== match || r.ok || r.error === 'late') return;
      if (live) sync();
    }

    // ---------- who is there ----------
    function gotRoom(r) {
      const before = room;
      room = r;
      againUntil = r.again === null || r.again === undefined ? 0 : performance.now() + r.again;
      if (!r.players.some((p) => p.id === sure)) sure = '';
      if (match?.playing && r.chairs) {
        r.chairs.forEach((c, i) => {
          const was = match.chairs[i];
          if (i === match.me) return;
          if (!was || (was.bot && !c.bot)) tell(was?.name && !was.left ? `${was.name} left. ${c.name} joined.` : `${c.name} joined.`);
          else if (c.left && !was.left) tell(`${c.name} left. A bot plays on.`);
          else if (c.away && !was.away) tell(`${c.name} is away. A bot plays for them.`);
          else if (!c.away && was.away && !c.left) tell(`${c.name} is back.`);
        });
        match.chairs = r.chairs;
        def.seats?.(match);
        // The clock started again without a step: somebody is back, or has just sat down.
        if (r.clock && r.clock.n === match.n && !busy && !queue.length) { clock(r.clock); attend(match.turn); if (!match.turn.includes(match.me)) def.wait?.(match); else def.clock?.(match); }
      } else if (before && !r.quick && r.players.length > before.players.length && !sheet.open) tell(`${r.players.at(-1).name} joined the room.`);
      if (view === 'room') draw();
      note();
      def.news?.(r);
    }

    // ---------- the line at the top ----------
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'onlineNote';
    pill.hidden = true;
    pill.setAttribute('aria-live', 'polite');
    document.body.append(pill);
    let told = '', toldTo = 0;
    function tell(text) { told = text; toldTo = performance.now() + 3500; note(); }
    function note() {
      const now = performance.now(), chairs = match?.playing ? match.chairs : null, left = chairs ? Math.ceil((match.until - now) / 1000) : 99;
      const missing = chairs && match.turn.find((i) => i !== match.me && !chairs[i].bot && !chairs[i].online && !chairs[i].away);
      let text = '';
      if (seat && !live) text = 'Connection lost. Trying again…';
      else if (chairs?.[match.me]?.away) text = def.live ? 'A bot is playing for you' : 'A bot is playing for you. Tap to play yourself';
      else if (told && now < toldTo) text = told;
      else if (chairs && !busy && match.turn.includes(match.me) && left <= 10) text = `${Math.max(0, left)} seconds left`;
      else if (missing !== undefined && missing !== null && chairs) text = `Waiting for ${chairs[missing].name} to connect again…`;
      if (pill.textContent !== text) pill.textContent = text;
      pill.hidden = !text;
      const count = againUntil && sheet.querySelector('.on-count');
      if (count) count.textContent = `Starts in ${Math.max(0, Math.ceil((againUntil - now) / 1000))} s`;
    }
    setInterval(note, 500);
    const here = () => { if (match?.playing && match.chairs[match.me]?.away && live) call('here'); };
    for (const type of ['pointerdown', 'keydown']) addEventListener(type, here, true);
    // Back from another tab or app: the connection may be dead without knowing it, and the board may be behind.
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (match) attend(match.turn); } else quiet(); if (!document.hidden && seat) { if (!live) retry(); else if (queue.length > 1) sync(); } });

    // ---------- the waiting room ----------
    const sheet = document.createElement('dialog');
    sheet.id = 'onlineSheet';
    sheet.tabIndex = -1;
    sheet.setAttribute('aria-labelledby', 'onTitle');
    document.body.append(sheet);
    function show() {
      draw();
      if (sheet.open) return;
      sheet.showModal();
      // The main button, not the cross. Not the name field either: that would open a phone's keyboard over the sheet.
      (sheet.querySelector('.on-go:not(:disabled)') || sheet).focus({ preventScroll: true, focusVisible: false });
    }
    function hide() { if (sheet.open) sheet.close(); }
    const inviteLink = () => `${location.origin}/game/${def.slug}/play?room=${room.code}`;
    const canShare = () => !!navigator.share && matchMedia('(pointer: coarse)').matches;
    /** Signed-in players see the name they play under, and may change it. Everyone else gets the field, with their last name in it. */
    function nameField() {
      const name = myName(), field = sheet.querySelector('[name=name]');
      if (account() && !renaming && !field?.dataset.typed) return `<div class="on-me"><span class="on-badge" aria-hidden="true">${esc([...name][0].toUpperCase())}</span><p>Playing as <b>${esc(name)}</b></p><button type="button" data-on="rename">Change</button></div>`;
      return `<label class="on-field"><span>Your name</span><input name="name" maxlength="14" autocomplete="nickname" spellcheck="false" enterkeyhint="done"${field?.dataset.typed ? ' data-typed="1"' : ''} value="${esc(field?.dataset.typed || (field && !account()) ? field.value || name : name)}"></label>`;
    }
    /** The avatars to choose from. Those that somebody else has can't be chosen. */
    function lookField(others, now) {
      if (!room.looks) return '';
      const taken = others.map((p) => p.look);
      return `<div class="on-opt"><span>Avatar</span><div class="on-looks" role="group" aria-label="Avatar">${Array.from({ length: room.looks }, (_, l) => `<button type="button" data-on="look" data-v="${l}" aria-label="Avatar ${l + 1}${taken.includes(l) ? ', taken' : ''}" aria-pressed="${l === now}"${taken.includes(l) ? ' disabled' : ''}>${def.face(l, false, room.looks)}</button>`).join('')}</div></div>`;
    }
    const WHATSAPP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.150l-.3-.18-3 .78.800-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.25-.12-1.460-.72-1.680-.8-.23-.08-.4-.12-.56.12-.17.25-.64.8-.79.970-.14.16-.29.18-.54.06a6.700 6.700 0 0 1-3.350-2.930c-.25-.43.25-.4.72-1.340.08-.16.04-.3-.02-.43-.06-.12-.56-1.340-.76-1.840-.2-.48-.4-.42-.56-.42h-.48c-.16 0-.43.06-.66.300-.23.25-.86.850-.86 2.070s.89 2.400 1.010 2.560c.12.17 1.750 2.670 4.230 3.740 1.570.68 2.190.74 2.980.62.480-.07 1.460-.6 1.670-1.180.2-.58.2-1.070.14-1.180-.06-.1-.22-.16-.47-.28Z"/></svg>';
    const whatsapp = () => `https://wa.me/?text=${encodeURIComponent(`Play ${def.title} with me! Room ${room.code}: ${inviteLink()}`)}`;
    const close = (label) => `<button type="button" class="on-x" data-on="close" aria-label="${label}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
    const problem = () => (trouble ? `<p class="on-bad" role="alert">${esc(trouble)}</p>` : '');

    function draw() {
      const at = document.activeElement?.closest?.('#onlineSheet') && (document.activeElement.name || document.activeElement.dataset.on || (document.activeElement.dataset.key && `${document.activeElement.dataset.key} ${document.activeElement.dataset.v}`));
      const code = sheet.querySelector('[name=code]')?.value ?? '';
      sheet.innerHTML = `<form class="on-card" novalidate>${view === 'room' && room ? (room.quick && room.state === 'lobby' ? drawTable() : drawRoom()) : view === 'quick' ? drawQuick() : view === 'invite' ? drawInvite() : drawStart(code)}</form>`;
      sheet.classList.toggle('waiting', waiting);
      const back = at && [...sheet.querySelectorAll('input, button')].find((b) => at === b.name || at === b.dataset.on || at === `${b.dataset.key} ${b.dataset.v}`);
      if (back && !back.disabled) back.focus({ preventScroll: true });
    }
    function drawStart(code) {
      const last = lastRoom();
      return `${close('Close')}<h2 id="onTitle">Play with friends</h2>
        <p class="on-note">Everyone plays on their own device. No account needed.</p>${problem()}${nameField()}
        ${last ? `<button type="button" class="on-plain" data-on="last" data-code="${esc(last)}">Go back to room ${esc(last)}</button>` : ''}
        <button type="submit" class="on-go" data-on="create">Create a room</button>
        <div class="on-or"><span>or join one</span></div>
        <div class="on-join"><input name="code" aria-label="Room code" placeholder="Room code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" value="${esc(code)}"><button type="button" class="on-plain" data-on="join">Join</button></div>`;
    }
    function drawInvite() {
      if (returning) return `<h2 id="onTitle">Back to your game</h2><p class="on-note" role="status">One moment…</p>`;
      return `${close('Not now')}<h2 id="onTitle">${invite?.host ? `${esc(invite.host)} invites you` : 'You are invited'}</h2>
        <p class="on-note">${esc(def.title)} with friends, room ${esc(invite?.code ?? codeInAddress())}. No account needed.</p>${problem()}${nameField()}
        <button type="submit" class="on-go" data-on="accept">Join the game</button>`;
    }
    /** On the way to an open table: the name, where nobody knows it yet, or why it didn't work. */
    function drawQuick() {
      if (finding) return drawTable();
      return `${close('Close')}<h2 id="onTitle">Play online</h2>
        <p class="on-note">${trouble ? 'That did not work.' : 'What should the others call you?'}</p>${problem()}${nameField()}
        <button type="submit" class="on-go" data-on="find">${trouble ? 'Try again' : 'Find a table'}</button>`;
    }
    /** The open table while it fills up. */
    function drawTable() {
      const here = room?.quick ? room.table : [], max = room?.max ?? 4, full = here.length === max;
      const seats = Array.from({ length: max }, (_, i) => {
        const p = here[i];
        return p ? `<li class="${i >= drawn ? 'new' : ''}"><span class="on-face">${def.face(p.look ?? i, false, max)}</span><b>${esc(p.name)}</b><small>${p.id === room.you ? 'you' : ''}</small></li>`
          : `<li class="free"><span class="on-face"></span><b>${i === here.length ? 'Looking for a player' : 'Free seat'}</b>${i === here.length ? '<i class="on-dots" aria-hidden="true"><s></s><s></s><s></s></i>' : ''}</li>`;
      });
      drawn = here.length;
      return `<h2 id="onTitle">${full ? 'Table is full' : 'Finding a table'}</h2>
        <p class="on-note" role="status">${full ? 'The game is starting.' : 'It starts as soon as every seat is taken.'}</p>
        <ul class="on-people">${seats.join('')}</ul>${room?.quick ? lookField(here.filter((p) => p.id !== room.you), here.find((p) => p.id === room.you)?.look) : ''}
        <button type="button" class="on-plain" data-on="leave">Cancel</button>`;
    }
    function drawRoom() {
      const playing = room.state === 'playing', host = room.host === room.you, mixed = !!room.quick, people = room.players, ready = people.filter((p) => p.online).length;
      const bots = Math.min(room.options.bots || 0, room.max - people.length), open = room.max - people.length - bots;
      const all = playing ? room.chairs.length : people.length + bots;
      const me = people.find((p) => p.id === room.you), free = Array.from({ length: room.looks ?? 0 }, (_, l) => l).filter((l) => !people.some((p) => p.look === l));
      // The host can send others away. It takes two taps.
      const remove = (id) => (!host || mixed || !id || id === room.you ? '' : `<button type="button" class="on-kick${sure === id ? ' sure' : ''}" data-on="kick" data-v="${esc(id)}" aria-label="Remove this player">${sure === id ? 'Remove?' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'}</button>`);
      const row = (i, name, tag, cls = '', id = '') => `<li class="${cls}"><span class="on-face">${def.face(i, /\bbot\b/.test(cls), all)}</span><b>${esc(name)}</b><small>${tag}</small>${remove(id)}</li>`;
      const hostName = people.find((p) => p.id === room.host)?.name ?? '';
      const list = playing
        ? room.chairs.map((c, i) => row(c.look ?? i, c.name || 'Bot', c.bot ? (c.left ? 'left, a bot plays' : '') : c.away ? 'away, a bot plays' : c.online ? (i === match?.me ? 'you' : '') : 'connecting…', c.bot && (c.left || !mixed) ? 'bot' : c.online ? '' : 'off', c.bot ? '' : c.id))
        : [
          ...people.map((p, i) => row(p.look ?? i, p.name, [p.id === room.you && 'you', p.id === room.host && 'host', p.wins > 0 && `${p.wins} win${p.wins > 1 ? 's' : ''}`, !p.online && 'connecting…'].filter(Boolean).join(', '), `${p.online ? '' : 'off'}${p.again ? ' yes' : ''}`, p.id)),
          ...Array.from({ length: bots }, (_, k) => row(free[k] ?? people.length + k, 'Bot', '', 'bot')),
          ...(open > 0 ? [`<li class="free"><span class="on-face"></span><b>${open === 1 ? 'Room for one more' : `Room for ${open} more`}</b></li>`] : []),
        ];
      const options = def.options.filter((o) => o.key !== 'bots' || people.length < room.max).map((o) => {
        const now = room.options[o.key], text = o.values.find(([v]) => v === now);
        if (!host) return `<div class="on-opt"><span>${o.label}</span><b>${text?.[1] ?? ''}</b></div>`;
        if (o.values.length > 5) return `<label class="on-opt"><span>${o.label}</span><select name="opt-${o.key}" data-key="${o.key}">${o.values.map(([v, t]) => `<option value="${esc(v)}"${v === now ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
        return `<div class="on-opt"><span>${o.label}</span><div class="on-seg" role="group" aria-label="${o.label}">${o.values.map(([v, t, small]) => `<button type="button" data-key="${o.key}" data-v="${esc(v)}" aria-pressed="${v === now}"${o.key === 'bots' && v > room.max - people.length ? ' disabled' : ''}>${t}${small ? `<small>${small}</small>` : ''}</button>`).join('')}</div></div>`;
      }).join('');
      const share = `<div class="on-row on-share"><a class="on-plain on-wa" href="${esc(whatsapp())}" target="_blank" rel="noopener">${WHATSAPP}WhatsApp</a><button type="button" class="on-plain" data-on="copy">Copy link</button>${canShare() ? '<button type="button" class="on-plain" data-on="share">Share</button>' : ''}</div>`;
      if (mixed && !playing) return `<h2 id="onTitle">Good game</h2><p class="on-note">Find another table, or call it a day.</p>${problem()}<div class="on-row"><button type="button" class="on-plain" data-on="leave">Leave</button><button type="submit" class="on-go" data-on="find">Play again</button></div>`;
      const head = `<h2 id="onTitle">${mixed ? 'At this table' : playing ? `Room ${esc(room.code)}` : `Room <span class="on-code">${esc(room.code)}</span>`}</h2>`;
      if (playing) return `${close('Back to the game')}${head}${room.open ? `<p class="on-note">Friends can still come in with the link.</p>${share}` : ''}<ul class="on-people">${list.join('')}</ul><div class="on-row"><button type="button" class="on-plain" data-on="leave">Leave game</button><button type="button" class="on-go" data-on="close">Keep playing</button></div>`;
      // After a game everybody says whether they want another one. The host may start it at once.
      const over = room.state === 'over', few = ready < room.min, slow = people.filter((p) => p.online && !p.again).map((p) => p.name);
      const wants = `<p class="on-wait" role="status">Waiting for ${esc(slow.join(' and '))}<span class="on-count"></span></p>`;
      const go = few ? '<button type="submit" class="on-go" data-on="start" disabled>Waiting for a friend</button>'
        : over && !me?.again ? '<button type="submit" class="on-go" data-on="again">Play again</button>'
          : host ? `<button type="submit" class="on-go" data-on="start">${over ? 'Start now' : 'Start'}</button>` : over ? wants : `<p class="on-wait">Waiting for ${esc(hostName)} to start</p>`;
      return `${head}<p class="on-note">${people.length < room.max ? 'Send your friends the link, or tell them the code.' : 'Everyone is here.'}</p>${problem()}
        ${people.length < room.max ? share : ''}
        <ul class="on-people">${list.join('')}</ul>${def.hint ? `<p class="on-hint">${def.hint}</p>` : ''}${options || room.looks ? `<div class="on-opts">${lookField(people.filter((p) => p.id !== room.you), me?.look)}${options}</div>` : ''}
        ${over && host && me?.again && !few ? wants : ''}<div class="on-row"><button type="button" class="on-plain" data-on="leave">Leave</button>${go}</div>`;
    }

    /** One thing at a time, with the buttons off meanwhile. */
    async function doing(fn) {
      if (waiting) return;
      waiting = true; trouble = '';
      sheet.classList.add('waiting');
      try { await fn(); } catch (e) { trouble = says(e.message); }
      waiting = false;
      sheet.classList.remove('waiting');
      if (sheet.open) draw();
    }
    function takeName() {
      const m = memory(), name = sheet.querySelector('[name=name]')?.value.trim(), of = account();
      if (name && of) { m.alias = name === of ? null : { of, name }; write(forever, STORE, m); } else if (name) { m.name = name; write(forever, STORE, m); }
      renaming = false;
      return name || myName() || 'Guest';
    }
    async function enter(name, data) {
      await connect();
      const r = await call(name, data);
      if (!r.ok) throw new Error(r.error);
      // The view first: a game that is already on closes the sheet again.
      view = 'room';
      entered(r);
      if (r.match) hide();
    }
    async function join(code) {
      code = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 5) { trouble = 'A room code has five letters and numbers.'; draw(); return; }
      const name = takeName();
      await doing(async () => {
        await connect();
        const { ok, room: r, error } = await call('peek', { code });
        if (!ok) throw new Error(error);
        // The code of another game's room leads there.
        if (r.game !== def.slug) { page.location.href = `/game/${r.game}/play?room=${code}`; return; }
        await enter('join', { code, name, look: def.look?.(), ...placeIn(code) });
      });
    }
    /** To an open table, out of the room of the last game. A guest without a name is asked for one first. */
    async function quick() {
      if (waiting) return;
      trouble = ''; view = 'quick'; drawn = 0;
      if (seat) {
        const { code } = seat;
        call('leave');
        seat = null; room = null;
        stop();
        remember(code, null);
        markAddress('');
      }
      if (!myName()) return show();
      const name = takeName();
      const mine = ++search;
      finding = true;
      show();
      await doing(async () => {
        try {
          await connect();
          if (mine !== search) return;
          const r = await call('quick', { game: def.slug, name, look: def.look?.() });
          if (mine !== search) { if (r.ok) call('leave'); return; }
          if (!r.ok) throw new Error(r.error);
          view = 'room';
          entered(r);
          if (r.match) hide();
        } catch (e) { if (mine === search) throw e; } finally { if (mine === search) finding = false; }
      });
    }
    /** Given up before there was a table. */
    function giveUp() {
      search++;
      finding = waiting = false;
      sheet.classList.remove('waiting');
      hide();
      def.home();
    }
    const DO = {
      find: () => { takeName(); return quick(); },
      rename: () => { renaming = true; draw(); const i = sheet.querySelector('[name=name]'); i.focus(); i.select(); },
      close: () => { hide(); if (!seat) { markAddress(''); def.home(); } },
      create: () => { const name = takeName(); return doing(() => enter('create', { game: def.slug, name, options: def.preset?.(), look: def.look?.() })); },
      join: () => join(sheet.querySelector('[name=code]').value),
      last: (b) => join(b.dataset.code),
      accept: () => join(invite?.code ?? codeInAddress()),
      start: () => doing(async () => { const r = await call('start'); if (!r.ok) throw new Error(r.error); }),
      again: () => doing(async () => { const r = await call('again'); if (!r.ok && r.error !== 'playing') throw new Error(r.error); }),
      look: async (b) => {
        const look = +b.dataset.v, r = await call('look', { look });
        if (r.ok) def.looked?.(look); else if (r.error !== 'playing') { trouble = says(r.error); draw(); }
      },
      kick: (b) => {
        const id = b.dataset.v;
        if (sure !== id) { sure = id; draw(); return; }
        sure = '';
        return doing(async () => { const r = await call('kick', { id }); if (!r.ok && r.error !== 'no-seat') throw new Error(r.error); });
      },
      leave: async () => { if (finding && !seat) return giveUp(); await call('leave'); over(''); },
      copy: async (b) => {
        const link = inviteLink();
        try { await navigator.clipboard.writeText(link); } catch (e) {
          const t = document.createElement('textarea');
          t.value = link; sheet.append(t); t.select();
          try { document.execCommand('copy'); } finally { t.remove(); }
        }
        b.textContent = 'Copied';
        setTimeout(() => { if (b.isConnected) b.textContent = 'Copy link'; }, 1800);
      },
      share: () => navigator.share({ title: `${def.title} with friends`, text: `Play ${def.title} with me`, url: inviteLink() }).catch(() => {}),
    };
    sheet.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (e.target === sheet) { if (match?.playing) hide(); return; }
      if (sure && b?.dataset.on !== 'kick') { sure = ''; if (!b) draw(); }
      if (!b || b.disabled || (waiting && !(finding && b.dataset.on === 'leave'))) return;
      if (b.type === 'button') e.preventDefault();
      if (b.dataset.on && b.type === 'button') DO[b.dataset.on](b);
      else if (b.dataset.key) option(b.dataset.key, b.dataset.v);
    });
    async function option(key, text) {
      const value = def.options.find((o) => o.key === key).values.find(([v]) => String(v) === text)?.[0];
      room.options = { ...room.options, [key]: value };
      draw();
      const r = await call('options', { options: { [key]: value } });
      if (!r.ok) { trouble = says(r.error); draw(); }
    }
    sheet.addEventListener('input', (e) => { if (e.target.name === 'name') e.target.dataset.typed = '1'; });
    // Signed in or out meanwhile, on the page around the game or in another tab.
    addEventListener('storage', (e) => { if (e.key === ACCOUNT) { suggested = ''; if (sheet.open && !seat && !waiting) draw(); } });
    sheet.addEventListener('change', (e) => { if (e.target.dataset.key) option(e.target.dataset.key, e.target.value); });
    sheet.addEventListener('submit', (e) => {
      e.preventDefault();
      if (waiting) return;
      if (sheet.querySelector('[name=code]')?.value && document.activeElement?.name === 'code') return void DO.join();
      const go = sheet.querySelector('.on-go[type=submit]');
      if (go && !go.disabled) DO[go.dataset.on](go);
    });
    sheet.addEventListener('cancel', (e) => { if (seat && !match?.playing) e.preventDefault(); else if (!seat) { e.preventDefault(); if (finding) giveUp(); else DO.close(); } });
    // Letters typed here must not steer the game behind.
    for (const type of ['keydown', 'keyup', 'keypress']) sheet.addEventListener(type, (e) => e.stopPropagation());

    const net = {
      again() { net.open(); if (room?.state === 'over' && !room.quick) DO.again(); },
      more() { call('more'); },
      say(what) { return call('say', { what }); },
      tell,
      open() { trouble = ''; renaming = false; sure = ''; view = seat ? 'room' : 'start'; show(); },
      quick,
      act,
      leave: () => DO.leave(),
      steer(seq, value) { if (live && match?.playing) sock.volatile.emit('steer', seq, value); },
      sync() { if (live && match?.playing) sync(); },
      get active() { return !!match; },
      get room() { return room; },
      get match() { return match; },
      invited: !!codeInAddress(),
    };

    // ---------- opened with an invitation, or again after a reload ----------
    if (net.invited) {
      const code = codeInAddress(), own = placeIn(code);
      view = 'invite';
      returning = !!own;
      // After the game's own script has run to its end.
      setTimeout(() => {
        show();
        doing(async () => {
          if (own) {
            try { await enter('join', { code, ...own }); return; } catch (e) { if (!['no-seat', 'playing', 'full'].includes(e.message)) throw e; } finally { returning = false; }
            draw();
          }
          await connect();
          const r = await call('peek', { code });
          if (!r.ok) throw new Error(r.error);
          if (r.room.game !== def.slug) { page.location.replace(`/game/${r.room.game}/play?room=${code}`); return; }
          invite = r.room;
          if (r.room.state === 'playing' && !r.room.open) throw new Error('playing');
          if (r.room.players >= r.room.max) throw new Error('full');
        }).then(() => { if (!seat && trouble === SAYS.gone) { view = 'start'; remember(code, null); markAddress(''); draw(); } });
      }, 0);
    }
    return net;
  }

  window.Online = { game };
})();
