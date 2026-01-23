import { DifficultyLevel, AIResponse, PersonalityMode } from '../types/chess';
import { getPersonalityInstruction, getPersonalityTemperatureModifier } from './personality';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_REQUESTS_PER_WINDOW = 30; // Max 30 requests per minute
const MIN_REQUEST_INTERVAL_MS = 500; // Minimum 500ms between requests

// Rate limiter state
interface RateLimiterState {
  requestTimestamps: number[];
  lastRequestTime: number;
}

const rateLimiter: RateLimiterState = {
  requestTimestamps: [],
  lastRequestTime: 0,
};

// Check if we can make a request (rate limiting)
function canMakeRequest(): { allowed: boolean; waitMs?: number } {
  const now = Date.now();

  // Clean up old timestamps outside the window
  rateLimiter.requestTimestamps = rateLimiter.requestTimestamps.filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  // Check minimum interval between requests
  const timeSinceLastRequest = now - rateLimiter.lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL_MS) {
    return {
      allowed: false,
      waitMs: MIN_REQUEST_INTERVAL_MS - timeSinceLastRequest,
    };
  }

  // Check requests per window
  if (rateLimiter.requestTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldestTimestamp = rateLimiter.requestTimestamps[0];
    const waitMs = RATE_LIMIT_WINDOW_MS - (now - oldestTimestamp);
    return { allowed: false, waitMs };
  }

  return { allowed: true };
}

// Record a request for rate limiting
function recordRequest(): void {
  const now = Date.now();
  rateLimiter.requestTimestamps.push(now);
  rateLimiter.lastRequestTime = now;
}

// Wait for rate limit if needed (with recursion limit to prevent infinite loops)
async function waitForRateLimit(maxRetries: number = 10): Promise<void> {
  const check = canMakeRequest();
  if (!check.allowed && check.waitMs) {
    if (maxRetries <= 0) {
      throw new Error('Rate limit wait timeout: too many retry attempts');
    }
    await new Promise((resolve) => setTimeout(resolve, check.waitMs));
    // Recursive check in case multiple requests are queued
    await waitForRateLimit(maxRetries - 1);
  }
}

// Get current rate limit status
export function getRateLimitStatus(): {
  requestsInWindow: number;
  maxRequests: number;
  windowMs: number;
} {
  const now = Date.now();
  const recentRequests = rateLimiter.requestTimestamps.filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  return {
    requestsInWindow: recentRequests.length,
    maxRequests: MAX_REQUESTS_PER_WINDOW,
    windowMs: RATE_LIMIT_WINDOW_MS,
  };
}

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

// Strength level (1-100) conversion utilities
// Maps strength level to temperature (higher strength = lower temperature for better moves)
export function strengthToTemperature(strength: number): number {
  // Clamp to 1-100 range
  const s = Math.max(1, Math.min(100, strength));
  // Map: 1 -> 1.4 (very random), 50 -> 0.7 (moderate), 100 -> 0.1 (very precise)
  return 1.4 - (s / 100) * 1.3;
}

// Maps strength level to a model (stronger models for higher strength)
export function strengthToModel(strength: number): string {
  if (strength <= 25) return 'meta-llama/llama-3.2-3b-instruct:free';
  if (strength <= 50) return 'meta-llama/llama-3.1-8b-instruct:free';
  if (strength <= 75) return 'google/gemini-2.0-flash-exp:free';
  return 'deepseek/deepseek-chat:free';
}

// Maps strength level to difficulty instruction
export function strengthToInstruction(strength: number): string {
  if (strength <= 15) {
    return `\n\nYou are playing at VERY WEAK level (${strength}/100). Make many obvious mistakes. Miss basic tactics. Move pieces somewhat randomly but legally. Play like a complete beginner.`;
  }
  if (strength <= 30) {
    return `\n\nYou are playing at WEAK level (${strength}/100). Make reasonable but not optimal moves. Occasionally miss tactical opportunities. Focus on basic development and piece safety. You may make positional mistakes.`;
  }
  if (strength <= 50) {
    return `\n\nYou are playing at INTERMEDIATE level (${strength}/100). Play solid chess with good fundamentals. Look for basic tactics like forks and pins. Sometimes miss deeper combinations.`;
  }
  if (strength <= 70) {
    return `\n\nYou are playing at ADVANCED level (${strength}/100). Play strong positional chess. Find most tactical opportunities. Consider pawn structure and piece activity.`;
  }
  if (strength <= 85) {
    return `\n\nYou are playing at STRONG level (${strength}/100). Play very accurate chess. Find deep tactical combinations. Understand complex positional themes.`;
  }
  return `\n\nYou are playing at EXPERT level (${strength}/100). Play the strongest move possible. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`;
}

// Get strength display label
export function getStrengthLabel(strength: number): string {
  if (strength <= 15) return 'Very Weak';
  if (strength <= 30) return 'Weak';
  if (strength <= 50) return 'Intermediate';
  if (strength <= 70) return 'Advanced';
  if (strength <= 85) return 'Strong';
  return 'Expert';
}

function getSystemPrompt(difficulty?: DifficultyLevel, personality?: PersonalityMode): string {
  const basePrompt = `You are a chess engine. You will be given a chess position in FEN notation and a list of legal moves. Your task is to select and return ONE move from the list.

IMPORTANT RULES:
1. ONLY respond with a single move in UCI format (e.g., "e2e4", "g1f3", "e7e8q" for promotion)
2. The move MUST be from the provided list of legal moves
3. Do not include any explanation, just the move
4. If there's a promotion, append the piece letter (q, r, b, n) to the move`;

  // Build personality instruction if specified
  const personalityInstruction = personality && personality !== 'balanced'
    ? `\n\nPLAYING STYLE:\n${getPersonalityInstruction(personality)}`
    : '';

  if (!difficulty) {
    // For direct model selection (AI vs AI comparison), play optimally with personality
    return basePrompt + personalityInstruction + `\n\nPlay the strongest move possible within your playing style. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`;
  }

  const difficultyInstructions: Record<DifficultyLevel, string> = {
    beginner: `\n\nYou are playing at BEGINNER level. Make reasonable but not optimal moves. Occasionally miss tactical opportunities. Focus on basic development and piece safety. You may make some positional mistakes.`,
    intermediate: `\n\nYou are playing at INTERMEDIATE level. Play solid chess with good fundamentals. Look for basic tactics like forks and pins. Sometimes miss deeper combinations.`,
    advanced: `\n\nYou are playing at ADVANCED level. Play strong positional chess. Find most tactical opportunities. Consider pawn structure and piece activity.`,
    expert: `\n\nYou are playing at EXPERT level. Play the strongest move possible. Consider deep tactics, positional nuances, and long-term strategic plans. Maximize piece coordination and king safety.`,
  };

  return basePrompt + personalityInstruction + difficultyInstructions[difficulty];
}

// New function for direct model selection (AI vs AI comparison mode)
export async function getAIMoveWithModel(
  apiKey: string,
  fen: string,
  legalMoves: string[],
  modelId: string,
  personality?: PersonalityMode
): Promise<AIResponse> {
  // Apply rate limiting
  await waitForRateLimit();

  const userMessage = `Current position (FEN): ${fen}

Legal moves: ${legalMoves.join(', ')}

Select your move:`;

  // Calculate temperature with personality modifier
  const personalityTempMod = personality ? getPersonalityTemperatureModifier(personality) : 0;
  const temperature = Math.max(0.1, Math.min(1.5, DEFAULT_MODEL_TEMPERATURE + personalityTempMod));

  try {
    recordRequest(); // Record before making request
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
          { role: 'system', content: getSystemPrompt(undefined, personality) },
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

export async function getAIMove(
  apiKey: string,
  fen: string,
  legalMoves: string[],
  difficulty: DifficultyLevel,
  personality?: PersonalityMode
): Promise<AIResponse> {
  // Apply rate limiting
  await waitForRateLimit();

  const model = MODELS_BY_DIFFICULTY[difficulty];
  const baseTemperature = TEMPERATURE_BY_DIFFICULTY[difficulty];

  // Calculate temperature with personality modifier
  const personalityTempMod = personality ? getPersonalityTemperatureModifier(personality) : 0;
  const temperature = Math.max(0.1, Math.min(1.5, baseTemperature + personalityTempMod));

  const userMessage = `Current position (FEN): ${fen}

Legal moves: ${legalMoves.join(', ')}

Select your move:`;

  try {
    recordRequest(); // Record before making request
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
          { role: 'system', content: getSystemPrompt(difficulty, personality) },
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

// Get AI move using fine-grained strength level (1-100)
export async function getAIMoveWithStrength(
  apiKey: string,
  fen: string,
  legalMoves: string[],
  strengthLevel: number,
  personality?: PersonalityMode
): Promise<AIResponse> {
  // Apply rate limiting
  await waitForRateLimit();

  const model = strengthToModel(strengthLevel);
  const baseTemperature = strengthToTemperature(strengthLevel);

  // Calculate temperature with personality modifier
  const personalityTempMod = personality ? getPersonalityTemperatureModifier(personality) : 0;
  const temperature = Math.max(0.1, Math.min(1.5, baseTemperature + personalityTempMod));

  const basePrompt = `You are a chess engine. You will be given a chess position in FEN notation and a list of legal moves. Your task is to select and return ONE move from the list.

IMPORTANT RULES:
1. ONLY respond with a single move in UCI format (e.g., "e2e4", "g1f3", "e7e8q" for promotion)
2. The move MUST be from the provided list of legal moves
3. Do not include any explanation, just the move
4. If there's a promotion, append the piece letter (q, r, b, n) to the move`;

  const personalityInstruction = personality && personality !== 'balanced'
    ? `\n\nPLAYING STYLE:\n${getPersonalityInstruction(personality)}`
    : '';

  const systemPrompt = basePrompt + personalityInstruction + strengthToInstruction(strengthLevel);

  const userMessage = `Current position (FEN): ${fen}

Legal moves: ${legalMoves.join(', ')}

Select your move:`;

  try {
    recordRequest(); // Record before making request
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
          { role: 'system', content: systemPrompt },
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
        return { move, thinking: `Strength ${strengthLevel}/100: ${moveText}` };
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

// Improved API key validation with proper format check
export function validateApiKey(apiKey: string): boolean {
  // OpenRouter keys typically start with sk-or- and have sufficient length
  return apiKey.length > 20 && (apiKey.startsWith('sk-or-') || apiKey.startsWith('sk-'));
}

// Move Commentary System
export interface MoveCommentary {
  move: string;
  commentary: string;
  isLoading?: boolean;
  error?: string;
}

function getCommentarySystemPrompt(): string {
  return `You are a chess commentator providing educational analysis of chess moves. Your role is to explain moves in a clear, educational way that helps players understand chess strategy.

When given a position and a move, provide a brief but insightful commentary that covers:
- The strategic or tactical purpose of the move
- Any threats created or defended
- Positional considerations (piece activity, pawn structure, king safety)
- Alternative considerations when relevant

Keep your commentary concise (2-4 sentences) and educational. Avoid overly technical jargon - explain concepts clearly for intermediate players.`;
}

export async function generateMoveCommentary(
  apiKey: string,
  fen: string,
  move: string,
  moveSan: string,
  moveNumber: number,
  isWhiteMove: boolean
): Promise<string> {
  // Apply rate limiting
  await waitForRateLimit();

  const model = 'meta-llama/llama-3.1-8b-instruct:free';

  const userMessage = `Position (FEN): ${fen}

Move played: ${moveNumber}${isWhiteMove ? '.' : '...'} ${moveSan} (${move} in UCI notation)

Provide a brief educational commentary on this move:`;

  try {
    recordRequest(); // Record before making request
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
          { role: 'system', content: getCommentarySystemPrompt() },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.7,
        max_tokens: 200,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || `API request failed with status ${response.status}`
      );
    }

    const data = await response.json();
    const commentary = data.choices[0]?.message?.content?.trim() || '';

    return commentary || 'No commentary available for this move.';
  } catch (error) {
    console.error('Error generating move commentary:', error);
    throw error;
  }
}
