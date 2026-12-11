import { getStorage } from '../storage';
import { PRICES, useWallet } from '../wallet';

const balance = () => useWallet.getState().balance;

beforeEach(() => useWallet.getState().reset());

describe('wallet store', () => {
  it('starts empty', () => {
    expect(balance()).toBe(0);
  });

  it('earns and spends', () => {
    const { earn, spend } = useWallet.getState();
    earn(3);
    expect(spend(2)).toBe(true);
    expect(balance()).toBe(1);
  });

  it('refuses to spend more than the balance', () => {
    const { earn, spend } = useWallet.getState();
    earn(1);
    expect(spend(2)).toBe(false);
    expect(balance()).toBe(1);
  });

  it('ignores zero, negative and invalid amounts', () => {
    const { earn, spend } = useWallet.getState();
    earn(2);
    earn(0);
    earn(-5);
    earn(Number.NaN);
    expect(spend(0)).toBe(false);
    expect(spend(-1)).toBe(false);
    expect(balance()).toBe(2);
  });

  it('prices hints and second chances', () => {
    expect(PRICES).toEqual({ hint: 1, secondChance: 1 });
  });

  it('saves to MMKV', () => {
    useWallet.getState().earn(4);
    const saved = JSON.parse(getStorage().getString('wallet')!);
    expect(saved.state).toEqual({ balance: 4 });
  });
});
