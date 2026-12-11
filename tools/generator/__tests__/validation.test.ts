import type { Difficulty } from '../../../src/engine/human/types';
import { DIFFICULTIES } from '../../../src/engine/rater';
import { countSolutions } from '../../../src/engine/solver';
import type { PuzzleEntry } from '../../../src/puzzles/format';
import { buildBank } from '../bank';
import { bankEntries } from '../bankFile';
import { validateBank } from '../validation';

const built = buildBank({ count: 2, seed: 4 });

function makeBank(): Record<Difficulty, PuzzleEntry[]> {
  return Object.fromEntries(
    DIFFICULTIES.map((level) => [level, bankEntries(level, built[level].puzzles)]),
  ) as Record<Difficulty, PuzzleEntry[]>;
}

/** Empty the first given whose removal leaves more than one solution. */
function withTwoSolutions(p: string): string {
  for (let i = 0; i < 81; i++) {
    if (p[i] === '.') continue;
    const fewer = p.slice(0, i) + '.' + p.slice(i + 1);
    if (countSolutions(fewer) === 2) return fewer;
  }
  throw new Error('every given can go');
}

describe('validateBank', () => {
  it('accepts a generated bank', () => {
    expect(validateBank(makeBank(), { count: 2 })).toEqual([]);
  });

  it('checks the count per level', () => {
    expect(validateBank(makeBank(), { count: 3 })).toEqual(
      DIFFICULTIES.map((level) => `${level}: 2 puzzles, expected 3`),
    );
  });

  it('rejects a missing or empty level', () => {
    const bank: Record<Difficulty, unknown> = makeBank();
    bank.medium = [];
    bank.hard = undefined;
    expect(validateBank(bank)).toEqual([
      'medium: expected a non-empty array',
      'hard: expected a non-empty array',
    ]);
  });

  it('rejects a puzzle rated at another level', () => {
    const bank = makeBank();
    bank.hard[1] = { ...bank.easy[0], id: 'hard-0002' };
    expect(validateBank(bank)).toEqual(['hard-0002: rated easy']);
  });

  it('rejects a puzzle with more than one solution', () => {
    const bank = makeBank();
    bank.expert[0] = { ...bank.expert[0], p: withTwoSolutions(bank.expert[0].p) };
    expect(validateBank(bank)).toEqual(['expert-0001: more than one solution']);
  });

  it('rejects the same puzzle twice', () => {
    const bank = makeBank();
    bank.easy.push({ ...bank.easy[0], id: 'easy-0003' });
    expect(validateBank(bank)).toEqual(['easy-0003: same puzzle as easy-0001']);
  });

  it.each([
    ['not an object', () => 'x'],
    ['keys are "id,level,p,s", expected "id,p,s"', (e: PuzzleEntry) => ({ ...e, level: 'easy' })],
    ['id is "easy-9"', (e: PuzzleEntry) => ({ ...e, id: 'easy-9' })],
    ['p is not an 81-char puzzle', (e: PuzzleEntry) => ({ ...e, p: e.p.slice(1) })],
    ['s is not an 81-char grid', (e: PuzzleEntry) => ({ ...e, s: e.s.replace(/9/, '.') })],
    [
      's is not a valid solved grid',
      (e: PuzzleEntry) => ({ ...e, s: e.s[1] + e.s[0] + e.s.slice(2) }),
    ],
    ['a given differs from s', (e: PuzzleEntry) => ({ ...e, s: built.medium.puzzles[0].s })],
  ] as const)('reports "%s"', (message, corrupt) => {
    const bank: Record<Difficulty, unknown[]> = makeBank();
    bank.easy[0] = corrupt(bank.easy[0] as PuzzleEntry);
    const errors = validateBank(bank);
    expect(errors[0]).toBe(`easy-0001: ${message}`);
  });
});
