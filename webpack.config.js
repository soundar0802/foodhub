const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    entry: path.resolve(__dirname, 'index.web.js'),
    output: {
      path: path.resolve(__dirname, 'web-dist'),
      filename: 'bundle.js',
      publicPath: isProduction ? '/foodhub/' : '/',
    },
    resolve: {
      extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js'],
      alias: {
        'react-native$': 'react-native-web',
      },
    },
    module: {
      rules: [
        {
          test: /\.m?js$/,
          resolve: { fullySpecified: false },
        },
        {
          test: /\.[jt]sx?$/,
          exclude:
            /node_modules\/(?!(react-native-web|@react-native|nativewind|react-native-css-interop|react-native-calendars|react-native-swipe-gestures|expo(-[^/]*)?|@expo)\/).*/,
          use: {
            loader: 'babel-loader',
            options: {
              configFile: path.resolve(__dirname, 'babel.web.config.js'),
            },
          },
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/,
          type: 'asset/resource',
        },
        {
          test: /\.ttf$/,
          type: 'asset/resource',
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader', 'postcss-loader'],
        },
      ],
    },
    plugins: [
      new webpack.DefinePlugin({
        __DEV__: JSON.stringify(!isProduction),
        'process.env.EXPO_OS': JSON.stringify('web'),
      }),
      new webpack.NormalModuleReplacementPlugin(
        /^node:async_hooks$/,
        path.resolve(__dirname, 'web/shims/asyncHooks.js'),
      ),
      new HtmlWebpackPlugin({
        template: path.resolve(__dirname, 'web/index.html'),
        favicon: path.resolve(__dirname, 'web/favicon.png'),
      }),
    ],
    devServer: {
      port: 8081,
      open: false,
      hot: true,
      historyApiFallback: true,
    },
  };
};
