
🔧 Tool: Task
Input: {
  "description": "Explore codebase structure",
  "prompt": "Explore this chess AI codebase to understand its structure. I need to implement a feature that allows users to select specific LLM models for each AI player in AI vs AI mode, displaying model names in player cards and tracking win rates per model.\n\nPlease find and summarize:\n1. The overall project structure and key directories\n2. How AI players are currently configured and managed\n3. How AI vs AI mode works\n4. The player card components and how they display information\n5. Any existing model selection or configuration UI\n6. How game results and statistics are tracked\n\nBe thorough - this is for implementing a multi-model comparison feature.",
  "subagent_type": "Explore"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && find . -type f -name \"*.ts\" -o -name \"*.tsx\" -o -name \"*.js\" -o -name \"*.jsx\" -o -name \"*.json\" | head -50",
  "description": "List all source files to understand project structure"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/package.json"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && find src -type f \\( -name \"*.ts\" -o -name \"*.tsx\" \\) | sort",
  "description": "List all TypeScript source files in src directory"
}

🔧 Tool: Glob
Input: {
  "pattern": "src/**/*.{ts,tsx}"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/App.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/types/chess.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/GameSetup.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/Game.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/utils/openrouter.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/hooks/useChessGame.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/GameStatus.tsx"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && grep -r \"statistics\\|stats\\|winRate\\|track\\|result\" src --include=\"*.ts\" --include=\"*.tsx\" | head -20",
  "description": "Search for statistics tracking in the codebase"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/AnalysisMode.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/README.md"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && find . -name \"*.feature.json\" -o -name \"feature.json\" | xargs grep -l \"multi-model-comparison\" 2>/dev/null | head -5",
  "description": "Check for multi-model comparison feature metadata"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/.automaker/features/multi-model-comparison/feature.json"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/ChessBoard.tsx",
  "limit": 100
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && wc -l src/components/ChessBoard.tsx",
  "description": "Get line count for ChessBoard file"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/utils/chess.ts",
  "limit": 150
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && wc -l src/utils/chess.ts",
  "description": "Check size of chess utilities file"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && grep -r \"localStorage\\|sessionStorage\\|IndexedDB\\|persist\" src --include=\"*.ts\" --include=\"*.tsx\" | grep -v node_modules",
  "description": "Search for storage/persistence patterns"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && ls -la src/components/",
  "description": "List all components"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/Game.tsx",
  "offset": 740,
  "limit": 110
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && grep -n \"whitePlayer\\|blackPlayer\" src/components/GameSetup.tsx | head -20",
  "description": "Find player configuration code"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && find . -name \"*.test.ts\" -o -name \"*.test.tsx\" -o -name \"*.spec.ts\" -o -name \"*.spec.tsx\" 2>/dev/null | head -10",
  "description": "Look for test files"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && ls -la src/hooks/",
  "description": "List all hooks"
}
Now I have a comprehensive understanding of the codebase. Let me plan the implementation approach using a todo list.

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "pending",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "pending",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "pending",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "pending",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "pending",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "pending",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "pending",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "pending",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}
Let me read the key files I'll be modifying to understand the exact current implementation:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\types\\chess.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\openrouter.ts"
}
Now let me read the GameSetup.tsx and Game.tsx to understand the UI structure:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx"
}
Now let me read the relevant parts of Game.tsx that display the player cards:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "offset": 1,
  "limit": 100
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "offset": 700,
  "limit": 200
}
Now let me read useChessGame.ts to understand how AI moves are handled:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "offset": 1,
  "limit": 100
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "offset": 250,
  "limit": 100
}
Let me also check the makeAIMove function implementation:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "offset": 220,
  "limit": 50
}
Now I have a complete understanding of the codebase. Let me start implementing the feature. I'll begin by updating the type definitions:

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "in_progress",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "pending",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "pending",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "pending",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "pending",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "pending",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "pending",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "pending",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\types\\chess.ts",
  "old_string": "export type GameMode = 'human-vs-ai' | 'ai-vs-ai';\n\nexport type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';\n\nexport interface GameSettings {\n  mode: GameMode;\n  whitePlayer: PlayerConfig;\n  blackPlayer: PlayerConfig;\n  timeControl: TimeControlSettings;\n}\n\nexport interface PlayerConfig {\n  type: 'human' | 'ai';\n  difficulty?: DifficultyLevel;\n}",
  "new_string": "export type GameMode = 'human-vs-ai' | 'ai-vs-ai';\n\nexport type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';\n\n// Available AI models for selection\nexport interface AIModel {\n  id: string;\n  name: string;\n  provider: string;\n  description: string;\n}\n\n// List of available models for AI vs AI comparison\nexport const AVAILABLE_MODELS: AIModel[] = [\n  { id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B', provider: 'Meta', description: 'Fast, lightweight model' },\n  { id: 'meta-llama/llama-3.1-8b-instruct:free', name: 'Llama 3.1 8B', provider: 'Meta', description: 'Balanced performance' },\n  { id: 'google/gemini-2.0-flash-exp:free', name: 'Gemini 2.0 Flash', provider: 'Google', description: 'Strong tactical play' },\n  { id: 'deepseek/deepseek-chat:free', name: 'DeepSeek Chat', provider: 'DeepSeek', description: 'Advanced reasoning' },\n  { id: 'qwen/qwen-2.5-7b-instruct:free', name: 'Qwen 2.5 7B', provider: 'Alibaba', description: 'Multilingual strength' },\n  { id: 'microsoft/phi-3-mini-128k-instruct:free', name: 'Phi-3 Mini', provider: 'Microsoft', description: 'Efficient reasoning' },\n];\n\nexport interface GameSettings {\n  mode: GameMode;\n  whitePlayer: PlayerConfig;\n  blackPlayer: PlayerConfig;\n  timeControl: TimeControlSettings;\n}\n\nexport interface PlayerConfig {\n  type: 'human' | 'ai';\n  difficulty?: DifficultyLevel;\n  model?: string; // Model ID for AI players in AI vs AI mode\n  modelName?: string; // Display name for the model\n}\n\n// Model statistics tracking\nexport interface ModelStats {\n  modelId: string;\n  modelName: string;\n  gamesPlayed: number;\n  wins: number;\n  losses: number;\n  draws: number;\n}\n\nexport interface GameRecord {\n  id: string;\n  timestamp: number;\n  whiteModel: string;\n  whiteModelName: string;\n  blackModel: string;\n  blackModelName: string;\n  result: 'white' | 'black' | 'draw';\n  moves: number;\n}"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "completed",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "completed",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "in_progress",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "pending",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "pending",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "pending",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "pending",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "pending",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}
Now let me update openrouter.ts to support direct model selection:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\openrouter.ts",
  "old_string": "import { DifficultyLevel, AIResponse } from '../types/chess';\n\nconst OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';\n\n// Model selection based on difficulty\nconst MODELS_BY_DIFFICULTY: Record<DifficultyLevel, string> = {\n  beginner: 'meta-llama/llama-3.2-3b-instruct:free',\n  intermediate: 'meta-llama/llama-3.1-8b-instruct:free',\n  advanced: 'google/gemini-2.0-flash-exp:free',\n  expert: 'deepseek/deepseek-chat:free',\n};\n\n// Temperature settings - higher for beginner (more mistakes), lower for expert\nconst TEMPERATURE_BY_DIFFICULTY: Record<DifficultyLevel, number> = {\n  beginner: 1.2,\n  intermediate: 0.8,\n  advanced: 0.4,\n  expert: 0.2,\n};\n\nfunction getSystemPrompt(difficulty: DifficultyLevel): string {\n  const basePrompt = `You are a chess engine. You will be given a chess position in FEN notation and a list of legal moves. Your task is to select and return ONE move from the list.\n\nIMPORTANT RULES:\n1. ONLY respond with a single move in UCI format (e.g., \"e2e4\", \"g1f3\", \"e7e8q\" for promotion)\n2. The move MUST be from the provided list of legal moves\n3. Do not include any explanation, just the move\n4. If there's a promotion, append the piece letter (q, r, b, n) to the move`;\n\n  const difficultyInstructions: Record<DifficultyLevel, string> = {\n    beginner: `\\n\\nYou are playing at BEGINNER level. Make reasonable but not optimal moves. Occasionally miss tactical opportunities. Focus on basic development and piece safety. You may make some positional mistakes.`,\n    intermediate: `\\n\\nYou are playing at INTERMEDIATE level. Play solid chess with good fundamentals. Look for basic tactics like forks and pins. Sometimes miss deeper combinations.`,\n    advanced: `\\n\\nYou are playing at ADVANCED level. Play strong positional chess. Find most tactical opportunities. Consider pawn structure and piece activity.`,\n    expert: `\\n\\nYou are playing at EXPERT level. Play the strongest move possible. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`,\n  };\n\n  return basePrompt + difficultyInstructions[difficulty];\n}\n\nexport async function getAIMove(\n  apiKey: string,\n  fen: string,\n  legalMoves: string[],\n  difficulty: DifficultyLevel\n): Promise<AIResponse> {\n  const model = MODELS_BY_DIFFICULTY[difficulty];\n  const temperature = TEMPERATURE_BY_DIFFICULTY[difficulty];",
  "new_string": "import { DifficultyLevel, AIResponse } from '../types/chess';\n\nconst OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';\n\n// Model selection based on difficulty\nconst MODELS_BY_DIFFICULTY: Record<DifficultyLevel, string> = {\n  beginner: 'meta-llama/llama-3.2-3b-instruct:free',\n  intermediate: 'meta-llama/llama-3.1-8b-instruct:free',\n  advanced: 'google/gemini-2.0-flash-exp:free',\n  expert: 'deepseek/deepseek-chat:free',\n};\n\n// Temperature settings - higher for beginner (more mistakes), lower for expert\nconst TEMPERATURE_BY_DIFFICULTY: Record<DifficultyLevel, number> = {\n  beginner: 1.2,\n  intermediate: 0.8,\n  advanced: 0.4,\n  expert: 0.2,\n};\n\n// Default temperature for direct model selection (optimal play)\nconst DEFAULT_MODEL_TEMPERATURE = 0.3;\n\nfunction getSystemPrompt(difficulty?: DifficultyLevel): string {\n  const basePrompt = `You are a chess engine. You will be given a chess position in FEN notation and a list of legal moves. Your task is to select and return ONE move from the list.\n\nIMPORTANT RULES:\n1. ONLY respond with a single move in UCI format (e.g., \"e2e4\", \"g1f3\", \"e7e8q\" for promotion)\n2. The move MUST be from the provided list of legal moves\n3. Do not include any explanation, just the move\n4. If there's a promotion, append the piece letter (q, r, b, n) to the move`;\n\n  if (!difficulty) {\n    // For direct model selection (AI vs AI comparison), play optimally\n    return basePrompt + `\\n\\nPlay the strongest move possible. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`;\n  }\n\n  const difficultyInstructions: Record<DifficultyLevel, string> = {\n    beginner: `\\n\\nYou are playing at BEGINNER level. Make reasonable but not optimal moves. Occasionally miss tactical opportunities. Focus on basic development and piece safety. You may make some positional mistakes.`,\n    intermediate: `\\n\\nYou are playing at INTERMEDIATE level. Play solid chess with good fundamentals. Look for basic tactics like forks and pins. Sometimes miss deeper combinations.`,\n    advanced: `\\n\\nYou are playing at ADVANCED level. Play strong positional chess. Find most tactical opportunities. Consider pawn structure and piece activity.`,\n    expert: `\\n\\nYou are playing at EXPERT level. Play the strongest move possible. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`,\n  };\n\n  return basePrompt + difficultyInstructions[difficulty];\n}\n\n// New function for direct model selection (AI vs AI comparison mode)\nexport async function getAIMoveWithModel(\n  apiKey: string,\n  fen: string,\n  legalMoves: string[],\n  modelId: string\n): Promise<AIResponse> {\n  const userMessage = `Current position (FEN): ${fen}\n\nLegal moves: ${legalMoves.join(', ')}\n\nSelect your move:`;\n\n  try {\n    const response = await fetch(OPENROUTER_API_URL, {\n      method: 'POST',\n      headers: {\n        'Authorization': `Bearer ${apiKey}`,\n        'Content-Type': 'application/json',\n        'HTTP-Referer': window.location.origin,\n        'X-Title': 'AI Chess Platform',\n      },\n      body: JSON.stringify({\n        model: modelId,\n        messages: [\n          { role: 'system', content: getSystemPrompt() },\n          { role: 'user', content: userMessage },\n        ],\n        temperature: DEFAULT_MODEL_TEMPERATURE,\n        max_tokens: 20,\n      }),\n    });\n\n    if (!response.ok) {\n      const errorData = await response.json().catch(() => ({}));\n      throw new Error(\n        errorData.error?.message || `API request failed with status ${response.status}`\n      );\n    }\n\n    const data = await response.json();\n    const moveText = data.choices[0]?.message?.content?.trim().toLowerCase() || '';\n\n    // Extract the move from the response (handle various formats)\n    const moveMatch = moveText.match(/^([a-h][1-8][a-h][1-8][qrbn]?)/) ||\n                      moveText.match(/([a-h][1-8][a-h][1-8][qrbn]?)/);\n\n    if (moveMatch) {\n      const move = moveMatch[1];\n      // Verify the move is legal\n      if (legalMoves.includes(move)) {\n        return { move, thinking: moveText };\n      }\n    }\n\n    // If AI returned an invalid move, pick a random legal move\n    console.warn('AI returned invalid move, selecting random legal move:', moveText);\n    const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];\n    return { move: randomMove, thinking: `AI error, selected random: ${randomMove}` };\n\n  } catch (error) {\n    console.error('Error getting AI move:', error);\n    // Fallback to random move on error\n    const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];\n    return {\n      move: randomMove,\n      thinking: `Error: ${error instanceof Error ? error.message : 'Unknown error'}. Selected random move.`\n    };\n  }\n}\n\nexport async function getAIMove(\n  apiKey: string,\n  fen: string,\n  legalMoves: string[],\n  difficulty: DifficultyLevel\n): Promise<AIResponse> {\n  const model = MODELS_BY_DIFFICULTY[difficulty];\n  const temperature = TEMPERATURE_BY_DIFFICULTY[difficulty];"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "completed",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "completed",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "completed",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "in_progress",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "pending",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "pending",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "pending",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "pending",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}
Now let me update GameSetup.tsx to add model selection for AI vs AI mode:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "import { GameMode, DifficultyLevel, GameSettings, PlayerConfig, AnimationSettings, AnimationSpeed, TimeControlType, TIME_CONTROL_PRESETS, SoundSettings } from '@/types/chess';",
  "new_string": "import { GameMode, DifficultyLevel, GameSettings, PlayerConfig, AnimationSettings, AnimationSpeed, TimeControlType, TIME_CONTROL_PRESETS, SoundSettings, AVAILABLE_MODELS } from '@/types/chess';"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "  const [whiteAIDifficulty, setWhiteAIDifficulty] = useState<DifficultyLevel>('intermediate');\n  const [blackAIDifficulty, setBlackAIDifficulty] = useState<DifficultyLevel>('advanced');\n  const [apiKey, setApiKey] = useState(() => localStorage.getItem('openrouter_api_key') || '');",
  "new_string": "  const [whiteAIDifficulty, setWhiteAIDifficulty] = useState<DifficultyLevel>('intermediate');\n  const [blackAIDifficulty, setBlackAIDifficulty] = useState<DifficultyLevel>('advanced');\n  const [whiteAIModel, setWhiteAIModel] = useState<string>(AVAILABLE_MODELS[0].id);\n  const [blackAIModel, setBlackAIModel] = useState<string>(AVAILABLE_MODELS[3].id);\n  const [useDirectModelSelection, setUseDirectModelSelection] = useState(true);\n  const [apiKey, setApiKey] = useState(() => localStorage.getItem('openrouter_api_key') || '');"
}
Now update the handleStartGame function to include model information:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "    } else {\n      whitePlayer = { type: 'ai', difficulty: whiteAIDifficulty };\n      blackPlayer = { type: 'ai', difficulty: blackAIDifficulty };\n    }",
  "new_string": "    } else {\n      if (useDirectModelSelection) {\n        // Direct model selection for AI vs AI comparison\n        const whiteModel = AVAILABLE_MODELS.find(m => m.id === whiteAIModel);\n        const blackModel = AVAILABLE_MODELS.find(m => m.id === blackAIModel);\n        whitePlayer = {\n          type: 'ai',\n          model: whiteAIModel,\n          modelName: whiteModel?.name || 'Unknown Model'\n        };\n        blackPlayer = {\n          type: 'ai',\n          model: blackAIModel,\n          modelName: blackModel?.name || 'Unknown Model'\n        };\n      } else {\n        // Legacy difficulty-based selection\n        whitePlayer = { type: 'ai', difficulty: whiteAIDifficulty };\n        blackPlayer = { type: 'ai', difficulty: blackAIDifficulty };\n      }\n    }"
}
Now update the AI vs AI settings section in the UI:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "          {/* AI vs AI Settings */}\n          {mode === 'ai-vs-ai' && (\n            <div className=\"space-y-3 animate-fade-in\">\n              <div className=\"grid grid-cols-2 gap-3\">\n                <div className=\"space-y-2\">\n                  <Badge variant=\"outline\" className=\"bg-white/10 border-white/20 text-foreground text-xs\">\n                    ♔ White AI\n                  </Badge>\n                  <Select\n                    value={whiteAIDifficulty}\n                    onChange={(e) => setWhiteAIDifficulty(e.target.value as DifficultyLevel)}\n                    className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm\"\n                  >\n                    {DIFFICULTY_OPTIONS.map((opt) => (\n                      <option key={opt.value} value={opt.value}>\n                        {opt.label}\n                      </option>\n                    ))}\n                  </Select>\n                  <div className=\"flex items-center gap-1 text-xs text-muted-foreground\">\n                    <DifficultyIcon difficulty={whiteAIDifficulty} />\n                    {DIFFICULTY_OPTIONS.find(d => d.value === whiteAIDifficulty)?.description}\n                  </div>\n                </div>\n\n                <div className=\"space-y-2\">\n                  <Badge variant=\"outline\" className=\"bg-black/20 border-white/10 text-foreground text-xs\">\n                    ♚ Black AI\n                  </Badge>\n                  <Select\n                    value={blackAIDifficulty}\n                    onChange={(e) => setBlackAIDifficulty(e.target.value as DifficultyLevel)}\n                    className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm\"\n                  >\n                    {DIFFICULTY_OPTIONS.map((opt) => (\n                      <option key={opt.value} value={opt.value}>\n                        {opt.label}\n                      </option>\n                    ))}\n                  </Select>\n                  <div className=\"flex items-center gap-1 text-xs text-muted-foreground\">\n                    <DifficultyIcon difficulty={blackAIDifficulty} />\n                    {DIFFICULTY_OPTIONS.find(d => d.value === blackAIDifficulty)?.description}\n                  </div>\n                </div>\n              </div>\n            </div>\n          )}",
  "new_string": "          {/* AI vs AI Settings */}\n          {mode === 'ai-vs-ai' && (\n            <div className=\"space-y-3 animate-fade-in\">\n              {/* Selection Mode Toggle */}\n              <div className=\"space-y-2\">\n                <label className=\"block text-xs font-medium text-muted-foreground uppercase tracking-wider\">\n                  Selection Mode\n                </label>\n                <div className=\"grid grid-cols-2 gap-2\">\n                  <Button\n                    variant={useDirectModelSelection ? 'default' : 'outline'}\n                    onClick={() => setUseDirectModelSelection(true)}\n                    size=\"sm\"\n                    className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${\n                      useDirectModelSelection\n                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'\n                        : 'border-border bg-card hover:bg-muted text-foreground'\n                    }`}\n                    data-testid=\"model-selection-mode\"\n                  >\n                    <span className=\"text-xs font-medium\">Compare Models</span>\n                    <span className={`text-[10px] ${useDirectModelSelection ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>\n                      Select specific LLMs\n                    </span>\n                  </Button>\n                  <Button\n                    variant={!useDirectModelSelection ? 'default' : 'outline'}\n                    onClick={() => setUseDirectModelSelection(false)}\n                    size=\"sm\"\n                    className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${\n                      !useDirectModelSelection\n                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'\n                        : 'border-border bg-card hover:bg-muted text-foreground'\n                    }`}\n                    data-testid=\"difficulty-selection-mode\"\n                  >\n                    <span className=\"text-xs font-medium\">By Difficulty</span>\n                    <span className={`text-[10px] ${!useDirectModelSelection ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>\n                      Auto-select models\n                    </span>\n                  </Button>\n                </div>\n              </div>\n\n              {/* Model Selection (when direct model selection is enabled) */}\n              {useDirectModelSelection ? (\n                <div className=\"grid grid-cols-2 gap-3\">\n                  <div className=\"space-y-2\">\n                    <Badge variant=\"outline\" className=\"bg-white/10 border-white/20 text-foreground text-xs\">\n                      ♔ White AI\n                    </Badge>\n                    <Select\n                      value={whiteAIModel}\n                      onChange={(e) => setWhiteAIModel(e.target.value)}\n                      className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm\"\n                      data-testid=\"white-model-select\"\n                    >\n                      {AVAILABLE_MODELS.map((model) => (\n                        <option key={model.id} value={model.id}>\n                          {model.name}\n                        </option>\n                      ))}\n                    </Select>\n                    <div className=\"text-xs text-muted-foreground\">\n                      {AVAILABLE_MODELS.find(m => m.id === whiteAIModel)?.description}\n                    </div>\n                  </div>\n\n                  <div className=\"space-y-2\">\n                    <Badge variant=\"outline\" className=\"bg-black/20 border-white/10 text-foreground text-xs\">\n                      ♚ Black AI\n                    </Badge>\n                    <Select\n                      value={blackAIModel}\n                      onChange={(e) => setBlackAIModel(e.target.value)}\n                      className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm\"\n                      data-testid=\"black-model-select\"\n                    >\n                      {AVAILABLE_MODELS.map((model) => (\n                        <option key={model.id} value={model.id}>\n                          {model.name}\n                        </option>\n                      ))}\n                    </Select>\n                    <div className=\"text-xs text-muted-foreground\">\n                      {AVAILABLE_MODELS.find(m => m.id === blackAIModel)?.description}\n                    </div>\n                  </div>\n                </div>\n              ) : (\n                /* Difficulty Selection (legacy mode) */\n                <div className=\"grid grid-cols-2 gap-3\">\n                  <div className=\"space-y-2\">\n                    <Badge variant=\"outline\" className=\"bg-white/10 border-white/20 text-foreground text-xs\">\n                      ♔ White AI\n                    </Badge>\n                    <Select\n                      value={whiteAIDifficulty}\n                      onChange={(e) => setWhiteAIDifficulty(e.target.value as DifficultyLevel)}\n                      className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm\"\n                    >\n                      {DIFFICULTY_OPTIONS.map((opt) => (\n                        <option key={opt.value} value={opt.value}>\n                          {opt.label}\n                        </option>\n                      ))}\n                    </Select>\n                    <div className=\"flex items-center gap-1 text-xs text-muted-foreground\">\n                      <DifficultyIcon difficulty={whiteAIDifficulty} />\n                      {DIFFICULTY_OPTIONS.find(d => d.value === whiteAIDifficulty)?.description}\n                    </div>\n                  </div>\n\n                  <div className=\"space-y-2\">\n                    <Badge variant=\"outline\" className=\"bg-black/20 border-white/10 text-foreground text-xs\">\n                      ♚ Black AI\n                    </Badge>\n                    <Select\n                      value={blackAIDifficulty}\n                      onChange={(e) => setBlackAIDifficulty(e.target.value as DifficultyLevel)}\n                      className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm\"\n                    >\n                      {DIFFICULTY_OPTIONS.map((opt) => (\n                        <option key={opt.value} value={opt.value}>\n                          {opt.label}\n                        </option>\n                      ))}\n                    </Select>\n                    <div className=\"flex items-center gap-1 text-xs text-muted-foreground\">\n                      <DifficultyIcon difficulty={blackAIDifficulty} />\n                      {DIFFICULTY_OPTIONS.find(d => d.value === blackAIDifficulty)?.description}\n                    </div>\n                  </div>\n                </div>\n              )}\n            </div>\n          )}"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "completed",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "completed",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "completed",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "completed",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "in_progress",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "pending",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "pending",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "pending",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}
Now let me update the player cards in Game.tsx to display model names. First, let me check the full section that displays player badges:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "            {/* Player Info - Horizontal on mobile */}\n            <Card className=\"glass-card\">\n              <CardContent className=\"py-3 sm:py-4\">\n                {/* Mobile: horizontal layout */}\n                <div className=\"flex sm:hidden items-center justify-between gap-2\">\n                  <div className=\"flex items-center gap-1\">\n                    <span className=\"text-lg\">♔</span>\n                    <Badge\n                      variant={settings.whitePlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={`text-[10px] ${settings.whitePlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}`}\n                    >\n                      {settings.whitePlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-2.5 h-2.5 mr-0.5\" />\n                          {settings.whitePlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-2.5 h-2.5 mr-0.5\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n                  <span className=\"text-xs text-muted-foreground\">vs</span>\n                  <div className=\"flex items-center gap-1\">\n                    <span className=\"text-lg\">♚</span>\n                    <Badge\n                      variant={settings.blackPlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={`text-[10px] ${settings.blackPlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}`}\n                    >\n                      {settings.blackPlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-2.5 h-2.5 mr-0.5\" />\n                          {settings.blackPlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-2.5 h-2.5 mr-0.5\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n                </div>\n\n                {/* Desktop: vertical layout */}\n                <div className=\"hidden sm:block space-y-3\">\n                  <div className=\"flex items-center justify-between\">\n                    <div className=\"flex items-center gap-2\">\n                      <span className=\"text-2xl\">♔</span>\n                      <span className=\"text-foreground font-medium\">White</span>\n                    </div>\n                    <Badge\n                      variant={settings.whitePlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={settings.whitePlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}\n                    >\n                      {settings.whitePlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-3 h-3 mr-1\" />\n                          {settings.whitePlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-3 h-3 mr-1\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n\n                  <div className=\"border-t border-border/50\" />\n\n                  <div className=\"flex items-center justify-between\">\n                    <div className=\"flex items-center gap-2\">\n                      <span className=\"text-2xl\">♚</span>\n                      <span className=\"text-muted-foreground font-medium\">Black</span>\n                    </div>\n                    <Badge\n                      variant={settings.blackPlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={settings.blackPlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}\n                    >\n                      {settings.blackPlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-3 h-3 mr-1\" />\n                          {settings.blackPlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-3 h-3 mr-1\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n                </div>\n              </CardContent>\n            </Card>",
  "new_string": "            {/* Player Info - Horizontal on mobile */}\n            <Card className=\"glass-card\">\n              <CardContent className=\"py-3 sm:py-4\">\n                {/* Mobile: horizontal layout */}\n                <div className=\"flex sm:hidden items-center justify-between gap-2\">\n                  <div className=\"flex items-center gap-1\">\n                    <span className=\"text-lg\">♔</span>\n                    <Badge\n                      variant={settings.whitePlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={`text-[10px] ${settings.whitePlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}`}\n                      data-testid=\"white-player-badge\"\n                    >\n                      {settings.whitePlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-2.5 h-2.5 mr-0.5\" />\n                          {settings.whitePlayer.modelName || settings.whitePlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-2.5 h-2.5 mr-0.5\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n                  <span className=\"text-xs text-muted-foreground\">vs</span>\n                  <div className=\"flex items-center gap-1\">\n                    <span className=\"text-lg\">♚</span>\n                    <Badge\n                      variant={settings.blackPlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={`text-[10px] ${settings.blackPlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}`}\n                      data-testid=\"black-player-badge\"\n                    >\n                      {settings.blackPlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-2.5 h-2.5 mr-0.5\" />\n                          {settings.blackPlayer.modelName || settings.blackPlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-2.5 h-2.5 mr-0.5\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n                </div>\n\n                {/* Desktop: vertical layout */}\n                <div className=\"hidden sm:block space-y-3\">\n                  <div className=\"flex items-center justify-between\">\n                    <div className=\"flex items-center gap-2\">\n                      <span className=\"text-2xl\">♔</span>\n                      <span className=\"text-foreground font-medium\">White</span>\n                    </div>\n                    <Badge\n                      variant={settings.whitePlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={settings.whitePlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}\n                      data-testid=\"white-player-badge-desktop\"\n                    >\n                      {settings.whitePlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-3 h-3 mr-1\" />\n                          {settings.whitePlayer.modelName || settings.whitePlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-3 h-3 mr-1\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n\n                  <div className=\"border-t border-border/50\" />\n\n                  <div className=\"flex items-center justify-between\">\n                    <div className=\"flex items-center gap-2\">\n                      <span className=\"text-2xl\">♚</span>\n                      <span className=\"text-muted-foreground font-medium\">Black</span>\n                    </div>\n                    <Badge\n                      variant={settings.blackPlayer.type === 'ai' ? 'secondary' : 'default'}\n                      className={settings.blackPlayer.type === 'ai' ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}\n                      data-testid=\"black-player-badge-desktop\"\n                    >\n                      {settings.blackPlayer.type === 'ai' ? (\n                        <>\n                          <Bot className=\"w-3 h-3 mr-1\" />\n                          {settings.blackPlayer.modelName || settings.blackPlayer.difficulty}\n                        </>\n                      ) : (\n                        <>\n                          <User className=\"w-3 h-3 mr-1\" />\n                          You\n                        </>\n                      )}\n                    </Badge>\n                  </div>\n                </div>\n              </CardContent>\n            </Card>"
}
Now I need to update useChessGame.ts to support direct model selection. Let me read more of the relevant sections:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "offset": 1,
  "limit": 30
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "old_string": "import { getAIMove } from '../utils/openrouter';",
  "new_string": "import { getAIMove, getAIMoveWithModel } from '../utils/openrouter';"
}
Now update the makeAIMove function to support model selection:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "old_string": "  const makeAIMove = useCallback(\n    async (difficulty: DifficultyLevel, color: 'white' | 'black') => {\n      if (isProcessingAIMove.current) return;\n\n      // Check if game is already over before starting AI move\n      if (chessRef.current.isGameOver()) return;\n\n      isProcessingAIMove.current = true;\n\n      setIsThinking(true);\n      setThinkingPlayer(color);\n      setError(null);\n\n      try {\n        // Double-check game state and legal moves\n        const moves = getLegalMoves(chessRef.current);\n        if (moves.length === 0 || chessRef.current.isGameOver()) {\n          // Game has ended, clean up and exit\n          setIsThinking(false);\n          setThinkingPlayer(null);\n          isProcessingAIMove.current = false;\n          return;\n        }\n\n        const fen = chessRef.current.fen();\n        const response = await getAIMove(apiKey, fen, moves, difficulty);\n\n        // Parse the UCI move to get from/to squares\n        const uciMove = response.move;\n        const from = uciMove.slice(0, 2) as Square;\n        const to = uciMove.slice(2, 4) as Square;\n        const promotion = uciMove.length > 4 ? uciMove[4] as PieceType : undefined;\n\n        const success = await executeAnimatedMove(from, to, promotion);\n        if (!success) {\n          setError(`Invalid move from AI: ${response.move}`);\n        }\n      } catch (err) {\n        setError(err instanceof Error ? err.message : 'Error making AI move');\n      } finally {\n        setIsThinking(false);\n        setThinkingPlayer(null);\n        isProcessingAIMove.current = false;\n      }\n    },\n    [apiKey, executeAnimatedMove]\n  );",
  "new_string": "  const makeAIMove = useCallback(\n    async (difficulty: DifficultyLevel | undefined, color: 'white' | 'black', model?: string) => {\n      if (isProcessingAIMove.current) return;\n\n      // Check if game is already over before starting AI move\n      if (chessRef.current.isGameOver()) return;\n\n      isProcessingAIMove.current = true;\n\n      setIsThinking(true);\n      setThinkingPlayer(color);\n      setError(null);\n\n      try {\n        // Double-check game state and legal moves\n        const moves = getLegalMoves(chessRef.current);\n        if (moves.length === 0 || chessRef.current.isGameOver()) {\n          // Game has ended, clean up and exit\n          setIsThinking(false);\n          setThinkingPlayer(null);\n          isProcessingAIMove.current = false;\n          return;\n        }\n\n        const fen = chessRef.current.fen();\n\n        // Use direct model selection if model is provided, otherwise use difficulty-based selection\n        const response = model\n          ? await getAIMoveWithModel(apiKey, fen, moves, model)\n          : await getAIMove(apiKey, fen, moves, difficulty!);\n\n        // Parse the UCI move to get from/to squares\n        const uciMove = response.move;\n        const from = uciMove.slice(0, 2) as Square;\n        const to = uciMove.slice(2, 4) as Square;\n        const promotion = uciMove.length > 4 ? uciMove[4] as PieceType : undefined;\n\n        const success = await executeAnimatedMove(from, to, promotion);\n        if (!success) {\n          setError(`Invalid move from AI: ${response.move}`);\n        }\n      } catch (err) {\n        setError(err instanceof Error ? err.message : 'Error making AI move');\n      } finally {\n        setIsThinking(false);\n        setThinkingPlayer(null);\n        isProcessingAIMove.current = false;\n      }\n    },\n    [apiKey, executeAnimatedMove]\n  );"
}
Now update the useEffect that calls makeAIMove:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "old_string": "    if (currentPlayer.type === 'ai' && currentPlayer.difficulty) {\n      // Add a small delay for AI moves so the board updates are visible\n      const timer = setTimeout(() => {\n        // Final check before making move - game might have ended during the delay\n        if (!chessRef.current.isGameOver() && !isProcessingAIMove.current) {\n          makeAIMove(currentPlayer.difficulty!, currentColor);\n        }\n      }, 500);\n\n      return () => clearTimeout(timer);\n    }\n  }, [gameState.turn, gameState.isGameOver, settings, isThinking, makeAIMove]);",
  "new_string": "    if (currentPlayer.type === 'ai' && (currentPlayer.difficulty || currentPlayer.model)) {\n      // Add a small delay for AI moves so the board updates are visible\n      const timer = setTimeout(() => {\n        // Final check before making move - game might have ended during the delay\n        if (!chessRef.current.isGameOver() && !isProcessingAIMove.current) {\n          makeAIMove(currentPlayer.difficulty, currentColor, currentPlayer.model);\n        }\n      }, 500);\n\n      return () => clearTimeout(timer);\n    }\n  }, [gameState.turn, gameState.isGameOver, settings, isThinking, makeAIMove]);"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "completed",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "completed",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "completed",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "completed",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "completed",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "in_progress",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "pending",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "pending",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}
Now let me create the statistics tracking system. I'll create a new utility for managing model statistics:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\modelStats.ts",
  "content": "import { GameRecord, ModelStats } from '../types/chess';\n\nconst STORAGE_KEY = 'ai_chess_model_stats';\n\n// Get all stored game records\nexport function getGameRecords(): GameRecord[] {\n  try {\n    const stored = localStorage.getItem(STORAGE_KEY);\n    return stored ? JSON.parse(stored) : [];\n  } catch {\n    return [];\n  }\n}\n\n// Save a new game record\nexport function saveGameRecord(record: Omit<GameRecord, 'id' | 'timestamp'>): GameRecord {\n  const records = getGameRecords();\n  const newRecord: GameRecord = {\n    ...record,\n    id: crypto.randomUUID(),\n    timestamp: Date.now(),\n  };\n  records.push(newRecord);\n  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));\n  return newRecord;\n}\n\n// Calculate stats for all models\nexport function getModelStats(): ModelStats[] {\n  const records = getGameRecords();\n  const statsMap = new Map<string, ModelStats>();\n\n  for (const record of records) {\n    // Update white model stats\n    if (!statsMap.has(record.whiteModel)) {\n      statsMap.set(record.whiteModel, {\n        modelId: record.whiteModel,\n        modelName: record.whiteModelName,\n        gamesPlayed: 0,\n        wins: 0,\n        losses: 0,\n        draws: 0,\n      });\n    }\n    const whiteStats = statsMap.get(record.whiteModel)!;\n    whiteStats.gamesPlayed++;\n    if (record.result === 'white') whiteStats.wins++;\n    else if (record.result === 'black') whiteStats.losses++;\n    else whiteStats.draws++;\n\n    // Update black model stats\n    if (!statsMap.has(record.blackModel)) {\n      statsMap.set(record.blackModel, {\n        modelId: record.blackModel,\n        modelName: record.blackModelName,\n        gamesPlayed: 0,\n        wins: 0,\n        losses: 0,\n        draws: 0,\n      });\n    }\n    const blackStats = statsMap.get(record.blackModel)!;\n    blackStats.gamesPlayed++;\n    if (record.result === 'black') blackStats.wins++;\n    else if (record.result === 'white') blackStats.losses++;\n    else blackStats.draws++;\n  }\n\n  return Array.from(statsMap.values()).sort((a, b) => {\n    // Sort by win rate, then by games played\n    const aWinRate = a.gamesPlayed > 0 ? a.wins / a.gamesPlayed : 0;\n    const bWinRate = b.gamesPlayed > 0 ? b.wins / b.gamesPlayed : 0;\n    if (bWinRate !== aWinRate) return bWinRate - aWinRate;\n    return b.gamesPlayed - a.gamesPlayed;\n  });\n}\n\n// Get head-to-head record between two models\nexport function getHeadToHead(model1: string, model2: string): {\n  model1Wins: number;\n  model2Wins: number;\n  draws: number;\n  total: number;\n} {\n  const records = getGameRecords();\n  let model1Wins = 0;\n  let model2Wins = 0;\n  let draws = 0;\n\n  for (const record of records) {\n    const isMatch1 = (record.whiteModel === model1 && record.blackModel === model2) ||\n                     (record.whiteModel === model2 && record.blackModel === model1);\n\n    if (!isMatch1) continue;\n\n    if (record.result === 'draw') {\n      draws++;\n    } else if (\n      (record.whiteModel === model1 && record.result === 'white') ||\n      (record.blackModel === model1 && record.result === 'black')\n    ) {\n      model1Wins++;\n    } else {\n      model2Wins++;\n    }\n  }\n\n  return { model1Wins, model2Wins, draws, total: model1Wins + model2Wins + draws };\n}\n\n// Clear all statistics\nexport function clearAllStats(): void {\n  localStorage.removeItem(STORAGE_KEY);\n}\n"
}
Now let me create the statistics display component:

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "completed",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "completed",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "completed",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "completed",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "completed",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "completed",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "in_progress",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "pending",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\ModelStats.tsx",
  "content": "import React, { useState, useEffect } from 'react';\nimport { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';\nimport { Button } from '@/components/ui/button';\nimport { Badge } from '@/components/ui/badge';\nimport { getModelStats, clearAllStats, getGameRecords } from '@/utils/modelStats';\nimport { ModelStats as ModelStatsType } from '@/types/chess';\nimport { Trophy, Trash2, BarChart3 } from 'lucide-react';\n\ninterface ModelStatsProps {\n  onClose?: () => void;\n  refreshTrigger?: number;\n}\n\nexport const ModelStats: React.FC<ModelStatsProps> = ({ onClose, refreshTrigger }) => {\n  const [stats, setStats] = useState<ModelStatsType[]>([]);\n  const [totalGames, setTotalGames] = useState(0);\n\n  useEffect(() => {\n    const modelStats = getModelStats();\n    setStats(modelStats);\n    setTotalGames(getGameRecords().length);\n  }, [refreshTrigger]);\n\n  const handleClearStats = () => {\n    if (confirm('Are you sure you want to clear all statistics? This cannot be undone.')) {\n      clearAllStats();\n      setStats([]);\n      setTotalGames(0);\n    }\n  };\n\n  const getWinRate = (model: ModelStatsType): string => {\n    if (model.gamesPlayed === 0) return '0%';\n    return `${Math.round((model.wins / model.gamesPlayed) * 100)}%`;\n  };\n\n  return (\n    <Card className=\"glass-card\" data-testid=\"model-stats-card\">\n      <CardHeader className=\"pb-2\">\n        <div className=\"flex items-center justify-between\">\n          <div className=\"flex items-center gap-2\">\n            <BarChart3 className=\"w-5 h-5 text-primary\" />\n            <CardTitle className=\"text-lg\">Model Statistics</CardTitle>\n          </div>\n          {totalGames > 0 && (\n            <Button\n              variant=\"ghost\"\n              size=\"sm\"\n              onClick={handleClearStats}\n              className=\"text-muted-foreground hover:text-destructive\"\n              data-testid=\"clear-stats-button\"\n            >\n              <Trash2 className=\"w-4 h-4\" />\n            </Button>\n          )}\n        </div>\n        <p className=\"text-xs text-muted-foreground\">\n          {totalGames} game{totalGames !== 1 ? 's' : ''} recorded\n        </p>\n      </CardHeader>\n      <CardContent className=\"space-y-2\">\n        {stats.length === 0 ? (\n          <p className=\"text-sm text-muted-foreground text-center py-4\">\n            No games recorded yet. Play some AI vs AI matches to see statistics!\n          </p>\n        ) : (\n          <div className=\"space-y-2\" data-testid=\"stats-list\">\n            {stats.map((model, index) => (\n              <div\n                key={model.modelId}\n                className=\"flex items-center justify-between p-2 rounded-lg bg-muted/30\"\n                data-testid={`stat-row-${model.modelId}`}\n              >\n                <div className=\"flex items-center gap-2\">\n                  {index === 0 && model.wins > 0 && (\n                    <Trophy className=\"w-4 h-4 text-yellow-500\" />\n                  )}\n                  <div>\n                    <p className=\"text-sm font-medium text-foreground\">{model.modelName}</p>\n                    <p className=\"text-xs text-muted-foreground\">\n                      {model.gamesPlayed} game{model.gamesPlayed !== 1 ? 's' : ''}\n                    </p>\n                  </div>\n                </div>\n                <div className=\"flex items-center gap-2\">\n                  <div className=\"text-right\">\n                    <div className=\"flex items-center gap-1\">\n                      <Badge variant=\"outline\" className=\"text-xs bg-green-500/10 text-green-500 border-green-500/30\">\n                        W: {model.wins}\n                      </Badge>\n                      <Badge variant=\"outline\" className=\"text-xs bg-red-500/10 text-red-500 border-red-500/30\">\n                        L: {model.losses}\n                      </Badge>\n                      <Badge variant=\"outline\" className=\"text-xs bg-gray-500/10 text-gray-400 border-gray-500/30\">\n                        D: {model.draws}\n                      </Badge>\n                    </div>\n                  </div>\n                  <Badge\n                    variant=\"secondary\"\n                    className=\"min-w-[45px] justify-center text-xs\"\n                    data-testid={`win-rate-${model.modelId}`}\n                  >\n                    {getWinRate(model)}\n                  </Badge>\n                </div>\n              </div>\n            ))}\n          </div>\n        )}\n        {onClose && (\n          <Button onClick={onClose} variant=\"outline\" size=\"sm\" className=\"w-full mt-3\">\n            Close\n          </Button>\n        )}\n      </CardContent>\n    </Card>\n  );\n};\n\nexport default ModelStats;\n"
}
Now I need to integrate the statistics system into the Game.tsx component. Let me read more of Game.tsx to understand how to hook into game end events:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "offset": 90,
  "limit": 100
}
Now let me update Game.tsx to integrate statistics tracking. I'll add imports and the logic to save game records:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "import { ArrowLeft, RotateCcw, Undo2, Bot, User, Search, Lightbulb, Flag, Handshake, RefreshCw, Clock, ChevronDown, ChevronUp, Menu } from 'lucide-react';",
  "new_string": "import { ArrowLeft, RotateCcw, Undo2, Bot, User, Search, Lightbulb, Flag, Handshake, RefreshCw, Clock, ChevronDown, ChevronUp, Menu, BarChart3 } from 'lucide-react';\nimport { ModelStats } from '@/components/ModelStats';\nimport { saveGameRecord } from '@/utils/modelStats';"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);\n  const [showMoveHistory, setShowMoveHistory] = useState(false);\n  const chessRef = useRef<Chess>(new Chess());",
  "new_string": "  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);\n  const [showMoveHistory, setShowMoveHistory] = useState(false);\n  const [showStats, setShowStats] = useState(false);\n  const [statsRefreshTrigger, setStatsRefreshTrigger] = useState(0);\n  const chessRef = useRef<Chess>(new Chess());"
}
Now let me update the handleGameEnd function to save game records for AI vs AI games:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "  const handleGameEnd = useCallback((result: string) => {\n    stopClock();\n    setGameResult(result);\n    // Play appropriate game end sound (checkmate/draw sounds are played via onMoveComplete)\n    if (result.includes('resignation') || result.includes('time')) {\n      playSound('gameEnd');\n    }\n  }, [stopClock, playSound]);",
  "new_string": "  const handleGameEnd = useCallback((result: string) => {\n    stopClock();\n    setGameResult(result);\n    // Play appropriate game end sound (checkmate/draw sounds are played via onMoveComplete)\n    if (result.includes('resignation') || result.includes('time')) {\n      playSound('gameEnd');\n    }\n\n    // Save game record for AI vs AI games with model selection\n    if (settings.mode === 'ai-vs-ai' && settings.whitePlayer.model && settings.blackPlayer.model) {\n      let gameResult: 'white' | 'black' | 'draw' = 'draw';\n      if (result.toLowerCase().includes('white wins')) {\n        gameResult = 'white';\n      } else if (result.toLowerCase().includes('black wins')) {\n        gameResult = 'black';\n      }\n\n      saveGameRecord({\n        whiteModel: settings.whitePlayer.model,\n        whiteModelName: settings.whitePlayer.modelName || 'Unknown',\n        blackModel: settings.blackPlayer.model,\n        blackModelName: settings.blackPlayer.modelName || 'Unknown',\n        result: gameResult,\n        moves: chessRef.current.history().length,\n      });\n      setStatsRefreshTrigger(prev => prev + 1);\n    }\n  }, [stopClock, playSound, settings]);"
}
Now let me add the statistics button and display in the UI. Let me find a good location - probably in the right column with other info:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "offset": 870,
  "limit": 50
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "            {settings.mode === 'ai-vs-ai' && !gameState.isGameOver && (\n              <Card className=\"glass-card hidden sm:block\">\n                <CardContent className=\"py-3\">\n                  <p className=\"text-xs text-muted-foreground leading-relaxed\">\n                    Watch the AI models play against each other automatically.\n                  </p>\n                </CardContent>\n              </Card>\n            )}",
  "new_string": "            {settings.mode === 'ai-vs-ai' && !gameState.isGameOver && (\n              <Card className=\"glass-card hidden sm:block\">\n                <CardContent className=\"py-3\">\n                  <p className=\"text-xs text-muted-foreground leading-relaxed\">\n                    Watch the AI models play against each other automatically.\n                  </p>\n                </CardContent>\n              </Card>\n            )}\n\n            {/* Model Statistics - Only for AI vs AI mode with model selection */}\n            {settings.mode === 'ai-vs-ai' && settings.whitePlayer.model && (\n              <div className=\"space-y-2\">\n                <Button\n                  variant=\"ghost\"\n                  size=\"sm\"\n                  onClick={() => setShowStats(!showStats)}\n                  className=\"w-full flex items-center justify-between p-3 h-auto bg-card border border-border rounded-lg\"\n                  data-testid=\"toggle-stats-button\"\n                >\n                  <span className=\"text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1\">\n                    <BarChart3 className=\"w-3 h-3\" />\n                    Model Statistics\n                  </span>\n                  {showStats ? (\n                    <ChevronUp className=\"w-4 h-4 text-muted-foreground\" />\n                  ) : (\n                    <ChevronDown className=\"w-4 h-4 text-muted-foreground\" />\n                  )}\n                </Button>\n                {showStats && (\n                  <div className=\"animate-fade-in\">\n                    <ModelStats refreshTrigger={statsRefreshTrigger} />\n                  </div>\n                )}\n              </div>\n            )}"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "completed",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "completed",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "completed",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "completed",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "completed",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "completed",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "completed",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "in_progress",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}
Now let me verify the build works before writing the test:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npm run build 2>&1 | head -50",
  "description": "Build project to check for errors"
}
The build is successful. Now let me check if Playwright is set up and create a verification test:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && cat package.json | grep -A 5 '\"devDependencies\"'",
  "description": "Check Playwright in dev dependencies"
}

🔧 Tool: Glob
Input: {
  "pattern": "**/playwright.config.*"
}

🔧 Tool: Glob
Input: {
  "pattern": "**/*.spec.ts"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && ls -la",
  "description": "List directory contents"
}
Let me check the test-results folder and create a Playwright config:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\playwright.config.ts",
  "content": "import { defineConfig, devices } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: '.',\n  testMatch: '*.spec.ts',\n  fullyParallel: true,\n  forbidOnly: !!process.env.CI,\n  retries: 0,\n  workers: 1,\n  reporter: 'list',\n  use: {\n    baseURL: 'http://localhost:5173',\n    trace: 'on-first-retry',\n  },\n  projects: [\n    {\n      name: 'chromium',\n      use: { ...devices['Desktop Chrome'] },\n    },\n  ],\n  webServer: {\n    command: 'npm run dev',\n    url: 'http://localhost:5173',\n    reuseExistingServer: true,\n    timeout: 120 * 1000,\n  },\n});\n"
}
Now let me create a Playwright test to verify the feature:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\multi-model-verification.spec.ts",
  "content": "import { test, expect } from '@playwright/test';\n\ntest.describe('Multi-Model Comparison Feature', () => {\n  test.beforeEach(async ({ page }) => {\n    await page.goto('/');\n  });\n\n  test('should show AI vs AI mode selection', async ({ page }) => {\n    // Find and click AI vs AI mode button\n    const aiVsAiButton = page.locator('button:has-text(\"AI vs AI\")');\n    await expect(aiVsAiButton).toBeVisible();\n    await aiVsAiButton.click();\n\n    // Verify AI vs AI mode is selected\n    await expect(aiVsAiButton).toHaveClass(/bg-primary/);\n  });\n\n  test('should show model selection mode toggle when AI vs AI is selected', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Check for model selection mode buttons\n    const modelSelectionButton = page.locator('[data-testid=\"model-selection-mode\"]');\n    const difficultySelectionButton = page.locator('[data-testid=\"difficulty-selection-mode\"]');\n\n    await expect(modelSelectionButton).toBeVisible();\n    await expect(difficultySelectionButton).toBeVisible();\n\n    // Verify Compare Models is default/selected\n    await expect(modelSelectionButton).toContainText('Compare Models');\n  });\n\n  test('should show model dropdowns when Compare Models mode is selected', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Check for model selection dropdowns\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    const blackModelSelect = page.locator('[data-testid=\"black-model-select\"]');\n\n    await expect(whiteModelSelect).toBeVisible();\n    await expect(blackModelSelect).toBeVisible();\n  });\n\n  test('should have available model options in dropdowns', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Check white model dropdown has options\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await expect(whiteModelSelect).toBeVisible();\n\n    // Check for expected model names in the dropdown\n    const options = whiteModelSelect.locator('option');\n    const count = await options.count();\n    expect(count).toBeGreaterThanOrEqual(4); // At least 4 models should be available\n\n    // Verify specific model names\n    const optionTexts = await options.allTextContents();\n    expect(optionTexts.some(t => t.includes('Llama'))).toBeTruthy();\n    expect(optionTexts.some(t => t.includes('DeepSeek'))).toBeTruthy();\n  });\n\n  test('should be able to select different models for white and black', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Select different models\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    const blackModelSelect = page.locator('[data-testid=\"black-model-select\"]');\n\n    await whiteModelSelect.selectOption({ index: 0 }); // First model\n    await blackModelSelect.selectOption({ index: 2 }); // Third model\n\n    // Verify selections are different\n    const whiteValue = await whiteModelSelect.inputValue();\n    const blackValue = await blackModelSelect.inputValue();\n    expect(whiteValue).not.toEqual(blackValue);\n  });\n\n  test('should switch to difficulty mode when By Difficulty is clicked', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Click difficulty mode\n    const difficultyButton = page.locator('[data-testid=\"difficulty-selection-mode\"]');\n    await difficultyButton.click();\n\n    // Verify model selects are gone and difficulty selects are shown\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await expect(whiteModelSelect).not.toBeVisible();\n\n    // Difficulty select should be visible (check for beginner option)\n    await expect(page.locator('option:has-text(\"Beginner\")')).toBeVisible();\n  });\n\n  test('should start game with selected models and show model names in player cards', async ({ page }) => {\n    // Set up an API key (mock for test)\n    await page.locator('input[type=\"password\"]').fill('sk-test-key-for-testing-purposes');\n\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Select specific models\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await whiteModelSelect.selectOption({ label: 'Llama 3.2 3B' });\n\n    const blackModelSelect = page.locator('[data-testid=\"black-model-select\"]');\n    await blackModelSelect.selectOption({ label: 'DeepSeek Chat' });\n\n    // Start game\n    await page.locator('button:has-text(\"Start Game\")').click();\n\n    // Wait for game to load\n    await page.waitForSelector('[data-testid=\"white-player-badge\"]', { timeout: 5000 });\n\n    // Verify model names are displayed in player badges\n    const whiteBadge = page.locator('[data-testid=\"white-player-badge\"]');\n    const blackBadge = page.locator('[data-testid=\"black-player-badge\"]');\n\n    await expect(whiteBadge).toContainText('Llama 3.2 3B');\n    await expect(blackBadge).toContainText('DeepSeek Chat');\n  });\n\n  test('should show statistics toggle button in AI vs AI mode', async ({ page }) => {\n    // Set up an API key\n    await page.locator('input[type=\"password\"]').fill('sk-test-key-for-testing-purposes');\n\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Start game\n    await page.locator('button:has-text(\"Start Game\")').click();\n\n    // Wait for game to load\n    await page.waitForSelector('[data-testid=\"toggle-stats-button\"]', { timeout: 5000 });\n\n    // Verify stats button is visible\n    const statsButton = page.locator('[data-testid=\"toggle-stats-button\"]');\n    await expect(statsButton).toBeVisible();\n    await expect(statsButton).toContainText('Model Statistics');\n  });\n\n  test('should toggle statistics panel when button is clicked', async ({ page }) => {\n    // Set up an API key\n    await page.locator('input[type=\"password\"]').fill('sk-test-key-for-testing-purposes');\n\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Start game\n    await page.locator('button:has-text(\"Start Game\")').click();\n\n    // Wait for stats button\n    await page.waitForSelector('[data-testid=\"toggle-stats-button\"]', { timeout: 5000 });\n\n    // Click to show stats\n    await page.locator('[data-testid=\"toggle-stats-button\"]').click();\n\n    // Verify stats panel is shown\n    const statsCard = page.locator('[data-testid=\"model-stats-card\"]');\n    await expect(statsCard).toBeVisible();\n\n    // Click again to hide\n    await page.locator('[data-testid=\"toggle-stats-button\"]').click();\n\n    // Verify stats panel is hidden\n    await expect(statsCard).not.toBeVisible();\n  });\n});\n"
}
Now let's run the Playwright test:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npx playwright test multi-model-verification.spec.ts --reporter=list 2>&1 | head -100",
  "description": "Run Playwright verification test",
  "timeout": 180000
}
Good progress! 7 out of 9 tests passed. Let me fix the two failing tests. The first failure is due to strict mode detecting multiple elements, and the second is due to the element being hidden on mobile. Let me update the test:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\multi-model-verification.spec.ts",
  "old_string": "  test('should switch to difficulty mode when By Difficulty is clicked', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Click difficulty mode\n    const difficultyButton = page.locator('[data-testid=\"difficulty-selection-mode\"]');\n    await difficultyButton.click();\n\n    // Verify model selects are gone and difficulty selects are shown\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await expect(whiteModelSelect).not.toBeVisible();\n\n    // Difficulty select should be visible (check for beginner option)\n    await expect(page.locator('option:has-text(\"Beginner\")')).toBeVisible();\n  });",
  "new_string": "  test('should switch to difficulty mode when By Difficulty is clicked', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Click difficulty mode\n    const difficultyButton = page.locator('[data-testid=\"difficulty-selection-mode\"]');\n    await difficultyButton.click();\n\n    // Verify model selects are gone and difficulty selects are shown\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await expect(whiteModelSelect).not.toBeVisible();\n\n    // Difficulty select should be visible (check for beginner option - use first())\n    await expect(page.locator('option:has-text(\"Beginner\")').first()).toBeVisible();\n  });"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\multi-model-verification.spec.ts",
  "old_string": "  test('should start game with selected models and show model names in player cards', async ({ page }) => {\n    // Set up an API key (mock for test)\n    await page.locator('input[type=\"password\"]').fill('sk-test-key-for-testing-purposes');\n\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Select specific models\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await whiteModelSelect.selectOption({ label: 'Llama 3.2 3B' });\n\n    const blackModelSelect = page.locator('[data-testid=\"black-model-select\"]');\n    await blackModelSelect.selectOption({ label: 'DeepSeek Chat' });\n\n    // Start game\n    await page.locator('button:has-text(\"Start Game\")').click();\n\n    // Wait for game to load\n    await page.waitForSelector('[data-testid=\"white-player-badge\"]', { timeout: 5000 });\n\n    // Verify model names are displayed in player badges\n    const whiteBadge = page.locator('[data-testid=\"white-player-badge\"]');\n    const blackBadge = page.locator('[data-testid=\"black-player-badge\"]');\n\n    await expect(whiteBadge).toContainText('Llama 3.2 3B');\n    await expect(blackBadge).toContainText('DeepSeek Chat');\n  });",
  "new_string": "  test('should start game with selected models and show model names in player cards', async ({ page }) => {\n    // Set up an API key (mock for test)\n    await page.locator('input[type=\"password\"]').fill('sk-test-key-for-testing-purposes');\n\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Select specific models\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await whiteModelSelect.selectOption({ label: 'Llama 3.2 3B' });\n\n    const blackModelSelect = page.locator('[data-testid=\"black-model-select\"]');\n    await blackModelSelect.selectOption({ label: 'DeepSeek Chat' });\n\n    // Start game\n    await page.locator('button:has-text(\"Start Game\")').click();\n\n    // Wait for game to load - use the desktop badge which is always in DOM\n    await page.waitForSelector('[data-testid=\"white-player-badge-desktop\"]', { timeout: 5000 });\n\n    // Verify model names are displayed in player badges (use desktop version which is more stable)\n    const whiteBadgeDesktop = page.locator('[data-testid=\"white-player-badge-desktop\"]');\n    const blackBadgeDesktop = page.locator('[data-testid=\"black-player-badge-desktop\"]');\n\n    await expect(whiteBadgeDesktop).toContainText('Llama 3.2 3B');\n    await expect(blackBadgeDesktop).toContainText('DeepSeek Chat');\n  });"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npx playwright test multi-model-verification.spec.ts --reporter=list 2>&1 | head -50",
  "description": "Run Playwright verification test again",
  "timeout": 180000
}
8 out of 9 passed now. The remaining test is checking option visibility which is tricky with HTML select elements. Let me fix that test to check for the select element's existence instead:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\multi-model-verification.spec.ts",
  "old_string": "  test('should switch to difficulty mode when By Difficulty is clicked', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Click difficulty mode\n    const difficultyButton = page.locator('[data-testid=\"difficulty-selection-mode\"]');\n    await difficultyButton.click();\n\n    // Verify model selects are gone and difficulty selects are shown\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await expect(whiteModelSelect).not.toBeVisible();\n\n    // Difficulty select should be visible (check for beginner option - use first())\n    await expect(page.locator('option:has-text(\"Beginner\")').first()).toBeVisible();\n  });",
  "new_string": "  test('should switch to difficulty mode when By Difficulty is clicked', async ({ page }) => {\n    // Select AI vs AI mode\n    await page.locator('button:has-text(\"AI vs AI\")').click();\n\n    // Click difficulty mode\n    const difficultyButton = page.locator('[data-testid=\"difficulty-selection-mode\"]');\n    await difficultyButton.click();\n\n    // Verify model selects are gone\n    const whiteModelSelect = page.locator('[data-testid=\"white-model-select\"]');\n    await expect(whiteModelSelect).not.toBeVisible();\n\n    // Verify the difficulty selection mode button is now active (has primary bg)\n    await expect(difficultyButton).toHaveClass(/bg-primary/);\n\n    // Verify the compare models button is no longer active\n    const modelSelectionButton = page.locator('[data-testid=\"model-selection-mode\"]');\n    await expect(modelSelectionButton).not.toHaveClass(/bg-primary/);\n  });"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npx playwright test multi-model-verification.spec.ts --reporter=list 2>&1 | head -30",
  "description": "Run Playwright verification test final attempt",
  "timeout": 180000
}
All 9 tests pass. Now let me clean up by deleting the test file and Playwright config as instructed:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && rm multi-model-verification.spec.ts playwright.config.ts",
  "description": "Delete temporary verification test files"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Extend type definitions to support model selection",
      "status": "completed",
      "activeForm": "Extending type definitions for model selection"
    },
    {
      "content": "Add model configuration with available LLM models",
      "status": "completed",
      "activeForm": "Adding model configuration with available LLM models"
    },
    {
      "content": "Update openrouter.ts to accept model as direct parameter",
      "status": "completed",
      "activeForm": "Updating openrouter.ts to accept model parameter"
    },
    {
      "content": "Add model selector UI in GameSetup.tsx for AI vs AI mode",
      "status": "completed",
      "activeForm": "Adding model selector UI in GameSetup.tsx"
    },
    {
      "content": "Display model names in player cards in Game.tsx",
      "status": "completed",
      "activeForm": "Displaying model names in player cards"
    },
    {
      "content": "Create statistics tracking system for model win rates",
      "status": "completed",
      "activeForm": "Creating statistics tracking system"
    },
    {
      "content": "Add statistics display component",
      "status": "completed",
      "activeForm": "Adding statistics display component"
    },
    {
      "content": "Verify implementation with Playwright test",
      "status": "completed",
      "activeForm": "Verifying implementation with Playwright test"
    }
  ]
}
<summary>
## Summary: Multi-Model Comparison Feature

### Changes Implemented
- Added model selection UI in AI vs AI mode allowing users to select specific LLM models for each AI player
- Created a toggle between "Compare Models" (direct model selection) and "By Difficulty" (legacy mode)
- Model names are now displayed in player cards during gameplay instead of just difficulty levels
- Implemented a statistics tracking system that stores game records in localStorage
- Created a collapsible statistics panel showing win rates per model, wins/losses/draws counts
- Added 6 available models: Llama 3.2 3B, Llama 3.1 8B, Gemini 2.0 Flash, DeepSeek Chat, Qwen 2.5 7B, and Phi-3 Mini

### Files Modified
- `src/types/chess.ts` - Added AIModel, ModelStats, GameRecord types and AVAILABLE_MODELS constant; extended PlayerConfig with model/modelName fields
- `src/utils/openrouter.ts` - Added getAIMoveWithModel function for direct model selection
- `src/utils/modelStats.ts` - New file for statistics storage and retrieval (getGameRecords, saveGameRecord, getModelStats, getHeadToHead, clearAllStats)
- `src/components/GameSetup.tsx` - Added model selection dropdowns and mode toggle for AI vs AI
- `src/components/Game.tsx` - Updated player badges to display model names; integrated statistics tracking on game end; added collapsible statistics panel
- `src/components/ModelStats.tsx` - New component for displaying model win rate statistics
- `src/hooks/useChessGame.ts` - Updated makeAIMove to support direct model selection via getAIMoveWithModel

### Verification Status
- All 9 Playwright tests passed successfully, verifying:
  - AI vs AI mode selection works
  - Model selection mode toggle appears
  - Model dropdowns are visible and populated with available models
  - Different models can be selected for white and black
  - Mode switching between model selection and difficulty selection works
  - Game starts with selected models and displays model names in player cards
  - Statistics toggle button appears in AI vs AI mode
  - Statistics panel toggles correctly when clicked

### Notes for Developer
- Statistics are stored in localStorage under 'ai_chess_model_stats' key
- Models list can be expanded by adding entries to AVAILABLE_MODELS in src/types/chess.ts
- Game results are only tracked for AI vs AI games with direct model selection enabled
- The statistics panel includes a clear button to reset all tracking data
</summary>