const webpack = require('webpack');
const ConstDependency = require('webpack/lib/dependencies/ConstDependency');

const modulePaths = [
  '/node_modules/@spz-loader/core/dist/index.js',
  '/node_modules/@zip.js/zip.js/lib/zip-core-base.js'
];

class RuntimeImportMetaUrlPlugin {
  apply(compiler) {
    const name = 'RuntimeImportMetaUrlPlugin';
    const filename = compiler.options.output.filename;
    if (typeof filename !== 'string' || filename.includes('[')) {
      throw new Error('Runtime import.meta.url requires a fixed bundle filename');
    }
    compiler.hooks.compilation.tap(name, (compilation, { normalModuleFactory }) => {
      compilation.dependencyTemplates.set(ConstDependency, new ConstDependency.Template());
      const handleParser = (parser) => {
        parser.hooks.expression.for('import.meta.url').tap({ name, stage: -100 }, (expression) => {
          const resource = (parser.state.module.resource || '').replace(/\\/g, '/');
          if (!modulePaths.some(suffix => resource.endsWith(suffix))) return;
          const dependency = new ConstDependency(
            '(' + webpack.RuntimeGlobals.publicPath + ' + ' + JSON.stringify(filename) + ')',
            expression.range,
            [webpack.RuntimeGlobals.publicPath]
          );
          dependency.loc = expression.loc;
          parser.state.module.addPresentationalDependency(dependency);
          return true;
        });
      };
      for (const type of ['javascript/auto', 'javascript/esm', 'javascript/dynamic']) {
        normalModuleFactory.hooks.parser.for(type).tap(name, handleParser);
      }
    });
  }
}

module.exports = RuntimeImportMetaUrlPlugin;
