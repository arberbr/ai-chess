// Stockfish Chess Engine Integration
// Uses stockfish.js WASM for browser-based engine analysis

export interface StockfishEvaluation {
  score: number; // Centipawns from white's perspective (positive = white advantage)
  mate: number | null; // Number of moves to mate (null if not a mate position)
  bestMove: string; // UCI format (e.g., "e2e4")
  ponder: string | null; // Opponent's expected response
  depth: number; // Search depth reached
  nodes: number; // Nodes searched
  nps: number; // Nodes per second
  time: number; // Time spent in ms
  pv: string[]; // Principal variation (best line)
}

export interface StockfishOptions {
  depth?: number; // Search depth (1-30)
  moveTime?: number; // Time to search in milliseconds
  multiPV?: number; // Number of principal variations to calculate
}

// Difficulty presets map depth for different skill levels
export const STOCKFISH_DEPTH_BY_DIFFICULTY: Record<string, number> = {
  beginner: 1,
  intermediate: 5,
  advanced: 10,
  expert: 15,
  maximum: 20,
};

type StockfishMessageHandler = (evaluation: StockfishEvaluation) => void;

class StockfishEngine {
  private worker: Worker | null = null;
  private isReady: boolean = false;
  private readyPromise: Promise<void> | null = null;
  private currentMessageHandler: StockfishMessageHandler | null = null;
  private pendingResolve: ((evaluation: StockfishEvaluation) => void) | null = null;
  private currentEvaluation: Partial<StockfishEvaluation> = {};

  constructor() {
    this.initWorker();
  }

  private initWorker(): void {
    // Create a web worker for Stockfish using the stockfish.js package
    // stockfish.js main entry point is stockfish.wasm.js which can be used as a Worker
    try {
      // The stockfish.js package exports a worker-compatible script
      this.worker = new Worker(
        new URL('../../node_modules/stockfish.js/stockfish.wasm.js', import.meta.url),
        { type: 'classic' }
      );

      this.setupWorker();
    } catch (e) {
      console.error('Failed to create WASM worker, trying regular JS fallback:', e);
      try {
        this.worker = new Worker(
          new URL('../../node_modules/stockfish.js/stockfish.js', import.meta.url),
          { type: 'classic' }
        );
        this.setupWorker();
      } catch (e2) {
        console.error('Failed to create Stockfish worker:', e2);
      }
    }
  }

  private setupWorker(): void {
    if (!this.worker) return;

    this.worker.onmessage = (event: MessageEvent) => {
      this.handleMessage(event.data);
    };

    this.worker.onerror = (error) => {
      console.error('Stockfish worker error:', error);
    };

    // Initialize UCI mode
    this.readyPromise = new Promise((resolve) => {
      const originalHandler = this.worker!.onmessage;

      this.worker!.onmessage = (event: MessageEvent) => {
        const data = event.data;
        if (typeof data === 'string' && data === 'uciok') {
          this.isReady = true;
          // Restore normal message handler
          this.worker!.onmessage = (e: MessageEvent) => {
            this.handleMessage(e.data);
          };
          resolve();
        } else if (originalHandler) {
          this.handleMessage(data);
        }
      };

      this.sendCommand('uci');
    });
  }

  private handleMessage(data: unknown): void {
    if (typeof data !== 'string') return;

    // Parse UCI output
    if (data.startsWith('info')) {
      this.parseInfoLine(data);
    } else if (data.startsWith('bestmove')) {
      this.parseBestMove(data);
    }
  }

  private parseInfoLine(line: string): void {
    const parts = line.split(' ');

    for (let i = 0; i < parts.length; i++) {
      switch (parts[i]) {
        case 'depth':
          this.currentEvaluation.depth = parseInt(parts[++i], 10);
          break;
        case 'score':
          if (parts[i + 1] === 'cp') {
            this.currentEvaluation.score = parseInt(parts[i + 2], 10);
            this.currentEvaluation.mate = null;
            i += 2;
          } else if (parts[i + 1] === 'mate') {
            this.currentEvaluation.mate = parseInt(parts[i + 2], 10);
            this.currentEvaluation.score = parts[i + 2].startsWith('-') ? -100000 : 100000;
            i += 2;
          }
          break;
        case 'nodes':
          this.currentEvaluation.nodes = parseInt(parts[++i], 10);
          break;
        case 'nps':
          this.currentEvaluation.nps = parseInt(parts[++i], 10);
          break;
        case 'time':
          this.currentEvaluation.time = parseInt(parts[++i], 10);
          break;
        case 'pv':
          this.currentEvaluation.pv = parts.slice(i + 1);
          i = parts.length; // Exit loop
          break;
      }
    }
  }

  private parseBestMove(line: string): void {
    const parts = line.split(' ');
    const bestMove = parts[1];
    const ponderIndex = parts.indexOf('ponder');
    const ponder = ponderIndex >= 0 ? parts[ponderIndex + 1] : null;

    const evaluation: StockfishEvaluation = {
      score: this.currentEvaluation.score || 0,
      mate: this.currentEvaluation.mate ?? null,
      bestMove: bestMove || '',
      ponder,
      depth: this.currentEvaluation.depth || 0,
      nodes: this.currentEvaluation.nodes || 0,
      nps: this.currentEvaluation.nps || 0,
      time: this.currentEvaluation.time || 0,
      pv: this.currentEvaluation.pv || (bestMove ? [bestMove] : []),
    };

    if (this.currentMessageHandler) {
      this.currentMessageHandler(evaluation);
    }

    if (this.pendingResolve) {
      this.pendingResolve(evaluation);
      this.pendingResolve = null;
    }

    // Reset current evaluation for next search
    this.currentEvaluation = {};
  }

  private sendCommand(command: string): void {
    if (this.worker) {
      this.worker.postMessage(command);
    }
  }

  async waitReady(): Promise<void> {
    if (this.isReady) return;
    if (this.readyPromise) {
      await this.readyPromise;
    }
  }

  async setPosition(fen: string): Promise<void> {
    await this.waitReady();
    this.sendCommand(`position fen ${fen}`);
  }

  async analyze(fen: string, options: StockfishOptions = {}): Promise<StockfishEvaluation> {
    await this.waitReady();

    const { depth = 15, moveTime, multiPV = 1 } = options;

    // Set position
    this.sendCommand(`position fen ${fen}`);

    // Set options
    if (multiPV > 1) {
      this.sendCommand(`setoption name MultiPV value ${multiPV}`);
    }

    // Build go command
    let goCommand = 'go';
    if (moveTime) {
      goCommand += ` movetime ${moveTime}`;
    } else {
      goCommand += ` depth ${depth}`;
    }

    // Return promise that resolves when bestmove is received
    return new Promise((resolve) => {
      this.pendingResolve = resolve;
      this.sendCommand(goCommand);
    });
  }

  async getBestMove(fen: string, options: StockfishOptions = {}): Promise<string> {
    const evaluation = await this.analyze(fen, options);
    return evaluation.bestMove;
  }

  // Get evaluation score formatted for display
  static formatScore(evaluation: StockfishEvaluation): string {
    if (evaluation.mate !== null) {
      const mateIn = Math.abs(evaluation.mate);
      const isWhiteMating = evaluation.mate > 0;
      const matingColor = isWhiteMating ? 'White' : 'Black';
      return `M${mateIn} (${matingColor})`;
    }

    // Score is from white's perspective
    const scoreInPawns = evaluation.score / 100;
    const sign = scoreInPawns >= 0 ? '+' : '';
    return `${sign}${scoreInPawns.toFixed(2)}`;
  }

  // Get a percentage for the evaluation bar (0-100, 50 = equal)
  static getEvaluationPercentage(evaluation: StockfishEvaluation): number {
    if (evaluation.mate != null) {
      return evaluation.mate > 0 ? 100 : 0;
    }

    // Use sigmoid function to map centipawns to percentage
    // This gives a nice curve where +-3 pawns approaches the extremes
    const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
    const normalized = sigmoid(evaluation.score / 300) * 100;
    return Math.max(0, Math.min(100, normalized));
  }

  stop(): void {
    this.sendCommand('stop');
  }

  quit(): void {
    this.sendCommand('quit');
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  setOnMessage(handler: StockfishMessageHandler | null): void {
    this.currentMessageHandler = handler;
  }
}

// Singleton instance for the application
let stockfishInstance: StockfishEngine | null = null;

export function getStockfishEngine(): StockfishEngine {
  if (!stockfishInstance) {
    stockfishInstance = new StockfishEngine();
  }
  return stockfishInstance;
}

export function terminateStockfish(): void {
  if (stockfishInstance) {
    stockfishInstance.quit();
    stockfishInstance = null;
  }
}

// Helper function to get AI move using Stockfish
export async function getStockfishMove(
  fen: string,
  difficulty: string = 'expert'
): Promise<{ move: string; evaluation: StockfishEvaluation }> {
  const engine = getStockfishEngine();
  const depth = STOCKFISH_DEPTH_BY_DIFFICULTY[difficulty] || 15;

  const evaluation = await engine.analyze(fen, { depth });

  return {
    move: evaluation.bestMove,
    evaluation,
  };
}

export { StockfishEngine };
