// Runtime glue between the app logic (lib/app.js, written as a class with state and
// lifecycle methods) and Svelte, which does all the rendering.

// Site root without a trailing slash: '' at a domain root, '/<repo>. on a project page.
export const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

// Prefix an app-root URL ('/author/title') with the site root. Anything else passes through.
export function U(href) {
  return typeof href === 'string' && /^\/(?!\/)/.test(href) ? BASE + href : href;
}

// ---------- nodes built in logic: h('div', { className }, ...children) ----------
export const Fragment = Symbol('Fragment');
export function h(tag, props) {
  var children = [];
  for (var i = 2; i < arguments.length; i++) children.push(arguments[i]);
  return { tag: tag, props: props || {}, children: children };
}

var UNITLESS = /^(opacity|zIndex|fontWeight|lineHeight|flex|flexGrow|flexShrink|order|zoom|scale)$/;
// Style object -> css text (numbers are px, as the logic expects). Strings pass through.
export function S(style) {
  if (!style || typeof style === 'string') return style || undefined;
  var out = '';
  for (var k in style) {
    var v = style[k];
    if (v == null || v === false || v === '') continue;
    var custom = k.indexOf('--') === 0;
    var name = custom ? k : k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); });
    out += name + ':' + (typeof v === 'number' && v !== 0 && !custom && !UNITLESS.test(k) ? v + 'px' : v) + ';';
  }
  return out;
}

var RENAME = { className: 'class', htmlFor: 'for', tabIndex: 'tabindex', onChange: 'oninput', onDoubleClick: 'ondblclick' };
// Split a node's props into DOM attributes, a ref callback and raw inner HTML.
export function domProps(props) {
  var attrs = {}, ref = props.ref || null, html = null;
  for (var k in props) {
    var v = props[k];
    if (k === 'key' || k === 'ref' || k === 'children') continue;
    if (k === 'dangerouslySetInnerHTML') { html = v && v.__html; continue; }
    if (k === 'autoFocus') { if (v) { var prev = ref; ref = function (el) { if (prev) prev(el); if (el) el.focus(); }; } continue; }
    if (k === 'style') { attrs.style = S(v); continue; }
    if (k === 'href') { attrs.href = U(v); continue; }
    if (/^on[A-Z]/.test(k)) { attrs[RENAME[k] || k.toLowerCase()] = v || undefined; continue; }
    if (/^(aria|data)-/.test(k)) { attrs[k] = v == null ? undefined : String(v); continue; }
    attrs[RENAME[k] || k] = v === false ? undefined : v;
  }
  return { attrs: attrs, ref: ref, html: html };
}

// use:ref={fn} — fn(node) when the element appears, fn(null) when it goes.
export function ref(node, fn) {
  if (fn) fn(node);
  return {
    update: function (next) { if (next === fn) return; if (fn) fn(null); fn = next; if (fn) fn(node); },
    destroy: function () { if (fn) fn(null); }
  };
}

// Hover styles written inline in the template: one generated :hover rule per distinct css text.
export var hc = (function () {
  var el = null, cache = {}, n = 0;
  return function (css) {
    if (cache[css]) return cache[css];
    if (!el) { el = document.createElement('style'); document.head.appendChild(el); }
    var cls = 'bjh' + (n++).toString(36);
    try { el.sheet.insertRule('.' + cls + ':hover{' + css + '}', el.sheet.cssRules.length); } catch (e) {}
    cache[css] = cls;
    return cls;
  };
})();

export function arr(x) { return Array.isArray(x) ? x : []; }
export function cx(a, b) { return a ? a + ' ' + b : b; }

// ---------- component base: batched setState + lifecycle ----------
// State changes made in one task are merged and rendered together in a microtask, then
// componentDidUpdate(props, prevState, snapshot) runs once the DOM is up to date.
export function Component(props) { this.props = props; }
Component.prototype.setState = function (patch) { (this.$$q || (this.$$q = [])).push(patch); schedule(this); };
Component.prototype.forceUpdate = function () { schedule(this); };

var live = [];
function schedule(c) {
  if (c.$$sched) return;
  c.$$sched = true;
  if (live.indexOf(c) < 0) live.push(c);
  queueMicrotask(function () { flush(c); });
}
function flush(c) {
  if (!c.$$sched) return;
  c.$$sched = false;
  var prev = c.state, next = prev, q = c.$$q || [];
  c.$$q = [];
  for (var i = 0; i < q.length; i++) next = Object.assign({}, next, typeof q[i] === 'function' ? q[i](next, c.props) : q[i]);
  c.state = next;
  if (!c.$$render) return; // not mounted yet: the first render picks the state up
  var snap = c.getSnapshotBeforeUpdate ? c.getSnapshotBeforeUpdate(c.props, prev) : null;
  c.$$render();
  if (c.componentDidUpdate) c.componentDidUpdate(c.props, prev, snap);
}
// Run fn and render its state changes before returning (view transitions need the new DOM now).
export function flushSync(fn) { fn(); live.slice().forEach(flush); }
