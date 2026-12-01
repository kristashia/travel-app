// Loads app.js in Node with a minimal browser stand-in, so the tests can call the app's own functions.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const mk = (id) => ({
  id, innerHTML: "", value: "", dataset: {}, style: {},
  appendChild() {}, querySelector() { return null; }, querySelectorAll() { return []; },
  focus() {}, scrollIntoView() {},
  getBoundingClientRect() { return { top: 0, left: 0, width: 100, height: 40, right: 100, bottom: 40 }; },
});
const els = {};

global.window = global;
global.__TM_TEST__ = true;
global.document = {
  getElementById: (id) => (els[id] = els[id] || mk(id)),
  querySelector: () => null, querySelectorAll: () => [], addEventListener() {},
  activeElement: null, createElement: () => mk("x"),
};
global.location = { hash: "" };
global.addEventListener = () => {};
global.requestAnimationFrame = () => 0;
global.innerWidth = 1280;
global.innerHeight = 800;
global.matchMedia = () => ({ matches: false });
global.getComputedStyle = () => ({ display: "block" });
global.localStorage = { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); } };
global.navigator = { clipboard: { writeText: () => Promise.resolve() } };
global.scrollTo = () => {};
global.FormData = global.FormData || class {
  constructor() { this.m = new Map(); }
  get(k) { return this.m.get(k); } has(k) { return this.m.has(k); }
  getAll(k) { return this.m.has(k) ? [].concat(this.m.get(k)) : []; } entries() { return this.m.entries(); }
};

const file = path.join(__dirname, "..", "public", "app.js");
vm.runInThisContext(fs.readFileSync(file, "utf8"), { filename: "app.js" });

module.exports = { els, TM: global.__TM };
