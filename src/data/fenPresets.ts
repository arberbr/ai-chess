export interface FenPreset {
  id: string;
  name: string;
  description: string;
  category: FenPresetCategory;
  fen: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

export type FenPresetCategory =
  | 'endgames'
  | 'tactics'
  | 'openings'
  | 'famous'
  | 'practice';

export const FEN_PRESET_CATEGORIES: { id: FenPresetCategory; name: string; description: string }[] = [
  { id: 'endgames', name: 'Endgames', description: 'Classic endgame positions to master' },
  { id: 'tactics', name: 'Tactics', description: 'Positions with tactical opportunities' },
  { id: 'openings', name: 'Openings', description: 'Common opening positions to study' },
  { id: 'famous', name: 'Famous Games', description: 'Positions from legendary games' },
  { id: 'practice', name: 'Practice', description: 'General practice positions' },
];

export const FEN_PRESETS: FenPreset[] = [
  // Endgames
  {
    id: 'king-pawn-endgame',
    name: 'King & Pawn vs King',
    description: 'Learn the basics of pawn promotion',
    category: 'endgames',
    fen: '8/8/8/4k3/8/8/4PK2/8 w - - 0 1',
    difficulty: 'beginner',
  },
  {
    id: 'queen-vs-king',
    name: 'Queen vs King',
    description: 'Practice checkmating with a queen',
    category: 'endgames',
    fen: '8/8/8/4k3/8/8/8/4QK2 w - - 0 1',
    difficulty: 'beginner',
  },
  {
    id: 'rook-vs-king',
    name: 'Rook vs King',
    description: 'Practice the rook checkmate pattern',
    category: 'endgames',
    fen: '8/8/8/4k3/8/8/8/4RK2 w - - 0 1',
    difficulty: 'beginner',
  },
  {
    id: 'two-bishops-mate',
    name: 'Two Bishops vs King',
    description: 'Master the bishop pair checkmate',
    category: 'endgames',
    fen: '8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1',
    difficulty: 'intermediate',
  },
  {
    id: 'lucena-position',
    name: 'Lucena Position',
    description: 'The most important rook endgame position',
    category: 'endgames',
    fen: '1K1k4/1P6/8/8/8/8/r7/5R2 w - - 0 1',
    difficulty: 'intermediate',
  },
  {
    id: 'philidor-position',
    name: 'Philidor Position',
    description: 'Key defensive technique in rook endgames',
    category: 'endgames',
    fen: '8/8/8/4k3/4p3/8/4R3/4K3 w - - 0 1',
    difficulty: 'intermediate',
  },
  {
    id: 'bishop-knight-mate',
    name: 'Bishop & Knight vs King',
    description: 'The most difficult basic checkmate',
    category: 'endgames',
    fen: '8/8/8/4k3/8/8/8/4KBN1 w - - 0 1',
    difficulty: 'advanced',
  },
  {
    id: 'queen-vs-rook',
    name: 'Queen vs Rook',
    description: 'Win the queen against rook endgame',
    category: 'endgames',
    fen: '8/8/8/4k3/8/8/8/r3QK2 w - - 0 1',
    difficulty: 'advanced',
  },

  // Tactics
  {
    id: 'back-rank-mate',
    name: 'Back Rank Mate',
    description: 'Classic back rank checkmate threat',
    category: 'tactics',
    fen: '6k1/5ppp/8/8/8/8/8/R3K3 w Q - 0 1',
    difficulty: 'beginner',
  },
  {
    id: 'pin-tactic',
    name: 'Pin Practice',
    description: 'Exploit a pinned piece',
    category: 'tactics',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
    difficulty: 'beginner',
  },
  {
    id: 'fork-knight',
    name: 'Knight Fork',
    description: 'Execute a classic knight fork',
    category: 'tactics',
    fen: 'r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
    difficulty: 'beginner',
  },
  {
    id: 'discovered-attack',
    name: 'Discovered Attack',
    description: 'Unleash a powerful discovered attack',
    category: 'tactics',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
    difficulty: 'intermediate',
  },
  {
    id: 'double-attack',
    name: 'Double Attack',
    description: 'Attack two pieces simultaneously',
    category: 'tactics',
    fen: 'r2qkb1r/ppp2ppp/2np1n2/4p3/2B1P1b1/3P1N2/PPP2PPP/RNBQ1RK1 w kq - 0 6',
    difficulty: 'intermediate',
  },
  {
    id: 'smothered-mate',
    name: 'Smothered Mate',
    description: 'Execute the beautiful smothered mate',
    category: 'tactics',
    fen: 'r1b1kb1r/pppp1ppp/5n2/8/3nq3/5N2/PPPQBPPP/RNB1K2R w KQkq - 0 8',
    difficulty: 'advanced',
  },

  // Openings
  {
    id: 'italian-game',
    name: 'Italian Game',
    description: 'Classic 1.e4 e5 2.Nf3 Nc6 3.Bc4 position',
    category: 'openings',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    difficulty: 'beginner',
  },
  {
    id: 'sicilian-open',
    name: 'Open Sicilian',
    description: 'Main line Sicilian after 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4',
    category: 'openings',
    fen: 'rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4',
    difficulty: 'intermediate',
  },
  {
    id: 'queens-gambit',
    name: "Queen's Gambit",
    description: 'Classical 1.d4 d5 2.c4 position',
    category: 'openings',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2',
    difficulty: 'beginner',
  },
  {
    id: 'ruy-lopez',
    name: 'Ruy Lopez',
    description: 'The Spanish Game main position',
    category: 'openings',
    fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    difficulty: 'intermediate',
  },
  {
    id: 'kings-indian',
    name: "King's Indian Defense",
    description: 'Classic KID setup',
    category: 'openings',
    fen: 'rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R b KQkq - 0 5',
    difficulty: 'intermediate',
  },
  {
    id: 'french-defense',
    name: 'French Defense',
    description: 'Main line French after 1.e4 e6 2.d4 d5',
    category: 'openings',
    fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
    difficulty: 'beginner',
  },
  {
    id: 'caro-kann',
    name: 'Caro-Kann Defense',
    description: 'Solid 1.e4 c6 defense',
    category: 'openings',
    fen: 'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    difficulty: 'beginner',
  },

  // Famous Games
  {
    id: 'opera-game',
    name: 'Opera Game Position',
    description: "Morphy's famous game - the decisive moment",
    category: 'famous',
    fen: 'rn2kb1r/p3qppp/2p2n2/1B2p1B1/4P3/1QN5/PPP2PPP/R3K2R w KQkq - 1 10',
    difficulty: 'intermediate',
  },
  {
    id: 'immortal-game',
    name: 'Immortal Game Position',
    description: "Anderssen's spectacular sacrifices",
    category: 'famous',
    fen: 'r1b2k1r/pppp1ppp/8/4n3/1b2N3/2n5/P4PPP/R1B1KB1R w KQ - 0 13',
    difficulty: 'advanced',
  },
  {
    id: 'evergreen-game',
    name: 'Evergreen Game Position',
    description: "Another Anderssen masterpiece",
    category: 'famous',
    fen: 'r1bk3r/ppp2ppp/4b3/1B1np3/Q3P3/2q2N2/PP3PPP/RN2K2R w KQ - 0 12',
    difficulty: 'advanced',
  },
  {
    id: 'kasparov-topalov',
    name: 'Kasparov vs Topalov (1999)',
    description: 'Position before the famous Rxd4!! sacrifice',
    category: 'famous',
    fen: 'rn1qr1k1/1p2bppp/p3p3/3pP3/P2P1B2/2RB1N2/1P3PPP/3QR1K1 w - - 0 17',
    difficulty: 'expert',
  },

  // Practice Positions
  {
    id: 'empty-board',
    name: 'Just Kings',
    description: 'Practice basic king movement',
    category: 'practice',
    fen: '8/8/8/4k3/8/8/8/4K3 w - - 0 1',
    difficulty: 'beginner',
  },
  {
    id: 'balanced-middlegame',
    name: 'Balanced Middlegame',
    description: 'Equal position for strategic practice',
    category: 'practice',
    fen: 'r1bqkb1r/ppp2ppp/2n2n2/3pp3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',
    difficulty: 'intermediate',
  },
  {
    id: 'attacking-position',
    name: 'Attacking Position',
    description: 'Practice aggressive play with White',
    category: 'practice',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 5',
    difficulty: 'intermediate',
  },
  {
    id: 'defensive-position',
    name: 'Defensive Position',
    description: 'Practice solid defense with Black',
    category: 'practice',
    fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/2PP4/2NBPN2/PP3PPP/R1BQ1RK1 b - - 0 8',
    difficulty: 'intermediate',
  },
  {
    id: 'complex-middlegame',
    name: 'Complex Middlegame',
    description: 'Rich position with many possibilities',
    category: 'practice',
    fen: 'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2NBPN2/PPQB1PPP/R3K2R w KQ - 0 10',
    difficulty: 'advanced',
  },
];

/**
 * Get presets by category
 */
export function getPresetsByCategory(category: FenPresetCategory): FenPreset[] {
  return FEN_PRESETS.filter(preset => preset.category === category);
}

/**
 * Get a preset by ID
 */
export function getPresetById(id: string): FenPreset | undefined {
  return FEN_PRESETS.find(preset => preset.id === id);
}

/**
 * Search presets by name or description
 */
export function searchPresets(query: string): FenPreset[] {
  const lowerQuery = query.toLowerCase();
  return FEN_PRESETS.filter(
    preset =>
      preset.name.toLowerCase().includes(lowerQuery) ||
      preset.description.toLowerCase().includes(lowerQuery)
  );
}
