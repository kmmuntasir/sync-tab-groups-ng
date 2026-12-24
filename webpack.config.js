const path = require('path');
const {merge} = require('webpack-merge');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');

const devConfig = require('./webpack.dev.config');
const prodConfig = require('./webpack.prod.config');

const config = {
  context: path.resolve(__dirname, './extension'),
  entry: {
    // The MV3 service worker loads a single file: bundle the polyfill in it
    'background': ['webextension-polyfill-global', './background/background.js'],
    'popup/popup': './popup/popup.js',
    'options/option-page': './options/option-page.js',
    'manage/manage-groups': './manage/manage-groups-controller.jsx',
    'tabpages/lazytab/lazytab': './tabpages/lazytab/lazytab.js',
    'tabpages/privileged-tab/privileged-tab': './tabpages/privileged-tab/privileged-tab.jsx',
    'tabpages/selector-groups/selector-groups-controller': './tabpages/selector-groups/selector-groups-controller.jsx',
    'tabpages/shortcut-help/shortcut-help': './tabpages/shortcut-help/shortcut-help.jsx',
    'offscreen/offscreen': './offscreen/offscreen.js',
  },
  output: {
    filename: '[name].js',
    // Extension pages may load from any folder: no automatic publicPath
    publicPath: '/',
  },
  resolve: {
    extensions: ['.js', '.jsx'],
    alias: {
      'webextension-polyfill-global': path.resolve(__dirname, './extension/background/polyfill-global.js'),
    },
  },
  performance: {hints: false},
  watchOptions: {
    ignored: /node_modules/,
  },
  optimization: {
    minimizer: [
      new TerserPlugin({
        parallel: true,
        terserOptions: {
          compress: {
            drop_console: true,
          },
        },
      }),
    ],
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: ['babel-loader'],
      },
      {
        test: /\.(scss|css)$/,
        use: [
          'style-loader',
          'css-loader',
          {
            loader: 'sass-loader',
            options: {
              // font-awesome 4 scss uses the legacy @import/division syntax
              sassOptions: {quietDeps: true, silenceDeprecations: ['import', 'global-builtin', 'slash-div', 'color-functions']},
            },
          },
        ],
      },
      {
        test: /\.(ttf|otf|eot|svg|woff2?)(\?[a-z0-9=.]+)?$/,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[name][ext]',
        },
      },
    ],
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        {from: '_locales', to: '_locales'},
        {from: 'manifest.json', to: 'manifest.json'},
        {from: '**/*.html'},
        {from: '**/*.css'},
        {from: '**/*.png'},
        {
          from: path.resolve(__dirname, 'node_modules/webextension-polyfill/dist/browser-polyfill.min.js'),
          to: 'lib/browser-polyfill.js',
        },
        {from: path.resolve(__dirname, 'LICENSE'), to: 'LICENSE', toType: 'file'},
        {from: path.resolve(__dirname, 'THIRD_PARTY_NOTICES.md'), to: 'THIRD_PARTY_NOTICES.md'},
      ],
    }),
  ],
};

module.exports = (env, argv) => {
  const envConfig = argv.mode === 'production' ? prodConfig : devConfig;
  return merge(config, envConfig);
};
