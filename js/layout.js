(function (global) {
  'use strict';

  var workspace;
  var io;
  var sizes = { operations: 24, recipe: 30, input: 50 };
  var defaults = { operations: 24, recipe: 30, input: 50 };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function persist() {
    try { global.localStorage.setItem('stegsolve_layout', JSON.stringify(sizes)); } catch (e) { /* Optional preference. */ }
  }

  function apply() {
    workspace.style.setProperty('--operations-width', sizes.operations + '%');
    workspace.style.setProperty('--recipe-width', sizes.recipe + '%');
    io.style.setProperty('--input-height', sizes.input + '%');
    document.getElementById('operationsSplitter').setAttribute('aria-valuenow', Math.round(sizes.operations));
    document.getElementById('recipeSplitter').setAttribute('aria-valuenow', Math.round(sizes.recipe));
    document.getElementById('ioSplitter').setAttribute('aria-valuenow', Math.round(sizes.input));
  }

  function adjust(key, value) {
    if (key === 'operations') sizes.operations = clamp(value, 16, Math.min(34, 68 - sizes.recipe));
    if (key === 'recipe') sizes.recipe = clamp(value, 22, Math.min(40, 68 - sizes.operations));
    if (key === 'input') sizes.input = clamp(value, 20, 78);
    apply();
  }

  function bindSplitter(id, key) {
    var handle = document.getElementById(id);
    var vertical = key === 'input';
    var drag = null;

    handle.addEventListener('pointerdown', function (event) {
      if (event.button !== 0) return;
      var rect = (vertical ? io : workspace).getBoundingClientRect();
      drag = { pointer: event.pointerId, start: vertical ? event.clientY : event.clientX, size: sizes[key], total: vertical ? rect.height : rect.width };
      handle.setPointerCapture(event.pointerId);
      document.body.classList.add('is-resizing', vertical ? 'is-resizing-vertical' : 'is-resizing-horizontal');
      event.preventDefault();
    });

    handle.addEventListener('pointermove', function (event) {
      if (!drag || event.pointerId !== drag.pointer) return;
      var position = vertical ? event.clientY : event.clientX;
      adjust(key, drag.size + (position - drag.start) / drag.total * 100);
    });

    function finish() {
      if (!drag) return;
      drag = null;
      document.body.classList.remove('is-resizing', 'is-resizing-horizontal', 'is-resizing-vertical');
      persist();
    }
    handle.addEventListener('lostpointercapture', finish);
    handle.addEventListener('pointerup', finish);
    handle.addEventListener('pointercancel', finish);
    handle.addEventListener('keydown', function (event) {
      var before = vertical ? 'ArrowUp' : 'ArrowLeft';
      var after = vertical ? 'ArrowDown' : 'ArrowRight';
      if (event.key !== before && event.key !== after) return;
      event.preventDefault();
      event.stopPropagation();
      adjust(key, sizes[key] + (event.key === before ? -2 : 2));
      persist();
    });
    handle.addEventListener('dblclick', function () {
      adjust(key, defaults[key]);
      persist();
    });
  }

  function reset() {
    sizes = { operations: defaults.operations, recipe: defaults.recipe, input: defaults.input };
    apply();
    persist();
  }

  function init() {
    workspace = document.getElementById('workspace');
    io = document.getElementById('ioPane');
    try {
      var saved = JSON.parse(global.localStorage.getItem('stegsolve_layout'));
      if (saved && Number.isFinite(saved.operations) && Number.isFinite(saved.recipe) && Number.isFinite(saved.input)) {
        sizes.operations = clamp(saved.operations, 16, 34);
        sizes.recipe = clamp(saved.recipe, 22, Math.min(40, 68 - sizes.operations));
        sizes.input = clamp(saved.input, 20, 78);
      }
    } catch (e) { /* Use the default layout. */ }
    apply();
    bindSplitter('operationsSplitter', 'operations');
    bindSplitter('recipeSplitter', 'recipe');
    bindSplitter('ioSplitter', 'input');
  }

  global.StegLayout = { init: init, reset: reset };
})(window);
