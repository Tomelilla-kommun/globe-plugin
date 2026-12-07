const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { getDevPaths } = require('./dev-paths');

const { projectRoot, outputDirectory } = getDevPaths();
const watch = process.argv.slice(2);
if (watch.some(arg => arg !== '--watch') || watch.length > 1) {
  throw new Error('Only --watch is supported');
}
fs.mkdirSync(outputDirectory, { recursive: true });
const sassCli = path.resolve(path.dirname(require.resolve('sass-embedded')), '../bin/sass.js');
const child = spawn(process.execPath, [
  sassCli, ...watch, '--load-path', 'scss', '--load-path', '.',
  'scss/globe.scss', path.join(outputDirectory, 'globe.css')
], { cwd: projectRoot, stdio: 'inherit', windowsHide: true });
child.on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on('exit', code => { process.exitCode = code === null ? 1 : code; });
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => { child.kill(signal); });
}
