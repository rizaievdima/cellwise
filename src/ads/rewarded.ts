import { PRICES, useWallet, type WalletItem } from '@/store/wallet';

/**
 * Show a rewarded ad; true once the reward is earned, false if it was closed early.
 * Until 5.3 there is no ad: the reward is given at once.
 */
export async function showRewarded(): Promise<boolean> {
  return true;
}

/**
 * Pay for `item` and run `apply`, which spends it from the wallet. With too little balance a
 * rewarded ad earns the price first; if the ad is closed early nothing happens.
 */
export async function payFor(
  item: WalletItem,
  apply: () => void,
  show: () => Promise<boolean> = showRewarded,
): Promise<void> {
  if (useWallet.getState().balance < PRICES[item]) {
    if (!(await show())) return;
    useWallet.getState().earn(PRICES[item]);
  }
  apply();
}
