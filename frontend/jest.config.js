module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/__mocks__/fileMock.js',
    '^axios$': '<rootDir>/__mocks__/axios.js',
  },
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(@dnd-kit|react-bootstrap-icons|axios)/)',
  ],
  testMatch: [
    '<rootDir>/src/**/*.test.{ts,tsx,js,jsx}',
  ],
  collectCoverageFrom: [
    'src/components/PositionDetail.tsx',
    'src/components/Positions.tsx',
    'src/services/positionService.ts',
    // position.ts excluded - contains only TypeScript interfaces
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
};
