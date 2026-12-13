(function () {
  'use strict';

  var I = window.StegI18n;
  var V = window.StegViewer;
  var O = window.StegOperations;
  var X = window.StegExtract;
  var Layers = window.StegLayers;
  var modes = [];
  var activeKey = 'normal';
  var renderedKey = null;
  var fileName = '';
  var archiveSource = '';
  var fileType = '';
  var outputTab = 'image';
  var extraction = null;
  var noticeTimer;
  var loadVersion = 0;

  function $(id) { return document.getElementById(id); }
  function activeMode() { return modes.find(function (mode) { return mode.key === activeKey; }); }

  function notify(text) {
    clearTimeout(noticeTimer);
    $('noticeText').textContent = text;
    $('notice').hidden = false;
    noticeTimer = setTimeout(function () { $('notice').hidden = true; }, 5000);
  }

  function updateThemeBtn() {
    var dark = window.StegStartup && window.StegStartup.getTheme() === 'dark';
    var btn = $('themeBtn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(dark));
    btn.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
  }

  function updateTitles() {
    document.querySelectorAll('[data-title]').forEach(function (element) {
      var text = I.t(element.dataset.title);
      element.title = text;
      element.setAttribute('aria-label', text);
    });
  }

  function applyLanguage() {
    document.documentElement.lang = I.getLang();
    document.title = 'StegsolveWeb';
    document.querySelectorAll('[data-i18n]').forEach(function (element) { element.textContent = I.t(element.dataset.i18n); });
    document.querySelectorAll('[data-label]').forEach(function (element) { element.setAttribute('aria-label', I.t(element.dataset.label)); });
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      var active = button.dataset.lang === I.getLang();
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $('operationSearch').placeholder = I.t('searchPlaceholder');
    $('extractHex').placeholder = I.t('extractHexPlaceholder');
    $('extractAscii').placeholder = I.t('extractAsciiPlaceholder');
    ['msbFirst', 'lsbFirst'].forEach(function (key, index) { $('bitOrder').options[index].textContent = I.t(key); });
    ['orderRow', 'orderCol', 'orderPlane'].forEach(function (key, index) { $('extractOrder').options[index].textContent = I.t(key); });
    modes = window.StegModes.build();
    Layers.setModes(modes);
    O.render(modes, activeKey, selectMode);
    updateModeUI();
    updateOutputInfo();
    updateTitles();
  }

  function pulseClass(el, cls, ms) {
    if (!el._pulseTimers) el._pulseTimers = {};
    clearTimeout(el._pulseTimers[cls]);
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    el._pulseTimers[cls] = setTimeout(function () {
      el.classList.remove(cls);
      delete el._pulseTimers[cls];
    }, ms);
  }

  function updateModeUI() {
    var mode = activeMode();
    $('activeModeName').textContent = mode.name;
    $('modeDescription').textContent = I.t('desc_' + mode.kind);
    $('modeCounter').textContent = (modes.indexOf(mode) + 1) + ' / ' + modes.length;
    O.setActive(activeKey);
    pulseClass($('activeModeName'), 'is-swapping', 220);
    pulseClass($('modeDescription'), 'is-swapping', 220);
    pulseClass($('modeCounter'), 'is-pop', 220);
  }

  function updateOutputInfo() {
    var rendered = modes.find(function (mode) { return mode.key === renderedKey; });
    $('outputModeName').textContent = outputTab === 'data' ? 'HEX / ASCII' : (rendered ? rendered.name : '');
    $('outputDetails').textContent = outputTab === 'data'
      ? (extraction ? I.t('bytes') + ': ' + extraction.bytes : '')
      : (V.hasImage() ? V.getWidth() + ' × ' + V.getHeight() : '');
  }

  function updateViewerState() {
    var hasImage = V.hasImage();
    $('layersBtn').disabled = !hasImage;
    $('inputPlaceholder').hidden = hasImage;
    $('placeholder').hidden = hasImage;
    $('inputImageFrame').hidden = !hasImage;
    $('canvasFrame').hidden = !hasImage;
    $('inputStage').classList.toggle('has-image', hasImage);
    $('viewer').classList.toggle('has-image', hasImage);
    $('inputPane').classList.toggle('has-content', hasImage);
    $('outputPane').classList.toggle('has-image', hasImage && outputTab === 'image');
    $('outputPane').classList.toggle('has-content', hasImage || Boolean(extraction));
    ['prevBtn', 'nextBtn', 'extractBtn', 'clearInputBtn', 'zoomFitBtn', 'zoomInBtn', 'zoomOutBtn', 'zoomResetBtn'].forEach(function (id) { $(id).disabled = !hasImage; });
    $('saveBtn').disabled = outputTab === 'data' ? !extraction : !hasImage;
    $('metaName').textContent = fileName || '';
    $('metaName').title = fileName;
    $('metaSize').textContent = hasImage ? V.getWidth() + ' × ' + V.getHeight() : '';
    $('metaType').textContent = hasImage ? fileType.replace('image/', '').toUpperCase() : '';
    updateModeUI();
    updateOutputInfo();
  }

  function setOutputTab(next) {
    var changed = outputTab !== next;
    outputTab = next;
    var isImage = next === 'image';
    if (!isImage && V.hasImage() && !extraction) {
      var autoResult = X.run();
      if (autoResult.ok) extraction = autoResult;
    }
    $('imageOutput').hidden = !isImage;
    $('dataOutput').hidden = isImage;
    $('zoomTools').classList.toggle('is-hidden', !isImage);
    if (changed) pulseClass($(isImage ? 'imageOutput' : 'dataOutput'), 'is-swapping', 220);
    ['image', 'data'].forEach(function (name) {
      $(name + 'Tab').setAttribute('aria-selected', String(name === next));
      $(name + 'Tab').tabIndex = name === next ? 0 : -1;
    });
    $('saveBtn').disabled = isImage ? !V.hasImage() : !extraction;
    $('saveBtn').dataset.title = isImage ? 'savePng' : 'saveData';
    $('zoomFitBtn').disabled = !isImage || !V.hasImage();
    $('outputPane').classList.toggle('has-image', isImage && V.hasImage());
    $('outputPane').classList.toggle('has-content', V.hasImage() || Boolean(extraction));
    updateOutputInfo();
    updateTitles();
  }

  function updateZoom() {
    $('zoomLabel').textContent = Math.round(V.getZoom() * 100) + '%';
    pulseClass($('zoomLabel'), 'is-pop', 220);
  }

  function triggerScan(el) {
    pulseClass(el, 'is-scanning', 280);
  }

  function render() {
    if (!V.hasImage()) return;
    var start = performance.now();
    V.render(activeMode());
    renderedKey = activeKey;
    $('renderTime').textContent = Math.round(performance.now() - start) + ' ms';
    updateModeUI();
    updateOutputInfo();
    pulseClass($('viewer'), 'is-rendering', 220);
  }

  function selectMode(key) {
    if (!modes.some(function (mode) { return mode.key === key; })) return;
    activeKey = key;
    setOutputTab('image');
    updateModeUI();
    render();
  }

  function stepMode(delta) {
    var index = modes.findIndex(function (mode) { return mode.key === activeKey; });
    selectMode(modes[(index + delta + modes.length) % modes.length].key);
  }

  function clearInput() {
    Layers.close();
    loadVersion++;
    V.clear();
    fileName = '';
    archiveSource = '';
    fileType = '';
    renderedKey = null;
    extraction = null;
    X.clear();
    $('renderTime').textContent = '';
    $('fileInput').value = '';
    setOutputTab('image');
    updateViewerState();
    updateZoom();
  }

  function loadFile(file, pasted) {
    if (!file) return;
    Layers.close();
    var version = ++loadVersion;
    V.loadFromFile(file, {
      onload: function () {
        if (version !== loadVersion) return;
        Layers.close();
        fileName = file.name || 'clipboard.png';
        archiveSource = pasted && (!file.name || /^(image|clipboard)\.[^.]+$/i.test(file.name))
          ? 'paste' : (file.name || 'untitled');
        fileType = file.type || '';
        extraction = null;
        X.clear();
        renderedKey = null;
        setOutputTab('image');
        updateViewerState();
        render();
        V.fit();
        updateZoom();
        triggerScan($('inputStage'));
        triggerScan($('viewer'));
      },
      onerror: function () { if (version === loadVersion) notify(I.t('loadError')); }
    });
  }

  function saveOutput() {
    if (outputTab === 'image') {
      var mode = modes.find(function (entry) { return entry.key === renderedKey; });
      V.savePng(mode ? mode.name : 'output');
    } else if (extraction) {
      var text = extraction.meta + '\n\nHEX:\n' + extraction.hex + '\n\nASCII:\n' + extraction.ascii;
      var url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      var link = document.createElement('a');
      link.href = url;
      link.download = 'stegsolve_lsb.txt';
      link.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
  }

  // Keep the native top layer and its focus trap until the exit completes.
  // Transitions can reverse a partial entrance without flashing a full frame.
  function createDialogMotion(dialog, trigger, onDismiss, onClosed) {
    var closing = false;
    var timer;

    function show() {
      if (dialog.open || closing) return;
      var animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (animate) dialog.classList.add('is-opening');
      dialog.showModal();
      if (animate) {
        // Establish both start values before changing the target in this frame.
        void getComputedStyle(dialog).opacity;
        void getComputedStyle(dialog, '::backdrop').opacity;
        dialog.classList.remove('is-opening');
      }
    }

    function finish() {
      if (!closing) return;
      closing = false;
      clearTimeout(timer);
      dialog.removeEventListener('transitionend', onEnd);
      if (dialog.open) dialog.close();
      dialog.classList.remove('is-closing');
      if (onClosed) onClosed();
      if (trigger.isConnected && !trigger.disabled && !document.querySelector('dialog[open]')) {
        trigger.focus({ preventScroll: true });
      }
    }

    function onEnd(event) {
      if (event.target === dialog && !event.pseudoElement && event.propertyName === 'opacity') finish();
    }

    function close() {
      if (!dialog.open || closing) return;
      closing = true;
      if (onDismiss) onDismiss();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finish();
        return;
      }
      dialog.addEventListener('transitionend', onEnd);
      dialog.classList.add('is-closing');
      // Safety net if a transition is suppressed or cancelled by the browser.
      timer = setTimeout(finish, 240);
    }

    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      close();
    });
    dialog.addEventListener('click', function (event) {
      if (event.target !== dialog) return;
      var box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) close();
    });
    return { show: show, close: close };
  }

  function bindEvents() {
    ['openBtn', 'emptyOpenBtn'].forEach(function (id) { $(id).addEventListener('click', function () { $('fileInput').click(); }); });
    $('fileInput').addEventListener('change', function (event) {
      loadFile(event.target.files[0]);
      event.target.value = '';
    });
    $('clearInputBtn').addEventListener('click', clearInput);
    $('saveBtn').addEventListener('click', saveOutput);
    $('prevBtn').addEventListener('click', function () { stepMode(-1); });
    $('nextBtn').addEventListener('click', function () { stepMode(1); });
    $('zoomInBtn').addEventListener('click', function () { V.zoomBy(1.25); updateZoom(); });
    $('zoomOutBtn').addEventListener('click', function () { V.zoomBy(.8); updateZoom(); });
    $('zoomResetBtn').addEventListener('click', function () { V.resetZoom(); updateZoom(); });
    $('zoomFitBtn').addEventListener('click', function () { V.fit(); updateZoom(); });
    $('extractBtn').addEventListener('click', function () {
      var result = X.run();
      if (!result.ok) { notify(result.message); return; }
      extraction = result;
      setOutputTab('data');
      $('outputPane').classList.add('has-content');
      pulseClass($('dataOutput'), 'is-swapping', 220);
    });
    function refreshExtractIfActive() {
      if (outputTab !== 'data' || !V.hasImage()) return;
      var result = X.run();
      if (result.ok) {
        extraction = result;
        updateOutputInfo();
      }
    }
    ['bitOrder', 'extractOrder'].forEach(function (id) {
      $(id).addEventListener('change', refreshExtractIfActive);
    });
    ['bitsGrid', 'channelsGrid'].forEach(function (id) {
      $(id).addEventListener('change', refreshExtractIfActive);
    });
    function bindCopy(btnId, sourceId) {
      $(btnId).addEventListener('click', function () {
        var btn = this;
        var value = $(sourceId).value;
        if (!value) return;
        function done() {
          var label = btn.querySelector('span');
          label.textContent = I.t('copied');
          btn.classList.add('is-copied');
          pulseClass(btn, 'is-pop', 220);
          setTimeout(function () {
            label.textContent = I.t('copy');
            btn.classList.remove('is-copied');
          }, 1400);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done, function () {
            $(sourceId).select();
            document.execCommand('copy');
            done();
          });
        } else {
          $(sourceId).select();
          document.execCommand('copy');
          done();
        }
      });
    }
    bindCopy('copyHexBtn', 'extractHex');
    bindCopy('copyAsciiBtn', 'extractAscii');
    ['image', 'data'].forEach(function (name) { $(name + 'Tab').addEventListener('click', function () { setOutputTab(name); }); });
    document.querySelector('.output-tabs').addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      event.stopPropagation();
      setOutputTab(outputTab === 'image' ? 'data' : 'image');
      $(outputTab + 'Tab').focus();
    });
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (button.dataset.lang === I.getLang()) return;
        I.setLang(button.dataset.lang);
        if (window.StegStartup && window.StegStartup.reload) {
          window.StegStartup.reload(applyLanguage);
        } else {
          applyLanguage();
        }
      });
    });
    $('themeBtn').addEventListener('click', function () {
      if (!window.StegStartup) return;
      var next = window.StegStartup.getTheme() === 'dark' ? 'light' : 'dark';
      window.StegStartup.setTheme(next);
      updateThemeBtn();
      pulseClass(this, 'is-pop', 220);
    });
    document.addEventListener('click', function (event) {
      var summary = event.target.closest('details > summary');
      if (!summary) return;
      var details = summary.parentElement;
      if (!details || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !details.animate) return;
      event.preventDefault();
      if (details._anim) {
        details._anim.cancel();
        details._anim = null;
      }
      var cs = getComputedStyle(details);
      var borderY = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      var summaryH = summary.offsetHeight + borderY;
      var isOpen = details.open && !details.classList.contains('is-closing');
      details.style.overflow = 'hidden';
      if (isOpen) {
        var startH = details.offsetHeight;
        details.classList.add('is-closing');
        var animClose = details.animate(
          [{ height: startH + 'px' }, { height: summaryH + 'px' }],
          { duration: 220, easing: 'cubic-bezier(.16, 1, .3, 1)' }
        );
        details._anim = animClose;
        animClose.onfinish = function () {
          details.open = false;
          details.classList.remove('is-closing');
          details.style.height = '';
          details.style.overflow = '';
          details._anim = null;
        };
      } else {
        details.classList.remove('is-closing');
        var fromH = details.offsetHeight;
        details.open = true;
        var toH = details.scrollHeight + borderY;
        var animOpen = details.animate(
          [{ height: fromH + 'px' }, { height: toH + 'px' }],
          { duration: 240, easing: 'cubic-bezier(.16, 1, .3, 1)' }
        );
        details._anim = animOpen;
        animOpen.onfinish = function () {
          details.style.height = '';
          details.style.overflow = '';
          details._anim = null;
        };
      }
    });
    var help = createDialogMotion($('helpDialog'), $('helpBtn'));
    $('helpBtn').addEventListener('click', help.show);
    $('helpDialog').querySelector('form').addEventListener('submit', function (event) {
      event.preventDefault();
      help.close();
    });
    $('dismissNoticeBtn').addEventListener('click', function () { $('notice').hidden = true; });
    $('collapseRecipeBtn').addEventListener('click', function () {
      var collapsed = $('recipeScroll').classList.toggle('arguments-hidden');
      this.setAttribute('aria-expanded', String(!collapsed));
      this.dataset.title = collapsed ? 'expandArguments' : 'collapseArguments';
      this.querySelector('use').setAttribute('href', '#' + (collapsed ? 'expand' : 'collapse'));
      updateTitles();
    });
    $('resetRecipeBtn').addEventListener('click', function () {
      X.reset();
      $('bitOrder').value = 'msb';
      $('extractOrder').value = 'row';
      extraction = null;
      X.clear();
      selectMode('normal');
    });
    $('maximizeBtn').addEventListener('click', function () {
      var expanded = $('workspace').classList.toggle('output-maximized');
      this.setAttribute('aria-pressed', String(expanded));
      this.dataset.title = expanded ? 'restoreOutput' : 'maximizeOutput';
      updateTitles();
      pulseClass($('outputPane'), 'is-swapping', 220);
      pulseClass(this, 'is-pop', 220);
    });
    $('resetLayoutBtn').addEventListener('click', function () { window.StegLayout.reset(); });

    [$('inputStage'), $('viewer')].forEach(function (stage) {
      stage.addEventListener('dragover', function (event) {
        if (!Array.from(event.dataTransfer.types).includes('Files')) return;
        event.preventDefault();
        stage.classList.add('dragover');
      });
      stage.addEventListener('dragleave', function (event) { if (!stage.contains(event.relatedTarget)) stage.classList.remove('dragover'); });
      stage.addEventListener('drop', function (event) {
        event.preventDefault();
        stage.classList.remove('dragover');
        loadFile(event.dataTransfer.files[0]);
      });
    });
    $('recipeScroll').addEventListener('dragover', function (event) {
      if (Array.from(event.dataTransfer.types).includes('application/x-stegsolve-mode')) event.preventDefault();
    });
    $('recipeScroll').addEventListener('drop', function (event) {
      event.preventDefault();
      selectMode(event.dataTransfer.getData('application/x-stegsolve-mode'));
    });
    window.addEventListener('paste', function (event) {
      var items = event.clipboardData && event.clipboardData.items;
      if (!items) return;
      for (var i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image/') === 0) { event.preventDefault(); loadFile(items[i].getAsFile(), true); return; }
      }
    });
    window.addEventListener('keydown', function (event) {
      if ($('layersDialog').open || $('helpDialog').open || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest('input, select, textarea, [contenteditable="true"], [role="separator"]')) return;
      if (!V.hasImage()) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        stepMode(event.key === 'ArrowLeft' ? -1 : 1);
      } else if (['+', '=', '-', '0'].includes(event.key)) {
        event.preventDefault();
        if (event.key === '0') V.resetZoom();
        else V.zoomBy(event.key === '-' ? .8 : 1.25);
        updateZoom();
      }
    });
    $('viewer').addEventListener('wheel', function (event) {
      if (!V.hasImage() || event.ctrlKey || !event.deltaY) return;
      var stage = $('viewer');
      if (stage.scrollHeight > stage.clientHeight + 1 || stage.scrollWidth > stage.clientWidth + 1) return;
      event.preventDefault();
      stepMode(event.deltaY > 0 ? 1 : -1);
    }, { passive: false });
  }

  I.init();
  V.init();
  X.init();
  Layers.init(selectMode, function () { return archiveSource; }, createDialogMotion);
  O.initSearch();
  window.StegLayout.init();
  bindEvents();
  applyLanguage();
  updateThemeBtn();
  updateViewerState();
  if (window.StegStartup) window.StegStartup.ready();
})();
