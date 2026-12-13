(function (global) {
  'use strict';

  var CHANNEL_LABELS = ['R', 'G', 'B', 'A'];

  function makeCheck(className, value, label, checked) {
    var wrap = document.createElement('label');
    wrap.className = 'check';

    var input = document.createElement('input');
    input.type = 'checkbox';
    input.className = className;
    input.value = String(value);
    input.checked = checked;

    var text = document.createElement('span');
    text.textContent = label;

    wrap.appendChild(input);
    wrap.appendChild(text);
    return wrap;
  }

  function buildCheckboxes() {
    var bitsGrid = document.getElementById('bitsGrid');
    var channelsGrid = document.getElementById('channelsGrid');
    bitsGrid.innerHTML = '';
    channelsGrid.innerHTML = '';

    for (var i = 0; i < 8; i++) {
      bitsGrid.appendChild(makeCheck('bitChk', i, String(i), i === 0));
    }

    CHANNEL_LABELS.forEach(function (label, index) {
      channelsGrid.appendChild(makeCheck('chChk', index, label, index < 3));
    });
  }

  function clear() {
    var meta = document.getElementById('extractMeta');
    var hex = document.getElementById('extractHex');
    var ascii = document.getElementById('extractAscii');
    if (meta) { meta.textContent = ''; meta.hidden = true; }
    if (hex) hex.value = '';
    if (ascii) ascii.value = '';
    ['copyHexBtn', 'copyAsciiBtn'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.disabled = true;
    });
  }

  function init() {
    buildCheckboxes();
  }

  function run() {
    var I = global.StegI18n;
    var V = global.StegViewer;
    var metaEl = document.getElementById('extractMeta');
    var hexEl = document.getElementById('extractHex');
    var asciiEl = document.getElementById('extractAscii');

    if (!V.hasImage()) {
      return { ok: false, message: I.t('noImageExtract') };
    }

    var bitOrder = document.getElementById('bitOrder').value;
    var extractOrder = document.getElementById('extractOrder').value;
    var bits = Array.prototype.slice.call(document.querySelectorAll('.bitChk:checked'))
      .map(function (input) { return parseInt(input.value, 10); })
      .sort(function (a, b) { return a - b; });
    var channels = Array.prototype.slice.call(document.querySelectorAll('.chChk:checked'))
      .map(function (input) { return parseInt(input.value, 10); })
      .sort(function (a, b) { return a - b; });

    if (!bits.length || !channels.length) {
      return { ok: false, message: I.t('selectBitChannel') };
    }

    var data = V.getImageData().data;
    var w = V.getWidth();
    var h = V.getHeight();
    var bytes = [];
    var current = 0;
    var currentBits = 0;
    var maxBytes = Math.min(4096, Math.floor((w * h * channels.length * bits.length) / 8) + 1);

    function pushBit(bit) {
      if (bitOrder === 'msb') {
        current = (current << 1) | (bit & 1);
      } else {
        current = current | ((bit & 1) << currentBits);
      }

      currentBits++;
      if (currentBits === 8) {
        bytes.push(current);
        current = 0;
        currentBits = 0;
        return bytes.length >= maxBytes;
      }
      return false;
    }

    var stop = false;

    function pushPixelBits(pixelIndex) {
      var base = pixelIndex * 4;
      for (var c = 0; c < channels.length; c++) {
        var value = data[base + channels[c]];
        for (var b = 0; b < bits.length; b++) {
          if (pushBit((value >> bits[b]) & 1)) return true;
        }
      }
      return false;
    }

    if (extractOrder === 'row') {
      for (var y = 0; y < h && !stop; y++) {
        for (var x = 0; x < w && !stop; x++) {
          stop = pushPixelBits(y * w + x);
        }
      }
    } else if (extractOrder === 'col') {
      for (var col = 0; col < w && !stop; col++) {
        for (var row = 0; row < h && !stop; row++) {
          stop = pushPixelBits(row * w + col);
        }
      }
    } else {
      for (var ci = 0; ci < channels.length && !stop; ci++) {
        for (var bi = 0; bi < bits.length && !stop; bi++) {
          for (var py = 0; py < h && !stop; py++) {
            for (var px = 0; px < w && !stop; px++) {
              var base = (py * w + px) * 4;
              if (pushBit((data[base + channels[ci]] >> bits[bi]) & 1)) {
                stop = true;
              }
            }
          }
        }
      }
    }

    if (currentBits > 0 && bytes.length < maxBytes) {
      if (bitOrder === 'msb') current = current << (8 - currentBits);
      bytes.push(current);
    }

    var hex = bytes.map(function (byte) {
      return byte.toString(16).padStart(2, '0');
    }).join(' ');

    var ascii = '';
    for (var k = 0; k < bytes.length; k++) {
      ascii += (bytes[k] >= 32 && bytes[k] <= 126) ? String.fromCharCode(bytes[k]) : '.';
    }

    var metaText =
      I.t('bits') + ': [' + bits.join(',') + '] · ' +
      I.t('channels') + ': [' + channels.map(function (c) { return CHANNEL_LABELS[c]; }).join(',') + '] · ' +
      I.t('extractOrder') + ': ' + extractOrder + ' · ' +
      I.t('bitOrder') + ': ' + bitOrder + ' · ' +
      I.t('bytes') + ': ' + bytes.length + (maxBytes === 4096 ? ' (' + I.t('extractLimit') + ')' : '');

    metaEl.textContent = metaText;
    metaEl.hidden = false;
    hexEl.value = hex;
    asciiEl.value = ascii;
    document.getElementById('copyHexBtn').disabled = !hex;
    document.getElementById('copyAsciiBtn').disabled = !ascii;

    return { ok: true, bytes: bytes.length, meta: metaText, hex: hex, ascii: ascii };
  }

  global.StegExtract = {
    init: init,
    reset: buildCheckboxes,
    clear: clear,
    run: run
  };
})(window);
