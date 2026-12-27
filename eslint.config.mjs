import ts from 'typescript-eslint';
import js from '@eslint/js';
export default [
  { ignores: ['.next/**', '.generated/**', 'public/build/**', '.local/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['**/*.mjs'],
    languageOptions: {
      globals: {
        process: 'readonly',
        console: 'readonly',
        Buffer: 'readonly',
        URL: 'readonly',
        fetch: 'readonly',
        setTimeout: 'readonly',
      },
    },
  },
];
