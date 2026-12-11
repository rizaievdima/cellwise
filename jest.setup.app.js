// Nitro has no native module under Jest. react-native-mmkv switches to its in-memory
// mock when it detects Jest, so only the Nitro import needs stubbing.
jest.mock('react-native-nitro-modules', () => ({
  NitroModules: {
    createHybridObject: () => {
      throw new Error('Nitro hybrid objects are not available in Jest');
    },
  },
}));

// Safe-area hooks need a provider; the library's mock gives fixed insets without one.
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
