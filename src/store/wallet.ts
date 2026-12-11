import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from './storage';

/**
 * What each paid action costs. In the MVP a rewarded ad earns exactly the price and the
 * action spends it at once; a coin currency (RevenueCat virtual currency) can later fill
 * the same balance without touching game code.
 */
export const PRICES = { hint: 1, secondChance: 1 } as const;

export type WalletItem = keyof typeof PRICES;

interface WalletStore {
  balance: number;
  earn: (amount: number) => void;
  /** Take `amount` from the balance; false (and no change) when it is short. */
  spend: (amount: number) => boolean;
  reset: () => void;
}

export const useWallet = create<WalletStore>()(
  persist(
    (set, get) => ({
      balance: 0,
      earn: (amount) => {
        if (!(amount > 0)) return;
        set({ balance: get().balance + amount });
      },
      spend: (amount) => {
        const { balance } = get();
        if (!(amount > 0) || balance < amount) return false;
        set({ balance: balance - amount });
        return true;
      },
      reset: () => set({ balance: 0 }),
    }),
    {
      name: 'wallet',
      version: 1,
      storage: persistStorage,
      partialize: ({ balance }) => ({ balance }),
    },
  ),
);
