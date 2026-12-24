import security from 'eslint-plugin-security';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';

const eslintConfig = [
  {
    ignores: [
      '.next/**',
      '.vinext/**',
      '.cloudflare/**',
      '.pages-dist/**',
      'dist/**',
      'node_modules/**',
      'coverage/**',
      'public/**',
      '.wrangler/**',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypeScript,
  security.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'react/no-danger': 'error',
      'security/detect-object-injection': 'off',
      'security/detect-non-literal-fs-pathname': 'off',
      '@next/next/no-img-element': 'off',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.ts'],
    rules: {
      'no-console': 'off',
    },
  },
];

export default eslintConfig;
