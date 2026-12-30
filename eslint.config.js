import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'

export default [
  { ignores: ['dist', 'playwright-report', 'test-results', 'tools'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      // Components only used in JSX look unused to ESLint itself.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]' }],
      eqeqeq: 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['*.js', 'config/**/*.js', 'tests/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  {
    // Code passed to page.evaluate runs in the browser.
    files: ['tests/e2e/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
]
