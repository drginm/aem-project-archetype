#[[/**
 * Prints the gzipped size of every built JS and CSS file, to see what a new library costs.
 * Files marked "every page" load with the page; the others load when a component needs them.
 */
const fs = require('fs');
const path = require('path');
const { gzipSync } = require('zlib');
const getEntrypoints = require('./entrypoints');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const entrypoints = getEntrypoints(path.join(BUILD_DIR, 'asset-manifest.json'));

console.log('File sizes after gzip:');
['static/js', 'static/css']
  .filter((dir) => fs.existsSync(path.join(BUILD_DIR, dir)))
  .flatMap((dir) => fs.readdirSync(path.join(BUILD_DIR, dir)).map((name) => `${dir}/${name}`))
  .filter((file) => /\.(js|css)$/.test(file))
  .map((file) => ({ file, size: gzipSync(fs.readFileSync(path.join(BUILD_DIR, file))).length }))
  .sort((a, b) => b.size - a.size)
  .forEach(({ file, size }) => {
    const kB = (size / 1000).toFixed(2).padStart(8);
    console.log(`${kB} kB  ${file}${entrypoints.includes(file) ? '  (every page)' : ''}`);
  });
]]#