const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const APP_PATH = path.resolve(__dirname, '../../static/app.js');

/** Load the browser script's pure logic into an isolated VM without executing App.init(). */
function loadAppVm(overrides = {}) {
  const source = fs.readFileSync(APP_PATH, 'utf8');
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    TextEncoder,
    TextDecoder,
    URL,
    window: {},
    document: { getElementById: () => null, querySelectorAll: () => [] },
    ...overrides,
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(source, context, { filename: 'static/app.js' });
  const App = vm.runInContext('App', context);
  const Utils = vm.runInContext('Utils', context);
  const CONFIG = vm.runInContext('CONFIG', context);
  const CUSTOM_PROPS = vm.runInContext('CUSTOM_PROPS', context);
  return { App, Utils, CONFIG, CUSTOM_PROPS, context };
}
module.exports = { APP_PATH, loadAppVm };
