// Chess Opening Book Database
// Provides pre-computed optimal moves for the first 8-12 moves to improve game quality
// and reduce API calls during the opening phase.

export interface OpeningBookEntry {
  name: string;           // Name of the opening/variation
  moves: string[];        // Array of candidate moves in UCI format
  weight?: number;        // Optional weight for random selection (higher = more likely)
}

export interface OpeningBookConfig {
  enabled: boolean;
  maxMoves: number;       // Maximum number of moves to use opening book (default: 12)
  useRandomSelection: boolean; // If multiple moves available, pick randomly based on weights
}

export const DEFAULT_OPENING_BOOK_CONFIG: OpeningBookConfig = {
  enabled: true,
  maxMoves: 12,
  useRandomSelection: true,
};

// Opening book organized by position FEN (without move counters)
// Key is the position part of FEN (pieces + turn + castling + en passant)
// This allows fast O(1) lookup for any board position
const OPENING_BOOK: Record<string, OpeningBookEntry[]> = {
  // Starting position - White's first moves
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': [
    { name: "King's Pawn Opening", moves: ['e2e4'], weight: 35 },
    { name: "Queen's Pawn Opening", moves: ['d2d4'], weight: 35 },
    { name: 'English Opening', moves: ['c2c4'], weight: 15 },
    { name: "Réti Opening", moves: ['g1f3'], weight: 10 },
    { name: 'Bird Opening', moves: ['f2f4'], weight: 5 },
  ],

  // === 1.e4 LINES ===

  // After 1.e4 - Black's responses
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -': [
    { name: 'Sicilian Defense', moves: ['c7c5'], weight: 30 },
    { name: "French Defense", moves: ['e7e6'], weight: 20 },
    { name: "Caro-Kann Defense", moves: ['c7c6'], weight: 15 },
    { name: 'Open Game (e5)', moves: ['e7e5'], weight: 25 },
    { name: "Pirc Defense", moves: ['d7d6'], weight: 5 },
    { name: "Scandinavian Defense", moves: ['d7d5'], weight: 5 },
  ],

  // 1.e4 e5 - Italian/Spanish territory
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': [
    { name: "King's Knight", moves: ['g1f3'], weight: 80 },
    { name: "Vienna Game", moves: ['b1c3'], weight: 10 },
    { name: "Bishop's Opening", moves: ['f1c4'], weight: 10 },
  ],

  // 1.e4 e5 2.Nf3 - Black's responses
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': [
    { name: "Knight's Defense", moves: ['b8c6'], weight: 85 },
    { name: "Petrov Defense", moves: ['g8f6'], weight: 15 },
  ],

  // 1.e4 e5 2.Nf3 Nc6 - White's 3rd move
  'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': [
    { name: 'Italian Game', moves: ['f1c4'], weight: 45 },
    { name: 'Ruy Lopez', moves: ['f1b5'], weight: 45 },
    { name: 'Scotch Game', moves: ['d2d4'], weight: 10 },
  ],

  // Italian Game: 1.e4 e5 2.Nf3 Nc6 3.Bc4
  'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': [
    { name: 'Italian Game - Bc5', moves: ['f8c5'], weight: 50 },
    { name: 'Two Knights Defense', moves: ['g8f6'], weight: 50 },
  ],

  // Italian Game: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
  'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': [
    { name: 'Giuoco Piano - c3', moves: ['c2c3'], weight: 50 },
    { name: 'Italian Game - d3', moves: ['d2d3'], weight: 30 },
    { name: 'Evans Gambit', moves: ['b2b4'], weight: 20 },
  ],

  // Giuoco Piano: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3
  'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq -': [
    { name: 'Giuoco Piano - Nf6', moves: ['g8f6'], weight: 70 },
    { name: 'Giuoco Piano - d6', moves: ['d7d6'], weight: 30 },
  ],

  // Giuoco Piano: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6
  'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -': [
    { name: 'Giuoco Piano - d4', moves: ['d2d4'], weight: 70 },
    { name: 'Giuoco Piano - d3', moves: ['d2d3'], weight: 30 },
  ],

  // Two Knights Defense: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6
  'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': [
    { name: 'Two Knights - Ng5', moves: ['g1f3', 'f3g5'], weight: 40 },
    { name: 'Two Knights - d4', moves: ['d2d4'], weight: 40 },
    { name: 'Two Knights - Nc3', moves: ['b1c3'], weight: 20 },
  ],

  // Ruy Lopez: 1.e4 e5 2.Nf3 Nc6 3.Bb5
  'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': [
    { name: 'Ruy Lopez - a6 (Morphy)', moves: ['a7a6'], weight: 60 },
    { name: 'Ruy Lopez - Nf6 (Berlin)', moves: ['g8f6'], weight: 30 },
    { name: 'Ruy Lopez - d6', moves: ['d7d6'], weight: 10 },
  ],

  // Ruy Lopez Morphy Defense: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6
  'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': [
    { name: 'Ruy Lopez - Ba4', moves: ['b5a4'], weight: 90 },
    { name: 'Ruy Lopez Exchange', moves: ['b5c6'], weight: 10 },
  ],

  // Ruy Lopez: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4
  'r1bqkbnr/1ppp1ppp/p1n5/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': [
    { name: 'Ruy Lopez - Nf6', moves: ['g8f6'], weight: 70 },
    { name: 'Ruy Lopez - b5', moves: ['b7b5'], weight: 20 },
    { name: 'Ruy Lopez - d6', moves: ['d7d6'], weight: 10 },
  ],

  // Ruy Lopez: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6
  'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq -': [
    { name: 'Ruy Lopez - O-O', moves: ['e1g1'], weight: 90 },
    { name: 'Ruy Lopez - d3', moves: ['d2d3'], weight: 10 },
  ],

  // Ruy Lopez: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O
  'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 b kq -': [
    { name: 'Ruy Lopez - Be7', moves: ['f8e7'], weight: 50 },
    { name: 'Ruy Lopez - b5', moves: ['b7b5'], weight: 30 },
    { name: 'Ruy Lopez - Nxe4', moves: ['f6e4'], weight: 20 },
  ],

  // === SICILIAN DEFENSE (1.e4 c5) ===

  // 1.e4 c5 - White's responses
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': [
    { name: 'Open Sicilian', moves: ['g1f3'], weight: 70 },
    { name: 'Closed Sicilian', moves: ['b1c3'], weight: 15 },
    { name: 'Alapin Sicilian', moves: ['c2c3'], weight: 15 },
  ],

  // Open Sicilian: 1.e4 c5 2.Nf3
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': [
    { name: 'Sicilian - d6', moves: ['d7d6'], weight: 35 },
    { name: 'Sicilian - Nc6', moves: ['b8c6'], weight: 30 },
    { name: 'Sicilian - e6', moves: ['e7e6'], weight: 25 },
    { name: 'Sicilian - g6 (Dragon)', moves: ['g7g6'], weight: 10 },
  ],

  // Open Sicilian: 1.e4 c5 2.Nf3 d6
  'rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': [
    { name: 'Sicilian - d4', moves: ['d2d4'], weight: 90 },
    { name: 'Sicilian - Bb5+', moves: ['f1b5'], weight: 10 },
  ],

  // Open Sicilian: 1.e4 c5 2.Nf3 d6 3.d4
  'rnbqkbnr/pp2pppp/3p4/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq -': [
    { name: 'Sicilian - cxd4', moves: ['c5d4'], weight: 100 },
  ],

  // Open Sicilian: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4
  'rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq -': [
    { name: 'Sicilian Najdorf', moves: ['a7a6'], weight: 35 },
    { name: 'Sicilian - Nf6', moves: ['g8f6'], weight: 35 },
    { name: 'Sicilian Dragon', moves: ['g7g6'], weight: 20 },
    { name: 'Sicilian - Nc6', moves: ['b8c6'], weight: 10 },
  ],

  // Sicilian Najdorf: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6
  'rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq -': [
    { name: 'Najdorf - Be3', moves: ['c1e3'], weight: 30 },
    { name: 'Najdorf - Be2', moves: ['f1e2'], weight: 25 },
    { name: 'Najdorf - Bg5', moves: ['c1g5'], weight: 25 },
    { name: 'Najdorf - f3', moves: ['f2f3'], weight: 20 },
  ],

  // === FRENCH DEFENSE (1.e4 e6) ===

  // 1.e4 e6 - White's responses
  'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': [
    { name: 'French - d4', moves: ['d2d4'], weight: 90 },
    { name: 'French - Nf3', moves: ['g1f3'], weight: 10 },
  ],

  // French Defense: 1.e4 e6 2.d4
  'rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq -': [
    { name: 'French - d5', moves: ['d7d5'], weight: 100 },
  ],

  // French Defense: 1.e4 e6 2.d4 d5
  'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq -': [
    { name: 'French Advance', moves: ['e4e5'], weight: 35 },
    { name: 'French Nc3', moves: ['b1c3'], weight: 35 },
    { name: 'French Nd2', moves: ['b1d2'], weight: 20 },
    { name: 'French Exchange', moves: ['e4d5'], weight: 10 },
  ],

  // French Advance: 1.e4 e6 2.d4 d5 3.e5
  'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq -': [
    { name: 'French Advance - c5', moves: ['c7c5'], weight: 90 },
    { name: 'French Advance - Bd7', moves: ['c8d7'], weight: 10 },
  ],

  // French Nc3: 1.e4 e6 2.d4 d5 3.Nc3
  'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR b KQkq -': [
    { name: 'French Winawer', moves: ['f8b4'], weight: 40 },
    { name: 'French Classical', moves: ['g8f6'], weight: 35 },
    { name: 'French Rubinstein', moves: ['d5e4'], weight: 25 },
  ],

  // === CARO-KANN DEFENSE (1.e4 c6) ===

  // 1.e4 c6 - White's responses
  'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -': [
    { name: 'Caro-Kann - d4', moves: ['d2d4'], weight: 90 },
    { name: 'Caro-Kann - Nc3', moves: ['b1c3'], weight: 10 },
  ],

  // Caro-Kann: 1.e4 c6 2.d4
  'rnbqkbnr/pp1ppppp/2p5/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq -': [
    { name: 'Caro-Kann - d5', moves: ['d7d5'], weight: 100 },
  ],

  // Caro-Kann: 1.e4 c6 2.d4 d5
  'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq -': [
    { name: 'Caro-Kann Advance', moves: ['e4e5'], weight: 30 },
    { name: 'Caro-Kann Nc3', moves: ['b1c3'], weight: 40 },
    { name: 'Caro-Kann Nd2', moves: ['b1d2'], weight: 20 },
    { name: 'Caro-Kann Exchange', moves: ['e4d5'], weight: 10 },
  ],

  // Caro-Kann: 1.e4 c6 2.d4 d5 3.Nc3
  'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR b KQkq -': [
    { name: 'Caro-Kann - dxe4', moves: ['d5e4'], weight: 90 },
    { name: 'Caro-Kann - g6', moves: ['g7g6'], weight: 10 },
  ],

  // Caro-Kann: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4
  'rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR b KQkq -': [
    { name: 'Caro-Kann Classical', moves: ['c8f5'], weight: 50 },
    { name: 'Caro-Kann Modern', moves: ['b8d7'], weight: 40 },
    { name: 'Caro-Kann - Nf6', moves: ['g8f6'], weight: 10 },
  ],

  // === 1.d4 LINES ===

  // After 1.d4 - Black's responses
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -': [
    { name: "Queen's Gambit territory", moves: ['d7d5'], weight: 40 },
    { name: 'Indian Defense territory', moves: ['g8f6'], weight: 45 },
    { name: 'Dutch Defense', moves: ['f7f5'], weight: 10 },
    { name: 'Benoni territory', moves: ['c7c5'], weight: 5 },
  ],

  // Queen's Gambit: 1.d4 d5
  'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': [
    { name: "Queen's Gambit", moves: ['c2c4'], weight: 80 },
    { name: 'London System', moves: ['c1f4'], weight: 10 },
    { name: "Colle System", moves: ['g1f3'], weight: 10 },
  ],

  // Queen's Gambit: 1.d4 d5 2.c4
  'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq -': [
    { name: "Queen's Gambit Declined", moves: ['e7e6'], weight: 45 },
    { name: "Queen's Gambit Accepted", moves: ['d5c4'], weight: 25 },
    { name: 'Slav Defense', moves: ['c7c6'], weight: 30 },
  ],

  // Queen's Gambit Declined: 1.d4 d5 2.c4 e6
  'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': [
    { name: 'QGD - Nc3', moves: ['b1c3'], weight: 60 },
    { name: 'QGD - Nf3', moves: ['g1f3'], weight: 40 },
  ],

  // QGD: 1.d4 d5 2.c4 e6 3.Nc3
  'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': [
    { name: 'QGD - Nf6', moves: ['g8f6'], weight: 80 },
    { name: 'QGD - c6', moves: ['c7c6'], weight: 20 },
  ],

  // QGD: 1.d4 d5 2.c4 e6 3.Nc3 Nf6
  'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq -': [
    { name: 'QGD - Bg5', moves: ['c1g5'], weight: 40 },
    { name: 'QGD - Nf3', moves: ['g1f3'], weight: 40 },
    { name: 'QGD - cxd5', moves: ['c4d5'], weight: 20 },
  ],

  // QGD: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5
  'rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq -': [
    { name: 'QGD - Be7', moves: ['f8e7'], weight: 70 },
    { name: 'QGD - Nbd7', moves: ['b8d7'], weight: 30 },
  ],

  // Slav Defense: 1.d4 d5 2.c4 c6
  'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': [
    { name: 'Slav - Nf3', moves: ['g1f3'], weight: 50 },
    { name: 'Slav - Nc3', moves: ['b1c3'], weight: 40 },
    { name: 'Slav Exchange', moves: ['c4d5'], weight: 10 },
  ],

  // Slav: 1.d4 d5 2.c4 c6 3.Nf3
  'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R b KQkq -': [
    { name: 'Slav - Nf6', moves: ['g8f6'], weight: 80 },
    { name: 'Slav - e6', moves: ['e7e6'], weight: 20 },
  ],

  // Slav: 1.d4 d5 2.c4 c6 3.Nf3 Nf6
  'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq -': [
    { name: 'Slav - Nc3', moves: ['b1c3'], weight: 70 },
    { name: 'Slav - e3', moves: ['e2e3'], weight: 30 },
  ],

  // Indian Defense: 1.d4 Nf6
  'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -': [
    { name: 'Indian - c4', moves: ['c2c4'], weight: 80 },
    { name: 'London System', moves: ['c1f4'], weight: 10 },
    { name: 'Trompowsky', moves: ['c1g5'], weight: 10 },
  ],

  // Indian: 1.d4 Nf6 2.c4
  'rnbqkb1r/pppppppp/5n2/8/2PP4/8/PP2PPPP/RNBQKBNR b KQkq -': [
    { name: "King's Indian", moves: ['g7g6'], weight: 30 },
    { name: 'Nimzo-Indian territory', moves: ['e7e6'], weight: 40 },
    { name: 'Grünfeld Defense', moves: ['g7g6'], weight: 15 },
    { name: "Queen's Indian", moves: ['b7b6'], weight: 15 },
  ],

  // King's Indian: 1.d4 Nf6 2.c4 g6
  'rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': [
    { name: "King's Indian - Nc3", moves: ['b1c3'], weight: 80 },
    { name: "King's Indian - Nf3", moves: ['g1f3'], weight: 20 },
  ],

  // King's Indian: 1.d4 Nf6 2.c4 g6 3.Nc3
  'rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': [
    { name: "King's Indian - Bg7", moves: ['f8g7'], weight: 100 },
  ],

  // King's Indian: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7
  'rnbqk2r/ppppppbp/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq -': [
    { name: "King's Indian - e4", moves: ['e2e4'], weight: 70 },
    { name: "King's Indian - Nf3", moves: ['g1f3'], weight: 20 },
    { name: "King's Indian - g3", moves: ['g2g3'], weight: 10 },
  ],

  // King's Indian Classical: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4
  'rnbqk2r/ppppppbp/5np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR b KQkq -': [
    { name: "King's Indian - d6", moves: ['d7d6'], weight: 90 },
    { name: "King's Indian - d5", moves: ['d7d5'], weight: 10 },
  ],

  // King's Indian: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6
  'rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR w KQkq -': [
    { name: "King's Indian - Nf3", moves: ['g1f3'], weight: 50 },
    { name: "King's Indian - Be2", moves: ['f1e2'], weight: 30 },
    { name: "King's Indian - f3", moves: ['f2f3'], weight: 20 },
  ],

  // King's Indian: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3
  'rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R b KQkq -': [
    { name: "King's Indian - O-O", moves: ['e8g8'], weight: 100 },
  ],

  // King's Indian: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O
  'rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R w KQ -': [
    { name: "King's Indian - Be2", moves: ['f1e2'], weight: 80 },
    { name: "King's Indian - h3", moves: ['h2h3'], weight: 20 },
  ],

  // Nimzo-Indian: 1.d4 Nf6 2.c4 e6
  'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq -': [
    { name: 'Nimzo-Indian - Nc3', moves: ['b1c3'], weight: 70 },
    { name: "Queen's Indian - Nf3", moves: ['g1f3'], weight: 30 },
  ],

  // Nimzo-Indian: 1.d4 Nf6 2.c4 e6 3.Nc3
  'rnbqkb1r/pppp1ppp/4pn2/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq -': [
    { name: 'Nimzo-Indian', moves: ['f8b4'], weight: 70 },
    { name: 'QGD territory', moves: ['d7d5'], weight: 30 },
  ],

  // Nimzo-Indian: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4
  'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq -': [
    { name: 'Nimzo-Indian - Qc2', moves: ['d1c2'], weight: 35 },
    { name: 'Nimzo-Indian - e3', moves: ['e2e3'], weight: 35 },
    { name: 'Nimzo-Indian - Bg5', moves: ['c1g5'], weight: 15 },
    { name: 'Nimzo-Indian - Nf3', moves: ['g1f3'], weight: 15 },
  ],

  // === ENGLISH OPENING (1.c4) ===

  // 1.c4 - Black's responses
  'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq -': [
    { name: 'English - e5', moves: ['e7e5'], weight: 30 },
    { name: 'English - c5', moves: ['c7c5'], weight: 25 },
    { name: 'English - Nf6', moves: ['g8f6'], weight: 30 },
    { name: 'English - e6', moves: ['e7e6'], weight: 15 },
  ],

  // English: 1.c4 e5
  'rnbqkbnr/pppp1ppp/8/4p3/2P5/8/PP1PPPPP/RNBQKBNR w KQkq -': [
    { name: 'English - Nc3', moves: ['b1c3'], weight: 60 },
    { name: 'English - g3', moves: ['g2g3'], weight: 40 },
  ],

  // English: 1.c4 e5 2.Nc3
  'rnbqkbnr/pppp1ppp/8/4p3/2P5/2N5/PP1PPPPP/R1BQKBNR b KQkq -': [
    { name: 'English - Nf6', moves: ['g8f6'], weight: 50 },
    { name: 'English - Nc6', moves: ['b8c6'], weight: 30 },
    { name: 'English - Bb4', moves: ['f8b4'], weight: 20 },
  ],

  // English: 1.c4 Nf6
  'rnbqkb1r/pppppppp/5n2/8/2P5/8/PP1PPPPP/RNBQKBNR w KQkq -': [
    { name: 'English - Nc3', moves: ['b1c3'], weight: 50 },
    { name: 'English - g3', moves: ['g2g3'], weight: 30 },
    { name: 'English - d4', moves: ['d2d4'], weight: 20 },
  ],

  // === RÉTI OPENING (1.Nf3) ===

  // 1.Nf3 - Black's responses
  'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq -': [
    { name: 'Réti - d5', moves: ['d7d5'], weight: 40 },
    { name: 'Réti - Nf6', moves: ['g8f6'], weight: 35 },
    { name: 'Réti - c5', moves: ['c7c5'], weight: 15 },
    { name: 'Réti - g6', moves: ['g7g6'], weight: 10 },
  ],

  // Réti: 1.Nf3 d5
  'rnbqkbnr/ppp1pppp/8/3p4/8/5N2/PPPPPPPP/RNBQKB1R w KQkq -': [
    { name: 'Réti - c4', moves: ['c2c4'], weight: 50 },
    { name: 'Réti - g3', moves: ['g2g3'], weight: 30 },
    { name: 'Réti - d4', moves: ['d2d4'], weight: 20 },
  ],

  // Réti: 1.Nf3 d5 2.c4
  'rnbqkbnr/ppp1pppp/8/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R b KQkq -': [
    { name: 'Réti - e6', moves: ['e7e6'], weight: 40 },
    { name: 'Réti - c6', moves: ['c7c6'], weight: 30 },
    { name: 'Réti - dxc4', moves: ['d5c4'], weight: 20 },
    { name: 'Réti - d4', moves: ['d5d4'], weight: 10 },
  ],

  // London System: 1.d4 d5 2.Bf4
  'rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -': [
    { name: 'London - Nf6', moves: ['g8f6'], weight: 50 },
    { name: 'London - c5', moves: ['c7c5'], weight: 30 },
    { name: 'London - e6', moves: ['e7e6'], weight: 20 },
  ],

  // London System: 1.d4 Nf6 2.Bf4
  'rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -': [
    { name: 'London - d5', moves: ['d7d5'], weight: 40 },
    { name: 'London - c5', moves: ['c7c5'], weight: 30 },
    { name: 'London - g6', moves: ['g7g6'], weight: 20 },
    { name: 'London - e6', moves: ['e7e6'], weight: 10 },
  ],
};

/**
 * Extracts the position key from a FEN string (excludes halfmove and fullmove clocks)
 * This matches positions regardless of move number
 */
export function getOpeningBookPositionKey(fen: string): string {
  const parts = fen.split(' ');
  // Return position + turn + castling + en passant (skip halfmove and fullmove counters)
  return parts.slice(0, 4).join(' ');
}

/**
 * Look up a move from the opening book based on the current position
 * @param fen The current board position in FEN notation
 * @param config Opening book configuration
 * @returns A UCI move string if found, null otherwise
 */
export function getOpeningBookMove(
  fen: string,
  config: OpeningBookConfig = DEFAULT_OPENING_BOOK_CONFIG
): { move: string; name: string } | null {
  if (!config.enabled) {
    return null;
  }

  // Check if we're within the move limit
  const parts = fen.split(' ');
  const fullmoveNumber = parseInt(parts[5] || '1', 10);

  // Validate the parsed number - return null if invalid
  if (isNaN(fullmoveNumber) || fullmoveNumber < 1) {
    return null;
  }

  // Each fullmove represents a move by both white and black
  // So move 6 means we're on the 6th move for one side
  if (fullmoveNumber > config.maxMoves) {
    return null;
  }

  const positionKey = getOpeningBookPositionKey(fen);
  const entries = OPENING_BOOK[positionKey];

  if (!entries || entries.length === 0) {
    return null;
  }

  // Select a move from the available entries
  let selectedEntry: OpeningBookEntry;

  if (config.useRandomSelection && entries.length > 1) {
    // Weighted random selection
    const totalWeight = entries.reduce((sum, e) => sum + (e.weight || 1), 0);
    let random = Math.random() * totalWeight;

    selectedEntry = entries[0];
    for (const entry of entries) {
      random -= entry.weight || 1;
      if (random <= 0) {
        selectedEntry = entry;
        break;
      }
    }
  } else {
    // Select the first (highest weighted) entry
    selectedEntry = entries[0];
  }

  // If multiple moves in the entry, pick one
  const move = selectedEntry.moves[Math.floor(Math.random() * selectedEntry.moves.length)];

  return {
    move,
    name: selectedEntry.name,
  };
}

/**
 * Check if the current position is in the opening book
 */
export function isPositionInOpeningBook(fen: string): boolean {
  const positionKey = getOpeningBookPositionKey(fen);
  return positionKey in OPENING_BOOK;
}

/**
 * Get all candidate moves for a position from the opening book
 */
export function getOpeningBookCandidates(fen: string): OpeningBookEntry[] | null {
  const positionKey = getOpeningBookPositionKey(fen);
  return OPENING_BOOK[positionKey] || null;
}

/**
 * Get the name of the current opening based on the position
 */
export function getOpeningName(fen: string): string | null {
  const positionKey = getOpeningBookPositionKey(fen);
  const entries = OPENING_BOOK[positionKey];

  if (!entries || entries.length === 0) {
    return null;
  }

  // Return the most likely opening name (highest weight)
  const sorted = [...entries].sort((a, b) => (b.weight || 1) - (a.weight || 1));
  return sorted[0].name;
}
