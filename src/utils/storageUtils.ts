/**
 * Centralized localStorage utilities with consistent error handling
 */

/**
 * Safely read from localStorage with error handling
 */
export function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) {
      return defaultValue;
    }
    return JSON.parse(stored) as T;
  } catch (error) {
    console.warn(`Failed to read ${key} from localStorage:`, error);
    return defaultValue;
  }
}

/**
 * Safely write to localStorage with error handling
 */
export function setToStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Failed to save ${key} to localStorage:`, error);
    return false;
  }
}

/**
 * Remove item from localStorage with error handling
 */
export function removeFromStorage(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`Failed to remove ${key} from localStorage:`, error);
    return false;
  }
}

/**
 * Save array to storage with automatic cleanup when quota is exceeded.
 * Keeps the newest items (at the beginning of the array) when trimming.
 */
export function setArrayToStorageWithCleanup<T>(
  key: string,
  items: T[],
  maxItems: number
): { success: boolean; trimmed: boolean } {
  // First, enforce max items limit
  const trimmedItems = items.length > maxItems ? items.slice(0, maxItems) : items;
  const wasTrimmed = trimmedItems.length < items.length;

  try {
    localStorage.setItem(key, JSON.stringify(trimmedItems));
    return { success: true, trimmed: wasTrimmed };
  } catch (error) {
    console.error(`Failed to save ${key} to localStorage:`, error);

    // If storage is full, try removing oldest items (at the end) and retry
    if (trimmedItems.length > 1) {
      const keepCount = Math.ceil(trimmedItems.length / 2);
      const reducedItems = trimmedItems.slice(0, keepCount);

      try {
        localStorage.setItem(key, JSON.stringify(reducedItems));
        console.warn(`Storage full: trimmed ${key} from ${trimmedItems.length} to ${keepCount} items`);
        return { success: true, trimmed: true };
      } catch (retryError) {
        console.error(`Failed to save ${key} even after cleanup:`, retryError);
        return { success: false, trimmed: true };
      }
    }

    return { success: false, trimmed: wasTrimmed };
  }
}

/**
 * Get array from storage with type safety
 */
export function getArrayFromStorage<T>(key: string): T[] {
  return getFromStorage<T[]>(key, []);
}

/**
 * Format a timestamp for relative display (e.g., "2 hours ago", "3 days ago")
 */
export function formatRelativeTimestamp(timestamp: number): string {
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
