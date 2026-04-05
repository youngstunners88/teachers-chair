module.exports = {
  root: true,
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:import/errors',
    'plugin:import/warnings',
    'plugin:import/typescript',
    'prettier',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  plugins: [
    '@typescript-eslint',
    'react',
    'react-hooks',
    'import',
  ],
  settings: {
    react: {
      version: 'detect',
    },
    'import/resolver': {
      typescript: {
        alwaysTryTypes: true,
        project: './tsconfig.json',
      },
    },
  },
  rules: {
    // TypeScript
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-non-null-assertion': 'warn',
    '@typescript-eslint/prefer-nullish-coalescing': 'error',
    '@typescript-eslint/prefer-optional-chain': 'error',
    
    // React
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    
    // Import
    'import/order': [
      'error',
      {
        groups: [
          'builtin',
          'external',
          'internal',
          'parent',
          'sibling',
          'index',
        ],
        'newlines-between': 'always',
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
      },
    ],
    'import/no-unresolved': 'error',
    'import/no-cycle': 'error',
    
    // General
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-debugger': 'error',
    'no-duplicate-imports': 'error',
    'no-unused-vars': 'off', // Use TypeScript version
    'prefer-const': 'error',
    'eqeqeq': ['error', 'always', { null: 'ignore' }],
  },
  overrides: [
    {
      files: ['*.test.ts', '*.test.tsx'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        'no-console': 'off',
      },
    },
    {
      files: ['*.config.*', 'scripts/**/*'],
      rules: {
        'no-console': 'off',
        '@typescript-eslint/no-var-requires': 'off',
      },
    },
    // ============================================
    // CLEAN ARCHITECTURE LAYER ENFORCEMENT
    // ============================================
    {
      files: ['apps/web/lib/domain/**/*.ts'],
      rules: {
        // Domain layer must have NO external dependencies
        'import/no-restricted-paths': [
          'error',
          {
            zones: [
              {
                target: './apps/web/lib/domain',
                from: './apps/web/lib/infrastructure',
                message: 'Domain layer cannot depend on Infrastructure layer (Clean Architecture)',
              },
              {
                target: './apps/web/lib/domain',
                from: './apps/web/lib/application',
                message: 'Domain layer cannot depend on Application layer (Clean Architecture)',
              },
              {
                target: './apps/web/lib/domain',
                from: './node_modules',
                except: ['zod'], // Only pure validation libraries allowed
                message: 'Domain layer should minimize external dependencies',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['apps/web/lib/application/**/*.ts'],
      rules: {
        // Application layer can only depend on Domain
        'import/no-restricted-paths': [
          'error',
          {
            zones: [
              {
                target: './apps/web/lib/application',
                from: './apps/web/lib/infrastructure',
                message: 'Application layer cannot depend on Infrastructure layer (Clean Architecture)',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['apps/web/lib/infrastructure/**/*.ts'],
      rules: {
        // Infrastructure can depend on Domain and Application
        // This is the outermost layer
        'import/no-restricted-paths': [
          'error',
          {
            zones: [],
          },
        ],
      },
    },
  ],
  ignorePatterns: [
    'node_modules/',
    '.next/',
    'dist/',
    'coverage/',
    '*.config.js',
    '*.config.ts',
  ],
};
