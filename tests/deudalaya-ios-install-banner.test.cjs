const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptPath = path.join(root, 'ios-install-banner.js');
const stylesPath = path.join(root, 'ios-install-banner.css');
const script = fs.existsSync(scriptPath) ? fs.readFileSync(scriptPath, 'utf8') : '';
const styles = fs.existsSync(stylesPath) ? fs.readFileSync(stylesPath, 'utf8') : '';

test('the iPhone banner gives Safari Add to Home Screen steps and remembers dismissal', () => {
  assert.match(html, /<link rel="stylesheet" href="ios-install-banner\.css">/);
  assert.match(html, /<div id="iosInstallBannerRoot"[^>]*hidden><\/div>/);
  assert.match(html, /<script src="ios-install-banner\.js"><\/script>/);
  assert.match(styles, /@media\s*\(max-width:\s*600px\)/);
  assert.match(styles, /\.ios-install-banner\{[^}]*z-index:1000001;/);

  const phone = createPage('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
  vm.runInNewContext(script, phone.context);
  assert.equal(phone.mount.hidden, false);
  assert.match(phone.mount.innerHTML, /Open the website in Safari on your iPhone and tap <strong>Share/);
  assert.match(phone.mount.innerHTML, /Add to Home Screen[\s\S]*tap <strong>“Add”/);
  phone.toggleButton.handlers.click();
  assert.equal(phone.steps.hidden, false);
  assert.equal(phone.toggleButton.attrs['aria-expanded'], 'true');
  phone.closeButton.handlers.click();
  assert.equal(phone.mount.hidden, true);
  assert.equal(phone.storage.values.get('deudalaya-ios-install-banner-dismissed-v1'), 'true');

  const reopened = createPage('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', phone.storage.values);
  vm.runInNewContext(script, reopened.context);
  assert.equal(reopened.mount.hidden, true, 'dismissed banner stays hidden on later visits');
});

test('the iPhone banner stays hidden on other devices and in standalone mode', () => {
  const android = createPage('Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36');
  vm.runInNewContext(script, android.context);
  assert.equal(android.mount.hidden, true);

  const installed = createPage('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', new Map(), true);
  vm.runInNewContext(script, installed.context);
  assert.equal(installed.mount.hidden, true);
});

function createPage(userAgent, initialStorage = new Map(), standalone = false) {
  const handlers = {};
  const node = (initial = {}) => ({
    ...initial,
    handlers: {},
    attrs: {},
    addEventListener(name, handler) { this.handlers[name] = handler; },
    getAttribute(name) { return this.attrs[name] || null; },
    setAttribute(name, value) { this.attrs[name] = value; }
  });
  const closeButton = node();
  const toggleButton = node();
  const steps = node({ hidden: true });
  const mount = {
    hidden: true,
    innerHTML: '',
    querySelector(selector) {
      if (!this.innerHTML) return null;
      return {
        '.ios-install-banner__toggle': toggleButton,
        '.ios-install-banner__steps': steps,
        '.ios-install-banner__close': closeButton
      }[selector] || null;
    }
  };
  const storage = {
    values: initialStorage,
    getItem(key) { return this.values.get(key) || null; },
    setItem(key, value) { this.values.set(key, value); }
  };
  const window = {
    localStorage: storage,
    matchMedia: () => ({ matches: standalone })
  };
  const context = {
    document: { getElementById: id => id === 'iosInstallBannerRoot' ? mount : null },
    navigator: { userAgent, standalone },
    localStorage: storage,
    window
  };
  return { context, mount, closeButton, toggleButton, steps, storage };
}
