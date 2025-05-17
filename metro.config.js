const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// svg support
const assetExts = config.resolver.assetExts.filter((ext) => ext !== 'svg');
const sourceExts = [...config.resolver.sourceExts, 'svg'];
config.resolver = {
  ...config.resolver,
  assetExts,
  sourceExts,
};

config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
};

config.resolver.sourceExts.push('sql');

module.exports = withNativeWind(config, { input: './global.css' });
