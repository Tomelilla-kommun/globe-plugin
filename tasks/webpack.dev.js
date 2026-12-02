const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const { merge } = require('webpack-merge');
const { getDevPaths } = require('./dev-paths');
const common = require('./webpack.common');

const { projectRoot, devRoot, outputDirectory, port } = getDevPaths();
const cesiumSource = path.join(projectRoot, 'node_modules/cesium/Source');

module.exports = merge(common, {
  output: {
    path: outputDirectory,
    publicPath: '/plugins/globe/',
    filename: 'globe.js',
    libraryTarget: 'var',
    libraryExport: 'default',
    library: 'Globe'
  },
  mode: 'development',
  devServer: {
    host: '127.0.0.1',
    allowedHosts: ['localhost', '127.0.0.1'],
    static: { directory: devRoot, publicPath: '/' },
    port,
    hot: false,
    liveReload: true,
    client: { webSocketTransport: 'ws' },
    webSocketServer: 'ws',
    devMiddleware: {
      publicPath: '/plugins/globe/',
      writeToDisk: true
    }
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        { from: path.join(cesiumSource, '../Build/Cesium/Workers'), to: 'cesiumassets/Workers' },
        { from: path.join(cesiumSource, 'Widgets'), to: 'cesiumassets/Widgets' },
        { from: path.join(cesiumSource, 'Assets'), to: 'cesiumassets/Assets' },
        { from: path.join(cesiumSource, 'ThirdParty'), to: 'cesiumassets/ThirdParty' }
      ]
    })
  ]
});
