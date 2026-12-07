const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const webpack = require('webpack');
const RuntimeImportMetaUrlPlugin = require('./runtime-import-meta-url');

const scriptUrl = 'https://assets.example.test/plugins/globe/globe.min.js';
function makeFixture(root, includeOther = false) {
  fs.mkdirSync(root, { recursive: true });
  const targets = [
    'node_modules/@spz-loader/core/dist/index.js',
    'node_modules/@zip.js/zip.js/lib/zip-core-base.js'
  ];
  for (const file of targets) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), 'export const url = import.meta.url;\n');
  }
  fs.writeFileSync(path.join(root, 'other.js'), 'export const url = import.meta.url;\n');
  fs.writeFileSync(path.join(root, 'entry.js'),
    targets.map((file, i) => 'import {url as u' + i + '} from "./' + file + '";').join('\n') +
    (includeOther ? '\nimport {url as other} from "./other.js";' : '') +
    '\nexport default [u0,u1' + (includeOther ? ',other' : '') + '];\n');
}
async function compile(root) {
  const compiler = webpack({
    context: root,
    mode: 'production',
    devtool: false,
    cache: false,
    entry: './entry.js',
    output: {
      path: path.join(root, 'output'),
      filename: 'globe.min.js',
      publicPath: 'auto',
      library: { type: 'commonjs2', export: 'default' }
    },
    plugins: [new RuntimeImportMetaUrlPlugin()]
  });
  await new Promise((resolve, reject) => {
    compiler.run((error, stats) => {
      compiler.close((closeError) => {
        if (error || closeError) return reject(error || closeError);
        if (stats.hasErrors()) return reject(new Error(stats.toString({ all: false, errors: true })));
        resolve();
      });
    });
  });
  return fs.readFileSync(path.join(root, 'output/globe.min.js'), 'utf8');
}
function execute(source) {
  const context = {
    module: { exports: {} },
    document: {
      currentScript: { tagName: 'SCRIPT', src: scriptUrl + '?cache=1' },
      getElementsByTagName: () => []
    },
    URL
  };
  vm.runInNewContext(source, context);
  return Array.from(context.module.exports);
}
function removeFixture(directory) {
  const temporary = fs.realpathSync(os.tmpdir());
  const resolved = fs.realpathSync(directory);
  assert.equal(path.dirname(resolved).toLowerCase(), temporary.toLowerCase());
  assert.ok(path.basename(resolved).startsWith('origo-globe-webpack-'));
  fs.rmSync(resolved, { recursive: true, force: true });
}

test('browser bundle URLs are reproducible across separate build directories', async () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'origo-globe-webpack-'));
  try {
    const first = path.join(temporary, 'first');
    const second = path.join(temporary, 'different-project-path');
    makeFixture(first);
    makeFixture(second);
    const a = await compile(first);
    const b = await compile(second);
    assert.equal(a, b);
    assert.ok(!a.includes('file:///'));
    assert.deepEqual(execute(a), [scriptUrl, scriptUrl]);
  } finally {
    removeFixture(temporary);
  }
});

test('unrelated modules retain normal import.meta.url handling', async () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'origo-globe-webpack-'));
  try {
    makeFixture(temporary, true);
    const source = await compile(temporary);
    const values = execute(source);
    assert.deepEqual(values.slice(0, 2), [scriptUrl, scriptUrl]);
    assert.equal(values[2], pathToFileURL(path.join(temporary, 'other.js')).href);
  } finally {
    removeFixture(temporary);
  }
});
