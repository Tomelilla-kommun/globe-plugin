const fs = require('fs');
const path = require('path');

const projectRoot = fs.realpathSync(path.resolve(__dirname, '..'));

function canonicalPath(target) {
  let existing = path.resolve(target);
  const missing = [];
  while (!fs.existsSync(existing)) {
    missing.unshift(path.basename(existing));
    const parent = path.dirname(existing);
    if (parent === existing) throw new Error('Cannot resolve development output path');
    existing = parent;
  }
  return path.join(fs.realpathSync(existing), ...missing);
}

function isInside(parent, target) {
  const relative = path.relative(parent, target);
  return relative === '' || (!path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep));
}

function getDevPaths(env = process.env) {
  const devRoot = path.resolve(projectRoot, env.ORIGO_GLOBE_DEV_ROOT || 'build/dev');
  const outputDirectory = path.join(devRoot, 'plugins', 'globe');
  const externalWriteSelected = Boolean(env.ORIGO_GLOBE_DEV_ROOT) && env.ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE === '1';
  const targets = [
    devRoot, outputDirectory,
    ...['globe.js', 'globe.css', 'globe.css.map', 'cesiumassets/Workers',
      'cesiumassets/Widgets', 'cesiumassets/Assets', 'cesiumassets/ThirdParty']
      .map(name => path.join(outputDirectory, name))
  ];
  for (const target of targets) {
    if (!isInside(projectRoot, canonicalPath(target)) && !externalWriteSelected) {
      throw new Error('External development output requires ORIGO_GLOBE_DEV_ROOT and ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE=1');
    }
  }
  // Existing nested directory links must not redirect copied assets outside the project.
  if (!externalWriteSelected && fs.existsSync(outputDirectory)) {
    const seen = new Set();
    function checkTree(target) {
      const resolved = fs.realpathSync(target);
      if (!isInside(projectRoot, resolved)) {
        throw new Error('External development output through a directory link requires an explicit external selection');
      }
      if (fs.statSync(target).isDirectory() && !seen.has(resolved)) {
        seen.add(resolved);
        for (const name of fs.readdirSync(target)) checkTree(path.join(target, name));
      }
    }
    checkTree(outputDirectory);
  }
  const portText = env.ORIGO_GLOBE_DEV_PORT || '9009';
  if (!/^\d+$/.test(portText) || Number(portText) > 65535) {
    throw new Error('ORIGO_GLOBE_DEV_PORT must be an integer from 0 to 65535');
  }
  return { projectRoot, devRoot, outputDirectory, port: Number(portText) };
}

module.exports = { getDevPaths };
