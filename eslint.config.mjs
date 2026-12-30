// ESLint (shared guide §9): npm run lint  (rules from @symcrys/app-kit/tools/eslint-base.mjs)
import basis from '@symcrys/app-kit/tools/eslint-base.mjs';

export default [
  ...basis({ ignores: ['dist/**', '.wrangler/**'] }),
];
