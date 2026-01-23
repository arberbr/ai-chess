import { Chess } from 'chess.js';
import {
  getArrayFromStorage,
  setToStorage,
  removeFromStorage,
  formatRelativeTimestamp,
} from './storageUtils';

export interface SavedPosition {
  id: string;
  name: string;
  fen: string;
  description?: string;
  timestamp: number;
}

// Discriminated union that makes illegal states unrepresentable
export type SavePositionResult =
  | { success: true; position: SavedPosition }
  | { success: false; error: string };

const STORAGE_KEY = 'ai_chess_saved_positions';
const MAX_SAVED_POSITIONS = 50;

/**
 * Validate that a FEN string is valid
 */
function isValidFen(fen: string): boolean {
  try {
    new Chess(fen);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get all saved positions
 */
export function getSavedPositions(): SavedPosition[] {
  return getArrayFromStorage<SavedPosition>(STORAGE_KEY);
}

/**
 * Save a new position with FEN validation
 */
export function savePosition(
  name: string,
  fen: string,
  description?: string
): SavePositionResult {
  // Validate FEN before saving
  if (!fen || typeof fen !== 'string') {
    return { success: false, error: 'FEN string is required' };
  }

  const trimmedFen = fen.trim();
  if (!isValidFen(trimmedFen)) {
    return { success: false, error: 'Invalid FEN string' };
  }

  const positions = getSavedPositions();

  const newPosition: SavedPosition = {
    id: crypto.randomUUID(),
    name: name.trim() || 'Custom Position',
    fen: trimmedFen,
    description: description?.trim(),
    timestamp: Date.now(),
  };

  // Add new position at the beginning
  positions.unshift(newPosition);

  // Limit to MAX_SAVED_POSITIONS
  if (positions.length > MAX_SAVED_POSITIONS) {
    positions.splice(MAX_SAVED_POSITIONS);
  }

  const success = setToStorage(STORAGE_KEY, positions);
  if (success) {
    return { success: true, position: newPosition };
  } else {
    return { success: false, error: 'Failed to save to storage' };
  }
}

/**
 * Update an existing saved position
 */
export function updateSavedPosition(
  id: string,
  updates: Partial<Omit<SavedPosition, 'id' | 'timestamp'>>
): SavedPosition | null {
  const positions = getSavedPositions();
  const index = positions.findIndex(p => p.id === id);

  if (index === -1) return null;

  positions[index] = {
    ...positions[index],
    ...updates,
    timestamp: Date.now(),
  };

  const success = setToStorage(STORAGE_KEY, positions);
  return success ? positions[index] : null;
}

/**
 * Delete a saved position
 */
export function deleteSavedPosition(id: string): boolean {
  const positions = getSavedPositions();
  const filteredPositions = positions.filter(p => p.id !== id);

  if (filteredPositions.length === positions.length) return false;

  return setToStorage(STORAGE_KEY, filteredPositions);
}

/**
 * Get a specific saved position by ID
 */
export function getSavedPositionById(id: string): SavedPosition | null {
  const positions = getSavedPositions();
  return positions.find(p => p.id === id) || null;
}

/**
 * Clear all saved positions
 */
export function clearAllSavedPositions(): void {
  removeFromStorage(STORAGE_KEY);
}

/**
 * Check if a position with the same FEN already exists
 */
export function findPositionByFen(fen: string): SavedPosition | null {
  const positions = getSavedPositions();
  return positions.find(p => p.fen === fen) || null;
}

/**
 * Format timestamp for display (re-exported for backward compatibility)
 */
export const formatTimestamp = formatRelativeTimestamp;
