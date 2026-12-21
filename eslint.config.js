import tseslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import unicorn from 'eslint-plugin-unicorn';

const noClasses = {
  selector: 'ClassDeclaration, ClassExpression',
  message: 'Use functions and object literals instead of classes.',
};

const noHeadingIdWrites = {
  selector: "AssignmentExpression[left.type='MemberExpression'][left.property.name='id']",
  message: 'Only commitHeadingIdentities in heading-identity.ts writes element ids.',
};

const identityEncoders = ['encodeURIComponent', 'decodeURIComponent'].map((name) => ({
  name,
  message: 'Identity encoding is private to heading-identity.ts. Read ResolvedHeading.identity instead.',
}));

const noDirectCreateElement = {
  object: 'document',
  property: 'createElement',
  message: 'Use createElement from utils/dom.ts.',
};

export default [
  {
    ignores: ['node_modules', 'dist', 'tsup.config.ts'],
  },
  {
    // すべてのファイルに対する設定
    files: ['**/*.{js,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parser: tsParser,
      globals: {
        browser: true,
        es2021: true,
        node: true,
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      unicorn: unicorn,
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      ...unicorn.configs.recommended.rules,
      'unicorn/consistent-destructuring': 'off',
      'unicorn/filename-case': 'off',
      'unicorn/no-for-loop': 'off',
      'unicorn/prefer-export-from': 'off',
      'unicorn/prevent-abbreviations': 'off',
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.test.ts', 'src/**/*.bench.ts'],
    rules: {
      'no-restricted-syntax': ['error', noClasses, noHeadingIdWrites],
      'no-restricted-globals': ['error', ...identityEncoders],
      'no-restricted-properties': ['error', noDirectCreateElement],
    },
  },
  {
    files: ['src/heading-identity.ts'],
    rules: {
      'no-restricted-syntax': ['error', noClasses],
      'no-restricted-globals': 'off',
    },
  },
  {
    files: ['src/utils/dom.ts'],
    rules: {
      'no-restricted-properties': 'off',
    },
  },
];
