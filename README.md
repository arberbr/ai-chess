# AI Chess Platform

A modern AI-powered chess platform built with React, TypeScript, Vite, and shadcn/ui. Play against AI opponents or watch AI models compete against each other.

## Features

- **Human vs AI**: Challenge AI opponents at various difficulty levels
- **AI vs AI**: Watch different AI models battle it out
- **4 Difficulty Levels**: Beginner, Intermediate, Advanced, and Expert
- **Beautiful UI**: Modern, responsive design with Tailwind CSS
- **Move Validation**: Built-in chess rules validation using chess.js
- **Move History**: Track all moves during the game
- **Undo Support**: Undo moves in Human vs AI mode

## Tech Stack

- **React 19** - UI Framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - UI component library
- **chess.js** - Chess logic and validation
- **OpenRouter API** - AI model access

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenRouter API key (get one at https://openrouter.ai/keys)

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

1. Enter your OpenRouter API key on the setup screen
2. Choose a game mode:
   - **Human vs AI**: Play as White or Black against the AI
   - **AI vs AI**: Watch two AI models play against each other
3. Select difficulty levels for AI players
4. Click "Start Game" to begin!

## AI Difficulty Levels

| Level | Description | Model |
|-------|-------------|-------|
| Beginner | Makes mistakes, basic play | Llama 3.2 3B |
| Intermediate | Solid fundamentals | Llama 3.1 8B |
| Advanced | Strong tactics | Gemini 2.0 Flash |
| Expert | Optimal play | DeepSeek Chat |

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Project Structure

```
src/
├── components/
│   ├── ui/           # shadcn/ui components
│   ├── ChessBoard.tsx
│   ├── Game.tsx
│   ├── GameSetup.tsx
│   ├── GameStatus.tsx
│   └── MoveHistory.tsx
├── hooks/
│   └── useChessGame.ts
├── types/
│   └── chess.ts
├── utils/
│   ├── chess.ts
│   └── openrouter.ts
├── lib/
│   └── utils.ts
├── App.tsx
├── main.tsx
└── index.css
```

## License

ISC
