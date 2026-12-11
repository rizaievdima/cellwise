/**
 * Puzzle bank: generate candidates per level, rate them, keep the ones rated at that level,
 * and drop any puzzle already in the bank in another disguise.
 */
import { DIFFICULTIES, ratePuzzle } from '../../src/engine/rater';
import type { Difficulty, Technique } from '../../src/engine/human';
import { canonicalForm } from './canonical';
import { generatePuzzle } from './generate';
import { createRandom, type Random } from './random';
import type { Symmetry } from './symmetry';

export interface LevelPlan {
  /**
   * Clue floor: each candidate draws one from this range (inclusive) and clue removal stops
   * there. `[0, 0]` removes all it can, which gives the hardest puzzles.
   */
  minClues: readonly [number, number];
}

/**
 * Easy and Medium keep more clues, so the levels also step down in clue count. Minimal
 * puzzles average about 27 clues; most of them are Easy by technique, but slow for a beginner.
 */
export const LEVEL_PLANS: Readonly<Record<Difficulty, LevelPlan>> = {
  easy: { minClues: [34, 38] },
  medium: { minClues: [28, 31] },
  hard: { minClues: [0, 0] },
  expert: { minClues: [0, 0] },
};

export interface BankPuzzle {
  /** 81 chars, `.` = empty. */
  p: string;
  /** 81 chars. */
  s: string;
  clues: number;
  hardest: Technique;
}

export interface LevelResult {
  puzzles: BankPuzzle[];
  /** Candidates generated. */
  tried: number;
  /** Candidates rated at this level but already in the bank. */
  duplicates: number;
}

export interface LevelOptions {
  count: number;
  random: Random;
  plan?: LevelPlan;
  symmetry?: Symmetry;
  /** Canonical forms already in the bank; new puzzles are added to it. */
  seen?: Set<string>;
  /** Stop with an error after this many candidates. Default `count * 1000`. */
  maxTried?: number;
  onProgress?: (found: number, tried: number) => void;
}

export function buildLevel(level: Difficulty, options: LevelOptions): LevelResult {
  const { count, random, plan = LEVEL_PLANS[level], symmetry, seen = new Set<string>() } = options;
  const maxTried = options.maxTried ?? count * 1000;
  const [lo, hi] = plan.minClues;
  const puzzles: BankPuzzle[] = [];
  let tried = 0;
  let duplicates = 0;
  while (puzzles.length < count) {
    if (tried >= maxTried) {
      throw new Error(`${level}: found ${puzzles.length} of ${count} in ${tried} candidates`);
    }
    tried++;
    const minClues = lo + Math.floor(random() * (hi - lo + 1));
    const { puzzle, solution, clues } = generatePuzzle(random, { symmetry, minClues });
    const rating = ratePuzzle(puzzle);
    if (rating?.difficulty !== level) continue;
    const form = canonicalForm(puzzle, solution);
    if (seen.has(form)) {
      duplicates++;
      continue;
    }
    seen.add(form);
    puzzles.push({ p: puzzle, s: solution, clues, hardest: rating.hardest });
    options.onProgress?.(puzzles.length, tried);
  }
  return { puzzles, tried, duplicates };
}

/** Mix a level index into the seed, so each level has its own stream. */
export function levelSeed(seed: number, level: Difficulty): number {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ DIFFICULTIES.indexOf(level);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) | 0;
}

export interface BankOptions {
  /** Puzzles per level. */
  count: number;
  seed: number;
  plans?: Readonly<Record<Difficulty, LevelPlan>>;
  symmetry?: Symmetry;
  maxTried?: number;
  onProgress?: (level: Difficulty, found: number, tried: number) => void;
}

/** Every level, Easy first; the same seed gives the same bank. */
export function buildBank(options: BankOptions): Record<Difficulty, LevelResult> {
  const { count, seed, plans = LEVEL_PLANS, symmetry, maxTried } = options;
  const seen = new Set<string>();
  const out = {} as Record<Difficulty, LevelResult>;
  for (const level of DIFFICULTIES) {
    out[level] = buildLevel(level, {
      count,
      random: createRandom(levelSeed(seed, level)),
      plan: plans[level],
      symmetry,
      seen,
      maxTried,
      onProgress: (found, tried) => options.onProgress?.(level, found, tried),
    });
  }
  return out;
}
