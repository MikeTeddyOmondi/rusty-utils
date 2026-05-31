import { defineConfig } from 'rolldown';
import pkg from './package.json' with { type: 'json' };

const external = [
  ...Object.keys(pkg.dependencies || {}),
  ...Object.keys(pkg.peerDependencies || {}),
];

export default defineConfig([
  {
    input: 'src/index.ts',
    external,
    output: [
      { file: 'dist/index.js',     format: 'cjs', sourcemap: false },
      { file: 'dist/index.esm.js', format: 'esm', sourcemap: false },
    ],
  },
  {
    input: 'src/result/index.ts',
    external,
    output: [
      { file: 'dist/result.js',     format: 'cjs', sourcemap: false },
      { file: 'dist/result.esm.js', format: 'esm', sourcemap: false },
    ],
  },
  {
    input: 'src/option/index.ts',
    external,
    output: [
      { file: 'dist/option.js',     format: 'cjs', sourcemap: false },
      { file: 'dist/option.esm.js', format: 'esm', sourcemap: false },
    ],
  },
]);
