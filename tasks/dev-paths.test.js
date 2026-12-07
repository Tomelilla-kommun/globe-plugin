const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { getDevPaths } = require('./dev-paths');

// A fresh checkout has no generated build directory yet.
fs.mkdirSync(path.join(getDevPaths({}).projectRoot, 'build'), { recursive: true });

test('default development output stays in this project', () => {
  const local = getDevPaths({});
  assert.equal(local.devRoot, path.join(local.projectRoot, 'build', 'dev'));
  assert.equal(local.outputDirectory, path.join(local.devRoot, 'plugins', 'globe'));
  assert.equal(local.port, 9009);
});

test('external integration requires both an explicit root and write selection', () => {
  const external = path.join(os.tmpdir(), 'origo-globe-path-example');
  assert.throws(() => getDevPaths({ ORIGO_GLOBE_DEV_ROOT: external }), /External development output/);
  const selected = getDevPaths({
    ORIGO_GLOBE_DEV_ROOT: external, ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE: '1'
  });
  assert.equal(selected.outputDirectory, path.join(external, 'plugins', 'globe'));
  assert.equal(getDevPaths({ ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE: '1' }).devRoot, getDevPaths({}).devRoot);
});

test('a project-relative integration root can be selected without external writes', () => {
  const local = getDevPaths({ ORIGO_GLOBE_DEV_ROOT: 'build/custom-dev' });
  assert.equal(local.devRoot, path.join(local.projectRoot, 'build', 'custom-dev'));
});

test('ports accept an ephemeral port and reject invalid values', () => {
  assert.equal(getDevPaths({ ORIGO_GLOBE_DEV_PORT: '0' }).port, 0);
  for (const value of ['-1', '65536', 'localhost', '9009junk']) {
    assert.throws(() => getDevPaths({ ORIGO_GLOBE_DEV_PORT: value }), /must be an integer/);
  }
});

test('an internal junction cannot silently redirect output outside the project', () => {
  const { projectRoot } = getDevPaths({});
  const temporary = fs.mkdtempSync(path.join(projectRoot, 'build', 'dev-path-test-'));
  const link = path.join(temporary, 'external');
  try {
    fs.symlinkSync(os.tmpdir(), link, process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => getDevPaths({ ORIGO_GLOBE_DEV_ROOT: link }), /External development output/);
  } finally {
    if (fs.existsSync(link)) fs.unlinkSync(link);
    fs.rmdirSync(temporary);
  }
});

test('nested resource junctions cannot redirect copied assets outside the project', () => {
  const { projectRoot } = getDevPaths({});
  const temporary = fs.mkdtempSync(path.join(projectRoot, 'build', 'dev-path-test-'));
  const directories = ['plugins', 'plugins/globe', 'plugins/globe/cesiumassets',
    'plugins/globe/cesiumassets/Assets'].map(name => path.join(temporary, name));
  const link = path.join(directories.at(-1), 'external');
  try {
    for (const directory of directories) fs.mkdirSync(directory);
    fs.symlinkSync(os.tmpdir(), link, process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => getDevPaths({ ORIGO_GLOBE_DEV_ROOT: temporary }), /External development output/);
  } finally {
    if (fs.existsSync(link)) fs.unlinkSync(link);
    for (const directory of directories.reverse()) fs.rmdirSync(directory);
    fs.rmdirSync(temporary);
  }
});
