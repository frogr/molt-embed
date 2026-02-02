import typescript from '@rollup/plugin-typescript';
import terser from '@rollup/plugin-terser';

export default {
  input: 'src/index.ts',
  output: [
    {
      file: 'dist/molt-embed.js',
      format: 'iife',
      name: 'MoltEmbed',
      sourcemap: true
    },
    {
      file: 'dist/molt-embed.min.js',
      format: 'iife',
      name: 'MoltEmbed',
      plugins: [terser()],
      sourcemap: true
    },
    {
      file: 'dist/molt-embed.esm.js',
      format: 'esm',
      sourcemap: true
    }
  ],
  plugins: [
    typescript({
      tsconfig: './tsconfig.json',
      declaration: true,
      declarationDir: './dist'
    })
  ]
};
