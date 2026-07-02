const { getDefaultConfig } = require('expo/metro-config');
const exclusionList = require('metro-config/src/defaults/exclusionList');

const config = getDefaultConfig(__dirname);

config.watchFolders = [__dirname];
config.resolver.blockList = exclusionList([
  /.*\/\.expo\/web\/cache\/.*/,
  /.*\/\.git\/.*/,
  /.*\/\.gocache\/.*/,
]);

module.exports = config;
