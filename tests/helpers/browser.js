const fs = require('node:fs');
const path = require('node:path');

// Keep the disposable Chrome profile inside the workspace; some sandboxed hosts
// do not permit Chromium to create its profile in the OS temp directory.
const TEST_TMP = path.resolve(__dirname, '../.artifacts/tmp');
fs.mkdirSync(TEST_TMP, { recursive: true });
process.env.TEMP = TEST_TMP;
process.env.TMP = TEST_TMP;

const { chromium } = require('playwright-core');

function findBrowserExecutable() {
  const candidates = [
    process.env.PAPERSTUDIO_BROWSER,
    process.env.BROWSER_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (found) return found;
  try {
    const bundled = chromium.executablePath();
    if (bundled && fs.existsSync(bundled)) return bundled;
  } catch (error) {}
  throw new Error('No Chromium-based browser found. Set PAPERSTUDIO_BROWSER to a Chrome or Edge executable.');
}

async function launchBrowser() {
  return chromium.launch({
    headless: true,
    executablePath: findBrowserExecutable(),
    args: ['--disable-gpu', '--force-device-scale-factor=1', '--disable-features=Translate,BackForwardCache'],
    env: { ...process.env, TEMP: TEST_TMP, TMP: TEST_TMP },
  });
}

/** Open the real static app in an isolated, disposable browser context. */
async function openApp(browser, baseURL, options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport || { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error && error.stack || error)));
  if (options.downloads !== false) {
    page._downloads = [];
    page.on('download', (download) => page._downloads.push(download));
  }
  await page.goto(baseURL, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof App !== 'undefined' && App.canvas && App.draft.ready === true && Array.isArray(App.templates.data) && App.templates.data.length > 0, null, { timeout: 30000 });
  await page.addScriptTag({ path: require('node:path').join(__dirname, 'test-bridge.js') });
  await page.evaluate(() => {
    App.ui.hideModal('welcomeModal');
  });
  if (options.suspendDraft) await page.evaluate(() => App.draft.suspend());
  page.pageErrors = pageErrors;
  return { context, page };
}

async function waitForToast(page, text, timeout = 5000) {
  await page.waitForFunction((needle) => {
    const container = document.getElementById('canvasToastContainer');
    return !!container && container.innerText.includes(needle);
  }, text, { timeout });
}

module.exports = { findBrowserExecutable, launchBrowser, openApp, waitForToast };
