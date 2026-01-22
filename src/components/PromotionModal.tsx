import React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { PieceType, PieceColor } from '@/types/chess';
import { cn } from '@/lib/utils';

interface PromotionModalProps {
  isOpen: boolean;
  pieceColor: PieceColor;
  onSelect: (pieceType: PieceType) => void;
  onCancel: () => void;
}

// Promotion piece options (excluding pawn and king)
const PROMOTION_PIECES: { type: PieceType; label: string }[] = [
  { type: 'q', label: 'Queen' },
  { type: 'r', label: 'Rook' },
  { type: 'b', label: 'Bishop' },
  { type: 'n', label: 'Knight' },
];

// Get the Unicode chess symbol for a promotion piece
const getPromotionSymbol = (type: PieceType, color: PieceColor): string => {
  const symbols: Record<PieceType, { w: string; b: string }> = {
    q: { w: '\u2655', b: '\u265B' }, // Queen
    r: { w: '\u2656', b: '\u265C' }, // Rook
    b: { w: '\u2657', b: '\u265D' }, // Bishop
    n: { w: '\u2658', b: '\u265E' }, // Knight
    p: { w: '\u2659', b: '\u265F' }, // Pawn (not used for promotion)
    k: { w: '\u2654', b: '\u265A' }, // King (not used for promotion)
  };
  return symbols[type][color];
};

export const PromotionModal: React.FC<PromotionModalProps> = ({
  isOpen,
  pieceColor,
  onSelect,
  onCancel,
}) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent className="max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">Promote Pawn</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Choose a piece to promote your pawn to
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="grid grid-cols-4 gap-2 py-4" data-testid="promotion-modal">
          {PROMOTION_PIECES.map(({ type, label }) => (
            <Button
              key={type}
              variant="outline"
              className={cn(
                'h-20 sm:h-24 flex flex-col items-center justify-center gap-1',
                'hover:bg-primary/10 hover:border-primary transition-all',
                'focus:ring-2 focus:ring-primary'
              )}
              onClick={() => onSelect(type)}
              data-testid={`promotion-${type}`}
              aria-label={`Promote to ${label}`}
            >
              <span
                className={cn(
                  'text-4xl sm:text-5xl',
                  pieceColor === 'w'
                    ? 'text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]'
                    : 'text-[#1a1a1a] drop-shadow-[0_1px_1px_rgba(255,255,255,0.15)]'
                )}
                style={{
                  // Add a background for visibility of white pieces
                  textShadow: pieceColor === 'w'
                    ? '0 0 8px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.3)'
                    : 'none'
                }}
              >
                {getPromotionSymbol(type, pieceColor)}
              </span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </Button>
          ))}
        </div>

        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-muted-foreground"
          >
            Cancel
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default PromotionModal;
