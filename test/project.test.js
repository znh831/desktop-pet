const test = require('node:test');
const assert = require('node:assert/strict');

test('project metadata is defined', () => {
  const pkg = require('../package.json');
  assert.equal(pkg.name, 'desktop-pet');
  assert.equal(pkg.main, 'src/main.js');
});

test('required source entry files are present', () => {
  const fs = require('node:fs');
  assert.ok(fs.existsSync(require.resolve('../src/main.js')));
  assert.ok(fs.existsSync(require.resolve('../src/preload.js')));
  assert.ok(fs.existsSync(require.resolve('../src/renderer/index.html')));
});
