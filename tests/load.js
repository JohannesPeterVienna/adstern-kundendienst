// Lädt Pack und Kern ohne Browser.
const path = require("path");
global.window = global.window || {};
require(path.join(__dirname, "../docs/pack-shk.js"));
require(path.join(__dirname, "../docs/core.js"));
module.exports = { P: window.PACK, Core: window.Core };
