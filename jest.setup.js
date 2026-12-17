/* eslint-disable no-undef */
const mockMemoryStore = new Map();

jest.mock('react-native-mmkv', () => ({
  createMMKV: () => ({
    set: (key, value) => mockMemoryStore.set(key, String(value)),
    getString: (key) => mockMemoryStore.get(key),
    remove: (key) => mockMemoryStore.delete(key),
    getAllKeys: () => Array.from(mockMemoryStore.keys()),
    clearAll: () => mockMemoryStore.clear(),
  }),
}));

jest.mock('react-native-quick-crypto', () => {
  const nodeCrypto = require('crypto');
  return {
    __esModule: true,
    default: {
      createHash: (algo) => nodeCrypto.createHash(algo),
    },
  };
});

jest.mock('react-native-fs', () => ({
  DocumentDirectoryPath: '/mock/documents',
  exists: jest.fn(async () => true),
  mkdir: jest.fn(async () => undefined),
  copyFile: jest.fn(async () => undefined),
  writeFile: jest.fn(async () => undefined),
}));

jest.mock('react-native-bootsplash', () => ({
  __esModule: true,
  default: {
    hide: jest.fn(async () => undefined),
    isVisible: jest.fn(() => false),
  },
}));

jest.mock('react-native-vision-camera', () => ({
  Camera: 'Camera',
  useCameraDevice: () => null,
  useCameraPermission: () => ({
    hasPermission: true,
    canRequestPermission: true,
    requestPermission: async () => true,
  }),
  usePhotoOutput: () => ({ capturePhoto: jest.fn() }),
  useObjectOutput: () => ({}),
  isScannedCode: () => false,
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(async () => ({ didCancel: true })),
}));
