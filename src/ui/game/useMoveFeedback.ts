import { useEffect, useState } from 'react';

import { useGame } from '@/store/game';

import { haptic } from '../haptics';
import { moveFeedback, waveDelays } from './feedback';

/** One round of animation: `key` changes each time so cells replay it. */
export interface Pulse {
  key: number;
  /** The cell whose digit pops in. */
  placed: number;
  /** Cells that flash, with their delay in ms. */
  flash: Map<number, number>;
}

/**
 * Watch the game for moves: play haptics and return the latest animation pulse. Driven by
 * the store, so hints count too, while undo, restart and a new game do not.
 */
export function useMoveFeedback(): Pulse | null {
  const [pulse, setPulse] = useState<Pulse | null>(null);
  useEffect(
    () =>
      useGame.subscribe((state, prev) => {
        if (state.session?.puzzleId !== prev.session?.puzzleId) return;
        const feedback = moveFeedback(prev.session?.game, state.session?.game);
        if (!feedback) return;
        haptic(
          feedback.solved
            ? 'solved'
            : feedback.mistake
              ? 'mistake'
              : feedback.completed.length
                ? 'unit'
                : 'place',
        );
        const { placed } = feedback;
        if (placed === null) return;
        setPulse((p) => ({
          key: (p?.key ?? 0) + 1,
          placed,
          flash: waveDelays(placed, feedback.completed),
        }));
      }),
    [],
  );
  return pulse;
}
