const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');

function createElement(id = '') {
  const attributes = {};
  const classes = new Set();
  return {
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    placeholder: '',
    checked: false,
    dataset: {},
    attributes,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: (name) => classes.has(name),
      toggle: (name, force) => (force ? classes.add(name) : classes.delete(name))
    },
    setAttribute: (name, value) => { attributes[name] = value; },
    getAttribute: (name) => (name in attributes ? attributes[name] : null),
    addEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => []
  };
}

function createDocument(ids = []) {
  const elements = new Map(ids.map((id) => [id, createElement(id)]));
  return {
    elements,
    body: createElement('body'),
    getElementById: (id) => elements.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    createElement: (tag) => createElement(tag)
  };
}

function createLocalStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear()
  };
}

/**
 * Evaluates a browser script in an isolated context so its top-level
 * declarations can be asserted on without a real browser.
 */
function loadBrowserScript(relativePath, { elementIds = [], storage = {}, expose = [] } = {}) {
  const document = createDocument(elementIds);
  const localStorage = createLocalStorage(storage);
  const sandbox = { console, document, localStorage, JSON, Intl, TextEncoder, setTimeout, clearTimeout, btoa, atob, Uint8Array };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const context = vm.createContext(sandbox);
  let source = fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
  // Top-level `const` bindings are script-scoped, so return them as a completion value.
  if (expose.length) source += `\n;({ ${expose.join(', ')} });`;
  const exposed = vm.runInContext(source, context, { filename: relativePath });
  return { context, sandbox, document, localStorage, exposed: expose.length ? exposed : {} };
}

module.exports = { loadBrowserScript, createDocument, createElement, createLocalStorage };
