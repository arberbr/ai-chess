import { PersonalityMode } from '../types/chess';

// Personality-specific instructions for AI prompts
export const PERSONALITY_INSTRUCTIONS: Record<PersonalityMode, string> = {
  balanced: `Play with a balanced approach. Adapt to the position requirements - attack when you have the initiative, defend when under pressure. Consider both tactical and positional factors equally.`,

  aggressive: `Play AGGRESSIVELY. Prioritize:
- Active piece placement over passive defense
- Attacking moves, especially towards the enemy king
- Sacrifices if they lead to strong attacks
- Opening lines and creating threats
- Piece activity over material safety
Even if a move is slightly suboptimal, prefer the one that creates more attacking chances.`,

  defensive: `Play DEFENSIVELY. Prioritize:
- Solid pawn structures and piece safety
- Prophylactic moves that prevent opponent's plans
- Trading pieces when under attack
- King safety above attacking chances
- Consolidating advantages slowly rather than rushing
Prefer moves that minimize risk, even if more aggressive options exist.`,

  positional: `Play POSITIONALLY. Prioritize:
- Pawn structure improvements and weaknesses
- Piece placement on optimal squares
- Control of key squares and outposts
- Long-term advantages over immediate tactics
- Prophylaxis and restriction of opponent's pieces
Choose moves that improve your position gradually rather than seeking immediate tactical solutions.`,

  tactical: `Play TACTICALLY. Prioritize:
- Tactical complications and combinations
- Moves that create multiple threats
- Sacrifices that lead to forcing sequences
- Active piece play that puts pressure on the opponent
- Complications even at the cost of positional considerations
Seek sharp, double-edged positions where tactical skill can be decisive.`,
};

// Temperature adjustments based on personality (adds to base temperature)
export const PERSONALITY_TEMPERATURE_MODIFIERS: Record<PersonalityMode, number> = {
  balanced: 0,
  aggressive: 0.15, // Slightly more varied to find aggressive moves
  defensive: -0.1, // More consistent/careful
  positional: -0.05, // Slightly more consistent
  tactical: 0.2, // More varied to find tactical shots
};

// Get the personality instruction for an AI prompt
export function getPersonalityInstruction(personality: PersonalityMode): string {
  return PERSONALITY_INSTRUCTIONS[personality];
}

// Get temperature modifier for a personality
export function getPersonalityTemperatureModifier(personality: PersonalityMode): number {
  return PERSONALITY_TEMPERATURE_MODIFIERS[personality];
}

// Get display name for a personality
export function getPersonalityDisplayName(personality: PersonalityMode): string {
  const names: Record<PersonalityMode, string> = {
    balanced: 'Balanced',
    aggressive: 'Aggressive',
    defensive: 'Defensive',
    positional: 'Positional',
    tactical: 'Tactical',
  };
  return names[personality];
}
