(function (global) {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'stegsolve_theme';
  var colorSchemeQuery = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;
  var started = performance.now();
  var reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealed = false;
  var scheduled = false;
  var fallback;

  function readSavedTheme() {
    try {
      var saved = global.localStorage.getItem(THEME_KEY);
      return (saved === 'light' || saved === 'dark') ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function resolveTheme() {
    var saved = readSavedTheme();
    if (saved) return saved;
    return (colorSchemeQuery && colorSchemeQuery.matches) ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    root.dataset.theme = next;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#16181d' : '#f6f7f9');
    if (persist) {
      try { global.localStorage.setItem(THEME_KEY, next); } catch (e) { /* Optional preference. */ }
    }
    return next;
  }

  applyTheme(resolveTheme(), false);
  root.classList.add('is-loading');

  if (colorSchemeQuery && colorSchemeQuery.addEventListener) {
    colorSchemeQuery.addEventListener('change', function (event) {
      if (!readSavedTheme()) applyTheme(event.matches ? 'dark' : 'light', false);
    });
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    clearTimeout(fallback);
    root.classList.remove('is-loading');
    root.classList.add('is-revealing', 'app-ready');
    var app = document.getElementById('appRoot');
    if (app) app.inert = false;
    global.setTimeout(function () {
      var loader = document.getElementById('appLoader');
      if (loader) loader.hidden = true;
      root.classList.remove('is-revealing');
    }, reducedMotion ? 0 : 320);
  }

  function scheduleReveal() {
    if (scheduled || revealed) return;
    scheduled = true;
    global.setTimeout(reveal, Math.max(0, (reducedMotion ? 0 : 480) - (performance.now() - started)));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var app = document.getElementById('appRoot');
    if (app && !revealed) app.inert = true;
  });

  fallback = global.setTimeout(reveal, 4000);
  global.StegStartup = {
    getTheme: function () { return root.dataset.theme === 'dark' ? 'dark' : 'light'; },
    setTheme: function (next) { return applyTheme(next, true); },
    ready: function () {
      if (document.fonts && !reducedMotion) {
        var fontDeadline = global.setTimeout(scheduleReveal, 900);
        document.fonts.ready.then(function () {
          clearTimeout(fontDeadline);
          scheduleReveal();
        }, scheduleReveal);
      } else {
        scheduleReveal();
      }
    },
    reload: function (onSwap) {
      var loader = document.getElementById('appLoader');
      var app = document.getElementById('appRoot');
      if (loader) loader.hidden = false;
      if (app) app.inert = true;
      root.classList.remove('app-ready', 'is-revealing');
      root.classList.add('is-loading');
      revealed = false;
      if (typeof onSwap === 'function') onSwap();
      global.setTimeout(reveal, reducedMotion ? 0 : 340);
    }
  };
})(window);
