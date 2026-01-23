import { useState, useCallback } from 'react';
import { Square, AnnotationColor, BoardAnnotations } from '@/types/chess';

interface UseBoardAnnotationsReturn {
  annotations: BoardAnnotations;
  currentColor: AnnotationColor;
  setCurrentColor: (color: AnnotationColor) => void;
  addArrow: (from: Square, to: Square) => void;
  addHighlight: (square: Square) => void;
  removeArrow: (from: Square, to: Square) => void;
  removeHighlight: (square: Square) => void;
  toggleHighlight: (square: Square) => void;
  clearAnnotations: () => void;
  clearArrows: () => void;
  clearHighlights: () => void;
}

export function useBoardAnnotations(): UseBoardAnnotationsReturn {
  const [annotations, setAnnotations] = useState<BoardAnnotations>({
    arrows: [],
    highlights: [],
  });
  const [currentColor, setCurrentColor] = useState<AnnotationColor>('green');

  const addArrow = useCallback((from: Square, to: Square) => {
    if (from === to) return;

    setAnnotations(prev => {
      // Check if arrow already exists with same color
      const existingIndex = prev.arrows.findIndex(
        a => a.from === from && a.to === to && a.color === currentColor
      );

      if (existingIndex !== -1) {
        // Remove existing arrow (toggle off)
        return {
          ...prev,
          arrows: prev.arrows.filter((_, i) => i !== existingIndex),
        };
      }

      // Remove any existing arrow between these squares (regardless of color)
      const filteredArrows = prev.arrows.filter(
        a => !(a.from === from && a.to === to)
      );

      // Add new arrow
      return {
        ...prev,
        arrows: [...filteredArrows, { from, to, color: currentColor }],
      };
    });
  }, [currentColor]);

  const addHighlight = useCallback((square: Square) => {
    setAnnotations(prev => {
      // Check if highlight already exists with same color
      const existingIndex = prev.highlights.findIndex(
        h => h.square === square && h.color === currentColor
      );

      if (existingIndex !== -1) {
        // Remove existing highlight (toggle off)
        return {
          ...prev,
          highlights: prev.highlights.filter((_, i) => i !== existingIndex),
        };
      }

      // Remove any existing highlight on this square (regardless of color)
      const filteredHighlights = prev.highlights.filter(
        h => h.square !== square
      );

      // Add new highlight
      return {
        ...prev,
        highlights: [...filteredHighlights, { square, color: currentColor }],
      };
    });
  }, [currentColor]);

  const toggleHighlight = useCallback((square: Square) => {
    addHighlight(square);
  }, [addHighlight]);

  const removeArrow = useCallback((from: Square, to: Square) => {
    setAnnotations(prev => ({
      ...prev,
      arrows: prev.arrows.filter(a => !(a.from === from && a.to === to)),
    }));
  }, []);

  const removeHighlight = useCallback((square: Square) => {
    setAnnotations(prev => ({
      ...prev,
      highlights: prev.highlights.filter(h => h.square !== square),
    }));
  }, []);

  const clearAnnotations = useCallback(() => {
    setAnnotations({ arrows: [], highlights: [] });
  }, []);

  const clearArrows = useCallback(() => {
    setAnnotations(prev => ({ ...prev, arrows: [] }));
  }, []);

  const clearHighlights = useCallback(() => {
    setAnnotations(prev => ({ ...prev, highlights: [] }));
  }, []);

  return {
    annotations,
    currentColor,
    setCurrentColor,
    addArrow,
    addHighlight,
    removeArrow,
    removeHighlight,
    toggleHighlight,
    clearAnnotations,
    clearArrows,
    clearHighlights,
  };
}
