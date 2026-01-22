## Planning Outline

1. **Goal**: Fix the chess game so that when checkmate occurs, the game properly ends and the opponent stops making moves.

2. **Approach**: Explore the codebase to understand how game state and checkmate detection works. Identify where the game loop continues after checkmate and add proper end-game condition checks to prevent further move attempts.

3. **Files to Touch**:
   - Game logic file(s) - Add/fix checkmate detection and game-over state handling
   - Move execution logic - Check for game-over before allowing moves

4. **Tasks**:
   1. Explore the codebase structure to find chess game files
   2. Identify how checkmate detection currently works
   3. Find where the game loop/turn logic resides
   4. Add proper game-over state checks before move attempts
   5. Test that the fix prevents moves after checkmate

5. **Risks**:
   - May need to handle all end-game conditions (checkmate, stalemate, draw)
   - Need to ensure both AI and human players respect the game-over state

[PLAN_GENERATED] Planning outline complete.

Let me start by exploring the codebase structure.

🔧 Tool: Glob
Input: {
  "pattern": "**/*.{js,ts,jsx,tsx,py}"
}

🔧 Tool: Glob
Input: {
  "pattern": "**/chess*"
}

🔧 Tool: Glob
Input: {
  "pattern": "**/*game*"
}

🔧 Tool: Glob
Input: {
  "pattern": "src/**/*.{js,ts,jsx,tsx}"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\components\\Game.tsx"
}

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\chess.ts"
}
Now I can see the issue. Let me look at the `makeAIMove` function more closely and also check the `getAIMove` function to understand the flow:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\utils\\openrouter.ts"
}
Now I understand the issue clearly. Looking at the `makeAIMove` function in `useChessGame.ts`:

```javascript
const makeAIMove = useCallback(
  async (difficulty: DifficultyLevel, color: 'white' | 'black') => {
    if (isProcessingAIMove.current) return;
    isProcessingAIMove.current = true;
    // ... no check for game over here
    const moves = getLegalMoves(chessRef.current);
    if (moves.length === 0) return;  // This returns but doesn't reset flags
```

The problem is:
1. **The `makeAIMove` function doesn't check if the game is over at the start** - it only checks `isProcessingAIMove.current`
2. **When `moves.length === 0` (which happens on checkmate), it returns early without resetting `isThinking` and `isProcessingAIMove`**

The `useEffect` checks `gameState.isGameOver` but there's a race condition - by the time checkmate happens, the effect might already be triggered to call `makeAIMove`.

Let me fix these issues:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "old_string": "  const makeAIMove = useCallback(\n    async (difficulty: DifficultyLevel, color: 'white' | 'black') => {\n      if (isProcessingAIMove.current) return;\n      isProcessingAIMove.current = true;\n\n      setIsThinking(true);\n      setThinkingPlayer(color);\n      setError(null);\n\n      try {\n        const moves = getLegalMoves(chessRef.current);\n        if (moves.length === 0) return;",
  "new_string": "  const makeAIMove = useCallback(\n    async (difficulty: DifficultyLevel, color: 'white' | 'black') => {\n      if (isProcessingAIMove.current) return;\n\n      // Check if game is already over before starting AI move\n      if (chessRef.current.isGameOver()) return;\n\n      isProcessingAIMove.current = true;\n\n      setIsThinking(true);\n      setThinkingPlayer(color);\n      setError(null);\n\n      try {\n        // Double-check game state and legal moves\n        const moves = getLegalMoves(chessRef.current);\n        if (moves.length === 0 || chessRef.current.isGameOver()) {\n          // Game has ended, clean up and exit\n          setIsThinking(false);\n          setThinkingPlayer(null);\n          isProcessingAIMove.current = false;\n          return;\n        }"
}
Now let me also add an additional check in the `useEffect` that triggers AI moves to ensure we have a tighter guard against race conditions:

🔧 Tool: Edit
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts",
  "old_string": "  // Check if it's AI's turn\n  useEffect(() => {\n    if (gameState.isGameOver || isThinking) return;\n\n    const currentTurn = gameState.turn;\n    const currentPlayer =\n      currentTurn === 'w' ? settings.whitePlayer : settings.blackPlayer;\n    const currentColor = currentTurn === 'w' ? 'white' : 'black';\n\n    if (currentPlayer.type === 'ai' && currentPlayer.difficulty) {\n      // Add a small delay for AI moves so the board updates are visible\n      const timer = setTimeout(() => {\n        makeAIMove(currentPlayer.difficulty!, currentColor);\n      }, 500);\n\n      return () => clearTimeout(timer);\n    }\n  }, [gameState.turn, gameState.isGameOver, settings, isThinking, makeAIMove]);",
  "new_string": "  // Check if it's AI's turn\n  useEffect(() => {\n    // Don't proceed if game is over, AI is already thinking, or currently processing\n    if (gameState.isGameOver || isThinking || isProcessingAIMove.current) return;\n\n    // Additional check: verify the game state directly from chess instance\n    if (chessRef.current.isGameOver()) return;\n\n    const currentTurn = gameState.turn;\n    const currentPlayer =\n      currentTurn === 'w' ? settings.whitePlayer : settings.blackPlayer;\n    const currentColor = currentTurn === 'w' ? 'white' : 'black';\n\n    if (currentPlayer.type === 'ai' && currentPlayer.difficulty) {\n      // Add a small delay for AI moves so the board updates are visible\n      const timer = setTimeout(() => {\n        // Final check before making move - game might have ended during the delay\n        if (!chessRef.current.isGameOver() && !isProcessingAIMove.current) {\n          makeAIMove(currentPlayer.difficulty!, currentColor);\n        }\n      }, 500);\n\n      return () => clearTimeout(timer);\n    }\n  }, [gameState.turn, gameState.isGameOver, settings, isThinking, makeAIMove]);"
}
Let me read the updated file to verify the changes are correct:

🔧 Tool: Read
Input: {
  "file_path": "D:\\_CODE\\ai-chess\\src\\hooks\\useChessGame.ts"
}
The changes look good. Let me verify the application builds correctly:

🔧 Tool: Bash
Input: {
  "command": "cd D:/_CODE/ai-chess && npm run build 2>&1",
  "description": "Build the chess application to verify changes",
  "timeout": 120000
}
The build succeeds. Let me also verify TypeScript type checking passes:

🔧 Tool: Bash
Input: {
  "command": "cd D:/_CODE/ai-chess && npx tsc --noEmit 2>&1",
  "description": "Type check the TypeScript code"
}
No TypeScript errors. The implementation is complete.

<summary>
## Summary: Fix checkmate end-game condition handling

### Changes Implemented
- Added early game-over check at the start of `makeAIMove` function to prevent AI from attempting moves when the game has already ended
- Added proper cleanup (resetting `isThinking`, `thinkingPlayer`, and `isProcessingAIMove`) when the game ends with no legal moves
- Enhanced the `useEffect` that triggers AI turns with additional guards:
  - Check `isProcessingAIMove.current` before proceeding
  - Added direct chess instance game-over check (`chessRef.current.isGameOver()`)
  - Added final game-over check inside the setTimeout callback before calling `makeAIMove`

### Files Modified
- `src/hooks/useChessGame.ts` - Added multiple game-over condition checks to prevent AI from making moves after checkmate

### Notes for Developer
- The fix addresses race conditions where the AI might try to move after checkmate due to React state update delays
- The solution uses multiple layers of defense: checking `gameState.isGameOver`, `chessRef.current.isGameOver()`, and `isProcessingAIMove.current`
- All end-game conditions (checkmate, stalemate, draw) are properly handled through the `chess.js` library's `isGameOver()` method
- Build and type checking pass successfully
</summary>