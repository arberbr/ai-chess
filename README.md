# AI Chess Platform

A feature-rich AI-powered chess platform built with React, TypeScript, and Vite. Play against AI opponents, watch AI vs AI matches, learn with interactive lessons, solve puzzles, track your progress with achievements and ELO ratings.

## Features

### Game Modes
- **Human vs AI**: Play as White or Black against AI opponents
- **AI vs AI**: Watch AI models compete with spectator controls (pause, step-by-step, speed adjustment)

### AI Engines
- **OpenRouter LLM**: Multiple AI models including Llama 3.2, Gemini 2.0 Flash, DeepSeek, Qwen 2.5
- **Stockfish WASM**: Browser-based chess engine with 5 difficulty levels (ELO 800-3200+)

### AI Personalities
5 play styles that affect AI behavior:
- **Balanced**: Adaptive play
- **Aggressive**: Attacking focus
- **Defensive**: Safety-first approach
- **Positional**: Long-term strategic advantages
- **Tactical**: Combinations and complications

### Educational Features
- **Interactive Lessons**: 4 categories covering piece movement, special rules, check/checkmate, and basic tactics
- **Puzzle Mode**: 10 puzzle types (checkmate, fork, pin, skewer, discovery, etc.) with 4 difficulty levels
- **Progressive Hints**: Multi-level hint system for both lessons and puzzles

### Achievement System
- 40+ achievements across 6 categories (Victory, Games Played, Skill, Challenge, Streak, Special)
- 4 tiers: Bronze, Silver, Gold, Platinum
- Progress tracking and point scoring

### Rating & Statistics
- **ELO Rating System**: Track your skill progression with standard ELO calculation
- **Comprehensive Statistics**: Win rates, performance by color/difficulty, opening stats, streaks
- **Game History**: Review completed games with replay functionality

### Time Controls
- Unlimited, Blitz (5+0), Rapid (10+5), Classical (30+10)
- Chess clock with visual warnings

### Analysis Features
- **Hint System**: Up to 3 Stockfish-powered hints per game
- **Position Evaluation**: Real-time analysis with evaluation bar
- **Move Commentary**: AI-generated move explanations
- **Board Annotations**: Draw arrows and highlight squares

### Customization
- **6 Board Themes**: Classic, Tournament, Ocean, Wood, Midnight, Coral
- **3 Piece Sets**: Classical, Modern, Minimalist
- **Display Options**: Coordinates, animations, sound effects

### Game Management
- Save and resume in-progress games
- Export games as PGN
- Import positions via FEN
- Custom position editor

## Tech Stack

- **React 19** - UI Framework
- **TypeScript 5.9** - Type-safe JavaScript
- **Vite 7** - Build tool and dev server
- **Tailwind CSS 4** - Utility-first CSS framework
- **shadcn/ui** - UI component library
- **chess.js** - Chess logic and validation
- **stockfish.js** - Browser-based chess engine (WASM)
- **OpenRouter API** - LLM model access
- **Playwright** - E2E testing

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenRouter API key (get one at https://openrouter.ai/keys) - required for LLM-based AI

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-chess
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open http://localhost:5173 in your browser

### Using the App

1. Enter your OpenRouter API key on the setup screen (or use Stockfish engine which requires no API key)
2. Choose a game mode:
   - **Human vs AI**: Play as White or Black against the AI
   - **AI vs AI**: Watch two AI models play against each other
3. Configure AI settings (engine, difficulty, personality)
4. Optionally set time controls
5. Click "Start Game" to begin!

## AI Difficulty Levels

### OpenRouter LLM Models
| Level | Model | Description |
|-------|-------|-------------|
| Beginner | Llama 3.2 3B | Makes mistakes, basic play |
| Intermediate | Llama 3.1 8B | Solid fundamentals |
| Advanced | Gemini 2.0 Flash | Strong tactics |
| Expert | DeepSeek Chat | Optimal play |

### Stockfish Engine
| Level | Depth | ELO Range |
|-------|-------|-----------|
| Beginner | 1 | ~800 |
| Easy | 5 | ~1200 |
| Medium | 10 | ~1800 |
| Hard | 15 | ~2400 |
| Maximum | 20 | ~3200+ |

## Available Scripts

```bash
npm run dev      # Start development server at localhost:5173
npm run build    # TypeScript compile + Vite production build
npm run preview  # Preview production build locally

# Testing
npx playwright test                    # Run all E2E tests
npx playwright test tests/example.spec.ts  # Run specific test file
npx playwright test --headed           # Run with browser visible
```

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui base components
│   ├── ChessBoard.tsx   # Main board component
│   ├── Game.tsx         # Game view orchestration
│   ├── GameSetup.tsx    # Game configuration
│   ├── LessonPlayer.tsx # Interactive lessons
│   ├── PuzzleMode.tsx   # Puzzle solving interface
│   └── ...              # Other feature components
├── hooks/
│   ├── useChessGame.ts  # Core game logic
│   ├── useAchievements.ts
│   ├── usePuzzleMode.ts
│   ├── useChessClock.ts
│   ├── useHints.ts
│   └── ...              # Other feature hooks
├── types/
│   ├── chess.ts         # Core game types
│   ├── achievements.ts
│   ├── puzzles.ts
│   └── lessons.ts
├── utils/
│   ├── openrouter.ts    # OpenRouter API integration
│   ├── stockfish.ts     # Stockfish engine wrapper
│   ├── eloRating.ts     # ELO calculation
│   ├── playerStats.ts   # Statistics tracking
│   └── ...              # Other utilities
├── data/
│   ├── achievements.ts  # Achievement definitions
│   ├── puzzles.ts       # Puzzle collection
│   ├── lessons.ts       # Lesson content
│   └── themes.ts        # Board themes
├── App.tsx              # Main app with state machine
├── main.tsx
└── index.css
```

## Architecture

- **State Machine Pattern**: App navigation controlled by discriminated union `AppState`
- **Custom Hooks**: Feature logic isolated in dedicated hooks
- **Path Alias**: `@/` maps to `src/` for clean imports
- **Web Workers**: Stockfish runs in isolated worker for performance
- **localStorage**: All persistence (games, stats, settings) via localStorage utilities

## License

ISC
