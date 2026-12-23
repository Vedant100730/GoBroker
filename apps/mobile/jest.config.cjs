module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '\\.svg$': '<rootDir>/src/test/svgMock.tsx',
  },
  testTimeout: 30000,
  testPathIgnorePatterns: ['/node_modules/', '/.expo/'],
};
