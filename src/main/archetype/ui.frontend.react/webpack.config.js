#[[const path = require('path');
const ReactRefreshWebpackPlugin = require('@pmmmwh/react-refresh-webpack-plugin');
const webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const loadEnv = require('./utils/env');
const freePort = require('./utils/free-port');

/**
 * Writes asset-manifest.json. clientlib.config.js reads its "entrypoints" to decide which files
 * AEM loads with the page; every other chunk goes to the ClientLib's resources folder.
 */
class AssetManifestPlugin {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('AssetManifestPlugin', (compilation) => {
      const stage = webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT;
      compilation.hooks.processAssets.tap({ name: 'AssetManifestPlugin', stage }, () => {
        const entrypoints = compilation.entrypoints
          .get('main')
          .getFiles()
          .filter((file) => !file.endsWith('.map'));
        compilation.emitAsset(
          'asset-manifest.json',
          new webpack.sources.RawSource(JSON.stringify({ entrypoints }, null, 2))
        );
      });
    });
  }
}

module.exports = async (_, { mode }) => {
  const isProduction = mode === 'production';
  const env = loadEnv(mode);
  const publicUrl = env.PUBLIC_URL.replace(/\/$/, '');
  const hash = isProduction ? '.[contenthash:8]' : '';

  return {
    entry: './src/index.js',
    devtool: 'source-map',
    output: {
      path: path.resolve(__dirname, 'build'),
      // Chunks are requested from here at runtime, so it has to be the ClientLib resources path.
      publicPath: `${publicUrl}/`,
      filename: `static/js/[name]${hash}.js`,
      chunkFilename: `static/js/[name]${hash}.chunk.js`,
      clean: true
    },
    resolve: {
      extensions: ['.js', '.jsx', '.json'],
      // Lets a file import 'components/Text/Text' from src. Jest has the same setting (modulePaths).
      modules: ['node_modules', path.resolve(__dirname, 'src')]
    },
    module: {
      rules: [
        {
          test: /\.jsx?$/,
          include: path.resolve(__dirname, 'src'),
          loader: 'babel-loader',
          options: { plugins: isProduction ? [] : ['react-refresh/babel'] }
        },
        {
          test: /\.css$/,
          use: [isProduction ? MiniCssExtractPlugin.loader : 'style-loader', 'css-loader']
        }
      ]
    },
    // Terser by name, not '...': the minifier built into webpack 5.114 breaks this bundle (the page
    // stays empty, with no error).
    optimization: { minimizer: [new TerserPlugin(), new CssMinimizerPlugin()] },
    performance: { hints: false },
    plugins: [
      new webpack.DefinePlugin(
        Object.fromEntries(
          Object.entries(env).map(([key, value]) => [`process.env.${key}`, JSON.stringify(value)])
        )
      ),
      new MiniCssExtractPlugin({
        filename: `static/css/[name]${hash}.css`,
        chunkFilename: `static/css/[name]${hash}.chunk.css`
      }),
      new CopyWebpackPlugin({
        patterns: [{ from: 'public', globOptions: { ignore: ['**/index.html'] } }]
      }),
      // index.html is only for `npm start`: in AEM, the page component writes the HTML.
      !isProduction &&
        new HtmlWebpackPlugin({
          template: 'public/index.html',
          templateParameters: { ...env, PUBLIC_URL: publicUrl }
        }),
      // Swaps an edited component in place, so the page keeps its state. Works for files that export only
      // components; a file that calls MapTo, or exports an edit config, reloads the page instead.
      !isProduction && new ReactRefreshWebpackPlugin({ overlay: false }),
      new AssetManifestPlugin()
    ].filter(Boolean),
    devServer: {
      // The first free port from 3000 up; `PORT=3456 npm start` asks for another one.
      port: isProduction ? undefined : process.env.PORT || (await freePort(3000)),
      // This machine only: the proxy below signs in to AEM, so it must not be open to the network.
      host: 'localhost',
      static: false,
      historyApiFallback: { disableDotRule: true },
      // Pages come from the SPA; everything else the dev server doesn't have (page model, images,
      // ClientLibs) comes from AEM. The browser only talks to the dev server, so AEM needs no CORS setup.
      proxy: [
        {
          context: (pathname, req) =>
            !pathname.startsWith('/static/') && !pathname.startsWith('/ws') &&
            !(req.headers.accept || '').includes('text/html'),
          target: env.REACT_APP_API_HOST,
          changeOrigin: true,
          headers: { Authorization: env.REACT_APP_AEM_AUTHORIZATION_HEADER }
        }
      ]
    }
  };
};
]]#