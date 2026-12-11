import * as Haptics from 'expo-haptics';

import { defaultSettings, useSettings } from '@/store/settings';

import { haptic } from '../haptics';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
}));

beforeEach(() => {
  jest.clearAllMocks();
  useSettings.setState(defaultSettings);
});

describe('haptic', () => {
  it('plays a light tap for a placed digit and a firmer one for a completed unit', () => {
    haptic('place');
    haptic('unit');
    expect(Haptics.impactAsync).toHaveBeenNthCalledWith(1, 'light');
    expect(Haptics.impactAsync).toHaveBeenNthCalledWith(2, 'medium');
  });

  it('plays notifications for a mistake and a solved board', () => {
    haptic('mistake');
    haptic('solved');
    expect(Haptics.notificationAsync).toHaveBeenNthCalledWith(1, 'error');
    expect(Haptics.notificationAsync).toHaveBeenNthCalledWith(2, 'success');
  });

  it('stays quiet with Haptics off', () => {
    useSettings.setState({ haptics: false });
    haptic('place');
    haptic('mistake');
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  });

  it('swallows a failure on devices without haptics', async () => {
    jest.mocked(Haptics.impactAsync).mockRejectedValueOnce(new Error('unavailable'));
    expect(() => haptic('place')).not.toThrow();
    await Promise.resolve();
  });
});
