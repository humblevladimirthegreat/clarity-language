import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'
import pluginVueA11y from 'eslint-plugin-vuejs-accessibility'
import tsParser from '@typescript-eslint/parser'
import vueParser from 'vue-eslint-parser'

const componentFiles = ['docs/grammar/.vitepress/components/**/*.vue']
// The code: stock rules that tsc and the repo's own lints (scripts/lint-*.ts) do not cover, each one the code
// follows by habit, so a finding is a slip. No type information: these rules need none.
// The runner has rules of its own, `.runner/node_modules/story-runner/eslint.config.js`, which eslint finds as the config nearest its files.
const codeFiles = ['scripts/**/*.{ts,mjs}', 'src/**/*.ts']

export default [
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  ...pluginVue.configs['flat/essential'].map((config) => ({
    ...config,
    files: componentFiles,
  })),
  ...pluginVueA11y.configs['flat/recommended'].map((config) => ({
    ...config,
    files: componentFiles,
  })),
  {
    files: componentFiles,
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tsParser,
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      // GlossOverlay: parent overlay handles arrow keys; token spans are pointer targets.
      'vuejs-accessibility/interactive-supports-focus': 'off',
      'vuejs-accessibility/click-events-have-key-events': 'off',
      'vuejs-accessibility/mouse-events-have-key-events': 'off',
      'vuejs-accessibility/no-static-element-interactions': 'off',
    },
  },
  {
    files: codeFiles,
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
    files: ['scripts/**/*.ts', 'src/**/*.ts'],
    rules: {
      'no-unused-vars': 'off',
    },
  },
  {
    files: codeFiles,
    ignores: ['src/generic-ui/mcp.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['@modelcontextprotocol/*'], message: 'Only the MCP adapter, src/generic-ui/mcp.ts, imports the MCP SDK (docs/meta/generic-ui.md#mcp).' }] }],
    },
  },
]
