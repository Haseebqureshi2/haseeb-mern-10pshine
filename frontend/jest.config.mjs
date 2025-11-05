// jest.config.mjs
export default {
  testEnvironment: "jsdom",

  transform: {
    "^.+\\.[jt]sx?$": "babel-jest",
  },

  moduleFileExtensions: ["js", "jsx"],

  setupFilesAfterEnv: ["<rootDir>/setupTests.js"],

  // ✅ Allow transforming ESM packages like react-quill-new
  transformIgnorePatterns: [
    "/node_modules/(?!react-quill-new)/",
  ],

  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
