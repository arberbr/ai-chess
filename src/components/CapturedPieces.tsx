import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PieceColor, PieceType } from '@/types/chess';
import { PIECE_SYMBOLS } from '@/utils/chess';

interface CapturedPiecesProps {
  capturedByWhite: { type: PieceType; color: PieceColor }[];
  capturedByBlack: { type: PieceType; color: PieceColor }[];
}

const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const PIECE_ORDER: PieceType[] = ['q', 'r', 'b', 'n', 'p'];

const sortPieces = (pieces: { type: PieceType; color: PieceColor }[]) => {
  return [...pieces].sort((a, b) => {
    const orderA = PIECE_ORDER.indexOf(a.type);
    const orderB = PIECE_ORDER.indexOf(b.type);
    return orderA - orderB;
  });
};

const calculateMaterialAdvantage = (
  capturedByWhite: { type: PieceType; color: PieceColor }[],
  capturedByBlack: { type: PieceType; color: PieceColor }[]
) => {
  const whiteScore = capturedByWhite.reduce((sum, p) => sum + PIECE_VALUES[p.type], 0);
  const blackScore = capturedByBlack.reduce((sum, p) => sum + PIECE_VALUES[p.type], 0);
  return whiteScore - blackScore;
};

interface CapturedRowProps {
  pieces: { type: PieceType; color: PieceColor }[];
  label: string;
  isWhite: boolean;
  advantage: number;
}

const CapturedRow: React.FC<CapturedRowProps> = ({ pieces, label, isWhite, advantage }) => {
  const sortedPieces = sortPieces(pieces);
  const showAdvantage = isWhite ? advantage > 0 : advantage < 0;
  const advantageValue = Math.abs(advantage);

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        <span className={`text-xs font-medium uppercase tracking-wider ${isWhite ? 'text-white/70' : 'text-white/50'}`}>
          {label}
        </span>
        <div className="flex items-center gap-0.5 min-h-[24px] flex-wrap">
          {sortedPieces.length === 0 ? (
            <span className="text-xs text-muted-foreground/50">-</span>
          ) : (
            sortedPieces.map((piece, idx) => (
              <span
                key={idx}
                className="captured-piece"
                style={{
                  color: piece.color === 'w' ? '#fff' : '#1a1a1a',
                  textShadow: piece.color === 'w' ? '0 1px 2px rgba(0,0,0,0.3)' : 'none',
                }}
              >
                {PIECE_SYMBOLS[`${piece.color}${piece.type}`]}
              </span>
            ))
          )}
        </div>
      </div>
      {showAdvantage && advantageValue > 0 && (
        <span className="text-xs font-medium text-primary">
          +{advantageValue}
        </span>
      )}
    </div>
  );
};

export const CapturedPieces: React.FC<CapturedPiecesProps> = ({
  capturedByWhite,
  capturedByBlack,
}) => {
  const materialAdvantage = calculateMaterialAdvantage(capturedByWhite, capturedByBlack);

  return (
    <Card className="glass-card">
      <CardContent className="py-3 px-4">
        <div className="divide-y divide-border/50">
          <CapturedRow
            pieces={capturedByWhite}
            label="White"
            isWhite={true}
            advantage={materialAdvantage}
          />
          <CapturedRow
            pieces={capturedByBlack}
            label="Black"
            isWhite={false}
            advantage={materialAdvantage}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default CapturedPieces;
