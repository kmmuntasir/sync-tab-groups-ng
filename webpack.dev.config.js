const path = require('path');
const webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  entry: {
    'tests/tests/unit/all.spec': './tests/tests/unit/all.spec.js',
    'tests/tests/integration/all.spec': './tests/tests/integration/all.spec.js',
  },
  output: {
    path: path.resolve(__dirname, './build'),
  },
  target: 'web',
  mode: 'development',
  resolve: {
    fallback: {fs: false},
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env.IS_PROD': false,
    }),
    new CopyWebpackPlugin({
      patterns: [
        {
          from: path.resolve(__dirname, 'node_modules/jasmine-core/lib/jasmine-core'),
          to: 'tests/jasmine-core/',
          globOptions: {ignore: ['**/example/**', '**/*.py', '**/*.rb']},
        },
        {from: 'tests/**/*.html'},
        {from: 'tests/**/*.css', noErrorOnMissing: true},
      ],
    }),
  ],
  // MV3 CSP forbids eval: no eval-based source maps
  devtool: 'inline-source-map',
};
