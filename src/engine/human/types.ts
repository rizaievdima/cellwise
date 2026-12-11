/** Puzzle levels, easiest first. A puzzle's level is the level of the hardest technique it needs. */
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type PlacementTechnique = 'hiddenSingle' | 'nakedSingle';
export type EliminationTechnique =
  | 'pointingPair'
  | 'nakedPair'
  | 'hiddenPair'
  | 'boxLineReduction'
  | 'nakedTriple'
  | 'hiddenTriple'
  | 'xWing'
  | 'xyWing'
  | 'swordfish'
  | 'simpleColoring';

/** Techniques the human-style solver knows. */
export type Technique = PlacementTechnique | EliminationTechnique;

/** One candidate to remove: `digit` can no longer go in `cell`. */
export interface Elimination {
  readonly cell: number;
  readonly digit: number;
}

/** A step that fills one cell. */
export interface PlacementStep {
  readonly kind: 'place';
  readonly technique: PlacementTechnique;
  /** The one cell that gets `digit`. */
  readonly cells: readonly number[];
  readonly digit: number;
  /** Hidden single: the unit where `digit` has one place (0–8 rows, 9–17 columns, 18–26 boxes). */
  readonly unit?: number;
}

/** A step that removes candidates without placing a digit. */
export interface EliminationStep {
  readonly kind: 'eliminate';
  readonly technique: EliminationTechnique;
  /** The cells that form the pattern, ascending. */
  readonly cells: readonly number[];
  /** The digits the pattern is about, ascending. */
  readonly digits: readonly number[];
  /** The units the pattern lives in (0–8 rows, 9–17 columns, 18–26 boxes); empty for XY-Wing. */
  readonly units: readonly number[];
  /**
   * Cells with different roles, when the pattern has them:
   * XY-Wing `[[pivot], [wing, wing]]`; simple coloring `[colour A, colour B]`.
   */
  readonly groups?: readonly (readonly number[])[];
  /** Candidates removed by this step, sorted by cell, then digit. Never empty. */
  readonly eliminations: readonly Elimination[];
}

/** One logical step. Hints (v1.1) explain these to the player. */
export type Step = PlacementStep | EliminationStep;

/** Grid plus pencil-mark candidates (digit masks; 0 for filled cells). */
export interface SolverState {
  readonly values: readonly number[];
  readonly candidates: readonly number[];
}
