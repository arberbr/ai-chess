import { CompletedGame, SavedGame, GameSettings } from '../types/chess';
import { getPlayerDisplayName } from './completedGames';

/**
 * PGN (Portable Game Notation) Export Utility
 *
 * Generates PGN formatted strings from completed or saved games,
 * including all standard headers and move history.
 */

// Format a date for PGN header (YYYY.MM.DD)
function formatPGNDate(timestamp: number): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

// Get PGN result string from game outcome
function getPGNResult(game: CompletedGame | SavedGame): string {
  if ('winner' in game) {
    // CompletedGame
    switch (game.winner) {
      case 'white':
        return '1-0';
      case 'black':
        return '0-1';
      case 'draw':
        return '1/2-1/2';
      default:
        return '*';
    }
  } else if (game.status === 'completed' && game.result) {
    // SavedGame that's completed
    const result = game.result.toLowerCase();
    if (result.includes('white wins')) return '1-0';
    if (result.includes('black wins')) return '0-1';
    if (result.includes('draw')) return '1/2-1/2';
  }
  // In progress or unknown
  return '*';
}

// Get time control string for PGN header
function getTimeControlString(settings: GameSettings): string {
  const tc = settings.timeControl;
  if (tc.type === 'none') {
    return '-';
  }
  const initialSeconds = Math.floor(tc.initialTimeMs / 1000);
  const incrementSeconds = Math.floor(tc.incrementMs / 1000);
  return `${initialSeconds}+${incrementSeconds}`;
}

// Get termination reason for PGN header
function getTermination(game: CompletedGame): string {
  if (!('resultType' in game)) return 'Normal';

  switch (game.resultType) {
    case 'checkmate':
      return 'Normal';
    case 'resignation':
      return 'Resignation';
    case 'timeout':
      return 'Time forfeit';
    case 'draw':
      return 'Normal';
    default:
      return 'Normal';
  }
}

// Format moves into PGN move text with proper move numbers
function formatMoveText(moves: string[]): string {
  if (moves.length === 0) return '';

  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < moves.length; i++) {
    const moveNumber = Math.floor(i / 2) + 1;
    const isWhiteMove = i % 2 === 0;

    let moveText: string;
    if (isWhiteMove) {
      moveText = `${moveNumber}. ${moves[i]}`;
    } else {
      moveText = moves[i];
    }

    // Check if adding this move would exceed line length (~80 chars)
    if (currentLine.length + moveText.length + 1 > 80) {
      lines.push(currentLine.trim());
      currentLine = moveText;
    } else {
      currentLine = currentLine ? `${currentLine} ${moveText}` : moveText;
    }
  }

  if (currentLine) {
    lines.push(currentLine.trim());
  }

  return lines.join('\n');
}

/**
 * Generate PGN string for a completed game
 */
export function generatePGN(game: CompletedGame | SavedGame): string {
  const headers: string[] = [];

  // Event header
  headers.push(`[Event "AI Chess Game"]`);

  // Site header
  headers.push(`[Site "Browser"]`);

  // Date header
  headers.push(`[Date "${formatPGNDate(game.timestamp)}"]`);

  // Round header (not applicable for casual games)
  headers.push(`[Round "-"]`);

  // White player
  const whitePlayer = getPlayerDisplayName(game.settings, 'white');
  headers.push(`[White "${whitePlayer}"]`);

  // Black player
  const blackPlayer = getPlayerDisplayName(game.settings, 'black');
  headers.push(`[Black "${blackPlayer}"]`);

  // Result
  const result = getPGNResult(game);
  headers.push(`[Result "${result}"]`);

  // Time control
  headers.push(`[TimeControl "${getTimeControlString(game.settings)}"]`);

  // Opening name (ECO)
  if (game.openingName) {
    headers.push(`[Opening "${game.openingName}"]`);
  }

  // Termination (for completed games)
  if ('resultType' in game) {
    headers.push(`[Termination "${getTermination(game)}"]`);
  }

  // Mode annotation (custom header for reference)
  headers.push(`[Mode "${game.settings.mode}"]`);

  // Combine headers and moves
  const headerSection = headers.join('\n');
  const moveSection = formatMoveText(game.moveHistory);

  // PGN format: headers, blank line, moves, result
  return `${headerSection}\n\n${moveSection} ${result}\n`;
}

/**
 * Generate a filename for the PGN export
 */
export function generatePGNFilename(game: CompletedGame | SavedGame): string {
  const date = new Date(game.timestamp);
  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const whitePlayer = getPlayerDisplayName(game.settings, 'white')
    .replace(/[^a-zA-Z0-9]/g, '_')
    .substring(0, 15);
  const blackPlayer = getPlayerDisplayName(game.settings, 'black')
    .replace(/[^a-zA-Z0-9]/g, '_')
    .substring(0, 15);

  return `chess_${dateStr}_${whitePlayer}_vs_${blackPlayer}.pgn`;
}

/**
 * Download a PGN file to the user's device
 */
export function downloadPGN(game: CompletedGame | SavedGame): void {
  const pgnContent = generatePGN(game);
  const filename = generatePGNFilename(game);

  // Create a Blob with the PGN content
  const blob = new Blob([pgnContent], { type: 'application/x-chess-pgn' });

  // Create a download link and trigger the download
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();

  // Clean up
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate PGN for multiple games (for bulk export)
 */
export function generateMultiplePGN(games: (CompletedGame | SavedGame)[]): string {
  return games.map(game => generatePGN(game)).join('\n\n');
}

/**
 * Download multiple games as a single PGN file
 */
export function downloadMultiplePGN(games: (CompletedGame | SavedGame)[], filename?: string): void {
  const pgnContent = generateMultiplePGN(games);
  const finalFilename = filename || `chess_games_${new Date().toISOString().split('T')[0]}.pgn`;

  const blob = new Blob([pgnContent], { type: 'application/x-chess-pgn' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = finalFilename;
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
