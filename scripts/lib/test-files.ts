// The test files `npm test` runs, as globs from the repo root; scripts/test.mjs and scripts/test-doc-reads.ts share them.
export const TEST_PATTERNS = [
  "src/**/*.test.ts",
  "docs/grammar/.vitepress/components/*.test.ts",
  "docs/grammar/.vitepress/lib/*.test.ts",
  "scripts/lib/*.test.ts",
  "scripts/*.test.ts",
  "scripts/hooks/*.test.ts",
];
