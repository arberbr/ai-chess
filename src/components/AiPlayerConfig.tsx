import React from 'react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  DifficultyLevel,
  AIEngineType,
  StockfishLevel,
  PersonalityMode,
  PERSONALITY_MODES,
  AVAILABLE_MODELS,
  STOCKFISH_PRESETS,
} from '@/types/chess';
import { Bot, Cpu } from 'lucide-react';

const ENGINE_OPTIONS: { value: AIEngineType; label: string; icon: React.ReactNode }[] = [
  { value: 'openrouter', label: 'LLM Models', icon: <Bot className="w-4 h-4" /> },
  { value: 'stockfish', label: 'Stockfish', icon: <Cpu className="w-4 h-4" /> },
];

const DIFFICULTY_OPTIONS: { value: DifficultyLevel; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
];

export interface AiPlayerConfigProps {
  /** Player side - determines styling and test IDs */
  side: 'white' | 'black';
  /** Current AI engine type */
  engine: AIEngineType;
  /** Callback when engine changes */
  onEngineChange: (engine: AIEngineType) => void;
  /** Current Stockfish level (when engine is stockfish) */
  stockfishLevel: StockfishLevel;
  /** Callback when Stockfish level changes */
  onStockfishLevelChange: (level: StockfishLevel) => void;
  /** Current model ID (when using direct model selection) */
  modelId: string;
  /** Callback when model changes */
  onModelChange: (modelId: string) => void;
  /** Current difficulty level (when using difficulty-based selection) */
  difficulty: DifficultyLevel;
  /** Callback when difficulty changes */
  onDifficultyChange: (difficulty: DifficultyLevel) => void;
  /** Current personality mode */
  personality: PersonalityMode;
  /** Callback when personality changes */
  onPersonalityChange: (personality: PersonalityMode) => void;
  /** Whether to use direct model selection (vs difficulty-based) */
  useDirectModelSelection: boolean;
}

/**
 * Reusable AI player configuration component.
 * Used for configuring both white and black AI players in AI vs AI mode.
 */
export const AiPlayerConfig: React.FC<AiPlayerConfigProps> = ({
  side,
  engine,
  onEngineChange,
  stockfishLevel,
  onStockfishLevelChange,
  modelId,
  onModelChange,
  difficulty,
  onDifficultyChange,
  personality,
  onPersonalityChange,
  useDirectModelSelection,
}) => {
  const isWhite = side === 'white';
  const badgeClass = isWhite
    ? 'bg-white/10 border-white/20 text-foreground'
    : 'bg-black/20 border-white/10 text-foreground';
  const pieceIcon = isWhite ? '♔' : '♚';
  const label = isWhite ? 'White AI' : 'Black AI';
  const testIdPrefix = side;

  return (
    <div className="space-y-2">
      <Badge variant="outline" className={`${badgeClass} text-xs`}>
        {pieceIcon} {label}
      </Badge>

      {/* Engine Selection */}
      <div className="grid grid-cols-2 gap-2">
        {ENGINE_OPTIONS.map((engineOption) => (
          <Button
            key={engineOption.value}
            variant={engine === engineOption.value ? 'default' : 'outline'}
            onClick={() => onEngineChange(engineOption.value)}
            size="sm"
            className={`h-auto py-1.5 flex items-center gap-1 rounded-lg transition-all text-xs ${
              engine === engineOption.value
                ? 'bg-primary text-primary-foreground'
                : 'border-border bg-card hover:bg-muted text-foreground'
            }`}
            data-testid={`${testIdPrefix}-engine-${engineOption.value}`}
          >
            {engineOption.icon}
            {engineOption.label}
          </Button>
        ))}
      </div>

      {/* Level/Model/Difficulty Selection */}
      {engine === 'stockfish' ? (
        <Select
          value={stockfishLevel}
          onChange={(e) => onStockfishLevelChange(e.target.value as StockfishLevel)}
          className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
          data-testid={`${testIdPrefix}-stockfish-level`}
        >
          {STOCKFISH_PRESETS.map((preset) => (
            <option key={preset.level} value={preset.level}>
              {preset.name}
            </option>
          ))}
        </Select>
      ) : useDirectModelSelection ? (
        <Select
          value={modelId}
          onChange={(e) => onModelChange(e.target.value)}
          className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
          data-testid={`${testIdPrefix}-model-select`}
        >
          {AVAILABLE_MODELS.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </Select>
      ) : (
        <Select
          value={difficulty}
          onChange={(e) => onDifficultyChange(e.target.value as DifficultyLevel)}
          className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
        >
          {DIFFICULTY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
      )}

      {/* Personality Selection */}
      <div className="flex items-center gap-1 flex-wrap">
        {PERSONALITY_MODES.map((mode) => (
          <Button
            key={mode.id}
            variant={personality === mode.id ? 'default' : 'outline'}
            onClick={() => onPersonalityChange(mode.id)}
            size="sm"
            className={`h-7 px-2 flex items-center gap-1 rounded transition-all text-xs ${
              personality === mode.id
                ? 'bg-primary text-primary-foreground'
                : 'border-border bg-card hover:bg-muted text-foreground'
            }`}
            title={mode.description}
            data-testid={`${testIdPrefix}-personality-${mode.id}`}
          >
            <span>{mode.icon}</span>
          </Button>
        ))}
      </div>
    </div>
  );
};

AiPlayerConfig.displayName = 'AiPlayerConfig';
