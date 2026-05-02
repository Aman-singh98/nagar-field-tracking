const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    if (moduleName === 'react-native-maps') {
      return { filePath: `${__dirname}/mocks/react-native-maps.js`, type: 'sourceFile' };
    }
    if (moduleName === 'expo-sqlite') {
      return { filePath: `${__dirname}/mocks/expo-sqlite.js`, type: 'sourceFile' };
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
