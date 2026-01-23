import { Chess } from 'chess.js';

export interface SavedPosition {
  id: string;
  name: string;
  fen: string;
  description?: string;
  timestamp: number;
}

export interface SavePositionResult {
  success: boolean;
  position?: SavedPosition;
  error?: string;
}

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
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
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

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
    return { success: true, position: newPosition };
  } catch (error) {
    console.error('Failed to save position to localStorage:', error);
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

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  } catch (error) {
    console.error('Failed to update saved position in localStorage:', error);
    return null;
  }
  return positions[index];
}

/**
 * Delete a saved position
 */
export function deleteSavedPosition(id: string): boolean {
  const positions = getSavedPositions();
  const filteredPositions = positions.filter(p => p.id !== id);

  if (filteredPositions.length === positions.length) return false;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredPositions));
    return true;
  } catch (error) {
    console.error('Failed to delete saved position from localStorage:', error);
    return false;
  }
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
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Check if a position with the same FEN already exists
 */
export function findPositionByFen(fen: string): SavedPosition | null {
  const positions = getSavedPositions();
  return positions.find(p => p.fen === fen) || null;
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - timestamp;
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffHours < 1) {
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    return diffMinutes <= 1 ? 'Just now' : `${diffMinutes} minutes ago`;
  } else if (diffHours < 24) {
    const hours = Math.floor(diffHours);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    const days = Math.floor(diffDays);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }
}
