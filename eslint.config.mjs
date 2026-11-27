import tseslint from 'typescript-eslint'

/*
 * There was no config file at all, so `npm run fix` could not have run: the
 * devDependencies named eslint 8 with eslint-config-standard-with-typescript,
 * which upstream has since deprecated in favour of eslint-config-love.
 *
 * This takes the rules from typescript-eslint itself instead - one package
 * rather than five, and no third-party style config to keep up with. The
 * non-type-checked preset is deliberate: it needs no program to be built, so
 * linting stays fast and works on a fresh clone. Switch `recommended` for
 * `recommendedTypeChecked` and add `parserOptions: { projectService: true }`
 * when the stricter rules are worth the build.
 */
export default tseslint.config(
  { ignores: ['dist/**'] },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    rules: {
      /*
       * The API answers with whatever the project holds, so a response body is
       * genuinely unknown until it is narrowed - see the KeyValue types.
       */
      '@typescript-eslint/no-explicit-any': 'off'
    }
  }
)
