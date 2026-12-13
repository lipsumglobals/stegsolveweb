(function (global) {
  'use strict';

  var CATS = [
    { id: 'basic', labelKey: 'catBasic' },
    { id: 'channels', labelKey: 'catChannels' },
    { id: 'bitplanes', labelKey: 'catBitplanes' },
    { id: 'bitwise', labelKey: 'catBitwise' },
    { id: 'maps', labelKey: 'catMaps' }
  ];

  var CHANNEL_KEYS = ['ch_red', 'ch_green', 'ch_blue', 'ch_alpha'];
  var onSelect = null;
  var collapsed = {};

  function makeButton(mode, className, text) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.dataset.modeKey = mode.key;
    btn.dataset.search = (mode.name + ' ' + mode.key).toLowerCase();
    btn.textContent = text !== undefined ? text : mode.name;
    btn.title = mode.name;
    btn.setAttribute('aria-label', mode.name);
    btn.setAttribute('aria-pressed', 'false');
    btn.draggable = true;
    btn.addEventListener('dragstart', function (event) {
      event.dataTransfer.setData('application/x-stegsolve-mode', mode.key);
      event.dataTransfer.effectAllowed = 'copy';
    });
    btn.addEventListener('click', function () {
      if (onSelect) onSelect(mode.key);
    });
    return btn;
  }

  function makeGroup(labelText) {
    var group = document.createElement('div');
    group.className = 'op-group';
    var label = document.createElement('div');
    label.className = 'op-group-label';
    label.textContent = labelText;
    group.appendChild(label);
    return group;
  }

  function renderBitplanes(section, inCat) {
    var t = global.StegI18n.t;

    for (var ch = 0; ch < 4; ch++) {
      var group = makeGroup(t(CHANNEL_KEYS[ch]));
      var row = document.createElement('div');
      row.className = 'bit-row';

      inCat
        .filter(function (mode) { return mode.kind === 'plane' && mode.channel === ch; })
        .forEach(function (mode) {
          row.appendChild(makeButton(mode, 'op-chip', String(mode.bit)));
        });

      group.appendChild(row);
      section.appendChild(group);
    }

    var rgbModes = inCat.filter(function (mode) { return mode.kind === 'rgbplane'; });
    if (rgbModes.length) {
      var rgbGroup = makeGroup(t('groupRGB'));
      var rgbRow = document.createElement('div');
      rgbRow.className = 'bit-row';
      rgbModes.forEach(function (mode) {
        rgbRow.appendChild(makeButton(mode, 'op-chip', String(mode.bit)));
      });
      rgbGroup.appendChild(rgbRow);
      section.appendChild(rgbGroup);
    }
  }

  function render(modes, activeKey, selectCallback) {
    onSelect = selectCallback;
    var t = global.StegI18n.t;
    var list = document.getElementById('operationsList');
    var count = document.getElementById('operationsCount');

    list.innerHTML = '';
    count.textContent = String(modes.length);

    CATS.forEach(function (cat) {
      var inCat = modes.filter(function (mode) { return mode.cat === cat.id; });
      if (!inCat.length) return;

      var section = document.createElement('details');
      section.className = 'op-cat';
      section.dataset.cat = cat.id;
      section.open = !collapsed[cat.id];
      section.addEventListener('toggle', function () {
        if (!document.getElementById('operationSearch').value.trim()) collapsed[cat.id] = !section.open;
      });

      var title = document.createElement('summary');
      title.className = 'op-cat-title';
      title.textContent = t(cat.labelKey);
      section.appendChild(title);

      if (cat.id === 'bitplanes') {
        renderBitplanes(section, inCat);
      } else {
        inCat.forEach(function (mode) {
          section.appendChild(makeButton(mode, 'op-item'));
        });
      }

      list.appendChild(section);
    });

    setActive(activeKey);
    filter(document.getElementById('operationSearch').value);
  }

  function setActive(key) {
    var buttons = document.querySelectorAll('.op-item, .op-chip');
    buttons.forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.modeKey === key);
      btn.setAttribute('aria-pressed', String(btn.dataset.modeKey === key));
    });
  }

  function filter(query) {
    var q = String(query || '').trim().toLowerCase();
    var items = document.querySelectorAll('.op-item, .op-chip');

    items.forEach(function (btn) {
      var haystack = btn.dataset.search || '';
      btn.classList.toggle('hidden', Boolean(q) && haystack.indexOf(q) === -1);
    });

    document.querySelectorAll('.op-group').forEach(function (group) {
      var visible = group.querySelector('.op-item:not(.hidden), .op-chip:not(.hidden)');
      group.classList.toggle('hidden', !visible);
    });

    document.querySelectorAll('.op-cat').forEach(function (cat) {
      var visible = cat.querySelector('.op-item:not(.hidden), .op-chip:not(.hidden)');
      cat.classList.toggle('hidden', !visible);
      cat.open = q ? Boolean(visible) : !collapsed[cat.dataset.cat];
    });
    document.getElementById('searchEmpty').hidden = !q || Boolean(document.querySelector('.op-cat:not(.hidden)'));
  }

  function initSearch() {
    var input = document.getElementById('operationSearch');
    input.addEventListener('input', function () {
      filter(input.value);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        input.value = '';
        filter('');
      }
    });
  }

  global.StegOperations = {
    render: render,
    setActive: setActive,
    filter: filter,
    initSearch: initSearch
  };
})(window);
