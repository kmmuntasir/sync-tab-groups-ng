const path = require('path');
const webpack = require('webpack');

module.exports = {
  output: {
    path: path.resolve(__dirname, './build'),
  },
  target: 'web',
  mode: 'development',
  plugins: [
    new webpack.DefinePlugin({
      'process.env.IS_PROD': false,
    }),
  ],
  // MV3 CSP forbids eval: no eval-based source maps
  devtool: 'inline-source-map',
};
