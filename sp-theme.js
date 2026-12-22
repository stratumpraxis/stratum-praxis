/* Stratum Praxis — theme & motion switcher (2026-12-22)
   Dark neon is the default. Visitors can switch to a light theme and can
   stop motion. The choice is stored in localStorage and applied on every
   page via the shared sp-theme.css layer. No tracking, no network calls. */
(function () {
  'use strict';
  var THEME_KEY = 'sp-theme';
  var MOTION_KEY = 'sp-motion';

  function stored(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function store(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }
  function defaultMotion() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'still';
    return 'dynamic';
  }
  function current() {
    var d = document.documentElement;
    return {
      theme: d.getAttribute('data-theme') || stored(THEME_KEY) || 'dark',
      motion: d.getAttribute('data-motion') || stored(MOTION_KEY) || defaultMotion()
    };
  }
  function apply(state) {
    var d = document.documentElement;
    d.setAttribute('data-theme', state.theme);
    d.setAttribute('data-motion', state.motion);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'light' ? '#edf1f9' : '#070c16');
    var buttons = document.querySelectorAll('.sp-theme-toggle button[data-set]');
    for (var i = 0; i < buttons.length; i++) {
      var kind = buttons[i].getAttribute('data-set');
      var value = buttons[i].getAttribute('data-value');
      var active = (kind === 'theme' && state.theme === value) || (kind === 'motion' && state.motion === value);
      buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }
  function buildToggle(state) {
    if (document.querySelector('.sp-theme-toggle')) return;
    var wrap = document.createElement('div');
    wrap.className = 'sp-theme-toggle';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Display settings');
    function label(text) {
      var s = document.createElement('span');
      s.className = 'sp-tt-label';
      s.textContent = text;
      return s;
    }
    function button(kind, value, text) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-set', kind);
      b.setAttribute('data-value', value);
      b.textContent = text;
      b.addEventListener('click', function () {
        var next = current();
        next[kind] = value;
        store(kind === 'theme' ? THEME_KEY : MOTION_KEY, value);
        apply(next);
      });
      return b;
    }
    wrap.appendChild(label('Theme'));
    wrap.appendChild(button('theme', 'dark', 'Dark'));
    wrap.appendChild(button('theme', 'light', 'Light'));
    wrap.appendChild(label('Motion'));
    wrap.appendChild(button('motion', 'dynamic', 'On'));
    wrap.appendChild(button('motion', 'still', 'Off'));
    document.body.appendChild(wrap);
  }
  function init() {
    var state = current();
    apply(state);
    if (document.body) buildToggle(state);
    apply(state);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
