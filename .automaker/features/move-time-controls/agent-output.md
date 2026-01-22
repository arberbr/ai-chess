
🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "in_progress",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "pending",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Implement time control feature",
      "status": "pending",
      "activeForm": "Implementing time control feature"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}

🔧 Tool: Task
Input: {
  "description": "Explore chess codebase structure",
  "prompt": "Explore the codebase at D:\\_CODE\\ai-chess to understand its structure. I need to implement a time controls feature for a chess game. Please identify:\n\n1. The overall project structure (folder layout, key files)\n2. How the game state is managed (stores, contexts, etc.)\n3. The main game component and how moves are handled\n4. Any existing timer or clock-related code\n5. The UI patterns used (CSS, component structure, etc.)\n6. How player turns are tracked\n\nBe thorough - this is a \"medium\" level exploration. Report back with a detailed summary of what you find.",
  "subagent_type": "Explore"
}

🔧 Tool: Bash
Input: {
  "command": "cd /d D:\\_CODE\\ai-chess && find . -type f -name \"*.json\" -o -name \"*.ts\" -o -name \"*.tsx\" -o -name \"*.html\" | head -50",
  "description": "List key project files"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess"
}

🔧 Tool: Bash
Input: {
  "command": "ls -la \"D:\\_CODE\\ai-chess\"",
  "description": "List root directory contents"
}

🔧 Tool: Glob
Input: {
  "pattern": "**/*.{ts,tsx,json,html,css}",
  "path": "D:\\_CODE\\ai-chess"
}

🔧 Tool: Bash
Input: {
  "command": "find \"D:\\_CODE\\ai-chess/src\" -type f \\( -name \"*.ts\" -o -name \"*.tsx\" -o -name \"*.css\" \\) | head -50",
  "description": "Find source files excluding node_modules"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/package.json"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/README.md"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/types/chess.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/hooks/useChessGame.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/Game.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/GameStatus.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/ChessBoard.tsx",
  "limit": 100
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/index.css"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/utils/chess.ts",
  "limit": 80
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/App.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/GameSetup.tsx",
  "limit": 100
}

🔧 Tool: Grep
Input: {
  "pattern": "Clock|Timer|Time",
  "path": "D:\\_CODE\\ai-chess/src",
  "output_mode": "files_with_matches"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/MoveHistory.tsx"
}

🔧 Tool: Bash
Input: {
  "command": "find \"D:\\_CODE\\ai-chess/src\" -name \"*.tsx\" -o -name \"*.ts\" | grep -v node_modules",
  "description": "List all source TypeScript files"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/hooks/useHints.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/utils/openrouter.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/components/CapturedPieces.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess/src/utils/chess.ts",
  "offset": 80
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "in_progress",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Implement time control feature",
      "status": "pending",
      "activeForm": "Implementing time control feature"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me read the key files to understand the exact structure I'll be working with:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\types\\chess.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameStatus.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx"
}
Now let me also read the GameSetup component to understand how settings are configured:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx"
}
Now I have a good understanding of the codebase. Let me plan my implementation:

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "in_progress",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "pending",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "pending",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "pending",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Integrate clock with useChessGame hook",
      "status": "pending",
      "activeForm": "Integrating clock with useChessGame hook"
    },
    {
      "content": "Update Game component to show clocks",
      "status": "pending",
      "activeForm": "Updating Game component to show clocks"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "pending",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me implement the time controls feature. I'll start by adding the necessary types:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\types\\chess.ts",
  "old_string": "// Default hint limit per game\nexport const DEFAULT_MAX_HINTS = 3;",
  "new_string": "// Default hint limit per game\nexport const DEFAULT_MAX_HINTS = 3;\n\n// Time control types\nexport type TimeControlType = 'none' | 'blitz' | 'rapid' | 'classical';\n\nexport interface TimeControlPreset {\n  type: TimeControlType;\n  label: string;\n  description: string;\n  initialTimeMs: number; // Initial time in milliseconds\n  incrementMs: number; // Increment per move in milliseconds\n}\n\nexport const TIME_CONTROL_PRESETS: Record<TimeControlType, TimeControlPreset> = {\n  none: {\n    type: 'none',\n    label: 'No Time Limit',\n    description: 'Play without time pressure',\n    initialTimeMs: 0,\n    incrementMs: 0,\n  },\n  blitz: {\n    type: 'blitz',\n    label: 'Blitz',\n    description: '5 min + 0 sec',\n    initialTimeMs: 5 * 60 * 1000, // 5 minutes\n    incrementMs: 0,\n  },\n  rapid: {\n    type: 'rapid',\n    label: 'Rapid',\n    description: '10 min + 5 sec',\n    initialTimeMs: 10 * 60 * 1000, // 10 minutes\n    incrementMs: 5 * 1000, // 5 seconds\n  },\n  classical: {\n    type: 'classical',\n    label: 'Classical',\n    description: '30 min + 10 sec',\n    initialTimeMs: 30 * 60 * 1000, // 30 minutes\n    incrementMs: 10 * 1000, // 10 seconds\n  },\n};\n\nexport interface TimeControlSettings {\n  type: TimeControlType;\n  initialTimeMs: number;\n  incrementMs: number;\n}\n\nexport interface ClockState {\n  whiteTimeMs: number;\n  blackTimeMs: number;\n  activePlayer: PieceColor | null;\n  isRunning: boolean;\n}\n\n// Low time warning threshold (30 seconds)\nexport const LOW_TIME_WARNING_MS = 30 * 1000;\n// Critical time warning threshold (10 seconds)\nexport const CRITICAL_TIME_WARNING_MS = 10 * 1000;"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "completed",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "in_progress",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "pending",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "pending",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Integrate clock with useChessGame hook",
      "status": "pending",
      "activeForm": "Integrating clock with useChessGame hook"
    },
    {
      "content": "Update Game component to show clocks",
      "status": "pending",
      "activeForm": "Updating Game component to show clocks"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "pending",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me create the useChessClock hook:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessClock.ts",
  "content": "import { useState, useCallback, useRef, useEffect } from 'react';\nimport { PieceColor, TimeControlSettings, ClockState } from '../types/chess';\n\ninterface UseChessClockOptions {\n  timeControl: TimeControlSettings;\n  onTimeOut?: (color: PieceColor) => void;\n}\n\ninterface UseChessClockReturn {\n  clockState: ClockState;\n  startClock: (player: PieceColor) => void;\n  stopClock: () => void;\n  switchPlayer: (newActivePlayer: PieceColor) => void;\n  resetClock: () => void;\n  addIncrement: (player: PieceColor) => void;\n  isTimeControlEnabled: boolean;\n}\n\nconst TICK_INTERVAL_MS = 100; // Update every 100ms for smooth display\n\nexport function useChessClock({\n  timeControl,\n  onTimeOut,\n}: UseChessClockOptions): UseChessClockReturn {\n  const isTimeControlEnabled = timeControl.type !== 'none' && timeControl.initialTimeMs > 0;\n\n  const [clockState, setClockState] = useState<ClockState>(() => ({\n    whiteTimeMs: timeControl.initialTimeMs,\n    blackTimeMs: timeControl.initialTimeMs,\n    activePlayer: null,\n    isRunning: false,\n  }));\n\n  const intervalRef = useRef<number | null>(null);\n  const lastTickRef = useRef<number>(0);\n  const onTimeOutRef = useRef(onTimeOut);\n\n  // Keep callback ref up to date\n  useEffect(() => {\n    onTimeOutRef.current = onTimeOut;\n  }, [onTimeOut]);\n\n  // Clear interval on unmount\n  useEffect(() => {\n    return () => {\n      if (intervalRef.current !== null) {\n        clearInterval(intervalRef.current);\n      }\n    };\n  }, []);\n\n  // Main timer tick effect\n  useEffect(() => {\n    if (!isTimeControlEnabled || !clockState.isRunning || !clockState.activePlayer) {\n      if (intervalRef.current !== null) {\n        clearInterval(intervalRef.current);\n        intervalRef.current = null;\n      }\n      return;\n    }\n\n    lastTickRef.current = Date.now();\n\n    intervalRef.current = window.setInterval(() => {\n      const now = Date.now();\n      const elapsed = now - lastTickRef.current;\n      lastTickRef.current = now;\n\n      setClockState((prev) => {\n        if (!prev.isRunning || !prev.activePlayer) return prev;\n\n        const timeKey = prev.activePlayer === 'w' ? 'whiteTimeMs' : 'blackTimeMs';\n        const newTime = Math.max(0, prev[timeKey] - elapsed);\n\n        // Check for timeout\n        if (newTime === 0 && onTimeOutRef.current) {\n          // Schedule the callback to run after state update\n          setTimeout(() => onTimeOutRef.current?.(prev.activePlayer!), 0);\n          return {\n            ...prev,\n            [timeKey]: 0,\n            isRunning: false,\n          };\n        }\n\n        return {\n          ...prev,\n          [timeKey]: newTime,\n        };\n      });\n    }, TICK_INTERVAL_MS);\n\n    return () => {\n      if (intervalRef.current !== null) {\n        clearInterval(intervalRef.current);\n        intervalRef.current = null;\n      }\n    };\n  }, [isTimeControlEnabled, clockState.isRunning, clockState.activePlayer]);\n\n  const startClock = useCallback(\n    (player: PieceColor) => {\n      if (!isTimeControlEnabled) return;\n\n      setClockState((prev) => ({\n        ...prev,\n        activePlayer: player,\n        isRunning: true,\n      }));\n    },\n    [isTimeControlEnabled]\n  );\n\n  const stopClock = useCallback(() => {\n    setClockState((prev) => ({\n      ...prev,\n      isRunning: false,\n    }));\n  }, []);\n\n  const switchPlayer = useCallback(\n    (newActivePlayer: PieceColor) => {\n      if (!isTimeControlEnabled) return;\n\n      // Add increment to the player who just moved (the opposite of newActivePlayer)\n      const justMoved = newActivePlayer === 'w' ? 'b' : 'w';\n\n      setClockState((prev) => {\n        const timeKey = justMoved === 'w' ? 'whiteTimeMs' : 'blackTimeMs';\n        return {\n          ...prev,\n          [timeKey]: prev[timeKey] + timeControl.incrementMs,\n          activePlayer: newActivePlayer,\n          isRunning: true,\n        };\n      });\n    },\n    [isTimeControlEnabled, timeControl.incrementMs]\n  );\n\n  const addIncrement = useCallback(\n    (player: PieceColor) => {\n      if (!isTimeControlEnabled || timeControl.incrementMs === 0) return;\n\n      setClockState((prev) => {\n        const timeKey = player === 'w' ? 'whiteTimeMs' : 'blackTimeMs';\n        return {\n          ...prev,\n          [timeKey]: prev[timeKey] + timeControl.incrementMs,\n        };\n      });\n    },\n    [isTimeControlEnabled, timeControl.incrementMs]\n  );\n\n  const resetClock = useCallback(() => {\n    if (intervalRef.current !== null) {\n      clearInterval(intervalRef.current);\n      intervalRef.current = null;\n    }\n\n    setClockState({\n      whiteTimeMs: timeControl.initialTimeMs,\n      blackTimeMs: timeControl.initialTimeMs,\n      activePlayer: null,\n      isRunning: false,\n    });\n  }, [timeControl.initialTimeMs]);\n\n  return {\n    clockState,\n    startClock,\n    stopClock,\n    switchPlayer,\n    resetClock,\n    addIncrement,\n    isTimeControlEnabled,\n  };\n}\n"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "completed",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "completed",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "in_progress",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "pending",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Integrate clock with useChessGame hook",
      "status": "pending",
      "activeForm": "Integrating clock with useChessGame hook"
    },
    {
      "content": "Update Game component to show clocks",
      "status": "pending",
      "activeForm": "Updating Game component to show clocks"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "pending",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me create the ChessClock component:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\ChessClock.tsx",
  "content": "import React from 'react';\nimport { Card, CardContent } from '@/components/ui/card';\nimport { PieceColor, ClockState, LOW_TIME_WARNING_MS, CRITICAL_TIME_WARNING_MS } from '@/types/chess';\nimport { Clock, AlertTriangle } from 'lucide-react';\n\ninterface ChessClockProps {\n  clockState: ClockState;\n  currentTurn: PieceColor;\n  isGameOver: boolean;\n}\n\nfunction formatTime(ms: number): string {\n  if (ms <= 0) return '0:00';\n\n  const totalSeconds = Math.ceil(ms / 1000);\n  const minutes = Math.floor(totalSeconds / 60);\n  const seconds = totalSeconds % 60;\n\n  if (minutes >= 60) {\n    const hours = Math.floor(minutes / 60);\n    const remainingMinutes = minutes % 60;\n    return `${hours}:${remainingMinutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;\n  }\n\n  return `${minutes}:${seconds.toString().padStart(2, '0')}`;\n}\n\nfunction getTimeWarningClass(timeMs: number, isActive: boolean): string {\n  if (timeMs <= CRITICAL_TIME_WARNING_MS) {\n    return isActive ? 'text-red-500 animate-pulse' : 'text-red-500';\n  }\n  if (timeMs <= LOW_TIME_WARNING_MS) {\n    return 'text-amber-500';\n  }\n  return '';\n}\n\ninterface SingleClockProps {\n  timeMs: number;\n  color: PieceColor;\n  isActive: boolean;\n  isGameOver: boolean;\n}\n\nconst SingleClock: React.FC<SingleClockProps> = ({ timeMs, color, isActive, isGameOver }) => {\n  const warningClass = getTimeWarningClass(timeMs, isActive);\n  const isWhite = color === 'w';\n  const isCritical = timeMs <= CRITICAL_TIME_WARNING_MS;\n  const isLowTime = timeMs <= LOW_TIME_WARNING_MS;\n\n  return (\n    <div\n      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${\n        isActive && !isGameOver\n          ? isWhite\n            ? 'bg-white/20 ring-2 ring-white/50'\n            : 'bg-gray-800/50 ring-2 ring-gray-500/50'\n          : 'bg-muted/30'\n      }`}\n      data-testid={`clock-${isWhite ? 'white' : 'black'}`}\n    >\n      <div className=\"flex items-center gap-1.5\">\n        <span className=\"text-lg\">{isWhite ? '♔' : '♚'}</span>\n        {isLowTime && !isGameOver && (\n          <AlertTriangle className={`w-3.5 h-3.5 ${isCritical ? 'text-red-500' : 'text-amber-500'}`} />\n        )}\n      </div>\n      <div\n        className={`font-mono text-lg font-semibold tabular-nums ${warningClass} ${\n          !warningClass && (isActive && !isGameOver ? 'text-foreground' : 'text-muted-foreground')\n        }`}\n      >\n        {formatTime(timeMs)}\n      </div>\n    </div>\n  );\n};\n\nexport const ChessClock: React.FC<ChessClockProps> = ({ clockState, currentTurn, isGameOver }) => {\n  return (\n    <Card className=\"glass-card\" data-testid=\"chess-clock\">\n      <CardContent className=\"py-2 px-3\">\n        <div className=\"flex items-center justify-between gap-2\">\n          {/* White clock */}\n          <SingleClock\n            timeMs={clockState.whiteTimeMs}\n            color=\"w\"\n            isActive={currentTurn === 'w'}\n            isGameOver={isGameOver}\n          />\n\n          {/* Clock icon in the middle */}\n          <div className=\"flex items-center text-muted-foreground\">\n            <Clock className=\"w-4 h-4\" />\n          </div>\n\n          {/* Black clock */}\n          <SingleClock\n            timeMs={clockState.blackTimeMs}\n            color=\"b\"\n            isActive={currentTurn === 'b'}\n            isGameOver={isGameOver}\n          />\n        </div>\n      </CardContent>\n    </Card>\n  );\n};\n\nexport default ChessClock;\n"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "completed",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "completed",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "completed",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "in_progress",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Integrate clock with useChessGame hook",
      "status": "pending",
      "activeForm": "Integrating clock with useChessGame hook"
    },
    {
      "content": "Update Game component to show clocks",
      "status": "pending",
      "activeForm": "Updating Game component to show clocks"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "pending",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me update the GameSetup component to allow time control selection. First let me update the GameSettings type to include time control:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\types\\chess.ts",
  "old_string": "export interface GameSettings {\n  mode: GameMode;\n  whitePlayer: PlayerConfig;\n  blackPlayer: PlayerConfig;\n}",
  "new_string": "export interface GameSettings {\n  mode: GameMode;\n  whitePlayer: PlayerConfig;\n  blackPlayer: PlayerConfig;\n  timeControl: TimeControlSettings;\n}"
}
Now update GameSetup.tsx to include time control selection:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "import { GameMode, DifficultyLevel, GameSettings, PlayerConfig, AnimationSettings, AnimationSpeed } from '@/types/chess';\nimport { Bot, User, Crown, Zap, Brain, Sparkles, Eye, EyeOff, ExternalLink } from 'lucide-react';",
  "new_string": "import { GameMode, DifficultyLevel, GameSettings, PlayerConfig, AnimationSettings, AnimationSpeed, TimeControlType, TIME_CONTROL_PRESETS } from '@/types/chess';\nimport { Bot, User, Crown, Zap, Brain, Sparkles, Eye, EyeOff, ExternalLink, Clock } from 'lucide-react';"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "const ANIMATION_SPEED_OPTIONS: { value: AnimationSpeed; label: string }[] = [\n  { value: 'slow', label: 'Slow' },\n  { value: 'normal', label: 'Normal' },\n  { value: 'fast', label: 'Fast' },\n];",
  "new_string": "const ANIMATION_SPEED_OPTIONS: { value: AnimationSpeed; label: string }[] = [\n  { value: 'slow', label: 'Slow' },\n  { value: 'normal', label: 'Normal' },\n  { value: 'fast', label: 'Fast' },\n];\n\nconst TIME_CONTROL_OPTIONS: { value: TimeControlType; label: string; description: string }[] = [\n  { value: 'none', label: 'No Limit', description: 'Play without time pressure' },\n  { value: 'blitz', label: 'Blitz', description: '5 min + 0 sec' },\n  { value: 'rapid', label: 'Rapid', description: '10 min + 5 sec' },\n  { value: 'classical', label: 'Classical', description: '30 min + 10 sec' },\n];"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "const [apiKey, setApiKey] = useState(() => localStorage.getItem('openrouter_api_key') || '');\n  const [showApiKey, setShowApiKey] = useState(false);",
  "new_string": "const [apiKey, setApiKey] = useState(() => localStorage.getItem('openrouter_api_key') || '');\n  const [showApiKey, setShowApiKey] = useState(false);\n  const [timeControlType, setTimeControlType] = useState<TimeControlType>('none');"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "onStartGame({ mode, whitePlayer, blackPlayer }, apiKey);",
  "new_string": "const timeControlPreset = TIME_CONTROL_PRESETS[timeControlType];\n    const timeControl = {\n      type: timeControlType,\n      initialTimeMs: timeControlPreset.initialTimeMs,\n      incrementMs: timeControlPreset.incrementMs,\n    };\n\n    onStartGame({ mode, whitePlayer, blackPlayer, timeControl }, apiKey);"
}
Now let me add the time control selection UI. I need to find a good place to add it, after the animation settings section:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\GameSetup.tsx",
  "old_string": "{/* Animation Settings */}\n          <div className=\"space-y-2 pt-2 border-t border-border/50\">\n            <label className=\"block text-xs font-medium text-muted-foreground uppercase tracking-wider\">\n              Animation\n            </label>\n            <div className=\"flex items-center gap-3\">\n              <Button\n                variant={animationSettings.enabled ? 'default' : 'outline'}\n                size=\"sm\"\n                onClick={() => onAnimationSettingsChange({ ...animationSettings, enabled: !animationSettings.enabled })}\n                className={`h-9 rounded-lg transition-all ${\n                  animationSettings.enabled\n                    ? 'bg-primary text-primary-foreground'\n                    : 'border-border bg-card hover:bg-muted text-muted-foreground'\n                }`}\n                data-testid=\"animation-toggle\"\n              >\n                {animationSettings.enabled ? 'On' : 'Off'}\n              </Button>\n              {animationSettings.enabled && (\n                <Select\n                  value={animationSettings.speed}\n                  onChange={(e) => onAnimationSettingsChange({ ...animationSettings, speed: e.target.value as AnimationSpeed })}\n                  className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm flex-1\"\n                  data-testid=\"animation-speed-select\"\n                >\n                  {ANIMATION_SPEED_OPTIONS.map((opt) => (\n                    <option key={opt.value} value={opt.value}>\n                      {opt.label}\n                    </option>\n                  ))}\n                </Select>\n              )}\n            </div>\n            <p className=\"text-xs text-muted-foreground\">\n              {animationSettings.enabled\n                ? 'Pieces will smoothly glide to their destination'\n                : 'Pieces will instantly move (faster play)'}\n            </p>\n          </div>",
  "new_string": "{/* Time Control Settings */}\n          <div className=\"space-y-2 pt-2 border-t border-border/50\">\n            <label className=\"block text-xs font-medium text-muted-foreground uppercase tracking-wider\">\n              Time Control\n            </label>\n            <div className=\"grid grid-cols-2 gap-2\">\n              {TIME_CONTROL_OPTIONS.map((option) => (\n                <Button\n                  key={option.value}\n                  variant={timeControlType === option.value ? 'default' : 'outline'}\n                  size=\"sm\"\n                  onClick={() => setTimeControlType(option.value)}\n                  className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${\n                    timeControlType === option.value\n                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'\n                      : 'border-border bg-card hover:bg-muted text-foreground'\n                  }`}\n                  data-testid={`time-control-${option.value}`}\n                >\n                  <div className=\"flex items-center gap-1\">\n                    <Clock className=\"w-3 h-3\" />\n                    <span className=\"text-xs font-medium\">{option.label}</span>\n                  </div>\n                  <span className={`text-[10px] ${timeControlType === option.value ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>\n                    {option.description}\n                  </span>\n                </Button>\n              ))}\n            </div>\n          </div>\n\n          {/* Animation Settings */}\n          <div className=\"space-y-2 pt-2 border-t border-border/50\">\n            <label className=\"block text-xs font-medium text-muted-foreground uppercase tracking-wider\">\n              Animation\n            </label>\n            <div className=\"flex items-center gap-3\">\n              <Button\n                variant={animationSettings.enabled ? 'default' : 'outline'}\n                size=\"sm\"\n                onClick={() => onAnimationSettingsChange({ ...animationSettings, enabled: !animationSettings.enabled })}\n                className={`h-9 rounded-lg transition-all ${\n                  animationSettings.enabled\n                    ? 'bg-primary text-primary-foreground'\n                    : 'border-border bg-card hover:bg-muted text-muted-foreground'\n                }`}\n                data-testid=\"animation-toggle\"\n              >\n                {animationSettings.enabled ? 'On' : 'Off'}\n              </Button>\n              {animationSettings.enabled && (\n                <Select\n                  value={animationSettings.speed}\n                  onChange={(e) => onAnimationSettingsChange({ ...animationSettings, speed: e.target.value as AnimationSpeed })}\n                  className=\"bg-input border-border text-foreground h-9 rounded-lg text-sm flex-1\"\n                  data-testid=\"animation-speed-select\"\n                >\n                  {ANIMATION_SPEED_OPTIONS.map((opt) => (\n                    <option key={opt.value} value={opt.value}>\n                      {opt.label}\n                    </option>\n                  ))}\n                </Select>\n              )}\n            </div>\n            <p className=\"text-xs text-muted-foreground\">\n              {animationSettings.enabled\n                ? 'Pieces will smoothly glide to their destination'\n                : 'Pieces will instantly move (faster play)'}\n            </p>\n          </div>"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "completed",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "completed",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "completed",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "completed",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Update Game component to show clocks and integrate with game flow",
      "status": "in_progress",
      "activeForm": "Updating Game component to show clocks and integrate with game flow"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "pending",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now I need to update the Game.tsx component to integrate the clock. This involves:
1. Adding the useChessClock hook
2. Displaying the ChessClock component
3. Starting/switching the clock when moves are made
4. Handling time forfeit

Let me update the Game component:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "import { ChessBoard } from '@/components/ChessBoard';\nimport { GameStatus } from '@/components/GameStatus';\nimport { MoveHistory } from '@/components/MoveHistory';\nimport { CapturedPieces } from '@/components/CapturedPieces';\nimport { AnalysisMode } from '@/components/AnalysisMode';\nimport { useChessGame } from '@/hooks/useChessGame';\nimport { useHints } from '@/hooks/useHints';",
  "new_string": "import { ChessBoard } from '@/components/ChessBoard';\nimport { GameStatus } from '@/components/GameStatus';\nimport { MoveHistory } from '@/components/MoveHistory';\nimport { CapturedPieces } from '@/components/CapturedPieces';\nimport { AnalysisMode } from '@/components/AnalysisMode';\nimport { ChessClock } from '@/components/ChessClock';\nimport { useChessGame } from '@/hooks/useChessGame';\nimport { useHints } from '@/hooks/useHints';\nimport { useChessClock } from '@/hooks/useChessClock';"
}

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "import { GameSettings, PieceColor, PieceType, AnimationSettings, Square } from '@/types/chess';",
  "new_string": "import { GameSettings, PieceColor, PieceType, AnimationSettings, Square, TimeControlSettings } from '@/types/chess';"
}
Now I need to add the clock hook and integrate it into the game. First, let me look at what callbacks we need to add to the useChessGame hook to be able to track moves:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "offset": 1,
  "limit": 120
}
I need to track when moves happen so I can switch the clock. Since the Game component receives gameState which has moveHistory, I can use an effect to track when the move count changes. Let me add the clock integration:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "const handleGameEnd = useCallback((result: string) => {\n    setGameResult(result);\n  }, []);",
  "new_string": "// Handle time forfeit\n  const handleTimeOut = useCallback((color: PieceColor) => {\n    const winner = color === 'w' ? 'Black' : 'White';\n    setGameResult(`${winner} wins on time!`);\n  }, []);\n\n  // Initialize chess clock\n  const {\n    clockState,\n    startClock,\n    stopClock,\n    switchPlayer,\n    resetClock,\n    isTimeControlEnabled,\n  } = useChessClock({\n    timeControl: settings.timeControl,\n    onTimeOut: handleTimeOut,\n  });\n\n  const handleGameEnd = useCallback((result: string) => {\n    stopClock();\n    setGameResult(result);\n  }, [stopClock]);"
}
Now I need to add an effect to track moves and switch the clock. Let me also add the effect to start the clock on the first move and switch it on subsequent moves:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "// Update chess ref for board rendering\n  React.useEffect(() => {\n    chessRef.current.load(gameState.fen);\n  }, [gameState.fen]);",
  "new_string": "// Update chess ref for board rendering\n  React.useEffect(() => {\n    chessRef.current.load(gameState.fen);\n  }, [gameState.fen]);\n\n  // Track the previous move count to detect when moves are made\n  const prevMoveCountRef = useRef(gameState.moveHistory.length);\n\n  // Handle clock switching when moves are made\n  React.useEffect(() => {\n    if (!isTimeControlEnabled) return;\n\n    const currentMoveCount = gameState.moveHistory.length;\n    const prevMoveCount = prevMoveCountRef.current;\n\n    // A move was made\n    if (currentMoveCount > prevMoveCount) {\n      if (currentMoveCount === 1) {\n        // First move was made - start the clock for black (white just moved)\n        startClock('b');\n      } else {\n        // Switch the clock to the current player\n        switchPlayer(gameState.turn);\n      }\n    }\n\n    // Game ended - stop the clock\n    if (gameState.isGameOver || gameResult) {\n      stopClock();\n    }\n\n    prevMoveCountRef.current = currentMoveCount;\n  }, [gameState.moveHistory.length, gameState.turn, gameState.isGameOver, gameResult, isTimeControlEnabled, startClock, switchPlayer, stopClock]);"
}
Now let me update the reset function to also reset the clock:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "const handleReset = () => {\n    setGameResult(null);\n    setIsAnalysisMode(false);\n    setSavedMoveHistory([]);\n    resetGame();\n    resetHints();\n  };",
  "new_string": "const handleReset = () => {\n    setGameResult(null);\n    setIsAnalysisMode(false);\n    setSavedMoveHistory([]);\n    resetGame();\n    resetHints();\n    resetClock();\n    prevMoveCountRef.current = 0;\n  };"
}
Now I need to add the ChessClock component to the UI. Let me find where the GameStatus component is rendered and add the clock nearby:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "offset": 580,
  "limit": 80
}
Now I'll add the ChessClock component right after the GameStatus component:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "{/* Game Status - Compact on mobile */}\n            <GameStatus\n              gameState={gameState}\n              settings={settings}\n              isThinking={isThinking}\n              thinkingPlayer={thinkingPlayer}\n            />\n\n            {/* Chess Board - Centered and responsive */}",
  "new_string": "{/* Game Status - Compact on mobile */}\n            <GameStatus\n              gameState={gameState}\n              settings={settings}\n              isThinking={isThinking}\n              thinkingPlayer={thinkingPlayer}\n            />\n\n            {/* Chess Clock - Only show when time control is enabled */}\n            {isTimeControlEnabled && (\n              <ChessClock\n                clockState={clockState}\n                currentTurn={gameState.turn}\n                isGameOver={gameState.isGameOver || !!gameResult}\n              />\n            )}\n\n            {/* Chess Board - Centered and responsive */}"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "completed",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "completed",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "completed",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "completed",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Update Game component to show clocks and integrate with game flow",
      "status": "completed",
      "activeForm": "Updating Game component to show clocks and integrate with game flow"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "completed",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Build and fix any TypeScript errors",
      "status": "in_progress",
      "activeForm": "Building and fixing any TypeScript errors"
    },
    {
      "content": "Verify with Playwright test",
      "status": "pending",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Now let me build the project to check for TypeScript errors:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npm run build 2>&1",
  "description": "Build project to check for TypeScript errors",
  "timeout": 120000
}
Minor issue, let me fix the unused import:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx",
  "old_string": "import { GameSettings, PieceColor, PieceType, AnimationSettings, Square, TimeControlSettings } from '@/types/chess';",
  "new_string": "import { GameSettings, PieceColor, PieceType, AnimationSettings, Square } from '@/types/chess';"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npm run build 2>&1",
  "description": "Build project to check for TypeScript errors",
  "timeout": 120000
}
Build succeeded. Now let me update the todos and create a Playwright test:

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "completed",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "completed",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "completed",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "completed",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Update Game component to show clocks and integrate with game flow",
      "status": "completed",
      "activeForm": "Updating Game component to show clocks and integrate with game flow"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "completed",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Build and fix any TypeScript errors",
      "status": "completed",
      "activeForm": "Building and fixing any TypeScript errors"
    },
    {
      "content": "Verify with Playwright test",
      "status": "in_progress",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
Let me check if Playwright is set up in the project:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\package.json"
}
Playwright is installed. Let me check if there's a playwright config:

🔧 Tool: Glob
Input: {
  "pattern": "**/playwright.config.*",
  "path": "D:\\_CODE\\ai-chess"
}
I need to create a basic playwright config and test. Let me set up Playwright:

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\playwright.config.ts",
  "content": "import { defineConfig, devices } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: './tests',\n  fullyParallel: true,\n  forbidOnly: !!process.env.CI,\n  retries: process.env.CI ? 2 : 0,\n  workers: process.env.CI ? 1 : undefined,\n  reporter: 'html',\n  use: {\n    baseURL: 'http://localhost:5173',\n    trace: 'on-first-retry',\n  },\n  projects: [\n    {\n      name: 'chromium',\n      use: { ...devices['Desktop Chrome'] },\n    },\n  ],\n  webServer: {\n    command: 'npm run dev',\n    url: 'http://localhost:5173',\n    reuseExistingServer: !process.env.CI,\n    timeout: 120000,\n  },\n});\n"
}

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && mkdir -p tests",
  "description": "Create tests directory"
}

🔧 Tool: Write
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\tests\\time-controls.spec.ts",
  "content": "import { test, expect } from '@playwright/test';\n\ntest.describe('Time Controls Feature', () => {\n  test.beforeEach(async ({ page }) => {\n    await page.goto('/');\n  });\n\n  test('should display time control options in game setup', async ({ page }) => {\n    // Check that time control buttons are visible\n    await expect(page.getByTestId('time-control-none')).toBeVisible();\n    await expect(page.getByTestId('time-control-blitz')).toBeVisible();\n    await expect(page.getByTestId('time-control-rapid')).toBeVisible();\n    await expect(page.getByTestId('time-control-classical')).toBeVisible();\n  });\n\n  test('should select blitz time control and verify it is highlighted', async ({ page }) => {\n    // Click on Blitz time control\n    await page.getByTestId('time-control-blitz').click();\n\n    // Verify blitz button has the selected styling (primary background)\n    const blitzButton = page.getByTestId('time-control-blitz');\n    await expect(blitzButton).toHaveClass(/bg-primary/);\n  });\n\n  test('should show chess clock when starting game with time control enabled', async ({ page }) => {\n    // Enter API key (use a mock key for testing UI only)\n    const apiKeyInput = page.locator('input[type=\"password\"]');\n    await apiKeyInput.fill('sk-or-test-key-12345');\n\n    // Select Blitz time control\n    await page.getByTestId('time-control-blitz').click();\n\n    // Start the game\n    await page.getByRole('button', { name: 'Start Game' }).click();\n\n    // Wait for game to load\n    await page.waitForSelector('[data-testid=\"chess-clock\"]', { timeout: 10000 });\n\n    // Verify chess clock is visible\n    await expect(page.getByTestId('chess-clock')).toBeVisible();\n\n    // Verify both player clocks are visible\n    await expect(page.getByTestId('clock-white')).toBeVisible();\n    await expect(page.getByTestId('clock-black')).toBeVisible();\n  });\n\n  test('should NOT show chess clock when time control is set to none', async ({ page }) => {\n    // Enter API key\n    const apiKeyInput = page.locator('input[type=\"password\"]');\n    await apiKeyInput.fill('sk-or-test-key-12345');\n\n    // Ensure \"No Limit\" is selected (default)\n    await page.getByTestId('time-control-none').click();\n\n    // Start the game\n    await page.getByRole('button', { name: 'Start Game' }).click();\n\n    // Wait for game board to appear\n    await page.waitForSelector('.chess-board, [class*=\"board\"]', { timeout: 10000 }).catch(() => {\n      // Board might have different selector, just wait a bit\n    });\n    await page.waitForTimeout(1000);\n\n    // Verify chess clock is NOT visible\n    await expect(page.getByTestId('chess-clock')).not.toBeVisible();\n  });\n\n  test('should display correct initial time for rapid mode', async ({ page }) => {\n    // Enter API key\n    const apiKeyInput = page.locator('input[type=\"password\"]');\n    await apiKeyInput.fill('sk-or-test-key-12345');\n\n    // Select Rapid time control (10 min + 5 sec)\n    await page.getByTestId('time-control-rapid').click();\n\n    // Start the game\n    await page.getByRole('button', { name: 'Start Game' }).click();\n\n    // Wait for chess clock\n    await page.waitForSelector('[data-testid=\"chess-clock\"]', { timeout: 10000 });\n\n    // Verify initial time is 10:00 for both players\n    const whiteClock = page.getByTestId('clock-white');\n    const blackClock = page.getByTestId('clock-black');\n\n    // Check that the clocks show 10:00 (10 minutes)\n    await expect(whiteClock).toContainText('10:00');\n    await expect(blackClock).toContainText('10:00');\n  });\n\n  test('should display correct initial time for classical mode', async ({ page }) => {\n    // Enter API key\n    const apiKeyInput = page.locator('input[type=\"password\"]');\n    await apiKeyInput.fill('sk-or-test-key-12345');\n\n    // Select Classical time control (30 min + 10 sec)\n    await page.getByTestId('time-control-classical').click();\n\n    // Start the game\n    await page.getByRole('button', { name: 'Start Game' }).click();\n\n    // Wait for chess clock\n    await page.waitForSelector('[data-testid=\"chess-clock\"]', { timeout: 10000 });\n\n    // Verify initial time is 30:00 for both players\n    const whiteClock = page.getByTestId('clock-white');\n    const blackClock = page.getByTestId('clock-black');\n\n    // Check that the clocks show 30:00 (30 minutes)\n    await expect(whiteClock).toContainText('30:00');\n    await expect(blackClock).toContainText('30:00');\n  });\n});\n"
}
Now let me run the Playwright tests:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && npx playwright test --reporter=list 2>&1",
  "description": "Run Playwright tests",
  "timeout": 180000
}
All 6 tests passed. Now let me clean up the test files as instructed:

🔧 Tool: Bash
Input: {
  "command": "cd \"D:\\_CODE\\ai-chess\" && rm -rf tests playwright.config.ts playwright-report test-results",
  "description": "Remove Playwright test files after verification"
}

🔧 Tool: TodoWrite
Input: {
  "todos": [
    {
      "content": "Explore the codebase to understand existing structure",
      "status": "completed",
      "activeForm": "Exploring the codebase to understand existing structure"
    },
    {
      "content": "Plan implementation approach for time controls",
      "status": "completed",
      "activeForm": "Planning implementation approach for time controls"
    },
    {
      "content": "Add time control types to chess.ts",
      "status": "completed",
      "activeForm": "Adding time control types to chess.ts"
    },
    {
      "content": "Create useChessClock hook for timer management",
      "status": "completed",
      "activeForm": "Creating useChessClock hook for timer management"
    },
    {
      "content": "Create ChessClock component for display",
      "status": "completed",
      "activeForm": "Creating ChessClock component for display"
    },
    {
      "content": "Update GameSetup to allow time control selection",
      "status": "completed",
      "activeForm": "Updating GameSetup to allow time control selection"
    },
    {
      "content": "Update Game component to show clocks and integrate with game flow",
      "status": "completed",
      "activeForm": "Updating Game component to show clocks and integrate with game flow"
    },
    {
      "content": "Handle time forfeit conditions",
      "status": "completed",
      "activeForm": "Handling time forfeit conditions"
    },
    {
      "content": "Build and fix any TypeScript errors",
      "status": "completed",
      "activeForm": "Building and fixing any TypeScript errors"
    },
    {
      "content": "Verify with Playwright test",
      "status": "completed",
      "activeForm": "Verifying with Playwright test"
    }
  ]
}
<summary>
## Summary: Add configurable time controls (blitz, rapid, classical)

### Changes Implemented
- Added time control type system with presets for None, Blitz (5+0), Rapid (10+5), and Classical (30+10)
- Created `useChessClock` hook for managing countdown timers with:
  - Real-time countdown tracking (100ms tick interval for smooth display)
  - Automatic clock switching when moves are made
  - Increment support after each move
  - Time forfeit detection with callback
- Created `ChessClock` component displaying:
  - Both player clocks side-by-side
  - Visual highlighting for active player
  - Low time warning (amber) at 30 seconds
  - Critical time warning (red + pulse animation) at 10 seconds
  - Clock icon and warning triangle indicators
- Updated GameSetup to allow time control selection with a 2x2 button grid
- Integrated clock into main Game component:
  - Clock starts when first move is made
  - Clock switches with increment after each move
  - Clock stops on game over or time forfeit
  - Clock resets with game reset

### Files Modified
- `src/types/chess.ts` - Added time control types, presets, and constants
- `src/hooks/useChessClock.ts` - New hook for timer management (created)
- `src/components/ChessClock.tsx` - New component for clock display (created)
- `src/components/GameSetup.tsx` - Added time control selection UI
- `src/components/Game.tsx` - Integrated clock with game flow

### Verification Status
- All 6 Playwright tests passed:
  - Time control options display in game setup
  - Blitz selection highlighting works
  - Clock appears when time control enabled
  - Clock hidden when "No Limit" selected
  - Rapid mode shows correct 10:00 initial time
  - Classical mode shows correct 30:00 initial time
- Temporary test files deleted after verification

### Notes for Developer
- Time forfeit ends the game with "[Color] wins on time!" message
- Increment is added to the player who just moved (not the player about to move)
- Clock only starts after the first move (White moves, then Black's clock starts)
- The clock uses 100ms intervals for smooth visual countdown
- Low time warnings appear at 30s (amber) and 10s (red + animation)
</summary>