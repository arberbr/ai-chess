import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GameState, GameSettings, DrawReason } from '@/types/chess';
import { Loader2, Crown, AlertTriangle, Flag, RefreshCw, Clock } from 'lucide-react';

interface GameStatusProps {
  gameState: GameState;
  settings: GameSettings;
  isThinking: boolean;
  thinkingPlayer: 'white' | 'black' | null;
}

function getDrawReasonText(reason?: DrawReason): string {
  switch (reason) {
    case 'stalemate':
      return 'Draw by stalemate';
    case 'insufficient_material':
      return 'Draw by insufficient material';
    case 'threefold_repetition':
      return 'Draw by threefold repetition';
    case 'fifty_move_rule':
      return 'Draw by fifty-move rule';
    case 'agreement':
      return 'Draw by agreement';
    default:
      return 'Game ended in a draw';
  }
}

export const GameStatus: React.FC<GameStatusProps> = ({
  gameState,
  settings,
  isThinking,
  thinkingPlayer,
}) => {
  const currentTurn = gameState.turn === 'w' ? 'White' : 'Black';
  const currentPlayer = gameState.turn === 'w' ? settings.whitePlayer : settings.blackPlayer;
  const isCurrentPlayerAI = currentPlayer.type === 'ai';

  const getStatusMessage = () => {
    if (gameState.isCheckmate) {
      const winner = gameState.turn === 'w' ? 'Black' : 'White';
      return (
        <div className="flex items-center gap-2 text-accent">
          <Crown className="w-5 h-5" />
          <span className="font-semibold">Checkmate! {winner} wins!</span>
        </div>
      );
    }

    if (gameState.isDraw) {
      const Icon = gameState.drawReason === 'threefold_repetition' ? RefreshCw :
                   gameState.drawReason === 'fifty_move_rule' ? Clock : Flag;
      return (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Icon className="w-5 h-5" />
          <span className="font-semibold">{getDrawReasonText(gameState.drawReason)}</span>
        </div>
      );
    }

    if (gameState.isCheck) {
      return (
        <div className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="w-5 h-5" />
          <span className="font-semibold">{currentTurn} is in check!</span>
        </div>
      );
    }

    if (isThinking && thinkingPlayer) {
      return (
        <div className="flex items-center gap-2 text-primary">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">{thinkingPlayer === 'white' ? 'White' : 'Black'} AI thinking...</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${currentTurn === 'White' ? 'bg-white border border-gray-300' : 'bg-gray-800'}`} />
        <span className="text-foreground font-medium">
          {currentTurn}'s turn
        </span>
        <Badge
          variant={isCurrentPlayerAI ? 'secondary' : 'default'}
          className={`ml-1 text-xs ${isCurrentPlayerAI ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground'}`}
        >
          {isCurrentPlayerAI ? 'AI' : 'You'}
        </Badge>
      </div>
    );
  };

  return (
    <Card className="glass-card items-center h-[50px]">
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div>{getStatusMessage()}</div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="tabular-nums">Move {Math.ceil(gameState.moveHistory.length / 2) || 1}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GameStatus;
