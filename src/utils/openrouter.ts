import { DifficultyLevel, AIResponse } from '../types/chess';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Model selection based on difficulty
const MODELS_BY_DIFFICULTY: Record<DifficultyLevel, string> = {
  beginner: 'meta-llama/llama-3.2-3b-instruct:free',
  intermediate: 'meta-llama/llama-3.1-8b-instruct:free',
  advanced: 'google/gemini-2.0-flash-exp:free',
  expert: 'deepseek/deepseek-chat:free',
};

// Temperature settings - higher for beginner (more mistakes), lower for expert
const TEMPERATURE_BY_DIFFICULTY: Record<DifficultyLevel, number> = {
  beginner: 1.2,
  intermediate: 0.8,
  advanced: 0.4,
  expert: 0.2,
};

// Default temperature for direct model selection (optimal play)
const DEFAULT_MODEL_TEMPERATURE = 0.3;

function getSystemPrompt(difficulty?: DifficultyLevel): string {
  const basePrompt = `You are a chess engine. You will be given a chess position in FEN notation and a list of legal moves. Your task is to select and return ONE move from the list.

IMPORTANT RULES:
1. ONLY respond with a single move in UCI format (e.g., "e2e4", "g1f3", "e7e8q" for promotion)
2. The move MUST be from the provided list of legal moves
3. Do not include any explanation, just the move
4. If there's a promotion, append the piece letter (q, r, b, n) to the move`;

  if (!difficulty) {
    // For direct model selection (AI vs AI comparison), play optimally
    return basePrompt + `\n\nPlay the strongest move possible. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`;
  }

  const difficultyInstructions: Record<DifficultyLevel, string> = {
    beginner: `\n\nYou are playing at BEGINNER level. Make reasonable but not optimal moves. Occasionally miss tactical opportunities. Focus on basic development and piece safety. You may make some positional mistakes.`,
    intermediate: `\n\nYou are playing at INTERMEDIATE level. Play solid chess with good fundamentals. Look for basic tactics like forks and pins. Sometimes miss deeper combinations.`,
    advanced: `\n\nYou are playing at ADVANCED level. Play strong positional chess. Find most tactical opportunities. Consider pawn structure and piece activity.`,
    expert: `\n\nYou are playing at EXPERT level. Play the strongest move possible. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`,
  };

  return basePrompt + difficultyInstructions[difficulty];
}

// New function for direct model selection (AI vs AI comparison mode)
export async function getAIMoveWithModel(
  apiKey: string,
  fen: string,
  legalMoves: string[],
  modelId: string
): Promise<AIResponse> {
  const userMessage = `Current position (FEN): ${fen}

Legal moves: ${legalMoves.join(', ')}

Select your move:`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'AI Chess Platform',
      },
      body: JSON.stringify({
        model: modelId,
        messages: [
          { role: 'system', content: getSystemPrompt() },
          { role: 'user', content: userMessage },
        ],
        temperature: DEFAULT_MODEL_TEMPERATURE,
        max_tokens: 20,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || `API request failed with status ${response.status}`
      );
    }

    const data = await response.json();
    const moveText = data.choices[0]?.message?.content?.trim().toLowerCase() || '';

    // Extract the move from the response (handle various formats)
    const moveMatch = moveText.match(/^([a-h][1-8][a-h][1-8][qrbn]?)/) ||
                      moveText.match(/([a-h][1-8][a-h][1-8][qrbn]?)/);

    if (moveMatch) {
      const move = moveMatch[1];
      // Verify the move is legal
      if (legalMoves.includes(move)) {
        return { move, thinking: moveText };
      }
    }

    // If AI returned an invalid move, pick a random legal move
    console.warn('AI returned invalid move, selecting random legal move:', moveText);
    const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];
    return { move: randomMove, thinking: `AI error, selected random: ${randomMove}` };

  } catch (error) {
    console.error('Error getting AI move:', error);
    // Fallback to random move on error
    const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];
    return {
      move: randomMove,
      thinking: `Error: ${error instanceof Error ? error.message : 'Unknown error'}. Selected random move.`
    };
  }
}

export async function getAIMove(
  apiKey: string,
  fen: string,
  legalMoves: string[],
  difficulty: DifficultyLevel
): Promise<AIResponse> {
  const model = MODELS_BY_DIFFICULTY[difficulty];
  const temperature = TEMPERATURE_BY_DIFFICULTY[difficulty];

  const userMessage = `Current position (FEN): ${fen}

Legal moves: ${legalMoves.join(', ')}

Select your move:`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'AI Chess Platform',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: getSystemPrompt(difficulty) },
          { role: 'user', content: userMessage },
        ],
        temperature,
        max_tokens: 20,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || `API request failed with status ${response.status}`
      );
    }

    const data = await response.json();
    const moveText = data.choices[0]?.message?.content?.trim().toLowerCase() || '';

    // Extract the move from the response (handle various formats)
    const moveMatch = moveText.match(/^([a-h][1-8][a-h][1-8][qrbn]?)/) ||
                      moveText.match(/([a-h][1-8][a-h][1-8][qrbn]?)/);

    if (moveMatch) {
      const move = moveMatch[1];
      // Verify the move is legal
      if (legalMoves.includes(move)) {
        return { move, thinking: moveText };
      }
    }

    // If AI returned an invalid move, pick a random legal move
    console.warn('AI returned invalid move, selecting random legal move:', moveText);
    const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];
    return { move: randomMove, thinking: `AI error, selected random: ${randomMove}` };

  } catch (error) {
    console.error('Error getting AI move:', error);
    // Fallback to random move on error
    const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];
    return {
      move: randomMove,
      thinking: `Error: ${error instanceof Error ? error.message : 'Unknown error'}. Selected random move.`
    };
  }
}

export function validateApiKey(apiKey: string): boolean {
  return apiKey.length > 20 && apiKey.startsWith('sk-');
}
