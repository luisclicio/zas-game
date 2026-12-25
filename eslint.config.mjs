import stylistic from '@stylistic/eslint-plugin';

const always = (prev, next) => ({ blankLine: 'always', prev, next });
const any = (prev, next) => ({ blankLine: 'any', prev, next });

const BLOCKS = ['block-like', 'multiline-const', 'multiline-expression', 'function'];
const VARIABLES = ['const', 'let'];

export default [
  { ignores: ['src/js/art.js', '.ui-studio/'] },
  {
    plugins: { '@stylistic': stylistic },
    rules: {
      // the body of every if and loop goes in braces, on lines of its own
      curly: ['error', 'all'],
      eqeqeq: 'error',
      'no-var': 'error',
      'prefer-const': 'error',

      // a blank line between the steps of a function
      '@stylistic/padding-line-between-statements': [
        'error',
        always('directive', '*'),
        always(VARIABLES, '*'),
        any(VARIABLES, VARIABLES),
        always(BLOCKS, '*'),
        always('*', [...BLOCKS, 'return']),
      ],
    },
  },
  // the game's files are plain scripts; the suites use await outside functions
  { files: ['src/**/*.js', 'docs/*.js'], languageOptions: { sourceType: 'script' } },
  { files: ['tests/*.js'], languageOptions: { sourceType: 'module' } },
];
