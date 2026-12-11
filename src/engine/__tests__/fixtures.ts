/** Known grids used across engine tests. */

/** Project Euler #96, grid 01 — solvable with singles only. */
export const EASY = {
  puzzle: '003020600900305001001806400008102900700000008006708200002609500800203009005010300',
  solution: '483921657967345821251876493548132976729564138136798245372689514814253769695417382',
};

/** Arto Inkala's 2012 "hardest sudoku" — unique, far beyond singles. */
export const INKALA = {
  puzzle: '800000000003600000070090200050007000000045700000100030001000068008500010090000400',
  solution: '812753649943682175675491283154237896369845721287169534521974368438526917796318452',
};

export const EMPTY = '.'.repeat(81);

/**
 * Puzzles where a technique is needed, found by a seeded search over random minimal puzzles
 * and checked against their solutions. Each one is fully solved by techniques up to its level.
 */
export const TECHNIQUE_GRIDS = {
  pointingPair: '..2.8...5..6....3....74...85.8....7.........3.4.....92.9.5.......78....6.8...91..',
  nakedPair: '...2....9.....8.5..89...1.2.23.........6.5..41..78...3.....1..7.67......4...7.59.',
  hiddenPair: '........5...9.514.3.....2...7.89............7412........9..7....67..45.8.8.5....2',
  boxLineReduction:
    '7....5.3..938....5...6....227...9...........3..6...9..382..6.5.....4...8.5..2..1.',
  nakedTriple: '7....5.3..938....5...6....227...9...........3..6...9..382..6.5.....4...8.5..2..1.',
  hiddenTriple: '....6...2....897...3..5.8.14........2...1.9.8..7....6....39......9.......18..74..',
  xWing: '..9..82....5.9.4.......6....3...1.....492...3........7.5.1..8...8.6.5.3..6......9',
};
