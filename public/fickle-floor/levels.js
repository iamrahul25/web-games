/* Fickle Floor levels. Map legend (24 x 14 tiles):
     #  solid            P  start           D  door            K  key            S  spring
     ^ v < >  spikes     a-z  a group of solid tiles a trap can move (settings in groups)
     1-9  a group of spikes, hidden until a trap shows it unless groups says hidden: false
   Traps: { on: {...when}, do: [{...what, after: seconds}] }
     on: x/y: [from, to] (player centre, in tiles) · t: seconds · jump: nth jump · stand: group · near: id, d
         touch: id · got: key · air/ground · after: trap index · flip
     do: fall/drop/move(by|to, t, ease)/loop(by, t)/hide/show/ghost/solid/go/chase/stop: id or [ids]
         flip · rev · haste · wind · dark · lock · say · shake */
(function (root) {
  'use strict';
  const L = [];
  const add = (o) => L.push(o);
  const F = '########################', E = '#......................#';

  /* ============ World 1: Meadow ============ */

  add({
    name: 'Trust Issues',
    tip: 'Arrow keys or A/D to run, Space or W to jump.',
    map: [
      '########################',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#.P..^^.............D..#',
      '###########aa###########',
      '###########aa###########',
      '###########aa###########',
    ],
    traps: [{ on: { x: [10.2, 99] }, do: [{ fall: 'a' }, { say: 'Oops.' }] }],
  });

  add({
    name: 'Pop Quiz',
    map: [
      '########################',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#.P.............11..2D.#',
      '########################',
      '########################',
      '########################',
    ],
    traps: [
      { on: { x: [14.9, 99] }, do: [{ show: '1' }] },
      { on: { x: [18.6, 99] }, do: [{ show: '2' }, { say: 'Surprise!' }] },
    ],
  });

  add({
    name: 'Shy Door',
    map: [
      '########################',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#.P.........D..........#',
      '###############..#######',
      '###############..#######',
      '###############..#######',
    ],
    traps: [
      { on: { x: [9.4, 99] }, do: [{ move: 'door', by: [7, 0], t: 0.4 }, { say: 'Nope!' }] },
      { on: { x: [17.6, 99], after: 0 }, do: [{ move: 'door', by: [-4, -1], t: 0.35 }] },
    ],
  });

  add({
    name: 'Mind Your Head',
    map: [
      '########################',
      '########################',
      '########################',
      '########################',
      '#.......1....2...3.....#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#.P..................D.#',
      '########################',
      '########################',
      '########################',
    ],
    groups: { 1: { dir: 'down', hidden: false }, 2: { dir: 'down', hidden: false }, 3: { dir: 'down', hidden: false } },
    traps: [
      { on: { x: [7.0, 99] }, do: [{ move: '1', by: [0, 6], t: 0.25, ease: 'in' }] },
      { on: { x: [12.0, 99] }, do: [{ move: '2', by: [0, 6], t: 0.25, ease: 'in' }] },
      { on: { x: [15.4, 99] }, do: [{ move: '3', by: [0, 6], t: 0.22, ease: 'in' }] },
    ],
  });

  add({
    name: 'Bridge Out',
    map: [
      '########################',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#.P..................D.#',
      '######abcdefghij########',
      '######..........########',
      '######^^^^^^^^^^########',
    ],
    traps: [
      ...'abcdefghij'.split('').map((c) => ({ on: { stand: c }, do: [{ fall: c, after: 0.14 }] })),
      { on: { stand: 'e' }, do: [{ fall: ['e', 'f', 'g', 'h', 'i', 'j'], after: 0.05 }, { say: 'Not that one!' }] },
    ],
  });

  add({
    name: 'Topsy-Turvy',
    map: [
      '##########..############',
      '##########..############',
      '#.............v........#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#.P..^^^^^^^^^^^^^^..D.#',
      '########################',
      '########################',
      '########################',
    ],
    traps: [
      { on: { x: [3.5, 99] }, do: [{ flip: true }, { say: 'Whoa!' }] },
      { on: { x: [19.6, 99], flip: -1 }, do: [{ flip: true }] },
    ],
  });

  add({
    name: 'Crumbly Stairs',
    map: [
      '########################',
      '#......................#',
      '#......................#',
      '#....................D.#',
      '#...............dd.#####',
      '#......................#',
      '#............cc........#',
      '#......................#',
      '#.........bb...........#',
      '#......................#',
      '#......aa..............#',
      '#.P...^^^^^^^^^^^^^^^^^#',
      '########################',
      '########################',
    ],
    traps: [
      { on: { stand: 'a' }, do: [{ fall: 'a', after: 0.35 }] },
      { on: { stand: 'b' }, do: [{ fall: 'b', after: 0.35 }] },
      { on: { stand: 'c' }, do: [{ fall: 'c', after: 0.05 }, { say: 'Too slow?' }] },
      { on: { stand: 'd' }, do: [{ fall: 'd', after: 0.35 }] },
    ],
  });

  add({
    name: 'Stomper',
    map: [
      '########################',
      '#......aaa....bbb......#',
      '#......aaa....bbb......#',
      '#......aaa....bbb......#',
      '#......aaa....bbb......#',
      '#......aaa....bbb......#',
      '#......aaa....bbb......#',
      '#......aaa....bbb......#',
      '#......................#',
      '#......................#',
      '#.P..................D.#',
      '########################',
      '########################',
      '########################',
    ],
    traps: [
      { on: { t: 0 }, do: [{ loop: 'a', by: [0, 3], t: 0.7 }, { loop: 'b', by: [0, 3], t: 0.7, after: 0.7 }] },
      { on: { x: [18.5, 99] }, do: [{ loop: 'b', by: [0, 3], t: 0.25 }, { say: 'Faster!' }] },
    ],
  });

  add({
    name: 'Imposter',
    map: [
      '########################',
      '#......................#',
      '#......................#',
      '#......................#',
      '#.....................D#',
      '#....................###',
      '#......................#',
      '#..................##..#',
      '#......................#',
      '#...............##.....#',
      '#.P.........f..........#',
      '###########aaa##########',
      '###########aaa##########',
      '###########aaa##########',
    ],
    groups: { f: { look: 'door' } },
    traps: [{ on: { touch: 'f' }, do: [{ fall: ['a', 'f'] }, { say: 'Not that one.' }] }],
  });

  add({
    name: 'Boing',
    map: [
      '########################',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......................#',
      '#......##..............#',
      '#......##..............#',
      '#......##..aaa.........#',
      '#......##..............#',
      '#.P..S.##^^^^^^^11..D..#',
      '########################',
      '########################',
      '########################',
    ],
    traps: [
      { on: { stand: 'a' }, do: [{ move: 'a', by: [0, 3], t: 1.1, ease: 'in' }, { show: '1' }, { say: 'Sinking...' }] },
    ],
  });


  /* ============ World 2: Dunes ============ */

  add({
    name: 'Finders Keepers',
    hint: 'The key runs to the high block. Use the step to reach it.',
    map: [
      F, E, E, E, E, E, E,
      '#................###...#',
      E,
      '#............##........#',
      '#.D.P....K.............#',
      '#####aaa################',
      '#####aaa################',
      '#####aaa################',
    ],
    traps: [
      { on: { near: 'key', d: 2.6 }, do: [{ move: 'key', by: [9, -4], t: 0.35, ease: 'out' }, { say: 'Mine!' }] },
      { on: { got: true }, do: [{ fall: 'a', after: 0.2 }, { say: 'Fine. Take it.' }] },
    ],
  });

  add({
    name: 'Rolling Thunder',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P..................D.#', F, F, F],
    objs: [
      { saw: 's1', path: [[21.5, 10.3], [1.5, 10.3]], speed: 7, run: false, hidden: true, r: 0.7 },
      { saw: 's2', path: [[2.5, 10.3], [21.5, 10.3]], speed: 6, run: false, hidden: true, r: 0.7 },
    ],
    traps: [
      { on: { x: [9, 99] }, do: [{ go: 's1' }, { say: 'Rumble?' }] },
      { on: { near: 'door', d: 2.4 }, do: [{ move: 'door', by: [-17, 0], t: 0.9, ease: 'io' }, { go: 's2', after: 0.7 }, { say: 'Wrong way!' }] },
    ],
  });

  add({
    name: 'Backwards Day',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P....^^...^^...^^..D.#', F, F, F],
    traps: [
      { on: { x: [5.2, 99] }, do: [{ rev: true }, { say: 'Left is right now.' }] },
      { on: { x: [15.2, 99] }, do: [{ rev: false }, { say: 'Back to normal!' }] },
    ],
  });

  add({
    name: 'Going Up',
    hint: 'Jump off the lift before it reaches the spikes.',
    map: [
      F,
      '#vvvvvvvvvvvvvvvvvvvvvv#',
      E, E,
      '#...................D..#',
      '#..............#########',
      E, E, E, E,
      '#.P..aaa...............#',
      F, F, F,
    ],
    traps: [{ on: { stand: 'a' }, do: [{ move: 'a', by: [6, -8], t: 3.2, ease: 'lin' }, { say: 'Going up!' }] }],
  });

  add({
    name: 'Gusty',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P...^^....^^^...^^.D.#', F, F, F],
    traps: [
      { on: { t: 0 }, do: [{ wind: -2 }] },
      { on: { x: [10.5, 99] }, do: [{ wind: 3.2 }, { say: 'Tailwind!' }] },
    ],
  });

  add({
    name: 'Ferry',
    map: [
      F, E, E, E,
      '#.....................D#',
      '#....................###',
      E,
      '#.................bb...#',
      E,
      '#....aaa...............#',
      '#.P.^^^^^^^^^^^^^^^^^^^#',
      F, F, F,
    ],
    traps: [
      { on: { t: 0 }, do: [{ loop: 'a', by: [9, 0], t: 2 }] },
      { on: { stand: 'b' }, do: [{ fall: 'b', after: 0.25 }, { say: 'Quick!' }] },
    ],
  });

  add({
    name: 'Squeeze',
    map: [
      F,
      '#a.....................#',
      '#a.....................#',
      '#a.....................#',
      '#a.....................#',
      '#a.....................#',
      '#a.....................#',
      '#a.....................#',
      '#a.....................#',
      '#a.............##......#',
      '#aP...^^...^^..##.^^.D.#',
      F, F, F,
    ],
    traps: [{ on: { x: [3, 99] }, do: [{ move: 'a', by: [19, 0], t: 5.5, ease: 'lin' }, { say: 'Run!' }] }],
  });

  add({
    name: 'Hopscotch',
    hint: 'Two of the stones are not really there.',
    map: [
      F, E, E, E, E, E, E, E, E,
      '#...a.b.c.d.e.f.g.h....#',
      '#.P.^^^^^^^^^^^^^^^^..D#',
      F, F, F,
    ],
    groups: { c: { ghost: true }, f: { ghost: true } },
    traps: [{ on: { stand: 'h' }, do: [{ fall: 'h', after: 0.12 }] }],
  });

  add({
    name: 'The Floor Is Lava',
    map: [
      F, E, E, E, E, E, E, E, E, E,
      '#.P......1.....2.....D.#',
      '#abcdefghijklmnopqrst###',
      '#abcdefghijklmnopqrst###',
      '#abcdefghijklmnopqrst###',
    ],
    groups: { 1: { hidden: false, ride: 'i' }, 2: { hidden: false, ride: 'o' } },
    traps: [{ on: { t: 0.8 }, do: [...'abcdefghijklmnopqrst'.split('').map((c, i) => ({ fall: c, after: i * 0.2 })), { say: 'The floor is lava!' }] }],
  });

  add({
    name: 'Ding Dong Ditch',
    map: [
      F, E, E,
      '#...................####',
      E,
      '#.................c....#',
      E,
      '#.........#####b.......#',
      E,
      '#.....##...............#',
      '#.P.........D..........#',
      F, F, F,
    ],
    groups: { b: { hidden: true }, c: { hidden: true } },
    traps: [
      { on: { near: 'door', d: 3 }, do: [{ move: 'door', by: [0, -4], t: 0.22, ease: 'out' }, { say: 'Up here!' }] },
      { on: { near: 'door', d: 2.4, after: 0, y: [0, 7] }, do: [{ move: 'door', to: [9, -8], t: 0.35, ease: 'out' }, { show: ['b', 'c'], after: 0.3 }, { say: 'Catch me!' }] },
      { on: { stand: 'c' }, do: [{ fall: 'c', after: 0.25 }] },
    ],
  });

  /* ============ World 3: Lilac Caves ============ */

  add({
    name: 'Swap Meet',
    map: [F, E, E, E, E, E, E, E, E, E, '#.f.........P........D.#', '######aaa###############', '######aaa###############', '######aaa###############'],
    groups: { f: { look: 'door' } },
    traps: [
      {
        on: { x: [18.2, 99] },
        do: [
          { move: 'door', by: [0, -6], t: 0.15 }, { move: 'door', by: [-19, 0], t: 0.5, ease: 'io', after: 0.15 }, { move: 'door', by: [0, 6], t: 0.22, ease: 'in', after: 0.65 },
          { move: 'f', by: [0, -6], t: 0.15 }, { move: 'f', by: [19, 0], t: 0.5, ease: 'io', after: 0.15 }, { move: 'f', by: [0, 6], t: 0.22, ease: 'in', after: 0.65 },
          { say: 'Swap!' },
        ],
      },
      { on: { x: [0, 9.5], after: 0 }, do: [{ fall: 'a', after: 0.1 }] },
      { on: { touch: 'f', after: 0 }, do: [{ say: 'Still not me.' }] },
    ],
  });

  add({
    name: 'Lights Out',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P.....1......#......D#', '######..####...###..####', '######..####...###..####', '######..####...###..####'],
    traps: [
      { on: { x: [3.5, 99] }, do: [{ dark: true }, { say: 'Who turned off the lights?' }] },
      { on: { x: [6, 99] }, do: [{ show: '1' }] },
      { on: { x: [19.5, 99] }, do: [{ dark: false }] },
    ],
  });

  add({
    name: 'Saw Mill',
    map: [F, E, E, E, E, E, E, E, E, '#..........##..........#', '#.P........##........D.#', F, F, F],
    objs: [
      { saw: 's1', path: [[9.6, 10.3], [9.6, 8.3], [13.4, 8.3], [13.4, 10.3]], ping: true, speed: 3.2, r: 0.6 },
      { saw: 's2', path: [[17.5, 4], [17.5, 10.3]], ping: true, speed: 4.5, r: 0.6 },
      { saw: 's3', path: [[1.5, 10.3], [21.5, 10.3]], speed: 5.5, r: 0.65, run: false, hidden: true },
    ],
    traps: [{ on: { x: [15, 99] }, do: [{ go: 's3' }, { say: 'Behind you!' }] }],
  });

  add({
    name: 'Gravity Well',
    hint: 'Jump over the last stretch of floor before the door.',
    map: [F, F, '#.............vvvvvvvvv#', E, E, E, E, E, E, E, '#.P.....^^^^^.......D..#', F, F, F],
    traps: [
      { on: { x: [6, 99], flip: 1 }, do: [{ flip: true }] },
      { on: { x: [13.3, 99], flip: -1 }, do: [{ flip: true }] },
      { on: { x: [17.6, 18.6], y: [9, 11], flip: 1, after: 1 }, do: [{ flip: true }, { say: 'Psych!' }] },
    ],
  });

  add({
    name: 'Blink',
    map: [F, E, E, E, E, E, E, E, E, '#....aa..bb..cc..dd....#', '#.P.^^^^^^^^^^^^^^^^.D.#', F, F, F],
    traps: [
      { on: { t: 0 }, do: [{ blink: ['a', 'c'], on: 1.4, off: 0.9 }, { blink: ['b', 'd'], on: 1.4, off: 0.9, after: 1.15 }] },
      { on: { stand: 'd' }, do: [{ stop: 'd', after: 0.15 }, { hide: 'd', after: 0.15 }] },
    ],
  });

  add({
    name: 'Spike Wave',
    hint: 'Wait on the raised blocks while the wave passes.',
    map: [F, E, E, E, E, E, E, E, E, '#P....................D#', '##11223#4455667#88999###', F, F, F],
    traps: [1, 4.5, 8, 11.5, 15, 18.5, 22, 25.5].map((t0) => ({
      on: { t: t0 },
      do: '123456789'.split('').flatMap((c, k) => [{ show: c, after: k * 0.22 }, { hide: c, after: k * 0.22 + 0.75 }]),
    })),
  });

  add({
    name: 'Rising Tide',
    map: [
      F, E,
      '#....................D.#',
      '#...................####',
      E,
      '#...............bbb....#',
      E,
      '#..........###.........#',
      E,
      '#.....###..............#',
      '#.P....................#',
      '#####..................#',
      '#####111111111111111111#',
      '#####aaaaaaaaaaaaaaaaaa#',
    ],
    groups: { 1: { hidden: false, ride: 'a' } },
    traps: [
      { on: { t: 1.2 }, do: [{ move: 'a', by: [0, -11], t: 7, ease: 'lin' }, { say: 'The tide is rising!' }] },
      { on: { stand: 'b' }, do: [{ fall: 'b', after: 0.4 }] },
    ],
  });

  add({
    name: 'Leap of Faith',
    hint: 'Sometimes the floor shows up only if you jump.',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P................22D.#', '########..aaaa..########', '########........########', '########^^^^^^^^########'],
    groups: { a: { hidden: true } },
    traps: [
      { on: { x: [9.2, 14.5], y: [0, 10.5] }, do: [{ show: 'a' }] },
      { on: { stand: 'a' }, do: [{ fall: 'a', after: 0.6 }, { say: 'Faith rewarded. Briefly.' }] },
      { on: { x: [17.6, 99] }, do: [{ show: '2' }] },
    ],
  });

  add({
    name: 'Mirror Mirror',
    map: [F, E, E, E, E, E, E, E, E, E, '#.D..........P.........#', '####..###..#############', '####..###..#############', '####..###..#############'],
    traps: [
      { on: { t: 0 }, do: [{ rev: true }, { say: 'Everything is backwards!' }] },
      { on: { x: [0, 7.6], after: 0 }, do: [{ rev: false }, { say: 'Fixed it. Probably.' }] },
      { on: { x: [0, 4.4], after: 1 }, do: [{ rev: true }, { say: 'Nope.' }] },
    ],
  });

  add({
    name: 'The Gauntlet',
    map: [
      F, E, E, E, E,
      '#..................#####',
      E,
      '#................c.....#',
      E,
      '#..............bb......#',
      '#.P.........1.......D..#',
      '#####aaaa###############',
      '#####aaaa###############',
      '#####aaaa###############',
    ],
    groups: { b: { hidden: true }, c: { hidden: true } },
    objs: [{ saw: 's1', path: [[14.5, 2], [14.5, 10.3]], speed: 9, r: 0.7, run: false, hidden: true }],
    traps: [
      { on: { x: [4.4, 99] }, do: [{ fall: 'a', after: 0.12 }, { say: 'Run!' }] },
      { on: { x: [10.6, 99] }, do: [{ show: '1' }] },
      { on: { x: [12.4, 99] }, do: [{ go: 's1' }] },
      { on: { x: [17.2, 99] }, do: [{ move: 'door', by: [1, -6], t: 0.3 }, { show: ['b', 'c'], after: 0.2 }, { say: 'Up you go.' }] },
      { on: { stand: 'c' }, do: [{ fall: 'c', after: 0.3 }] },
    ],
  });

  /* ============ World 4: Frostbite ============ */

  add({
    name: 'Slippery Slope',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P..........1......D..#', '######..###..##...######', '######..###..##...######', '######..###..##...######'],
    traps: [
      { on: { t: 0 }, do: [{ ice: true }, { say: 'Brr. Slippery.' }] },
      { on: { x: [11.0, 99] }, do: [{ show: '1' }] },
    ],
  });

  add({
    name: 'Icicles',
    map: [F, F, F, '#.....1..2..3..4..5....#', E, E, E, E, E, E, '#.P..................D.#', F, F, F],
    groups: { 1: { dir: 'down', hidden: false }, 2: { dir: 'down', hidden: false }, 3: { dir: 'down', hidden: false }, 4: { dir: 'down', hidden: false }, 5: { dir: 'down', hidden: false } },
    traps: [
      { on: { t: 0 }, do: [{ ice: true }] },
      ...[[1, 6], [2, 9], [3, 12], [4, 15], [5, 18]].map(([g, c]) => ({ on: { x: [c - 1.5, 99] }, do: [{ move: String(g), by: [0, 7], t: 0.3, ease: 'in' }] })),
    ],
  });

  add({
    name: 'Snowplow',
    map: [F, F, F, F, F, F, E, E, E, '#.................aabb.#', '#.P...............aabbD#', F, F, F],
    traps: [
      { on: { x: [4, 99] }, do: [{ move: 'a', by: [-17, 0], t: 3, ease: 'lin' }, { move: 'b', by: [-19, 0], t: 3, ease: 'lin', after: 1.4 }, { say: 'Plow coming through!' }] },
    ],
  });

  add({
    name: 'Hailstorm',
    map: [F, '#....a..b..c..d..e.....#', '#....a..b..c..d..e.....#', E, E, E, E, E, E, E, '#.P..................D.#', F, F, F],
    traps: [
      {
        on: { t: 0 },
        do: [
          { ice: true },
          { loop: 'a', by: [0, 8], t: 0.6 }, { loop: 'b', by: [0, 8], t: 0.6, after: 0.24 }, { loop: 'c', by: [0, 8], t: 0.6, after: 0.48 },
          { loop: 'd', by: [0, 8], t: 0.6, after: 0.72 }, { loop: 'e', by: [0, 8], t: 0.6, after: 0.96 },
        ],
      },
    ],
  });

  add({
    name: 'Thin Ice',
    hint: 'Grab the key, then take the high road back.',
    map: [
      F, E, E, E, E, E,
      '#D.....................#',
      '###yyy..xxx..www.......#',
      E,
      '#.................uu...#',
      '#..P.................K.#',
      '####defghijklmnopqrst###',
      '####.................###',
      '####^^^^^^^^^^^^^^^^^###',
    ],
    groups: { u: { hidden: true }, w: { hidden: true }, x: { hidden: true }, y: { hidden: true } },
    traps: [
      ...'defghijklmnopqrst'.split('').map((c) => ({ on: { stand: c }, do: [{ fall: c, after: 0.45 }] })),
      { on: { got: true }, do: [{ show: ['u', 'w', 'x', 'y'] }, { say: 'The way back is up.' }] },
    ],
  });

  add({
    name: 'Polar Flip',
    hint: 'Gravity flips every 1.5 seconds. Count it out.',
    map: [F, F, F, '#..........vvv.....vv..#', E, E, E, E, E, E, '#.P....^^^.....^^^....D#', F, F, F],
    traps: Array.from({ length: 18 }, (_, k) => ({ on: { t: (k + 1) * 1.5 }, do: [{ flip: true }] })),
  });

  add({
    name: 'Cold Feet',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P......D.............#', '##########..####..######', '##########..####..######', '##########..####..######'],
    traps: [
      { on: { t: 0 }, do: [{ ice: true }] },
      { on: { x: [6.5, 99] }, do: [{ move: 'door', by: [5, 0], t: 0.3 }, { say: 'Cold feet!' }] },
      { on: { x: [11.5, 99], after: 1 }, do: [{ move: 'door', by: [6, 0], t: 0.3 }] },
      { on: { x: [17.6, 99], after: 2 }, do: [{ move: 'door', by: [2, -2], t: 0.3 }, { say: 'Last time, promise.' }] },
    ],
  });

  add({
    name: 'Ice Cube',
    map: [
      F, E, E, E,
      '#....................K.#',
      '#...................####',
      E,
      '#...............##.....#',
      E,
      '#...........##.........#',
      '#.D.....P..............#',
      F, F, F,
    ],
    objs: [
      { saw: 's1', path: [[10.5, 10.3], [20.5, 10.3]], ping: true, speed: 3.5, r: 0.65 },
      { saw: 's2', path: [[21.5, 10.3], [1.2, 10.3]], speed: 6, r: 0.65, run: false, hidden: true },
    ],
    traps: [
      { on: { t: 0 }, do: [{ ice: true }] },
      { on: { got: true }, do: [{ go: 's2', after: 0.3 }, { say: 'Uh oh.' }] },
    ],
  });

  add({
    name: 'Whiteout',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P...................D#', '#####..####...###..#####', '#####..####...###..#####', '#####..####...###..#####'],
    traps: [
      { on: { t: 0 }, do: [{ wind: -1.5 }] },
      { on: { x: [3, 99] }, do: [{ dark: true }, { say: 'Whiteout!' }] },
      { on: { x: [12.5, 99] }, do: [{ wind: 2.5 }] },
    ],
  });

  add({
    name: 'Frost Giant',
    map: [
      F,
      '#aaaaaaaaaaaaaaaaaaaaaa#',
      '#aaaaaaaaaaaaaaaaaaaaaa#',
      '#aaaaaaaaaaaaaaaaaaaaaa#',
      '#1111111111111111111111#',
      E, E, E, E, E,
      '#.P....^^.....^^^....D.#',
      F, F, F,
    ],
    groups: { 1: { dir: 'down', hidden: false, ride: 'a' } },
    traps: [
      { on: { t: 0 }, do: [{ ice: true }, { move: 'a', by: [0, 5], t: 9, ease: 'lin', after: 0.5 }, { say: 'The ceiling is coming down!', after: 0.5 }] },
      { on: { x: [18.8, 99] }, do: [{ move: 'door', by: [1, -2], t: 0.25 }, { say: 'Reach for it!' }] },
    ],
  });

  /* ============ World 5: Ember ============ */

  add({
    name: 'Hot Foot',
    map: [F, E, E, E, E, E, E, E, E, E, '#P..................D..#', '###..##..#..###..#..####', '###..##..#..###..#..####', '###..##..#..###..#..####'],
    traps: [{ on: { t: 0 }, do: [{ haste: 1.7 }, { say: 'Too much coffee!' }] }],
  });

  add({
    name: 'Smoke and Mirrors',
    hint: 'Not every spike is sharp.',
    map: [
      F, E, E, E, E, E,
      '#..........222222......#',
      '#...################...#',
      E,
      '#..#...................#',
      '#.P.11111111111111113D.#',
      F, F, F,
    ],
    groups: { 1: { hidden: false, harmless: true } },
    traps: [
      { on: { x: [9.2, 99], y: [0, 7.5] }, do: [{ show: '2' }, { say: 'Too good to be true.' }] },
      { on: { x: [18.4, 99], y: [9, 11] }, do: [{ show: '3' }] },
    ],
  });

  add({
    name: 'Hot Pursuit',
    map: [
      F, E, E, E,
      '#1.....................#',
      '#1.....................#',
      '#1.....................#',
      '#1.....................#',
      '#1.....................#',
      '#1.....................#',
      '#1.P....#.....##....D..#',
      '##########..############',
      '##########..############',
      '##########..############',
    ],
    groups: { 1: { dir: 'right', hidden: false } },
    traps: [
      { on: { t: 0.6 }, do: [{ chase: '1', v: 4.6 }, { say: 'RUN!' }] },
      { on: { x: [17.6, 99] }, do: [{ move: 'door', by: [2, 0], t: 0.25 }] },
    ],
  });

  add({
    name: 'Hall of Doors',
    hint: 'The easy doors are never the real one.',
    map: [
      F, E, E, E, E, E,
      '#...........D..........#',
      '#..........###.........#',
      E,
      '#.......##.............#',
      '#.P..f............11g1.#',
      '####aaa#################',
      '####aaa#################',
      '####aaa#################',
    ],
    groups: { f: { look: 'door' }, g: { look: 'door' } },
    traps: [
      { on: { touch: 'f' }, do: [{ fall: ['a', 'f'] }, { say: 'Wrong door!' }] },
      { on: { touch: 'g' }, do: [{ show: '1' }, { say: 'Also wrong!' }] },
    ],
  });

  add({
    name: 'Seesaw',
    map: [
      F, E, E, E,
      '#....................D.#',
      '#................#######',
      E, E, E,
      '#......aaa..bbb........#',
      '#.P..^^^^^^^^^^^^^^^^^^#',
      F, F, F,
    ],
    traps: [
      { on: { stand: 'a' }, do: [{ move: 'a', by: [0, 3], t: 1.3, ease: 'in' }, { move: 'b', by: [0, -3], t: 1.3, ease: 'in' }, { say: 'Whee!' }] },
      { on: { stand: 'b', after: 0 }, do: [{ move: 'b', by: [0, 3], t: 1.0, ease: 'in' }, { move: 'a', by: [0, -3], t: 1.0, ease: 'in' }] },
    ],
  });

  add({
    name: 'Firewalk',
    map: [F, F, F, F, F, F, F, F, F, E, '#.P.111.222.333.444..D.#', F, F, F],
    traps: [
      {
        on: { t: 0 },
        do: [
          { blink: '1', on: 0.9, off: 0.9 }, { blink: '2', on: 0.9, off: 0.9, after: 0.45 },
          { blink: '3', on: 0.9, off: 0.9, after: 0.9 }, { blink: '4', on: 0.9, off: 0.9, after: 1.35 },
        ],
      },
    ],
  });

  add({
    name: 'Domino',
    map: [
      F, E, E, E, E, E, E,
      '#........c.....e.......#',
      '#.....b..c..d..e..f....#',
      '#..a..b..c..d..e..f....#',
      '#P.^^^^^^^^^^^^^^^^^^.D#',
      F, F, F,
    ],
    traps: [{ on: { t: 1.4 }, do: [...'abcdef'.split('').map((c, i) => ({ fall: c, after: i * 0.55 })), { say: 'Timber!' }] }],
  });

  add({
    name: 'Tunnel Vision',
    map: [F, F, F, F, F, F, F, '#......aa.....bb.......#', E, E, '#.P..................D.#', '###########..###########', '###########..###########', '###########..###########'],
    traps: [{ on: { t: 0 }, do: [{ dark: true }, { loop: 'a', by: [0, 3], t: 0.5 }, { loop: 'b', by: [0, 3], t: 0.5, after: 0.5 }] }],
  });

  add({
    name: 'Mirror Door',
    hint: 'The door mirrors you. Meet it in the middle.',
    map: [F, E, E, E, E, E, E, E, E, '#....................D.#', '#.P......^^^^^^........#', F, F, F],
    traps: [{ on: { t: 0 }, do: [{ mirror: 'door' }, { say: 'Mirror, mirror...' }] }],
  });

  add({
    name: 'Inferno',
    // open above the last two platforms: a full jump there needs more room than a ceiling leaves
    map: [
      '#.............##########',
      E, E,
      '#.....D................#',
      '#....####..ddd.........#',
      E,
      '#...............###....#',
      E,
      '#..........bbb.........#',
      '#.....###..............#',
      '#.P....................#',
      '#####..................#',
      '#####111111111111111111#',
      '#####aaaaaaaaaaaaaaaaaa#',
    ],
    groups: { 1: { hidden: false, ride: 'a' } },
    objs: [{ saw: 's1', path: [[16.3, 5.35], [18.7, 5.35]], ping: true, speed: 2.5, r: 0.6 }],
    traps: [
      { on: { t: 1 }, do: [{ move: 'a', by: [0, -9], t: 10, ease: 'lin' }, { say: 'Hot hot hot!' }] },
      { on: { stand: 'b' }, do: [{ fall: 'b', after: 0.35 }] },
      { on: { stand: 'd' }, do: [{ fall: 'd', after: 0.35 }] },
      { on: { x: [0, 9], y: [0, 4.5] }, do: [{ move: 'door', by: [-3, 0], t: 0.25 }, { say: 'Jump for it!' }] },
    ],
  });

  /* ============ World 6: The Void ============ */

  add({
    name: 'Upside Downside',
    map: [
      '#####...######..########',
      '#####...######..########',
      '#P.........v...........#',
      E, E, E, E, E, E, E,
      '#^^^^^^^^^^^^^^^^^..D..#',
      F, F, F,
    ],
    traps: [
      { on: { t: 0 }, do: [{ flip: true }, { rev: true }, { say: 'Upside down AND backwards?' }] },
      { on: { x: [17.3, 99], flip: -1 }, do: [{ flip: true }, { rev: false }] },
    ],
  });

  add({
    name: 'Blink Climb',
    map: [
      F, E, E,
      '#............dd........#',
      E,
      '#.........cc.....ee....#',
      '#....................D.#',
      '#......bb...........####',
      E,
      '#...aa.................#',
      '#P.^^^^^^^^^^^^^^^^^^^^#',
      F, F, F,
    ],
    traps: [{ on: { t: 0 }, do: [{ blink: ['a', 'c', 'e'], on: 1.3, off: 0.9 }, { blink: ['b', 'd'], on: 1.3, off: 0.9, after: 1.1 }] }],
  });

  add({
    name: 'Saw Storm',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P.................1D.#', F, F, F],
    objs: [
      { saw: 's1', path: [[5.5, 5], [5.5, 10.3]], ping: true, speed: 5, r: 0.65 },
      { saw: 's2', path: [[9, 10.3], [9, 5]], ping: true, speed: 4, r: 0.65 },
      { saw: 's3', path: [[12.5, 6], [12.5, 10.3]], ping: true, speed: 6, r: 0.65 },
      { saw: 's4', path: [[16, 10.3], [16, 4]], ping: true, speed: 4.5, r: 0.65 },
      { saw: 's5', path: [[19.5, 7], [19.5, 10.3]], ping: true, speed: 5.5, r: 0.65 },
      { saw: 's6', path: [[0.5, 10.3], [23, 10.3]], speed: 4.5, r: 0.65, run: false, hidden: true },
    ],
    traps: [
      { on: { x: [8, 99] }, do: [{ go: 's6' }, { say: 'Company!' }] },
      { on: { x: [18.8, 99], ground: true }, do: [{ show: '1' }] },
    ],
  });

  add({
    name: 'Trust Nothing',
    hint: 'The real door is the far one, and one floor tile near it is fake.',
    map: [
      F, E, E, E, E, E, E, E, E, E,
      '#.P..f..11111..222..D..#',
      '####aaa###########h#####',
      '####aaa###########h#####',
      '####aaa###########h#####',
    ],
    groups: { f: { look: 'door' }, 1: { hidden: false, harmless: true }, h: { ghost: true } },
    traps: [
      { on: { touch: 'f' }, do: [{ fall: ['a', 'f'] }, { say: 'Trust nothing.' }] },
      { on: { x: [13.6, 99] }, do: [{ show: '2' }] },
    ],
  });

  add({
    name: 'Speed Demon',
    map: [F, E, E, E, E, E, E, E, E, E, '#.P..................D.#', '####..###..##...###..###', '####..###..##...###..###', '####..###..##...###..###'],
    traps: [
      { on: { t: 0 }, do: [{ haste: 1.8 }] },
      { on: { x: [10.5, 99] }, do: [{ rev: true }, { say: 'Backwards at top speed!' }] },
      { on: { x: [17, 99] }, do: [{ rev: false }] },
    ],
  });

  add({
    name: 'Crusher Corridor',
    map: [
      F,
      '#....aa...bb...cc......#',
      '#....aa...bb...cc......#',
      '#....aa...bb...cc......#',
      '#....aa...bb...cc......#',
      '#....aa...bb...cc......#',
      '#....aa...bb...cc......#',
      E, E, E,
      '#.P..................D.#',
      '########.####.##########',
      '########.####.##########',
      '########.####.##########',
    ],
    traps: [{ on: { t: 0 }, do: [{ loop: 'a', by: [0, 4], t: 0.5 }, { loop: 'b', by: [0, 4], t: 0.4, after: 0.3 }, { loop: 'c', by: [0, 4], t: 0.35, after: 0.1 }] }],
  });

  add({
    name: 'Pitch Black',
    hint: 'Learn the room in the first second and a half.',
    map: [F, E, E, E, E, E, E, E, E, '#............##........#', '#.P.......1...........D#', '#####..#####....####..##', '#####..#####....####..##', '#####..#####....####..##'],
    traps: [
      { on: { t: 1.5 }, do: [{ dark: true }, { say: 'Lights out.' }] },
      { on: { x: [8.6, 99] }, do: [{ show: '1' }] },
    ],
  });

  add({
    name: 'Gravity Maze',
    hint: 'Ease off before the last drop, then hop the spikes.',
    map: [
      '##########....####....##',
      '##########....####....##',
      E, E, E, E, E, E, E, E,
      '#.P................^^D.#',
      '######....####....######',
      '######....####....######',
      '######....####....######',
    ],
    traps: [
      { on: { x: [4.5, 99], flip: 1 }, do: [{ flip: true }] },
      { on: { x: [9.6, 99], flip: -1 }, do: [{ flip: true }] },
      { on: { x: [13.2, 99], flip: 1, after: 1 }, do: [{ flip: true }] },
      { on: { x: [17.6, 99], flip: -1, after: 2 }, do: [{ flip: true }] },
    ],
  });

  add({
    name: 'So Close',
    map: [
      F,
      '#vvvvvvvvvvvvvvvvvv....#',
      E, E, E, E, E, E, E, E,
      '#.P..D......11.........#',
      '################aa######',
      '################aa######',
      '################aa######',
    ],
    traps: [
      { on: { x: [3.2, 99] }, do: [{ move: 'door', by: [16, 0], t: 0.4, ease: 'io' }, { say: 'Too easy.' }] },
      { on: { x: [10.3, 99] }, do: [{ show: '1' }] },
      { on: { x: [15.2, 99] }, do: [{ fall: 'a', after: 0.05 }] },
      { on: { x: [18.6, 99], after: 0 }, do: [{ move: 'door', by: [0, -9], t: 0.3 }, { flip: true, after: 0.5 }, { say: 'Up here!' }] },
    ],
  });

  add({
    name: 'Fickle Finale',
    hint: 'On the ceiling, jump over the spikes, then drop onto the left ledge.',
    map: [
      F,
      '#.......vv.............#',
      '#....................D.#',
      '#.####.............#####',
      E,
      '#...............dd.....#',
      E,
      '#............cc........#',
      E,
      '#.........bb...........#',
      '#.P.......^^^^^^^^^^^^^#',
      '#####aaa################',
      '#####aaa################',
      '#####aaa################',
    ],
    objs: [{ saw: 's1', path: [[12.5, 3.4], [18.5, 3.4]], ping: true, speed: 3, r: 0.6 }],
    traps: [
      { on: { x: [4.4, 99] }, do: [{ fall: 'a', after: 0.1 }, { say: 'Here we go...' }] },
      { on: { t: 0 }, do: [{ blink: ['b', 'd'], on: 1.5, off: 0.8 }, { blink: 'c', on: 1.5, off: 0.8, after: 1.1 }] },
      {
        on: { x: [19.2, 99], y: [0, 4] },
        do: [
          { move: 'door', by: [0, -4], t: 0.15, ease: 'in' }, { move: 'door', by: [-17, 0], t: 0.3, ease: 'lin', after: 0.15 }, { move: 'door', by: [0, 4], t: 0.25, ease: 'out', after: 0.45 },
          { flip: true, after: 0.8 }, { rev: true, after: 0.8 }, { say: 'One last trick!', after: 0.8 },
        ],
      },
      { on: { x: [0, 5.6], flip: -1, after: 2 }, do: [{ flip: true }, { rev: false }] },
    ],
  });

  root.FF_LEVELS = L;
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
