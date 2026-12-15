import HtmlWebpackPlugin from 'html-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';

/** @type {import('webpack').Configuration} */
export default {
  entry: './src/index.ts',
  output: {
    filename: '[name].[contenthash].js',
    path: new URL('./dist', import.meta.url).pathname,
    clean: true,
  },
  resolve: {
    extensions: ['.ts', '.js'],
  },
  module: {
    rules: [
      {test: /\.ts$/, use: 'ts-loader', exclude: /node_modules/},
      {test: /\.css$/, use: [MiniCssExtractPlugin.loader, 'css-loader']},
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      favicon: './public/favicon.ico',
      templateContent: '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>maxGraph webpack TypeScript example</title></head><body><div id="root"></div></body></html>',
    }),
    new MiniCssExtractPlugin({filename: '[name].[contenthash].css'}),
  ],
  // maxGraph alone exceeds the default limit of 244 KiB. The bundle size is tracked by build-all-examples.bash instead.
  performance: {
    hints: false,
  },
  devtool: 'source-map',
  devServer: {
    port: 8080,
  },
};
