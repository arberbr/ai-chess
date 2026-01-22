export interface SavedPosition {
  id: string;
  name: string;
  fen: string;
  description?: string;
  timestamp: number;
}

const STORAGE_KEY = 'ai_chess_saved_positions';
const MAX_SAVED_POSITIONS = 50;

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
 * Save a new position
 */
export function savePosition(
  name: string,
  fen: string,
  description?: string
): SavedPosition {
  const positions = getSavedPositions();

  const newPosition: SavedPosition = {
    id: crypto.randomUUID(),
    name: name.trim() || 'Custom Position',
    fen,
    description: description?.trim(),
    timestamp: Date.now(),
  };

  // Add new position at the beginning
  positions.unshift(newPosition);

  // Limit to MAX_SAVED_POSITIONS
  if (positions.length > MAX_SAVED_POSITIONS) {
    positions.splice(MAX_SAVED_POSITIONS);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  return newPosition;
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

  localStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  return positions[index];
}

/**
 * Delete a saved position
 */
export function deleteSavedPosition(id: string): boolean {
  const positions = getSavedPositions();
  const filteredPositions = positions.filter(p => p.id !== id);

  if (filteredPositions.length === positions.length) return false;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredPositions));
  return true;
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
