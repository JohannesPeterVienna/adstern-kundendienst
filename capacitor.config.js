// Capacitor prüft webDir bereits vor seinen Sync-Hooks. Auch ein direkter Sync baut frisch.
require("./scripts/build-native")();
module.exports = {
  "appId": "at.adstern.servicebericht",
  "appName": "Servicebericht",
  "webDir": "build/native-web",
  "android": {
    "allowMixedContent": false
  },
  "ios": {
    "contentInset": "never"
  },
  "plugins": {},
  "server": {
    "androidScheme": "https",
    "iosScheme": "capacitor",
    "hostname": "localhost"
  }
};
