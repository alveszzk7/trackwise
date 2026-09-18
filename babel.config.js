module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Reanimated 4 usa o plugin do react-native-worklets (deve ser o último).
      'react-native-worklets/plugin',
    ],
  };
};
