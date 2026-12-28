import globals from 'globals'
import tsParser from '@typescript-eslint/parser'

// Stock rules that tsc does not cover, each one the code follows by habit, so a finding is a slip. No type
// information: these rules need none.
export default [
  {
    ignores: ['node_modules/**'],
  },
  {
    files: ['src/**/*.{ts,mjs}'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // `x == null` is the code's test for null or undefined.
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-fallthrough': 'error',
      'no-unused-vars': ['error', { vars: 'all', args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
    },
  },
  // tsc's noUnusedLocals already fails on an unused import in a .ts file, and the core rule misreads TypeScript (a
  // mapped type's key, an import used only in {@link}), so it checks the .mjs files, which tsc does not read.
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-unused-vars': 'off',
    },
  },
]
