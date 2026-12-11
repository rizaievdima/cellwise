import * as Haptics from 'expo-haptics';

import { useSettings } from '@/store/settings';

export type HapticEvent = 'place' | 'unit' | 'mistake' | 'solved';

/** Play the haptic for a game event, unless Haptics is off in Settings. */
export function haptic(event: HapticEvent): void {
  if (!useSettings.getState().haptics) return;
  const played =
    event === 'place'
      ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      : event === 'unit'
        ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        : Haptics.notificationAsync(
            event === 'mistake'
              ? Haptics.NotificationFeedbackType.Error
              : Haptics.NotificationFeedbackType.Success,
          );
  // A device without a haptic engine is not an error worth surfacing.
  played?.catch(() => {});
}
