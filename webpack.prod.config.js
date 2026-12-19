const path = require('path');
const webpack = require('webpack');

module.exports = {
  output: {
    path: path.resolve(__dirname, './release/build'),
  },
  target: 'web',
  mode: 'production',
  plugins: [
    new webpack.DefinePlugin({
      'process.env.IS_PROD': true,
    }),
  ],
  // Prefer size and performance
  devtool: false,
};
