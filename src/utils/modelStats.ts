import { GameRecord, ModelStats } from '../types/chess';

const STORAGE_KEY = 'ai_chess_model_stats';

// Get all stored game records
export function getGameRecords(): GameRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Save a new game record
export function saveGameRecord(record: Omit<GameRecord, 'id' | 'timestamp'>): GameRecord {
  const records = getGameRecords();
  const newRecord: GameRecord = {
    ...record,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  records.push(newRecord);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  return newRecord;
}

// Calculate stats for all models
export function getModelStats(): ModelStats[] {
  const records = getGameRecords();
  const statsMap = new Map<string, ModelStats>();

  for (const record of records) {
    // Update white model stats
    if (!statsMap.has(record.whiteModel)) {
      statsMap.set(record.whiteModel, {
        modelId: record.whiteModel,
        modelName: record.whiteModelName,
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        draws: 0,
      });
    }
    const whiteStats = statsMap.get(record.whiteModel)!;
    whiteStats.gamesPlayed++;
    if (record.result === 'white') whiteStats.wins++;
    else if (record.result === 'black') whiteStats.losses++;
    else whiteStats.draws++;

    // Update black model stats
    if (!statsMap.has(record.blackModel)) {
      statsMap.set(record.blackModel, {
        modelId: record.blackModel,
        modelName: record.blackModelName,
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        draws: 0,
      });
    }
    const blackStats = statsMap.get(record.blackModel)!;
    blackStats.gamesPlayed++;
    if (record.result === 'black') blackStats.wins++;
    else if (record.result === 'white') blackStats.losses++;
    else blackStats.draws++;
  }

  return Array.from(statsMap.values()).sort((a, b) => {
    // Sort by win rate, then by games played
    const aWinRate = a.gamesPlayed > 0 ? a.wins / a.gamesPlayed : 0;
    const bWinRate = b.gamesPlayed > 0 ? b.wins / b.gamesPlayed : 0;
    if (bWinRate !== aWinRate) return bWinRate - aWinRate;
    return b.gamesPlayed - a.gamesPlayed;
  });
}

// Get head-to-head record between two models
export function getHeadToHead(model1: string, model2: string): {
  model1Wins: number;
  model2Wins: number;
  draws: number;
  total: number;
} {
  const records = getGameRecords();
  let model1Wins = 0;
  let model2Wins = 0;
  let draws = 0;

  for (const record of records) {
    const isMatch1 = (record.whiteModel === model1 && record.blackModel === model2) ||
                     (record.whiteModel === model2 && record.blackModel === model1);

    if (!isMatch1) continue;

    if (record.result === 'draw') {
      draws++;
    } else if (
      (record.whiteModel === model1 && record.result === 'white') ||
      (record.blackModel === model1 && record.result === 'black')
    ) {
      model1Wins++;
    } else {
      model2Wins++;
    }
  }

  return { model1Wins, model2Wins, draws, total: model1Wins + model2Wins + draws };
}

// Clear all statistics
export function clearAllStats(): void {
  localStorage.removeItem(STORAGE_KEY);
}
