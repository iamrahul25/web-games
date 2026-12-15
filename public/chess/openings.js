/*
 * Opening lines. The bots pick their first moves from them, and the page names the opening being played.
 * One line each: moves | name. scripts/check-chess.mjs replays every line.
 */
(function (root) {
  'use strict';
  const LINES = `
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7|Ruy Lopez: Closed
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6|Ruy Lopez: Open
e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5|Ruy Lopez: Exchange
e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8|Ruy Lopez: Berlin Defence
e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6|Ruy Lopez: Berlin Defence
e4 e5 Nf3 Nc6 Bb5|Ruy Lopez
e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 a4 Ba7|Italian Game: Giuoco Pianissimo
e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5|Italian Game: Giuoco Piano
e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6|Italian Game: Two Knights
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6|Italian Game: Two Knights
e4 e5 Nf3 Nc6 Bc4|Italian Game
e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5|Scotch Game
e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7|Scotch Game
e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6|Four Knights Game
e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7|Petrov's Defence
e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7|Philidor Defence
e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4|Vienna Game
e4 e5 Nc3|Vienna Game
e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6|King's Gambit
e4 e5 f4|King's Gambit
e4 e5 Bc4|Bishop's Opening
e4 e5|King's Pawn Game
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O|Sicilian Defence: Najdorf
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7|Sicilian Defence: Najdorf
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O|Sicilian Defence: Najdorf
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7|Sicilian Defence: Dragon
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Bg5 e6 Qd2 a6 O-O-O Bd7|Sicilian Defence: Classical
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7|Sicilian Defence: Sveshnikov
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 Bg7 Be3 Nf6 Nc3 O-O|Sicilian Defence: Accelerated Dragon
e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6 O-O Qc7 Qe2 d6|Sicilian Defence: Kan
e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6|Sicilian Defence: Taimanov
e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1 e5|Sicilian Defence: Rossolimo
e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6|Sicilian Defence: Alapin
e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6|Sicilian Defence: Closed
e4 c5 d4 cxd4 c3|Sicilian Defence: Smith-Morra Gambit
e4 c5|Sicilian Defence
e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O|French Defence: Classical
e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7|French Defence: Winawer
e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6|French Defence: Tarrasch
e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4|French Defence: Advance
e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O|French Defence: Exchange
e4 e6|French Defence
e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6|Caro-Kann Defence: Classical
e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6|Caro-Kann Defence: Advance
e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4|Caro-Kann Defence: Exchange
e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 Nc6 Nf3 e6|Caro-Kann Defence: Panov Attack
e4 c6|Caro-Kann Defence
e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5|Scandinavian Defence
e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6|Scandinavian Defence
e4 d5|Scandinavian Defence
e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Nc6|Pirc Defence
e4 d6|Pirc Defence
e4 g6 d4 Bg7 Nc3 d6|Modern Defence
e4 g6|Modern Defence
e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7|Alekhine's Defence
e4 Nf6|Alekhine's Defence
e4 Nc6|Nimzowitsch Defence
e4 b6|Owen's Defence
e4|King's Pawn Opening
d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6|Queen's Gambit Declined
d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7|Queen's Gambit Declined: Exchange
d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7|Tarrasch Defence
d4 d5 c4 e6|Queen's Gambit Declined
d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6|Queen's Gambit Accepted
d4 d5 c4 dxc4|Queen's Gambit Accepted
d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O|Slav Defence
d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7|Semi-Slav Defence
d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5|Slav Defence: Exchange
d4 d5 c4 c6|Slav Defence
d4 d5 c4 e5|Albin Countergambit
d4 d5 c4|Queen's Gambit
d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6|London System
d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 e6 Nbd2 Bd6 Bg3 O-O|London System
d4 d5 Bf4|London System
d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6|Colle System
d4 d5 Nc3 Nf6 Bg5|Richter-Veresov Attack
d4 d5 e4|Blackmar-Diemer Gambit
d4 d5|Queen's Pawn Game
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7|King's Indian Defence
d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5|King's Indian Defence: Sämisch
d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O Be2 cxd4 cxd4 Qa5+|Grünfeld Defence: Exchange
d4 Nf6 c4 g6 Nc3 d5|Grünfeld Defence
d4 Nf6 c4 g6|King's Indian Defence
d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6|Nimzo-Indian Defence
d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6|Nimzo-Indian Defence: Classical
d4 Nf6 c4 e6 Nc3 Bb4|Nimzo-Indian Defence
d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6|Queen's Indian Defence
d4 Nf6 c4 e6 Nf3 b6|Queen's Indian Defence
d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7 g3 Nc6|Bogo-Indian Defence
d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6|Catalan Opening
d4 Nf6 c4 e6 g3|Catalan Opening
d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7|Modern Benoni
d4 Nf6 c4 c5 d5 b5 cxb5 a6|Benko Gambit
d4 Nf6 c4 c5|Benoni Defence
d4 Nf6 c4 e5|Budapest Gambit
d4 Nf6 Bf4 d5 e3 e6 Nf3 c5 c3 Nc6|London System
d4 Nf6 Nf3 g6 Bf4 Bg7 e3 O-O Be2 d6 h3|London System
d4 Nf6 Bf4|London System
d4 Nf6 Bg5 Ne4 Bf4 d5 e3 c5|Trompowsky Attack
d4 Nf6 Bg5|Trompowsky Attack
d4 Nf6|Indian Defence
d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6|Dutch Defence: Stonewall
d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6|Dutch Defence: Leningrad
d4 f5|Dutch Defence
d4 e6|Horwitz Defence
d4 c5|Old Benoni Defence
d4 e5|Englund Gambit
d4|Queen's Pawn Opening
c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7|English Opening: Reversed Sicilian
c4 c5 Nf3 Nf6 Nc3 Nc6 g3 g6 Bg2 Bg7 O-O O-O|English Opening: Symmetrical
c4 Nf6 Nc3 e6 e4 d5 e5 d4|English Opening: Mikenas-Carls
c4|English Opening
Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 e4 Nc6|King's Indian Attack
Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O|Réti Opening
Nf3 Nf6 c4 g6 g3 Bg7 Bg2 O-O O-O d6|Réti Opening
Nf3|Réti Opening
b3 e5 Bb2 Nc6 e3 Nf6|Nimzowitsch-Larsen Attack
b3|Nimzowitsch-Larsen Attack
f4 d5 Nf3 Nf6 e3 g6|Bird's Opening
f4|Bird's Opening
g3|King's Fianchetto Opening
Nc3|Van Geet Opening
b4|Polish Opening
g4|Grob Opening
e3|Van't Kruijs Opening
d3|Mieses Opening
c3|Saragossa Opening
a3|Anderssen's Opening
h3|Clemenz Opening
h4|Kadas Opening
a4|Ware Opening
f3|Barnes Opening
Nh3|Amar Opening
Na3|Durkin Opening
e4 e5 Qh5|Wayward Queen Attack
e4 e5 Ke2|Bongcloud Attack
e4 e5 Nf3 f6|Damiano Defence
f3 e5 g4|Fool's Mate`;

  // Lines that are only here for their name: no bot chooses these moves.
  const NAME_ONLY = new Set(["Fool's Mate", 'Damiano Defence', 'Bongcloud Attack', 'Wayward Queen Attack', 'Englund Gambit', 'Grob Opening', 'Barnes Opening', 'Amar Opening',
    'Durkin Opening', 'Ware Opening', 'Kadas Opening', 'Clemenz Opening', "Anderssen's Opening", 'Saragossa Opening', 'Mieses Opening', 'Polish Opening', 'Blackmar-Diemer Gambit',
    'Albin Countergambit', "Owen's Defence", 'Old Benoni Defence', 'Sicilian Defence: Smith-Morra Gambit']);

  /** Reads the lines with a Chess engine. The engine's own position is replaced while it does. */
  function build(chess) {
    const names = new Map(), book = new Map();
    for (const row of LINES.trim().split('\n')) {
      const [text, name] = row.split('|');
      chess.load(chess.START);
      for (const word of text.split(' ')) {
        const m = chess.fromSan(word);
        if (!m) throw new Error(`Bad move ${word} in "${row}"`);
        if (!NAME_ONLY.has(name)) {
          const key = chess.key();
          if (!book.has(key)) book.set(key, []);
          book.get(key).push(m);
        }
        chess.make(m);
      }
      // the shortest line that ends here names the position; longer lines name what comes after
      names.set(chess.key(), name);
    }
    return {
      /** The name of the position, if an opening ends exactly here. */
      name: (key) => names.get(key) || '',
      /** A book move, the more common ones more often, or 0. */
      move: (key) => { const all = book.get(key); return all ? all[Math.random() * all.length | 0] : 0; },
      lines: names.size,
    };
  }

  root.ChessBook = { build };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ChessBook;
})(typeof self !== 'undefined' ? self : globalThis);
