// Bundles the site with esbuild.
//   node scripts/build.mjs            one-off production build
//   node scripts/build.mjs --watch    rebuild on change
//   node scripts/build.mjs --serve    also start the preview server
//
// Two bundles: assets/js/main.js (the whole site) and assets/js/house.js (the
// three.js model on the Firm section, fetched on demand because of its size).
import * as esbuild from 'esbuild';
import { serve } from './serve.mjs';

const watch = process.argv.includes('--watch');
const withServer = process.argv.includes('--serve');

/** @type {esbuild.BuildOptions} */
const options = {
  entryPoints: { main: 'src/main.ts', house: 'src/house/index.ts' },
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
