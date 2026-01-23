import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { GameMode, DifficultyLevel, GameSettings, PlayerConfig, AnimationSettings, AnimationSpeed, TimeControlType, TIME_CONTROL_PRESETS, SoundSettings, AVAILABLE_MODELS, AIEngineType, STOCKFISH_PRESETS, StockfishLevel, ThemeSettings, BoardThemeId, PieceSetId, PersonalityMode, PERSONALITY_MODES, CoordinateDisplay } from '@/types/chess';
import { Bot, User, Eye, EyeOff, ExternalLink, Clock, Volume2, VolumeX, Cpu, GraduationCap, Palette, ChevronDown, ChevronUp, FolderOpen, Target, Trophy, BarChart3, FileInput, FileText, Award, Sliders } from 'lucide-react';
import { ThemeCustomizerCompact } from '@/components/ThemeCustomizer';
import { FenImportModal } from '@/components/FenImportModal';
import { PgnImportModal } from '@/components/PgnImportModal';
import { getStrengthLabel } from '@/utils/openrouter';

interface GameSetupProps {
  onStartGame: (settings: GameSettings, apiKey: string) => void;
  onStartGameFromFen: (settings: GameSettings, apiKey: string, fen: string) => void;
  onImportPgn: (moves: string[]) => void;
  onGoToLessons: () => void;
  onGoToSavedGames: () => void;
  onGoToPuzzles: () => void;
  onGoToGameHistory: () => void;
  onGoToStatistics: () => void;
  onGoToAchievements: () => void;
  animationSettings: AnimationSettings;
  onAnimationSettingsChange: (settings: AnimationSettings) => void;
  soundSettings: SoundSettings;
  onSoundSettingsChange: (settings: SoundSettings) => void;
  themeSettings: ThemeSettings;
  onBoardThemeChange: (themeId: BoardThemeId) => void;
  onPieceSetChange: (pieceSetId: PieceSetId) => void;
  onCoordinateDisplayChange: (display: CoordinateDisplay) => void;
  onThemeReset: () => void;
}

const DIFFICULTY_OPTIONS: { value: DifficultyLevel; label: string; description: string }[] = [
  { value: 'beginner', label: 'Beginner', description: 'Easy - Makes mistakes' },
  { value: 'intermediate', label: 'Intermediate', description: 'Medium - Solid play' },
  { value: 'advanced', label: 'Advanced', description: 'Hard - Strong tactics' },
  { value: 'expert', label: 'Expert', description: 'Master - Optimal moves' },
];

const ANIMATION_SPEED_OPTIONS: { value: AnimationSpeed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

const ENGINE_OPTIONS: { value: AIEngineType; label: string; description: string; icon: React.ReactNode }[] = [
  { value: 'openrouter', label: 'LLM Models', description: 'AI language models', icon: <Bot className="w-4 h-4" /> },
  { value: 'stockfish', label: 'Stockfish', description: 'Chess engine', icon: <Cpu className="w-4 h-4" /> },
];

const TIME_CONTROL_OPTIONS: { value: TimeControlType; label: string; description: string }[] = [
  { value: 'none', label: 'No Limit', description: 'Play without time pressure' },
  { value: 'blitz', label: 'Blitz', description: '5 min + 0 sec' },
  { value: 'rapid', label: 'Rapid', description: '10 min + 5 sec' },
  { value: 'classical', label: 'Classical', description: '30 min + 10 sec' },
];


export const GameSetup: React.FC<GameSetupProps> = ({
  onStartGame,
  onStartGameFromFen,
  onImportPgn,
  onGoToLessons,
  onGoToSavedGames,
  onGoToPuzzles,
  onGoToGameHistory,
  onGoToStatistics,
  onGoToAchievements,
  animationSettings,
  onAnimationSettingsChange,
  soundSettings,
  onSoundSettingsChange,
  themeSettings,
  onBoardThemeChange,
  onPieceSetChange,
  onCoordinateDisplayChange,
  onThemeReset,
}) => {
  const [showThemeCustomizer, setShowThemeCustomizer] = useState(false);
  const [showFenImportModal, setShowFenImportModal] = useState(false);
  const [showPgnImportModal, setShowPgnImportModal] = useState(false);
  const [mode, setMode] = useState<GameMode>('human-vs-ai');
  const [humanColor, setHumanColor] = useState<'white' | 'black'>('white');
  const [aiDifficulty, setAiDifficulty] = useState<DifficultyLevel>('intermediate');
  const [whiteAIDifficulty, setWhiteAIDifficulty] = useState<DifficultyLevel>('intermediate');
  const [blackAIDifficulty, setBlackAIDifficulty] = useState<DifficultyLevel>('advanced');
  const [whiteAIModel, setWhiteAIModel] = useState<string>(AVAILABLE_MODELS[0].id);
  const [blackAIModel, setBlackAIModel] = useState<string>(AVAILABLE_MODELS[3].id);
  const [useDirectModelSelection, setUseDirectModelSelection] = useState(true);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('openrouter_api_key') || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [timeControlType, setTimeControlType] = useState<TimeControlType>('none');
  // Stockfish settings
  const [aiEngine, setAiEngine] = useState<AIEngineType>('openrouter');
  const [stockfishLevel, setStockfishLevel] = useState<StockfishLevel>('stockfish-intermediate');
  const [whiteEngine, setWhiteEngine] = useState<AIEngineType>('stockfish');
  const [blackEngine, setBlackEngine] = useState<AIEngineType>('openrouter');
  const [whiteStockfishLevel, setWhiteStockfishLevel] = useState<StockfishLevel>('stockfish-intermediate');
  const [blackStockfishLevel, setBlackStockfishLevel] = useState<StockfishLevel>('stockfish-intermediate');
  // AI Personality settings
  const [aiPersonality, setAiPersonality] = useState<PersonalityMode>('balanced');
  const [whitePersonality, setWhitePersonality] = useState<PersonalityMode>('aggressive');
  const [blackPersonality, setBlackPersonality] = useState<PersonalityMode>('defensive');
  // Strength slider settings
  const [useStrengthSlider, setUseStrengthSlider] = useState(false);
  const [aiStrength, setAiStrength] = useState(50);

  const handleStartGame = () => {
    // Only require API key if using OpenRouter
    const needsApiKey = mode === 'human-vs-ai'
      ? aiEngine === 'openrouter'
      : (whiteEngine === 'openrouter' || blackEngine === 'openrouter');

    if (needsApiKey && !apiKey.trim()) {
      alert('Please enter your OpenRouter API key');
      return;
    }

    // Save API key to localStorage
    if (apiKey.trim()) {
      localStorage.setItem('openrouter_api_key', apiKey);
    }

    let whitePlayer: PlayerConfig;
    let blackPlayer: PlayerConfig;

    if (mode === 'human-vs-ai') {
      const aiPlayerConfig: PlayerConfig = aiEngine === 'stockfish'
        ? {
            type: 'ai',
            engine: 'stockfish',
            stockfishLevel: stockfishLevel,
            modelName: STOCKFISH_PRESETS.find(p => p.level === stockfishLevel)?.name || 'Stockfish',
            personality: aiPersonality
          }
        : useStrengthSlider
          ? {
              type: 'ai',
              engine: 'openrouter',
              strengthLevel: aiStrength,
              personality: aiPersonality
            }
          : {
              type: 'ai',
              engine: 'openrouter',
              difficulty: aiDifficulty,
              personality: aiPersonality
            };

      if (humanColor === 'white') {
        whitePlayer = { type: 'human' };
        blackPlayer = aiPlayerConfig;
      } else {
        whitePlayer = aiPlayerConfig;
        blackPlayer = { type: 'human' };
      }
    } else {
      // AI vs AI mode
      if (whiteEngine === 'stockfish') {
        whitePlayer = {
          type: 'ai',
          engine: 'stockfish',
          stockfishLevel: whiteStockfishLevel,
          modelName: STOCKFISH_PRESETS.find(p => p.level === whiteStockfishLevel)?.name || 'Stockfish',
          personality: whitePersonality
        };
      } else if (useDirectModelSelection) {
        const whiteModel = AVAILABLE_MODELS.find(m => m.id === whiteAIModel);
        whitePlayer = {
          type: 'ai',
          engine: 'openrouter',
          model: whiteAIModel,
          modelName: whiteModel?.name || 'Unknown Model',
          personality: whitePersonality
        };
      } else {
        whitePlayer = { type: 'ai', engine: 'openrouter', difficulty: whiteAIDifficulty, personality: whitePersonality };
      }

      if (blackEngine === 'stockfish') {
        blackPlayer = {
          type: 'ai',
          engine: 'stockfish',
          stockfishLevel: blackStockfishLevel,
          modelName: STOCKFISH_PRESETS.find(p => p.level === blackStockfishLevel)?.name || 'Stockfish',
          personality: blackPersonality
        };
      } else if (useDirectModelSelection) {
        const blackModel = AVAILABLE_MODELS.find(m => m.id === blackAIModel);
        blackPlayer = {
          type: 'ai',
          engine: 'openrouter',
          model: blackAIModel,
          modelName: blackModel?.name || 'Unknown Model',
          personality: blackPersonality
        };
      } else {
        blackPlayer = { type: 'ai', engine: 'openrouter', difficulty: blackAIDifficulty, personality: blackPersonality };
      }
    }

    const timeControlPreset = TIME_CONTROL_PRESETS[timeControlType];
    const timeControl = {
      type: timeControlType,
      initialTimeMs: timeControlPreset.initialTimeMs,
      incrementMs: timeControlPreset.incrementMs,
    };

    onStartGame({ mode, whitePlayer, blackPlayer, timeControl }, apiKey);
  };

  const handleStartFromFen = (fen: string) => {
    // Only require API key if using OpenRouter
    const needsApiKey = mode === 'human-vs-ai'
      ? aiEngine === 'openrouter'
      : (whiteEngine === 'openrouter' || blackEngine === 'openrouter');

    if (needsApiKey && !apiKey.trim()) {
      alert('Please enter your OpenRouter API key');
      return;
    }

    // Save API key to localStorage
    if (apiKey.trim()) {
      localStorage.setItem('openrouter_api_key', apiKey);
    }

    let whitePlayer: PlayerConfig;
    let blackPlayer: PlayerConfig;

    if (mode === 'human-vs-ai') {
      const aiPlayerConfig: PlayerConfig = aiEngine === 'stockfish'
        ? {
            type: 'ai',
            engine: 'stockfish',
            stockfishLevel: stockfishLevel,
            modelName: STOCKFISH_PRESETS.find(p => p.level === stockfishLevel)?.name || 'Stockfish',
            personality: aiPersonality
          }
        : {
            type: 'ai',
            engine: 'openrouter',
            difficulty: aiDifficulty,
            personality: aiPersonality
          };

      if (humanColor === 'white') {
        whitePlayer = { type: 'human' };
        blackPlayer = aiPlayerConfig;
      } else {
        whitePlayer = aiPlayerConfig;
        blackPlayer = { type: 'human' };
      }
    } else {
      // AI vs AI mode
      if (whiteEngine === 'stockfish') {
        whitePlayer = {
          type: 'ai',
          engine: 'stockfish',
          stockfishLevel: whiteStockfishLevel,
          modelName: STOCKFISH_PRESETS.find(p => p.level === whiteStockfishLevel)?.name || 'Stockfish',
          personality: whitePersonality
        };
      } else if (useDirectModelSelection) {
        const whiteModel = AVAILABLE_MODELS.find(m => m.id === whiteAIModel);
        whitePlayer = {
          type: 'ai',
          engine: 'openrouter',
          model: whiteAIModel,
          modelName: whiteModel?.name || 'Unknown Model',
          personality: whitePersonality
        };
      } else {
        whitePlayer = { type: 'ai', engine: 'openrouter', difficulty: whiteAIDifficulty, personality: whitePersonality };
      }

      if (blackEngine === 'stockfish') {
        blackPlayer = {
          type: 'ai',
          engine: 'stockfish',
          stockfishLevel: blackStockfishLevel,
          modelName: STOCKFISH_PRESETS.find(p => p.level === blackStockfishLevel)?.name || 'Stockfish',
          personality: blackPersonality
        };
      } else if (useDirectModelSelection) {
        const blackModel = AVAILABLE_MODELS.find(m => m.id === blackAIModel);
        blackPlayer = {
          type: 'ai',
          engine: 'openrouter',
          model: blackAIModel,
          modelName: blackModel?.name || 'Unknown Model',
          personality: blackPersonality
        };
      } else {
        blackPlayer = { type: 'ai', engine: 'openrouter', difficulty: blackAIDifficulty, personality: blackPersonality };
      }
    }

    const timeControlPreset = TIME_CONTROL_PRESETS[timeControlType];
    const timeControl = {
      type: timeControlType,
      initialTimeMs: timeControlPreset.initialTimeMs,
      incrementMs: timeControlPreset.incrementMs,
    };

    setShowFenImportModal(false);
    onStartGameFromFen({ mode, whitePlayer, blackPlayer, timeControl }, apiKey, fen);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md glass-card animate-fade-in">
        <CardHeader className="text-center pb-2">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="text-7xl filter drop-shadow-lg">♔</div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent rounded-full" />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold text-foreground tracking-tight">
            Chess AI
          </CardTitle>
          <CardDescription className="text-muted-foreground text-sm">
            Play against AI or watch AI battles
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5 pt-2">
          {/* API Key Input */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
              API Key
            </label>
            <div className="relative">
              <Input
                type={showApiKey ? 'text' : 'password'}
                placeholder="sk-or-v1-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="bg-input border-border text-foreground pr-20 h-11 rounded-lg"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <a
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              Get API Key <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Game Mode Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Game Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={mode === 'human-vs-ai' ? 'default' : 'outline'}
                onClick={() => setMode('human-vs-ai')}
                className={`h-auto py-3 flex flex-col gap-1.5 rounded-lg transition-all ${
                  mode === 'human-vs-ai'
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'border-border bg-card hover:bg-muted text-foreground'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  <span className="text-xs text-muted-foreground">vs</span>
                  <Bot className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">Human vs AI</span>
              </Button>

              <Button
                variant={mode === 'ai-vs-ai' ? 'default' : 'outline'}
                onClick={() => setMode('ai-vs-ai')}
                className={`h-auto py-3 flex flex-col gap-1.5 rounded-lg transition-all ${
                  mode === 'ai-vs-ai'
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'border-border bg-card hover:bg-muted text-foreground'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Bot className="w-4 h-4" />
                  <span className="text-xs text-muted-foreground">vs</span>
                  <Bot className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">AI vs AI</span>
              </Button>
            </div>
          </div>

          {/* Human vs AI Settings */}
          {mode === 'human-vs-ai' && (
            <div className="space-y-4 animate-fade-in">
              {/* Color Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Play As
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={humanColor === 'white' ? 'default' : 'outline'}
                    onClick={() => setHumanColor('white')}
                    className={`h-10 rounded-lg transition-all ${
                      humanColor === 'white'
                        ? 'bg-white text-gray-900 hover:bg-gray-100 shadow-md'
                        : 'border-border bg-card hover:bg-muted text-foreground'
                    }`}
                  >
                    <span className="text-lg mr-1.5">♔</span> White
                  </Button>
                  <Button
                    variant={humanColor === 'black' ? 'default' : 'outline'}
                    onClick={() => setHumanColor('black')}
                    className={`h-10 rounded-lg transition-all ${
                      humanColor === 'black'
                        ? 'bg-gray-900 text-white hover:bg-gray-800 shadow-md'
                        : 'border-border bg-card hover:bg-muted text-foreground'
                    }`}
                  >
                    <span className="text-lg mr-1.5">♚</span> Black
                  </Button>
                </div>
              </div>

              {/* AI Engine Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  AI Engine
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ENGINE_OPTIONS.map((engine) => (
                    <Button
                      key={engine.value}
                      variant={aiEngine === engine.value ? 'default' : 'outline'}
                      onClick={() => setAiEngine(engine.value)}
                      size="sm"
                      className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${
                        aiEngine === engine.value
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      data-testid={`engine-${engine.value}`}
                    >
                      <div className="flex items-center gap-1">
                        {engine.icon}
                        <span className="text-xs font-medium">{engine.label}</span>
                      </div>
                      <span className={`text-[10px] ${aiEngine === engine.value ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        {engine.description}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* AI Difficulty - Show based on engine type */}
              {aiEngine === 'openrouter' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      AI Difficulty
                    </label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setUseStrengthSlider(!useStrengthSlider)}
                      className="h-6 px-2 text-xs"
                      title={useStrengthSlider ? "Use preset levels" : "Use fine-grained slider"}
                    >
                      <Sliders className="w-3 h-3 mr-1" />
                      {useStrengthSlider ? "Presets" : "Slider"}
                    </Button>
                  </div>
                  {useStrengthSlider ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{getStrengthLabel(aiStrength)}</span>
                        <Badge variant="outline" className="text-xs">
                          {aiStrength}/100
                        </Badge>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={aiStrength}
                        onChange={(e) => setAiStrength(Number(e.target.value))}
                        className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                        data-testid="strength-slider"
                      />
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>Weak</span>
                        <span>Medium</span>
                        <span>Expert</span>
                      </div>
                    </div>
                  ) : (
                    <Select
                      value={aiDifficulty}
                      onChange={(e) => setAiDifficulty(e.target.value as DifficultyLevel)}
                      className="bg-input border-border text-foreground h-10 rounded-lg"
                    >
                      {DIFFICULTY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label} - {opt.description}
                        </option>
                      ))}
                    </Select>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Stockfish Strength
                  </label>
                  <Select
                    value={stockfishLevel}
                    onChange={(e) => setStockfishLevel(e.target.value as StockfishLevel)}
                    className="bg-input border-border text-foreground h-10 rounded-lg"
                    data-testid="stockfish-level-select"
                  >
                    {STOCKFISH_PRESETS.map((preset) => (
                      <option key={preset.level} value={preset.level}>
                        {preset.name} - {preset.description}
                      </option>
                    ))}
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Stockfish is a world-class chess engine. No API key required!
                  </p>
                </div>
              )}

              {/* AI Personality */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  AI Playing Style
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {PERSONALITY_MODES.map((mode) => (
                    <Button
                      key={mode.id}
                      variant={aiPersonality === mode.id ? 'default' : 'outline'}
                      onClick={() => setAiPersonality(mode.id)}
                      size="sm"
                      className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${
                        aiPersonality === mode.id
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      title={mode.description}
                      data-testid={`personality-${mode.id}`}
                    >
                      <span className="text-base">{mode.icon}</span>
                      <span className="text-[10px] font-medium">{mode.name}</span>
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {PERSONALITY_MODES.find(m => m.id === aiPersonality)?.description}
                </p>
              </div>
            </div>
          )}

          {/* AI vs AI Settings */}
          {mode === 'ai-vs-ai' && (
            <div className="space-y-3 animate-fade-in">
              {/* White AI Configuration */}
              <div className="space-y-2">
                <Badge variant="outline" className="bg-white/10 border-white/20 text-foreground text-xs">
                  ♔ White AI
                </Badge>
                <div className="grid grid-cols-2 gap-2">
                  {ENGINE_OPTIONS.map((engine) => (
                    <Button
                      key={engine.value}
                      variant={whiteEngine === engine.value ? 'default' : 'outline'}
                      onClick={() => setWhiteEngine(engine.value)}
                      size="sm"
                      className={`h-auto py-1.5 flex items-center gap-1 rounded-lg transition-all text-xs ${
                        whiteEngine === engine.value
                          ? 'bg-primary text-primary-foreground'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      data-testid={`white-engine-${engine.value}`}
                    >
                      {engine.icon}
                      {engine.label}
                    </Button>
                  ))}
                </div>
                {whiteEngine === 'stockfish' ? (
                  <Select
                    value={whiteStockfishLevel}
                    onChange={(e) => setWhiteStockfishLevel(e.target.value as StockfishLevel)}
                    className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                    data-testid="white-stockfish-level"
                  >
                    {STOCKFISH_PRESETS.map((preset) => (
                      <option key={preset.level} value={preset.level}>
                        {preset.name}
                      </option>
                    ))}
                  </Select>
                ) : useDirectModelSelection ? (
                  <Select
                    value={whiteAIModel}
                    onChange={(e) => setWhiteAIModel(e.target.value)}
                    className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                    data-testid="white-model-select"
                  >
                    {AVAILABLE_MODELS.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Select
                    value={whiteAIDifficulty}
                    onChange={(e) => setWhiteAIDifficulty(e.target.value as DifficultyLevel)}
                    className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                  >
                    {DIFFICULTY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </Select>
                )}
                {/* White AI Personality */}
                <div className="flex items-center gap-1 flex-wrap">
                  {PERSONALITY_MODES.map((mode) => (
                    <Button
                      key={mode.id}
                      variant={whitePersonality === mode.id ? 'default' : 'outline'}
                      onClick={() => setWhitePersonality(mode.id)}
                      size="sm"
                      className={`h-7 px-2 flex items-center gap-1 rounded transition-all text-xs ${
                        whitePersonality === mode.id
                          ? 'bg-primary text-primary-foreground'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      title={mode.description}
                      data-testid={`white-personality-${mode.id}`}
                    >
                      <span>{mode.icon}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Black AI Configuration */}
              <div className="space-y-2">
                <Badge variant="outline" className="bg-black/20 border-white/10 text-foreground text-xs">
                  ♚ Black AI
                </Badge>
                <div className="grid grid-cols-2 gap-2">
                  {ENGINE_OPTIONS.map((engine) => (
                    <Button
                      key={engine.value}
                      variant={blackEngine === engine.value ? 'default' : 'outline'}
                      onClick={() => setBlackEngine(engine.value)}
                      size="sm"
                      className={`h-auto py-1.5 flex items-center gap-1 rounded-lg transition-all text-xs ${
                        blackEngine === engine.value
                          ? 'bg-primary text-primary-foreground'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      data-testid={`black-engine-${engine.value}`}
                    >
                      {engine.icon}
                      {engine.label}
                    </Button>
                  ))}
                </div>
                {blackEngine === 'stockfish' ? (
                  <Select
                    value={blackStockfishLevel}
                    onChange={(e) => setBlackStockfishLevel(e.target.value as StockfishLevel)}
                    className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                    data-testid="black-stockfish-level"
                  >
                    {STOCKFISH_PRESETS.map((preset) => (
                      <option key={preset.level} value={preset.level}>
                        {preset.name}
                      </option>
                    ))}
                  </Select>
                ) : useDirectModelSelection ? (
                  <Select
                    value={blackAIModel}
                    onChange={(e) => setBlackAIModel(e.target.value)}
                    className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                    data-testid="black-model-select"
                  >
                    {AVAILABLE_MODELS.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Select
                    value={blackAIDifficulty}
                    onChange={(e) => setBlackAIDifficulty(e.target.value as DifficultyLevel)}
                    className="bg-input border-border text-foreground h-9 rounded-lg text-sm"
                  >
                    {DIFFICULTY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </Select>
                )}
                {/* Black AI Personality */}
                <div className="flex items-center gap-1 flex-wrap">
                  {PERSONALITY_MODES.map((mode) => (
                    <Button
                      key={mode.id}
                      variant={blackPersonality === mode.id ? 'default' : 'outline'}
                      onClick={() => setBlackPersonality(mode.id)}
                      size="sm"
                      className={`h-7 px-2 flex items-center gap-1 rounded transition-all text-xs ${
                        blackPersonality === mode.id
                          ? 'bg-primary text-primary-foreground'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      title={mode.description}
                      data-testid={`black-personality-${mode.id}`}
                    >
                      <span>{mode.icon}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* LLM Selection Mode Toggle - only show if at least one uses OpenRouter */}
              {(whiteEngine === 'openrouter' || blackEngine === 'openrouter') && (
                <div className="space-y-2 pt-2 border-t border-border/50">
                  <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    LLM Selection Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={useDirectModelSelection ? 'default' : 'outline'}
                      onClick={() => setUseDirectModelSelection(true)}
                      size="sm"
                      className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${
                        useDirectModelSelection
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      data-testid="model-selection-mode"
                    >
                      <span className="text-xs font-medium">By Model</span>
                      <span className={`text-[10px] ${useDirectModelSelection ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        Select specific LLMs
                      </span>
                    </Button>
                    <Button
                      variant={!useDirectModelSelection ? 'default' : 'outline'}
                      onClick={() => setUseDirectModelSelection(false)}
                      size="sm"
                      className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${
                        !useDirectModelSelection
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                          : 'border-border bg-card hover:bg-muted text-foreground'
                      }`}
                      data-testid="difficulty-selection-mode"
                    >
                      <span className="text-xs font-medium">By Difficulty</span>
                      <span className={`text-[10px] ${!useDirectModelSelection ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        Auto-select models
                      </span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Note about Stockfish */}
              {(whiteEngine === 'stockfish' || blackEngine === 'stockfish') && (
                <p className="text-xs text-muted-foreground">
                  Stockfish is a world-class chess engine. No API key needed for Stockfish players!
                </p>
              )}
            </div>
          )}

          {/* Time Control Settings */}
          <div className="space-y-2 pt-2 border-t border-border/50">
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Time Control
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TIME_CONTROL_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  variant={timeControlType === option.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTimeControlType(option.value)}
                  className={`h-auto py-2 flex flex-col gap-0.5 rounded-lg transition-all ${
                    timeControlType === option.value
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                      : 'border-border bg-card hover:bg-muted text-foreground'
                  }`}
                  data-testid={`time-control-${option.value}`}
                >
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span className="text-xs font-medium">{option.label}</span>
                  </div>
                  <span className={`text-[10px] ${timeControlType === option.value ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                    {option.description}
                  </span>
                </Button>
              ))}
            </div>
          </div>

          {/* Animation Settings */}
          <div className="space-y-2 pt-2 border-t border-border/50">
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Animation
            </label>
            <div className="flex items-center gap-3">
              <Button
                variant={animationSettings.enabled ? 'default' : 'outline'}
                size="sm"
                onClick={() => onAnimationSettingsChange({ ...animationSettings, enabled: !animationSettings.enabled })}
                className={`h-9 rounded-lg transition-all ${
                  animationSettings.enabled
                    ? 'bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:bg-muted text-muted-foreground'
                }`}
                data-testid="animation-toggle"
              >
                {animationSettings.enabled ? 'On' : 'Off'}
              </Button>
              {animationSettings.enabled && (
                <Select
                  value={animationSettings.speed}
                  onChange={(e) => onAnimationSettingsChange({ ...animationSettings, speed: e.target.value as AnimationSpeed })}
                  className="bg-input border-border text-foreground h-9 rounded-lg text-sm flex-1"
                  data-testid="animation-speed-select"
                >
                  {ANIMATION_SPEED_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {animationSettings.enabled
                ? 'Pieces will smoothly glide to their destination'
                : 'Pieces will instantly move (faster play)'}
            </p>
          </div>

          {/* Sound Settings */}
          <div className="space-y-2 pt-2 border-t border-border/50">
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Sound Effects
            </label>
            <div className="flex items-center gap-3">
              <Button
                variant={soundSettings.enabled ? 'default' : 'outline'}
                size="sm"
                onClick={() => onSoundSettingsChange({ ...soundSettings, enabled: !soundSettings.enabled })}
                className={`h-9 rounded-lg transition-all ${
                  soundSettings.enabled
                    ? 'bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:bg-muted text-muted-foreground'
                }`}
                data-testid="sound-toggle"
              >
                {soundSettings.enabled ? (
                  <>
                    <Volume2 className="w-4 h-4 mr-1" />
                    On
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 mr-1" />
                    Off
                  </>
                )}
              </Button>
              {soundSettings.enabled && (
                <div className="flex items-center gap-2 flex-1">
                  <VolumeX className="w-4 h-4 text-muted-foreground" />
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(soundSettings.volume * 100)}
                    onChange={(e) => onSoundSettingsChange({ ...soundSettings, volume: parseInt(e.target.value) / 100 })}
                    className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                    data-testid="volume-slider"
                  />
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {soundSettings.enabled
                ? 'Play sounds for moves, captures, check, and game events'
                : 'Sound effects are disabled'}
            </p>
          </div>

          {/* Board Appearance Settings */}
          <div className="space-y-2 pt-2 border-t border-border/50">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowThemeCustomizer(!showThemeCustomizer)}
              className="w-full flex items-center justify-between p-0 h-auto hover:bg-transparent"
              data-testid="theme-customizer-toggle"
            >
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer flex items-center gap-1">
                <Palette className="w-3 h-3" />
                Board Appearance
              </label>
              {showThemeCustomizer ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </Button>
            {showThemeCustomizer && (
              <div className="animate-fade-in">
                <ThemeCustomizerCompact
                  currentBoardTheme={themeSettings.boardTheme}
                  currentPieceSet={themeSettings.pieceSet}
                  currentCoordinateDisplay={themeSettings.coordinateDisplay}
                  onBoardThemeChange={onBoardThemeChange}
                  onPieceSetChange={onPieceSetChange}
                  onCoordinateDisplayChange={onCoordinateDisplayChange}
                  onReset={onThemeReset}
                />
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="pt-2 flex flex-col gap-2">
          <div className="flex gap-2 w-full">
            <Button
              onClick={handleStartGame}
              className="flex-1 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg transition-all btn-glow shadow-lg shadow-primary/20"
            >
              Start Game
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowFenImportModal(true)}
              className="h-12 px-4 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all"
              title="Start from custom position (FEN)"
              data-testid="fen-import-button"
            >
              <FileInput className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowPgnImportModal(true)}
              className="h-12 px-4 border-amber-500/50 bg-card hover:bg-amber-500/10 text-amber-500 font-medium rounded-lg transition-all"
              title="Import game from PGN"
              data-testid="pgn-import-button"
            >
              <FileText className="w-5 h-5" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 w-full">
            <Button
              variant="outline"
              onClick={onGoToSavedGames}
              className="h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm"
              data-testid="saved-games-button"
            >
              <FolderOpen className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Saved Games</span>
              <span className="sm:hidden">Saved</span>
            </Button>
            <Button
              variant="outline"
              onClick={onGoToGameHistory}
              className="h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm"
              data-testid="game-history-button"
            >
              <Trophy className="w-4 h-4 mr-1 sm:mr-2" />
              History
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-2 w-full">
            <Button
              variant="outline"
              onClick={onGoToStatistics}
              className="h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm"
              data-testid="statistics-button"
            >
              <BarChart3 className="w-4 h-4 mr-0.5 sm:mr-1" />
              <span className="hidden sm:inline">Stats</span>
            </Button>
            <Button
              variant="outline"
              onClick={onGoToAchievements}
              className="h-10 border-yellow-500/50 bg-card hover:bg-yellow-500/10 text-yellow-500 font-medium rounded-lg transition-all text-xs sm:text-sm"
              data-testid="achievements-button"
            >
              <Award className="w-4 h-4 mr-0.5 sm:mr-1" />
              <span className="hidden sm:inline">Badges</span>
            </Button>
            <Button
              variant="outline"
              onClick={onGoToPuzzles}
              className="h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm"
              data-testid="puzzles-button"
            >
              <Target className="w-4 h-4 mr-0.5 sm:mr-1" />
              <span className="hidden sm:inline">Puzzles</span>
            </Button>
            <Button
              variant="outline"
              onClick={onGoToLessons}
              className="h-10 border-border bg-card hover:bg-muted text-foreground font-medium rounded-lg transition-all text-xs sm:text-sm"
              data-testid="lessons-button"
            >
              <GraduationCap className="w-4 h-4 mr-0.5 sm:mr-1" />
              <span className="hidden sm:inline">Learn</span>
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* FEN Import Modal */}
      <FenImportModal
        isOpen={showFenImportModal}
        onClose={() => setShowFenImportModal(false)}
        onStartGame={handleStartFromFen}
      />

      {/* PGN Import Modal */}
      <PgnImportModal
        isOpen={showPgnImportModal}
        onClose={() => setShowPgnImportModal(false)}
        onImportGame={(moves) => {
          setShowPgnImportModal(false);
          onImportPgn(moves);
        }}
      />
    </div>
  );
};

export default GameSetup;
