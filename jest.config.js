// Minimal Jest config. By default Jest ignores everything under node_modules
// for Babel transformation, but Expo SDK 54 ships ESM files (notably
// `expo/virtual/env.js`) that the `babel-preset-expo` plugin imports at
// compile time. Whitelist them so tests can require modules that touch
// `process.env.EXPO_PUBLIC_*`.

module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': ['babel-jest', { presets: ['babel-preset-expo'] }],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(expo|expo-modules-core|@expo|expo-constants|react-native|@react-native)/)',
  ],
  moduleNameMapper: {
    '^@components/(.*)$':  '<rootDir>/src/components/$1',
    '^@screens/(.*)$':     '<rootDir>/src/screens/$1',
    '^@navigation/(.*)$':  '<rootDir>/src/navigation/$1',
    '^@services/(.*)$':    '<rootDir>/src/services/$1',
    '^@hooks/(.*)$':       '<rootDir>/src/hooks/$1',
    '^@store/(.*)$':       '<rootDir>/src/store/$1',
    '^@utils/(.*)$':       '<rootDir>/src/utils/$1',
    '^@models/(.*)$':      '<rootDir>/src/types/$1',
    '^@constants/(.*)$':   '<rootDir>/src/constants/$1',
    '^@assets/(.*)$':      '<rootDir>/src/assets/$1',
    '^@data/(.*)$':        '<rootDir>/src/data/$1',
  },
};
