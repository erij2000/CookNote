module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-mmkv|react-native-nitro-modules|react-native-quick-crypto|react-native-vision-camera|react-native-image-picker|react-native-fs|react-native-bootsplash|react-native-svg|react-native-qrcode-svg|zustand)/)',
  ],
};
