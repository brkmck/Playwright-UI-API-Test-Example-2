module.exports = {
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  extends: ['eslint:recommended'],
  rules: {
    // SOLID Principles
    'max-params': ['error', 3], // Single Responsibility Principle
    'max-lines-per-function': ['error', 50], // Single Responsibility Principle
    'max-lines': ['error', 300], // Single Responsibility Principle

    // Clean Code Standards
    camelcase: 'error',
    'no-console': 'warn',
    'no-debugger': 'error',
    'no-alert': 'error',
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',

    // Code Quality
    complexity: ['error', 10], // Cyclomatic complexity
    'max-depth': ['error', 4], // Nesting depth
    'max-nested-callbacks': ['error', 3],
    'no-multiple-empty-lines': 'error',
    'no-trailing-spaces': 'error',
    'eol-last': 'error',

    // Best Practices
    eqeqeq: 'error',
    curly: 'error',
    'no-else-return': 'warn',
    'prefer-const': 'error',
    'no-var': 'error',

    // Async/Await
    'no-async-promise-executor': 'error',
    'require-await': 'error',
    'no-return-await': 'error',

    // JavaScript specific
    'no-unused-vars': 'error',
    'no-undef': 'error',
    'prefer-arrow-callback': 'error',
    'arrow-spacing': 'error',
    'no-duplicate-imports': 'error',
    'no-useless-constructor': 'error',
    'no-useless-rename': 'error',
    'object-shorthand': 'error',
    'prefer-template': 'error',
    'template-curly-spacing': 'error',
  },
  env: {
    node: true,
    es6: true,
    browser: true,
  },
  ignorePatterns: [
    'dist/',
    'node_modules/',
    'test-results/',
    'reports/',
    'logs/',
    '*.config.js',
    'screenshots/',
    'videos/',
    'playwright-report/',
  ],
};
