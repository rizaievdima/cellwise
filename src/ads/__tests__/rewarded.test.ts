import { useWallet } from '@/store/wallet';

import { payFor } from '../rewarded';

const balance = () => useWallet.getState().balance;

beforeEach(() => useWallet.getState().reset());

describe('payFor', () => {
  it('earns the price with an ad, then lets the action spend it', async () => {
    const show = jest.fn(async () => true);
    const apply = jest.fn(() => useWallet.getState().spend(1));
    await payFor('hint', apply, show);
    expect(show).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledTimes(1);
    expect(balance()).toBe(0);
  });

  it('skips the ad when the wallet already holds the price', async () => {
    useWallet.getState().earn(1);
    const show = jest.fn(async () => true);
    const apply = jest.fn();
    await payFor('secondChance', apply, show);
    expect(show).not.toHaveBeenCalled();
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('does nothing when the ad is closed early', async () => {
    const apply = jest.fn();
    await payFor('hint', apply, async () => false);
    expect(apply).not.toHaveBeenCalled();
    expect(balance()).toBe(0);
  });

  it('gives the reward at once until real ads come (5.3)', async () => {
    const apply = jest.fn();
    await payFor('hint', apply);
    expect(apply).toHaveBeenCalledTimes(1);
    expect(balance()).toBe(1);
  });
});
