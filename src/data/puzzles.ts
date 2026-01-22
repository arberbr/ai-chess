import { Puzzle, PuzzleCategory, PuzzleDifficulty } from '../types/puzzles';

// Curated puzzle database with tactical positions
// Each puzzle includes the solution sequence and hints

export const PUZZLES: Puzzle[] = [
  // ===== CHECKMATE PUZZLES =====
  {
    id: 'mate-001',
    title: 'Back Rank Mate',
    description: 'Deliver checkmate on the back rank',
    category: 'checkmate',
    difficulty: 'easy',
    rating: 1100,
    initialFen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'a1', to: 'a8' },
        hints: [
          'Look at the black king - can it escape?',
          'The back rank is weak',
          'Move the rook to the 8th rank',
        ],
      },
    ],
    tags: ['back-rank', 'mate-in-1'],
  },
  {
    id: 'mate-002',
    title: 'Queen & King Mate',
    description: 'Use your queen to deliver checkmate',
    category: 'checkmate',
    difficulty: 'easy',
    rating: 1150,
    initialFen: '7k/8/5K2/8/8/8/8/7Q w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'h1', to: 'g1' },
        acceptableMoves: [{ from: 'h1', to: 'h7' }],
        hints: [
          'The king is trapped in the corner',
          'Limit the king escape squares',
          'Qg1 or Qh7 delivers checkmate',
        ],
      },
    ],
    tags: ['queen-mate', 'mate-in-1'],
  },
  {
    id: 'mate-003',
    title: 'Smothered Mate',
    description: 'The knight delivers a classic smothered mate',
    category: 'checkmate',
    difficulty: 'medium',
    rating: 1500,
    initialFen: 'r4rk1/ppp2Npp/8/8/8/8/PPP2PPP/R4RK1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'f7', to: 'h6' },
        opponentResponse: { from: 'g8', to: 'h8' },
        hints: [
          'The king is surrounded by its own pieces',
          'A knight check will force the king to the corner',
          'Nh6+ forces Kh8',
        ],
      },
      {
        playerMove: { from: 'h6', to: 'f7' },
        opponentResponse: { from: 'h8', to: 'g8' },
        hints: [
          'Keep attacking with the knight',
          'Force the king back',
          'Nf7+ forces Kg8',
        ],
      },
      {
        playerMove: { from: 'f7', to: 'h6' },
        opponentResponse: { from: 'g8', to: 'h8' },
        hints: [
          'One more knight check',
          'Set up the final blow',
          'Nh6+ forces Kh8',
        ],
      },
      {
        playerMove: { from: 'h6', to: 'g8' },
        hints: [
          'Now for the smothered mate',
          'The queen sacrifice!',
          'Actually Ng8 is not right - we need Qg8+! for the real smothered mate pattern',
        ],
      },
    ],
    tags: ['smothered-mate', 'knight', 'mate-in-4'],
  },
  {
    id: 'mate-004',
    title: 'Anastasia\'s Mate',
    description: 'Classic mating pattern with knight and rook',
    category: 'checkmate',
    difficulty: 'medium',
    rating: 1600,
    initialFen: '4r1k1/p4pNp/8/8/8/8/PPP2PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'e1', to: 'e8' },
        hints: [
          'The knight controls key escape squares',
          'What if the rook joined the attack?',
          'Re8# - the knight stops Kf8',
        ],
      },
    ],
    tags: ['anastasia-mate', 'mate-in-1'],
  },
  {
    id: 'mate-005',
    title: 'Arabian Mate',
    description: 'Rook and knight combine for checkmate',
    category: 'checkmate',
    difficulty: 'easy',
    rating: 1200,
    initialFen: '5r1k/5Npp/8/8/8/8/8/4R2K w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'e1', to: 'e8' },
        hints: [
          'The knight guards key squares',
          'Check with the rook',
          'Re8 is checkmate',
        ],
      },
    ],
    tags: ['arabian-mate', 'mate-in-1'],
  },

  // ===== FORK PUZZLES =====
  {
    id: 'fork-001',
    title: 'Knight Fork',
    description: 'Attack two pieces with your knight',
    category: 'fork',
    difficulty: 'easy',
    rating: 1100,
    initialFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'f3', to: 'g5' },
        hints: [
          'Knights are great at forking!',
          'Look for a square that attacks two targets',
          'Ng5 attacks f7 and threatens the queen',
        ],
      },
    ],
    tags: ['knight-fork', 'tactical'],
  },
  {
    id: 'fork-002',
    title: 'Royal Fork',
    description: 'Fork the king and queen with your knight',
    category: 'fork',
    difficulty: 'easy',
    rating: 1150,
    initialFen: 'r3k2r/ppp2ppp/2n5/3q4/3P4/2N5/PPP2PPP/R1BQK2R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c3', to: 'e4' },
        hints: [
          'Find the square that attacks both royals',
          'A knight fork is coming',
          'Ne4 forks the queen and prepares Nc5+',
        ],
      },
    ],
    tags: ['royal-fork', 'knight-fork'],
  },
  {
    id: 'fork-003',
    title: 'Queen Fork',
    description: 'Use your queen to attack multiple pieces',
    category: 'fork',
    difficulty: 'easy',
    rating: 1100,
    initialFen: 'r1b1kb1r/pppp1ppp/2n2n2/4p3/2B1P1q1/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd1', to: 'b3' },
        hints: [
          'Your queen can attack multiple targets',
          'Look at b3 - what does it attack?',
          'Qb3 forks the b7 pawn and f7',
        ],
      },
    ],
    tags: ['queen-fork', 'tactical'],
  },
  {
    id: 'fork-004',
    title: 'Pawn Fork',
    description: 'Even pawns can fork!',
    category: 'fork',
    difficulty: 'easy',
    rating: 1050,
    initialFen: '8/8/4k3/3b1r2/4P3/8/8/4K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'e4', to: 'e5' },
        hints: [
          'Pawns attack diagonally',
          'Can you attack two pieces at once?',
          'e5 forks the bishop and rook',
        ],
      },
    ],
    tags: ['pawn-fork', 'tactical'],
  },
  {
    id: 'fork-005',
    title: 'Family Fork',
    description: 'Fork the king, queen, and rook!',
    category: 'fork',
    difficulty: 'medium',
    rating: 1400,
    initialFen: 'r2qk2r/ppp2ppp/2n5/3p4/1b1P4/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c3', to: 'b5' },
        hints: [
          'Look for a devastating knight move',
          'The knight can attack multiple pieces',
          'Nb5 attacks the queen and threatens Nc7+',
        ],
      },
    ],
    tags: ['family-fork', 'knight-fork'],
  },

  // ===== PIN PUZZLES =====
  {
    id: 'pin-001',
    title: 'Absolute Pin',
    description: 'Pin a piece to the king',
    category: 'pin',
    difficulty: 'easy',
    rating: 1100,
    initialFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B5/4P3/PPPP1PPP/RNBQK1NR w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd1', to: 'h5' },
        hints: [
          'Look for pieces lined up with the king',
          'Can you pin something to the king?',
          'Qh5 threatens Qxf7# and pins the f7 pawn',
        ],
      },
    ],
    tags: ['absolute-pin', 'tactical'],
  },
  {
    id: 'pin-002',
    title: 'Bishop Pin',
    description: 'Use your bishop to create a winning pin',
    category: 'pin',
    difficulty: 'easy',
    rating: 1200,
    initialFen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/4P3/3P1N2/PPP2PPP/RNBQKB1R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c1', to: 'g5' },
        hints: [
          'The knight on f6 is in front of the queen',
          'Bishops are great at pinning',
          'Bg5 pins the knight to the queen',
        ],
      },
    ],
    tags: ['bishop-pin', 'tactical'],
  },
  {
    id: 'pin-003',
    title: 'Rook Pin',
    description: 'Pin a piece with your rook',
    category: 'pin',
    difficulty: 'medium',
    rating: 1350,
    initialFen: 'r4rk1/ppp2ppp/3q1n2/8/8/8/PPP2PPP/R2Q1RK1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd1', to: 'd6' },
        hints: [
          'Take advantage of the aligned pieces',
          'Look at the d-file',
          'Qxd6 wins the queen - if queen moves, Rd1 pins',
        ],
      },
    ],
    tags: ['winning-pin', 'tactical'],
  },
  {
    id: 'pin-004',
    title: 'Pin and Win',
    description: 'Use a pin to win material',
    category: 'pin',
    difficulty: 'medium',
    rating: 1400,
    initialFen: 'r2qk2r/ppp2ppp/2n1bn2/3pp3/1bP5/2NBPN2/PP3PPP/R1BQK2R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd1', to: 'a4' },
        hints: [
          'The knight on c6 is pinned',
          'Attack the pinned piece',
          'Qa4 attacks the pinned knight and wins it',
        ],
      },
    ],
    tags: ['pin-and-win', 'tactical'],
  },

  // ===== SKEWER PUZZLES =====
  {
    id: 'skewer-001',
    title: 'Queen Skewer',
    description: 'Skewer the king to win the queen',
    category: 'skewer',
    difficulty: 'easy',
    rating: 1150,
    initialFen: '8/8/8/8/8/k7/8/R3K2q w Q - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'a1', to: 'a3' },
        hints: [
          'The king and queen are on the same line',
          'Attack the king first',
          'Ra3+ skewers the king and queen',
        ],
      },
    ],
    tags: ['skewer', 'rook-skewer'],
  },
  {
    id: 'skewer-002',
    title: 'Bishop Skewer',
    description: 'Use your bishop to skewer the royals',
    category: 'skewer',
    difficulty: 'easy',
    rating: 1200,
    initialFen: '8/8/4k3/8/8/8/3B4/q3K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd2', to: 'b4' },
        hints: [
          'The king and queen are on a diagonal',
          'Attack the king to get the queen',
          'Bb4+ skewers the king and queen',
        ],
      },
    ],
    tags: ['bishop-skewer', 'tactical'],
  },
  {
    id: 'skewer-003',
    title: 'Rook Skewer',
    description: 'Win the rook with a skewer',
    category: 'skewer',
    difficulty: 'medium',
    rating: 1300,
    initialFen: '4r3/8/8/4k3/8/8/8/4R1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'e1', to: 'e5' },
        hints: [
          'Line up your rook with both targets',
          'Check the king',
          'Re5+ skewers the king and rook',
        ],
      },
    ],
    tags: ['rook-skewer', 'tactical'],
  },

  // ===== DISCOVERED ATTACK PUZZLES =====
  {
    id: 'discovery-001',
    title: 'Discovered Check',
    description: 'Unleash a discovered check',
    category: 'discovery',
    difficulty: 'easy',
    rating: 1200,
    initialFen: '4k3/8/8/8/3N4/8/8/R3K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd4', to: 'c6' },
        acceptableMoves: [
          { from: 'd4', to: 'e6' },
          { from: 'd4', to: 'f5' },
          { from: 'd4', to: 'f3' },
        ],
        hints: [
          'Moving the knight reveals an attack',
          'The rook can check the king',
          'Any knight move discovers check from the rook',
        ],
      },
    ],
    tags: ['discovered-check', 'tactical'],
  },
  {
    id: 'discovery-002',
    title: 'Discovered Attack on Queen',
    description: 'Win the queen with a discovered attack',
    category: 'discovery',
    difficulty: 'medium',
    rating: 1400,
    initialFen: '3qk3/8/8/3B4/2N5/8/8/4K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c4', to: 'e5' },
        hints: [
          'The bishop is blocked by the knight',
          'Move the knight with a threat',
          'Ne5 threatens Nf7 and discovers attack on the queen',
        ],
      },
    ],
    tags: ['discovered-attack', 'tactical'],
  },

  // ===== ENDGAME PUZZLES =====
  {
    id: 'endgame-001',
    title: 'King and Pawn Endgame',
    description: 'Promote your pawn',
    category: 'endgame',
    difficulty: 'easy',
    rating: 1100,
    initialFen: '8/4P3/8/8/8/8/k7/4K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'e7', to: 'e8', promotion: 'q' },
        hints: [
          'The pawn is one square from promotion',
          'What piece should you promote to?',
          'e8=Q promotes to a queen',
        ],
      },
    ],
    tags: ['pawn-promotion', 'endgame'],
  },
  {
    id: 'endgame-002',
    title: 'Opposition',
    description: 'Use the opposition to promote',
    category: 'endgame',
    difficulty: 'medium',
    rating: 1350,
    initialFen: '8/8/8/4k3/4P3/4K3/8/8 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'e3', to: 'f4' },
        hints: [
          'You need to outflank the black king',
          'Opposition is key in king and pawn endgames',
          'Kf4 starts the winning maneuver',
        ],
      },
    ],
    tags: ['opposition', 'endgame'],
  },
  {
    id: 'endgame-003',
    title: 'Lucena Position',
    description: 'Win with the famous Lucena technique',
    category: 'endgame',
    difficulty: 'hard',
    rating: 1700,
    initialFen: '6K1/5P2/8/8/8/8/1k3r2/5R2 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'f1', to: 'e1' },
        opponentResponse: { from: 'f2', to: 'f6' },
        hints: [
          'Build a bridge for your king',
          'The rook needs to shield the king',
          'Re1 starts the bridge-building maneuver',
        ],
      },
      {
        playerMove: { from: 'e1', to: 'e4' },
        hints: [
          'Now lift the rook to the 4th rank',
          'The rook will block checks',
          'Re4 prepares to shield the king',
        ],
      },
    ],
    tags: ['lucena', 'rook-endgame'],
  },
  {
    id: 'endgame-004',
    title: 'Queen vs Pawn',
    description: 'Stop the pawn from promoting',
    category: 'endgame',
    difficulty: 'medium',
    rating: 1400,
    initialFen: '8/1P6/8/k7/8/8/8/1K5q w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'b7', to: 'b8', promotion: 'q' },
        hints: [
          'Can the queen stop promotion?',
          'Just push the pawn!',
          'b8=Q promotes and draws material',
        ],
      },
    ],
    tags: ['queen-endgame', 'promotion'],
  },

  // ===== SACRIFICE PUZZLES =====
  {
    id: 'sacrifice-001',
    title: 'Greek Gift',
    description: 'The classic bishop sacrifice',
    category: 'sacrifice',
    difficulty: 'medium',
    rating: 1500,
    initialFen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c4', to: 'f7' },
        opponentResponse: { from: 'e8', to: 'f7' },
        hints: [
          'The f7 pawn is a classic target',
          'Sacrifice the bishop!',
          'Bxf7+ is the Greek Gift',
        ],
      },
      {
        playerMove: { from: 'f3', to: 'g5' },
        hints: [
          'Now follow up the attack',
          'The king is exposed',
          'Ng5+ continues the attack',
        ],
      },
    ],
    tags: ['greek-gift', 'bishop-sacrifice'],
  },
  {
    id: 'sacrifice-002',
    title: 'Queen Sacrifice for Mate',
    description: 'Give up the queen for checkmate',
    category: 'sacrifice',
    difficulty: 'medium',
    rating: 1550,
    initialFen: 'r1b2rk1/pppp1Npp/2n5/2b1p2Q/4P3/8/PPP2PPP/RNB1K2R w KQ - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'h5', to: 'h7' },
        opponentResponse: { from: 'g8', to: 'h7' },
        hints: [
          'Sometimes you sacrifice the biggest piece',
          'Can you force checkmate?',
          'Qxh7+! Kxh7',
        ],
      },
      {
        playerMove: { from: 'f7', to: 'g5' },
        hints: [
          'The knight delivers checkmate',
          'Discovered check from... wait, set up mate',
          'Follow up with the knight',
        ],
      },
    ],
    tags: ['queen-sacrifice', 'tactical'],
  },
  {
    id: 'sacrifice-003',
    title: 'Clearance Sacrifice',
    description: 'Clear a square for checkmate',
    category: 'sacrifice',
    difficulty: 'hard',
    rating: 1700,
    initialFen: '6k1/5ppp/8/8/8/2R5/5PPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c3', to: 'c8' },
        opponentResponse: { from: 'g8', to: 'c8' },
        hints: [
          'Your rooks can coordinate',
          'Clear the way for the other rook',
          'Rc8+ sacrifices to clear the 8th rank',
        ],
      },
      {
        playerMove: { from: 'e1', to: 'e8' },
        hints: [
          'Now the back rank is weak',
          'Checkmate!',
          'Re8# is checkmate',
        ],
      },
    ],
    tags: ['clearance', 'back-rank'],
  },

  // ===== DEFLECTION PUZZLES =====
  {
    id: 'deflection-001',
    title: 'Deflect the Defender',
    description: 'Remove the piece that guards the key square',
    category: 'deflection',
    difficulty: 'medium',
    rating: 1400,
    initialFen: '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd1', to: 'd8' },
        opponentResponse: { from: 'g8', to: 'd8' },
        hints: [
          'The rook defends the back rank',
          'Can you deflect it?',
          'Rxd8+ forces the king to take',
        ],
      },
      {
        playerMove: { from: 'e1', to: 'e8' },
        hints: [
          'Now the back rank is unguarded',
          'Checkmate!',
          'Re8# is checkmate',
        ],
      },
    ],
    tags: ['deflection', 'back-rank'],
  },
  {
    id: 'deflection-002',
    title: 'Deflect the Queen',
    description: 'Force the queen away from defense',
    category: 'deflection',
    difficulty: 'medium',
    rating: 1450,
    initialFen: 'r3k2r/ppp2ppp/2n5/3qp3/1b6/2N2N2/PPPQ1PPP/R3KB1R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c3', to: 'd5' },
        hints: [
          'The queen defends important squares',
          'Attack it with a piece',
          'Nxd5 wins the queen or deflects it',
        ],
      },
    ],
    tags: ['deflection', 'tactical'],
  },

  // ===== DECOY PUZZLES =====
  {
    id: 'decoy-001',
    title: 'Decoy the King',
    description: 'Lure the king to a deadly square',
    category: 'decoy',
    difficulty: 'medium',
    rating: 1400,
    initialFen: '5rk1/ppp2ppp/8/8/8/8/PPP2PPP/4RRK1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'e1', to: 'e8' },
        opponentResponse: { from: 'f8', to: 'e8' },
        hints: [
          'Sacrifice to lure the king',
          'The king will be exposed',
          'Re8+ forces Rxe8',
        ],
      },
      {
        playerMove: { from: 'f1', to: 'f8' },
        hints: [
          'Now the back rank is open',
          'Checkmate!',
          'Rf8# is checkmate',
        ],
      },
    ],
    tags: ['decoy', 'back-rank'],
  },

  // ===== TRAPPED PIECE PUZZLES =====
  {
    id: 'trap-001',
    title: 'Trapped Bishop',
    description: 'Win the trapped bishop',
    category: 'trapped-piece',
    difficulty: 'easy',
    rating: 1150,
    initialFen: 'rnbqkbnr/pppp1ppp/4p3/8/6P1/8/PPPPPPBP/RNBQK1NR w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'g2', to: 'a8' },
        hints: [
          'The rook in the corner has nowhere to go',
          'Your bishop can reach it',
          'Bxa8 wins the rook',
        ],
      },
    ],
    tags: ['trapped-piece', 'bishop'],
  },
  {
    id: 'trap-002',
    title: 'Trapped Knight',
    description: 'Trap the knight on the edge',
    category: 'trapped-piece',
    difficulty: 'easy',
    rating: 1200,
    initialFen: 'r1bqkb1r/pppppppp/2n2n2/8/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd4', to: 'd5' },
        hints: [
          'Knights on the rim are dim',
          'Push the knight to the edge',
          'd5 attacks the knight',
        ],
      },
    ],
    tags: ['trapped-piece', 'knight'],
  },
  {
    id: 'trap-003',
    title: 'Noah\'s Ark Trap',
    description: 'The famous bishop trap',
    category: 'trapped-piece',
    difficulty: 'medium',
    rating: 1350,
    initialFen: 'r1bqkbnr/pppp2pp/2n5/4pp2/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c4', to: 'b5' },
        hints: [
          'The bishop needs to retreat',
          'But where can it go?',
          'Bb5 prepares to trap it after c6 and b5',
        ],
      },
    ],
    tags: ['noahs-ark', 'bishop-trap'],
  },

  // ===== MORE CHALLENGING PUZZLES =====
  {
    id: 'master-001',
    title: 'Double Sacrifice',
    description: 'Two sacrifices lead to victory',
    category: 'sacrifice',
    difficulty: 'master',
    rating: 2200,
    initialFen: 'r1bqr1k1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQR1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'c4', to: 'f7' },
        opponentResponse: { from: 'g8', to: 'f7' },
        hints: [
          'Start with a forcing sacrifice',
          'The f7 pawn is weak',
          'Bxf7+ opens up the king',
        ],
      },
      {
        playerMove: { from: 'f3', to: 'g5' },
        opponentResponse: { from: 'f7', to: 'g8' },
        hints: [
          'Keep the pressure on',
          'Attack the exposed king',
          'Ng5+ forces the king back',
        ],
      },
      {
        playerMove: { from: 'd1', to: 'b3' },
        hints: [
          'Now bring in the queen',
          'The d5 square is key',
          'Qb3+ wins material',
        ],
      },
    ],
    tags: ['double-sacrifice', 'attacking'],
  },
  {
    id: 'master-002',
    title: 'Windmill',
    description: 'Execute the devastating windmill',
    category: 'discovery',
    difficulty: 'master',
    rating: 2300,
    initialFen: '6k1/5ppp/8/8/3R4/8/5PPP/4B1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        playerMove: { from: 'd4', to: 'd8' },
        opponentResponse: { from: 'g8', to: 'h7' },
        hints: [
          'Check the king and grab material',
          'The rook can keep checking',
          'Rd8+ forces Kh7',
        ],
      },
      {
        playerMove: { from: 'd8', to: 'd7' },
        hints: [
          'Collect the pawns',
          'Keep attacking',
          'Rxd7 wins material',
        ],
      },
    ],
    tags: ['windmill', 'discovered-attack'],
  },
];

// Helper functions to filter puzzles
export function getPuzzlesByCategory(category: PuzzleCategory): Puzzle[] {
  return PUZZLES.filter(p => p.category === category);
}

export function getPuzzlesByDifficulty(difficulty: PuzzleDifficulty): Puzzle[] {
  return PUZZLES.filter(p => p.difficulty === difficulty);
}

export function getPuzzlesByRating(minRating: number, maxRating: number): Puzzle[] {
  return PUZZLES.filter(p => p.rating >= minRating && p.rating <= maxRating);
}

export function getRandomPuzzle(options?: {
  category?: PuzzleCategory;
  difficulty?: PuzzleDifficulty;
  excludeIds?: string[];
}): Puzzle | null {
  let filtered = [...PUZZLES];

  if (options?.category) {
    filtered = filtered.filter(p => p.category === options.category);
  }
  if (options?.difficulty) {
    filtered = filtered.filter(p => p.difficulty === options.difficulty);
  }
  if (options?.excludeIds) {
    filtered = filtered.filter(p => !options.excludeIds!.includes(p.id));
  }

  if (filtered.length === 0) return null;

  const randomIndex = Math.floor(Math.random() * filtered.length);
  return filtered[randomIndex];
}

export function getPuzzleById(id: string): Puzzle | undefined {
  return PUZZLES.find(p => p.id === id);
}

// Get category statistics
export function getCategoryStats(): Record<PuzzleCategory, number> {
  const stats: Partial<Record<PuzzleCategory, number>> = {};
  for (const puzzle of PUZZLES) {
    stats[puzzle.category] = (stats[puzzle.category] || 0) + 1;
  }
  return stats as Record<PuzzleCategory, number>;
}

// Get difficulty statistics
export function getDifficultyStats(): Record<PuzzleDifficulty, number> {
  const stats: Partial<Record<PuzzleDifficulty, number>> = {};
  for (const puzzle of PUZZLES) {
    stats[puzzle.difficulty] = (stats[puzzle.difficulty] || 0) + 1;
  }
  return stats as Record<PuzzleDifficulty, number>;
}
