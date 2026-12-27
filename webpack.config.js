const path = require('path');
const {merge} = require('webpack-merge');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');

const devConfig = require('./webpack.dev.config');
const prodConfig = require('./webpack.prod.config');

// Public key of the Chrome Web Store item nmknbpjenajlllicniihlakmlgfiileb.
// Added to development builds only, so unpacked builds get the store ID.
// The store rejects a package with "key": never add it to production.
const STORE_KEY = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAzo9NSyJUI+bRF25wXgRvGObYxCEvUVw+3GyMpY9VMf9c0VdN2l3ub+JaTTRAMSVqJZK3zV/nEA8ZGJHqyea7cEwhfnTh9xYQ3cyaANO6ygIHzh1mtbAdSuIYZAkEGFkHKNFDfqGmaz+1I8MnpshfTozjPnpwt+viXXBe5kYf4dsmIpbxjfpM7A6tsXmsprcV6BZwM+bVEl8DOmr4X/KcrDuw0MieICy6bfIoCd6+qBe5aVaHZZva1NQ8u81yvu2qCVaOQ36dyb6eGYCQpc1urRGi3U1HCad9bFeNPl+0StCau+YDeDxLfOCTnLFppK1Mss+IBBJMS4I7Te44BJNyRwIDAQAB';
let isProduction = false;
let isFirefox = false;

// Firefox: event page instead of the service worker, no offscreen document,
// and an add-on ID (permanent once on addons.mozilla.org). 140 = ESR with tabGroups.
const GECKO_ID = 'sync-tab-groups-ng@kmmuntasir.github.io';
function firefoxManifest(m) {
  const {minimum_chrome_version, ...rest} = m; // eslint-disable-line no-unused-vars
  return {
    ...rest,
    background: {scripts: ['background.js']},
    permissions: m.permissions.filter(p => p !== 'offscreen'),
    browser_specific_settings: {gecko: {id: GECKO_ID, strict_min_version: '140.0',
      data_collection_permissions: {required: ['none']}}},
  };
}

function buildManifest(content) {
  let m = JSON.parse(content);
  if (isFirefox) m = firefoxManifest(m);
  else if (!isProduction) m = {...m, key: STORE_KEY};
  return JSON.stringify(m, null, 2);
}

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
        {
          from: 'manifest.json',
          to: 'manifest.json',
          transform: buildManifest,
        },
        {from: '**/*.html'},
        {from: '**/*.css'},
        {from: '**/*.png'},
        {from: 'share/fonts', to: 'share/fonts'},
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
  isProduction = argv.mode === 'production';
  isFirefox = Boolean(env && env.firefox);
  const envConfig = argv.mode === 'production' ? prodConfig : devConfig;
  const firefoxOutput = isFirefox
    ? {output: {path: path.resolve(__dirname, isProduction ? './release-firefox/build' : './build-firefox')}}
    : {};
  return merge(config, envConfig, firefoxOutput);
};
