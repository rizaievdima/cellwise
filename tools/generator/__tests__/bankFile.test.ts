import { buildBank } from '../bank';
import { bankEntries, bankFileText } from '../bankFile';

describe('bankFileText', () => {
  const { hard } = buildBank({ count: 2, seed: 4 });

  it('numbers the entries of a level', () => {
    expect(bankEntries('hard', hard.puzzles).map((e) => e.id)).toEqual(['hard-0001', 'hard-0002']);
  });

  it('writes one puzzle per line that parses back to the entries', () => {
    const text = bankFileText('hard', hard.puzzles);
    expect(text.split('\n')).toEqual([
      '[',
      expect.stringMatching(/^\{"id":"hard-0001","p":"[1-9.]{81}","s":"[1-9]{81}"\},$/),
      expect.stringMatching(/^\{"id":"hard-0002",.*\}$/),
      ']',
      '',
    ]);
    expect(JSON.parse(text)).toEqual(bankEntries('hard', hard.puzzles));
  });
});
