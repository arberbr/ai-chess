import { useState, useCallback, useEffect, useRef } from 'react';
import { getStockfishEngine, StockfishEvaluation } from '../utils/stockfish';

interface UseStockfishAnalysisOptions {
  enabled?: boolean;
  depth?: number;
}

interface UseStockfishAnalysisReturn {
  evaluation: StockfishEvaluation | null;
  bestMove: string | null;
  isAnalyzing: boolean;
  analyze: (fen: string) => Promise<void>;
  stopAnalysis: () => void;
}

export function useStockfishAnalysis({
  enabled = true,
  depth = 15,
}: UseStockfishAnalysisOptions = {}): UseStockfishAnalysisReturn {
  const [evaluation, setEvaluation] = useState<StockfishEvaluation | null>(null);
  const [bestMove, setBestMove] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const currentFenRef = useRef<string | null>(null);
  const analysisTimeoutRef = useRef<number | null>(null);

  const analyze = useCallback(async (fen: string) => {
    if (!enabled) return;

    // Store the FEN we're analyzing to check for stale results
    currentFenRef.current = fen;

    // Clear any pending analysis timeout
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
    }

    // Debounce analysis to avoid overwhelming the engine during rapid navigation
    analysisTimeoutRef.current = window.setTimeout(async () => {
      setIsAnalyzing(true);

      try {
        const engine = getStockfishEngine();
        const result = await engine.analyze(fen, { depth });

        // Only update if this is still the position we're analyzing
        if (currentFenRef.current === fen) {
          setEvaluation(result);
          setBestMove(result.bestMove);
        }
      } catch (error) {
        console.error('Stockfish analysis error:', error);
      } finally {
        setIsAnalyzing(false);
      }
    }, 250); // 250ms debounce
  }, [enabled, depth]);

  const stopAnalysis = useCallback(() => {
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
      analysisTimeoutRef.current = null;
    }

    try {
      const engine = getStockfishEngine();
      engine.stop();
    } catch (error) {
      // Engine might not be initialized yet
    }

    setIsAnalyzing(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }
    };
  }, []);

  return {
    evaluation,
    bestMove,
    isAnalyzing,
    analyze,
    stopAnalysis,
  };
}

export default useStockfishAnalysis;
