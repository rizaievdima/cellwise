import { UNITS, UNITS_OF, colOf, isSolved, rowOf, type GameState } from '@/engine';

/** What a move did, for haptics and animation. */
export interface MoveFeedback {
  /** The cell that just got its correct digit. */
  placed: number | null;
  mistake: boolean;
  /** Cells of every row, column and box the placed digit completed. */
  completed: number[];
  solved: boolean;
}

/** Flash delay per cell step away from the placed digit. */
export const WAVE_STEP_MS = 35;

/**
 * Compare a game before and after a change. Null when nothing worth feedback happened
 * (another puzzle, selection or clock changes, undo, restart).
 */
export function moveFeedback(
  prev: GameState | undefined,
  next: GameState | undefined,
): MoveFeedback | null {
  if (!prev || !next || prev === next || prev.solution !== next.solution) return null;
  const { solution } = next;
  let placed: number | null = null;
  for (let i = 0; i < 81; i++) {
    const was = prev.board.values[i];
    const now = next.board.values[i];
    if (now !== was && now === solution[i]) {
      placed = i;
      break;
    }
  }
  const mistake = next.mistakes > prev.mistakes;
  if (placed === null && !mistake) return null;

  const completed =
    placed === null
      ? []
      : UNITS_OF[placed]
          .map((u) => UNITS[u])
          .filter((unit) => unit.every((i) => next.board.values[i] === solution[i]))
          .flat();
  return {
    placed,
    mistake,
    completed: [...new Set(completed)],
    solved: !isSolved(prev) && isSolved(next),
  };
}

/** Delay for each completed cell: a wave spreading out from the placed digit. */
export function waveDelays(placed: number, cells: readonly number[]): Map<number, number> {
  const delays = new Map<number, number>();
  for (const i of cells) {
    const steps = Math.max(Math.abs(rowOf(i) - rowOf(placed)), Math.abs(colOf(i) - colOf(placed)));
    delays.set(i, steps * WAVE_STEP_MS);
  }
  return delays;
}
