import type { BoardTheme, PieceSetConfig, BoardThemeId, PieceSetId } from '../types/chess';

// Board Theme Presets
export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  classic: {
    id: 'classic',
    name: 'Classic Brown',
    description: 'Traditional brown and cream wood tones',
    colors: {
      lightSquare: '#f0d9b5',
      darkSquare: '#b58863',
      border: '#8b4513',
      coordinates: '#f0d9b5',
      coordinatesBg: '#8b4513',
    },
    highlights: {
      selected: 'rgba(58, 134, 255, 0.3)',
      selectedRing: '#3a86ff',
      legalMove: 'rgba(6, 214, 160, 0.6)',
      legalCapture: 'rgba(6, 214, 160, 0.7)',
      lastMove: 'rgba(255, 209, 102, 0.4)',
      hint: 'rgba(6, 182, 212, 0.5)',
      dragSource: 'rgba(251, 191, 36, 0.3)',
      dragTarget: 'rgba(6, 214, 160, 0.3)',
      hoverPreview: 'rgba(168, 85, 247, 0.2)',
      invalidMove: 'rgba(239, 68, 68, 0.7)',
    },
  },
  tournament: {
    id: 'tournament',
    name: 'Tournament Green',
    description: 'Official tournament green and white',
    colors: {
      lightSquare: '#eeeed2',
      darkSquare: '#769656',
      border: '#4a6741',
      coordinates: '#eeeed2',
      coordinatesBg: '#4a6741',
    },
    highlights: {
      selected: 'rgba(255, 255, 0, 0.4)',
      selectedRing: '#ffff00',
      legalMove: 'rgba(0, 0, 0, 0.15)',
      legalCapture: 'rgba(255, 0, 0, 0.4)',
      lastMove: 'rgba(255, 255, 0, 0.3)',
      hint: 'rgba(0, 150, 255, 0.5)',
      dragSource: 'rgba(255, 255, 0, 0.4)',
      dragTarget: 'rgba(0, 255, 0, 0.4)',
      hoverPreview: 'rgba(255, 255, 0, 0.2)',
      invalidMove: 'rgba(255, 0, 0, 0.6)',
    },
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean Blue',
    description: 'Calm blue and gray tones',
    colors: {
      lightSquare: '#dee3e6',
      darkSquare: '#8ca2ad',
      border: '#5a7a8a',
      coordinates: '#dee3e6',
      coordinatesBg: '#5a7a8a',
    },
    highlights: {
      selected: 'rgba(0, 191, 255, 0.35)',
      selectedRing: '#00bfff',
      legalMove: 'rgba(50, 205, 50, 0.5)',
      legalCapture: 'rgba(255, 99, 71, 0.5)',
      lastMove: 'rgba(135, 206, 250, 0.5)',
      hint: 'rgba(255, 215, 0, 0.5)',
      dragSource: 'rgba(0, 191, 255, 0.3)',
      dragTarget: 'rgba(50, 205, 50, 0.4)',
      hoverPreview: 'rgba(147, 112, 219, 0.25)',
      invalidMove: 'rgba(255, 69, 0, 0.6)',
    },
  },
  wood: {
    id: 'wood',
    name: 'Natural Wood',
    description: 'Rich wood grain texture look',
    colors: {
      lightSquare: '#e8c99b',
      darkSquare: '#a87032',
      border: '#6b4423',
      coordinates: '#e8c99b',
      coordinatesBg: '#6b4423',
    },
    highlights: {
      selected: 'rgba(255, 193, 7, 0.4)',
      selectedRing: '#ffc107',
      legalMove: 'rgba(76, 175, 80, 0.5)',
      legalCapture: 'rgba(244, 67, 54, 0.5)',
      lastMove: 'rgba(255, 235, 59, 0.35)',
      hint: 'rgba(33, 150, 243, 0.5)',
      dragSource: 'rgba(255, 193, 7, 0.35)',
      dragTarget: 'rgba(76, 175, 80, 0.4)',
      hoverPreview: 'rgba(156, 39, 176, 0.2)',
      invalidMove: 'rgba(244, 67, 54, 0.6)',
    },
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    description: 'Dark mode with purple accents',
    colors: {
      lightSquare: '#7c8797',
      darkSquare: '#474e5d',
      border: '#2d3142',
      coordinates: '#a0aec0',
      coordinatesBg: '#2d3142',
    },
    highlights: {
      selected: 'rgba(139, 92, 246, 0.4)',
      selectedRing: '#8b5cf6',
      legalMove: 'rgba(16, 185, 129, 0.5)',
      legalCapture: 'rgba(251, 146, 60, 0.5)',
      lastMove: 'rgba(139, 92, 246, 0.3)',
      hint: 'rgba(6, 182, 212, 0.5)',
      dragSource: 'rgba(251, 191, 36, 0.4)',
      dragTarget: 'rgba(16, 185, 129, 0.4)',
      hoverPreview: 'rgba(236, 72, 153, 0.25)',
      invalidMove: 'rgba(239, 68, 68, 0.6)',
    },
  },
  coral: {
    id: 'coral',
    name: 'Coral Reef',
    description: 'Warm coral and sand tones',
    colors: {
      lightSquare: '#fce4d6',
      darkSquare: '#e07a5f',
      border: '#c45b3e',
      coordinates: '#fce4d6',
      coordinatesBg: '#c45b3e',
    },
    highlights: {
      selected: 'rgba(255, 127, 80, 0.4)',
      selectedRing: '#ff7f50',
      legalMove: 'rgba(32, 178, 170, 0.5)',
      legalCapture: 'rgba(220, 20, 60, 0.4)',
      lastMove: 'rgba(255, 218, 185, 0.5)',
      hint: 'rgba(64, 224, 208, 0.5)',
      dragSource: 'rgba(255, 165, 0, 0.4)',
      dragTarget: 'rgba(32, 178, 170, 0.4)',
      hoverPreview: 'rgba(186, 85, 211, 0.25)',
      invalidMove: 'rgba(220, 20, 60, 0.6)',
    },
  },
};

// Piece Set Configurations
export const PIECE_SETS: Record<PieceSetId, PieceSetConfig> = {
  classical: {
    id: 'classical',
    name: 'Classical',
    description: 'Traditional chess piece styling',
    whiteColor: '#ffffff',
    whiteShadow: '0 2px 4px rgba(0, 0, 0, 0.4)',
    blackColor: '#1a1a1a',
    blackShadow: '0 1px 2px rgba(255, 255, 255, 0.15)',
    fontWeight: 'normal',
  },
  modern: {
    id: 'modern',
    name: 'Modern',
    description: 'Clean, bold appearance with stronger contrast',
    whiteColor: '#f8fafc',
    whiteShadow: '0 3px 6px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(0, 0, 0, 0.3)',
    blackColor: '#0f172a',
    blackShadow: '0 2px 4px rgba(255, 255, 255, 0.2), 0 1px 1px rgba(255, 255, 255, 0.1)',
    fontWeight: 'bold',
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Simple, flat design with subtle shadows',
    whiteColor: '#e2e8f0',
    whiteShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
    blackColor: '#334155',
    blackShadow: '0 1px 1px rgba(255, 255, 255, 0.1)',
    fontWeight: 'normal',
  },
};

// Helper function to get theme by ID
export function getBoardTheme(themeId: BoardThemeId): BoardTheme {
  return BOARD_THEMES[themeId];
}

// Helper function to get piece set by ID
export function getPieceSet(pieceSetId: PieceSetId): PieceSetConfig {
  return PIECE_SETS[pieceSetId];
}

// Get all available theme IDs
export function getAvailableThemeIds(): BoardThemeId[] {
  return Object.keys(BOARD_THEMES) as BoardThemeId[];
}

// Get all available piece set IDs
export function getAvailablePieceSetIds(): PieceSetId[] {
  return Object.keys(PIECE_SETS) as PieceSetId[];
}
