const tseslint = require('typescript-eslint')
const eslint = require('@eslint/js')
const globals = require('globals')

module.exports = tseslint.config(
  {
    ignores: [
      'node_modules',
      'dist',
      'consumer/dist',
      'migrations',
      'bun.lock',
      'eslint.config.js'
    ]
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  },
  {
    rules: {
      '@typescript-eslint/no-namespace': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off'
    }
  }
)
