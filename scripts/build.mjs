// Bundles the site with esbuild.
//   node scripts/build.mjs            one-off production build
//   node scripts/build.mjs --watch    rebuild on change
//   node scripts/build.mjs --serve    also start the preview server
//
// Bundles: assets/js/main.js (site) and house.js (Firm apartment WebGL).
import * as esbuild from 'esbuild';
import { serve } from './serve.mjs';

const watch = process.argv.includes('--watch');
const withServer = process.argv.includes('--serve');

/** @type {esbuild.BuildOptions} */
const options = {
  entryPoints: {
    main: 'src/main.ts',
    house: 'src/house/index.ts',
  },
  outdir: 'assets/js',
  bundle: true,
  format: 'iife',
  target: 'es2020',
  sourcemap: true,
  minify: !watch,
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  if (withServer) serve();
  console.log('Watching src/ for changes...');
} else {
  await esbuild.build(options);
  if (withServer) serve();
}
