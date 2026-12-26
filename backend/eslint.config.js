export default [
  {
    files: ['**/*.js'], //only check .js files in server directory
    rules: {
      semi: 'error', //force semi colons
      'no-unused-vars': 'warn', //warn if vars are unused.
    },
  },
];
