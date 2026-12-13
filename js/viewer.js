(function (global) {
  'use strict';

  var canvas = null;
  var ctx = null;
  var inputCanvas = null;
  var inputCtx = null;
  var imageData = null;
  var scratch = null;
  var width = 0;
  var height = 0;
  var zoom = 1;
  var randomMaps = [];
  var loadVersion = 0;

  function makeRandomMaps() {
    randomMaps = [];
    for (var m = 0; m < 3; m++) {
      var map = new Uint8Array(256 * 3);
      var seed = (m + 1) * 1234567 + 98765;
      var rnd = function () {
        seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
        return seed & 0xFF;
      };

      for (var i = 0; i < 256; i++) {
        map[i * 3] = rnd();
        map[i * 3 + 1] = rnd();
        map[i * 3 + 2] = rnd();
      }

      map[0] = 0;
      map[1] = 0;
      map[2] = 0;
      map[255 * 3] = 255;
      map[255 * 3 + 1] = 255;
      map[255 * 3 + 2] = 255;
      randomMaps.push(map);
    }
  }

  function init() {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    inputCanvas = document.getElementById('inputCanvas');
    inputCtx = inputCanvas.getContext('2d');
    makeRandomMaps();
  }

  function hasImage() {
    return Boolean(imageData);
  }

  function getImageData() {
    return imageData;
  }

  function getWidth() {
    return width;
  }

  function getHeight() {
    return height;
  }

  function getZoom() {
    return zoom;
  }

  function loadFromFile(file, callbacks) {
    var version = ++loadVersion;
    var url = URL.createObjectURL(file);
    var img = new Image();

    img.onload = function () {
      if (version !== loadVersion) { URL.revokeObjectURL(url); return; }
      width = img.naturalWidth;
      height = img.naturalHeight;
      canvas.width = width;
      canvas.height = height;
      inputCanvas.width = width;
      inputCanvas.height = height;
      canvas.style.maxWidth = 'none';
      canvas.style.maxHeight = 'none';
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0);
      inputCtx.clearRect(0, 0, width, height);
      inputCtx.drawImage(img, 0, 0);
      imageData = ctx.getImageData(0, 0, width, height);
      scratch = ctx.createImageData(width, height);
      zoom = 1;
      URL.revokeObjectURL(url);

      if (callbacks && callbacks.onload) callbacks.onload();
    };

    img.onerror = function () {
      URL.revokeObjectURL(url);
      if (callbacks && callbacks.onerror) callbacks.onerror();
    };

    img.src = url;
  }

  function render(mode) {
    if (!imageData || !mode) return false;

    var src = imageData.data;
    var dst = scratch.data;
    var n = src.length;

    for (var i = 0; i < n; i += 4) {
      var r = src[i];
      var g = src[i + 1];
      var b = src[i + 2];
      var a = src[i + 3];
      var R = r;
      var G = g;
      var B = b;
      var A = a;

      if (mode.kind === 'invert') {
        R = 255 - r;
        G = 255 - g;
        B = 255 - b;
      } else if (mode.kind === 'gray') {
        var gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        R = gray;
        G = gray;
        B = gray;
        A = 255;
      } else if (mode.kind === 'channel') {
        var channelValue = [r, g, b, a][mode.channel];
        if (mode.channel === 0) {
          R = channelValue; G = 0; B = 0;
        } else if (mode.channel === 1) {
          R = 0; G = channelValue; B = 0;
        } else if (mode.channel === 2) {
          R = 0; G = 0; B = channelValue;
        } else {
          R = channelValue; G = channelValue; B = channelValue;
        }
        A = 255;
      } else if (mode.kind === 'plane') {
        var planeValue = (([r, g, b, a][mode.channel] >> mode.bit) & 1) * 255;
        if (mode.channel === 0) {
          R = planeValue; G = 0; B = 0;
        } else if (mode.channel === 1) {
          R = 0; G = planeValue; B = 0;
        } else if (mode.channel === 2) {
          R = 0; G = 0; B = planeValue;
        } else {
          R = planeValue; G = planeValue; B = planeValue;
        }
        A = 255;
      } else if (mode.kind === 'rgbplane') {
        var br = (r >> mode.bit) & 1;
        var bg = (g >> mode.bit) & 1;
        var bb = (b >> mode.bit) & 1;
        var rgbValue = Math.round(((br + bg + bb) / 3) * 255);
        R = rgbValue;
        G = rgbValue;
        B = rgbValue;
        A = 255;
      } else if (mode.kind === 'random') {
        var index = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        var map = randomMaps[mode.map];
        R = map[index * 3];
        G = map[index * 3 + 1];
        B = map[index * 3 + 2];
        A = 255;
      } else if (mode.kind === 'xor2') {
        var values = [r, g, b, a];
        var xorValue = values[mode.a] ^ values[mode.b];
        R = xorValue;
        G = xorValue;
        B = xorValue;
        A = 255;
      } else if (mode.kind === 'xor3') {
        var xorRgb = r ^ g ^ b;
        R = xorRgb;
        G = xorRgb;
        B = xorRgb;
        A = 255;
      }

      dst[i] = R;
      dst[i + 1] = G;
      dst[i + 2] = B;
      dst[i + 3] = A;
    }

    ctx.putImageData(scratch, 0, 0);
    return true;
  }

  function setZoom(next) {
    if (!imageData) return zoom;
    zoom = Math.min(16, Math.max(0.05, next));
    canvas.style.width = Math.max(1, Math.round(width * zoom)) + 'px';
    canvas.style.height = Math.max(1, Math.round(height * zoom)) + 'px';
    return zoom;
  }

  function zoomBy(factor) {
    return setZoom(zoom * factor);
  }

  function resetZoom() {
    return setZoom(1);
  }

  function fit() {
    if (!imageData) return zoom;
    var stage = document.getElementById('viewer');
    return setZoom(Math.min(1, (stage.clientWidth - 28) / width, (stage.clientHeight - 28) / height));
  }

  function clear() {
    loadVersion++;
    imageData = null;
    scratch = null;
    width = 0;
    height = 0;
    zoom = 1;
    canvas.width = canvas.height = inputCanvas.width = inputCanvas.height = 0;
    canvas.style.width = canvas.style.height = '';
  }

  function savePng(modeName) {
    if (!imageData) return;
    var safe = String(modeName || 'mode')
      .replace(/[^a-zA-Z0-9\u0400-\u04FF._-]+/g, '_')
      .slice(0, 60);
    var link = document.createElement('a');
    link.download = 'stegsolve_' + safe + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  global.StegViewer = {
    init: init,
    loadFromFile: loadFromFile,
    render: render,
    setZoom: setZoom,
    zoomBy: zoomBy,
    resetZoom: resetZoom,
    fit: fit,
    clear: clear,
    getZoom: getZoom,
    savePng: savePng,
    hasImage: hasImage,
    getWidth: getWidth,
    getHeight: getHeight,
    getImageData: getImageData
  };
})(window);
