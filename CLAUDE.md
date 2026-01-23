# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

```bash
npm run dev      # Start Vite dev server at localhost:5173
npm run build    # TypeScript compile + Vite build
npm run preview  # Preview production build

# Playwright E2E tests
npx playwright test                    # Run all tests
npx playwright test tests/board-editor-verification.spec.ts  # Single test file
npx playwright test --headed           # Run with browser visible
```

## Architecture Overview

### Application State Flow
The app uses a state machine pattern in `App.tsx` with `AppState` discriminated union controlling which view renders. Navigation between views (setup, game, lessons, puzzles, history, etc.) is handled via callbacks passed down from App.

### Chess Engine Integration
Two chess engines are available:
- **OpenRouter LLM**: Uses `src/utils/openrouter.ts` to call various LLM models via OpenRouter API. Difficulty levels map to different models and temperature settings.
- **Stockfish WASM**: Uses `src/utils/stockfish.ts` with stockfish.js running in a Web Worker. Singleton pattern via `getStockfishEngine()`.

### Core Game Hook
`src/hooks/useChessGame.ts` is the central game logic hook. It:
- Wraps chess.js for move validation and game state
- Handles both human and AI moves with animation support
- Manages spectator controls for AI vs AI mode
- Supports opening book moves from `src/utils/openingBook.ts`

### Persistence Layer
All persistence uses localStorage with dedicated utilities:
- `src/utils/savedGames.ts` - In-progress game saves
- `src/utils/completedGames.ts` - Game history
- `src/utils/savedPositions.ts` - Custom FEN positions (max 50)
- `src/utils/playerStats.ts` - Statistics tracking

### Key Patterns
- **Path alias**: Use `@/` for `src/` imports (configured in tsconfig.json and vite.config.ts)
- **Hooks for feature logic**: Each major feature has its own hook (useChessGame, useAchievements, usePuzzleMode, etc.)
- **Type definitions**: Core types in `src/types/chess.ts`, feature-specific types in `src/types/*.ts`
- **UI components**: shadcn/ui components in `src/components/ui/`, feature components directly in `src/components/`

### AI Personality System
Personality modes (aggressive, defensive, positional, tactical, balanced) modify AI behavior through:
- Prompt instructions in `src/utils/personality.ts`
- Temperature modifiers applied to LLM calls
- Personalities are passed through useChessGame to OpenRouter, not stored in game state

### Testing
Playwright tests in `tests/` directory. Tests use `data-testid` attributes for stable selectors. Dev server auto-starts via `webServer` config in playwright.config.ts.
