(function (global) {
  'use strict';

  const I = global.StegI18n;
  const V = global.StegViewer;
  const byId = id => document.getElementById(id);
  const dialog = byId('layersDialog');
  const grid = byId('layersGrid');
  const download = byId('layersDownload');
  const cancel = byId('layersCancel');
  const progress = byId('layersProgress');
  const state = byId('layersStatus');
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const names = ['R', 'G', 'B', 'Alpha'];
  const colors = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255]];
  // Match StegViewer.render(): RGB uses the mean of the three bits, not a
  // coloured composite. Its four possible values fit in two bits per pixel.
  const grayPalette = [0, 0, 0, 85, 85, 85, 170, 170, 170, 255, 255, 255];
  function rgbIndex(data, i, bit) {
    return ((data[i] >> bit) & 1) + ((data[i + 1] >> bit) & 1) + ((data[i + 2] >> bit) & 1);
  }
  const maxRaster = 16 * 1024 * 1024;
  const maxArchive = 128 * 1024 * 1024;
  const tooBig = new Error('Archive limit');
  const stopped = new Error('Cancelled');
  let motion, getSourceName;
  let planes = [];
  let session = null;

  // Keep the original ImageData owned by the viewer, not a second canvas copy.
  // Never interpolate before splitting bits: averages change the low bits.
  function sample(image) {
    const scale = Math.min(1, 200 / image.width, 138 / image.height);
    const w = Math.max(1, Math.round(image.width * scale));
    const h = Math.max(1, Math.round(image.height * scale));
    const data = new Uint8Array(w * h * 4);
    for (let y = 0, p = 0; y < h; y++) {
      const row = Math.floor((y + .5) * image.height / h) * image.width;
      for (let x = 0; x < w; x++, p += 4) {
        const i = (row + Math.floor((x + .5) * image.width / w)) * 4;
        data[p] = image.data[i];
        data[p + 1] = image.data[i + 1];
        data[p + 2] = image.data[i + 2];
        data[p + 3] = image.data[i + 3];
      }
    }
    return { w, h, data };
  }

  function caption(button, mode) {
    button.title = mode.name;
    button.setAttribute('aria-label', mode.name + ' · ' + button.textContent);
  }

  function makeTile(image, mode, pixels) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'layer-tile';
    button.dataset.key = mode.key;
    const combined = mode.kind === 'rgbplane';
    button.dataset.channel = combined ? 'rgb' : mode.channel;
    const canvas = document.createElement('canvas');
    canvas.width = image.w;
    canvas.height = image.h;
    canvas.setAttribute('aria-hidden', 'true');
    const rgb = colors[mode.channel];
    const dst = pixels.data;
    const mask = 1 << mode.bit;
    for (let p = 0; p < dst.length; p += 4) {
      if (combined) {
        const value = 85 * rgbIndex(image.data, p, mode.bit);
        dst[p] = dst[p + 1] = dst[p + 2] = value;
      } else {
        const lit = image.data[p + mode.channel] & mask;
        dst[p] = lit ? rgb[0] : 0;
        dst[p + 1] = lit ? rgb[1] : 0;
        dst[p + 2] = lit ? rgb[2] : 0;
      }
      dst[p + 3] = 255;
    }
    canvas.getContext('2d').putImageData(pixels, 0, 0);
    const label = document.createElement('span');
    label.className = 'layer-label';
    label.textContent = (combined ? 'RGB' : 'RGBA'[mode.channel]) + ' · b' + mode.bit;
    button.append(canvas, label);
    caption(button, mode);
    return button;
  }

  function setModes(modes) {
    planes = modes.filter(mode => mode.kind === 'plane' || mode.kind === 'rgbplane');
    progress.max = planes.length;
    if (!session) return;
    Array.from(grid.children).forEach((button, i) => caption(button, planes[i]));
    update(session, session.status);
  }

  function update(s, status) {
    if (session !== s) return;
    s.status = status;
    const busy = Boolean(s.job);
    progress.hidden = cancel.hidden = !busy;
    progress.value = s.count;
    download.hidden = busy;
    download.disabled = !s.ready || s.limited || busy;
    grid.inert = busy;
    state.textContent = I.t(status, {
      size: s.source.width + ' × ' + s.source.height,
      count: s.count, total: planes.length
    });
  }

  function close() {
    motion.close();
  }

  async function show() {
    const source = V.getImageData();
    if (!source || dialog.open || !source.width || !source.height) return;
    const s = session = {
      source, count: 0, ready: false, job: null,
      limited: rowBytes(source, 2) * source.height > maxRaster
    };
    update(s, 'layersPreparing');
    motion.show();
    await frame();
    if (session !== s || !dialog.open) return;
    try {
      const image = sample(source);
      const pixels = new ImageData(image.w, image.h);
      const fragment = document.createDocumentFragment();
      planes.forEach(mode => fragment.append(makeTile(image, mode, pixels)));
      grid.replaceChildren(fragment);
      grid.scrollTop = 0;
      s.ready = true;
      update(s, s.limited ? 'layersTooBig' : 'layersReady');
    } catch (error) {
      update(s, 'layersPreviewError');
    }
  }

  // PNG and ZIP both use the same IEEE CRC-32 (different byte order).
  const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
    return c;
  });
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  // Fallback for older offline browsers without CompressionStream. DEFLATE
  // stored blocks hold up to 65535 bytes, then zlib ends with Adler-32.
  function storedZlib(raw) {
    const out = new Uint8Array(6 + raw.length + 5 * Math.ceil(raw.length / 65535));
    const view = new DataView(out.buffer);
    out.set([0x78, 0x01]);
    let offset = 2, a = 1, b = 0;
    for (let i = 0; i < raw.length; ) {
      const len = Math.min(65535, raw.length - i);
      out[offset] = i + len === raw.length ? 1 : 0;
      view.setUint16(offset + 1, len, true);
      view.setUint16(offset + 3, 65535 - len, true);
      out.set(raw.subarray(i, i + len), offset + 5);
      offset += len + 5;
      for (const end = i + len; i < end; i++) {
        a = (a + raw[i]) % 65521;
        b = (b + a) % 65521;
      }
    }
    view.setUint32(offset, (b << 16) | a);
    return out;
  }

  async function compress(raw) {
    if (typeof CompressionStream === 'undefined') return storedZlib(raw);
    const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  function rowBytes(source, depth) {
    return 1 + Math.ceil(source.width * depth / 8); // per-row filter byte, then packed pixels
  }

  // Indexed PNG-1/PNG-2 keeps full resolution without allocating a separate
  // full-size RGBA bitmap for each plane. Each row pads with zero bits.
  async function encodePlane(source, mode, check) {
    const combined = mode.kind === 'rgbplane';
    const depth = combined ? 2 : 1;
    const palette = combined ? grayPalette : [0, 0, 0, ...colors[mode.channel]];
    const stride = rowBytes(source, depth);
    const raster = new Uint8Array(stride * source.height);
    const mask = 1 << mode.bit;
    const data = source.data;
    let last = performance.now();
    for (let y = 0, i = combined ? 0 : mode.channel; y < source.height; y++) {
      const row = y * stride + 1;
      if (combined) {
        for (let x = 0; x < source.width; x++, i += 4) {
          raster[row + (x >>> 2)] |= rgbIndex(data, i, mode.bit) << (6 - 2 * (x & 3));
        }
      } else {
        for (let x = 0; x < source.width; x++, i += 4) {
          if (data[i] & mask) raster[row + (x >>> 3)] |= 128 >>> (x & 7);
        }
      }
      if ((y & 31) === 31 && performance.now() - last > 12) {
        await frame();
        check();
        last = performance.now();
      }
    }
    const packed = await compress(raster);
    check();
    const ihdr = new Uint8Array(13);
    const header = new DataView(ihdr.buffer);
    header.setUint32(0, source.width);
    header.setUint32(4, source.height);
    ihdr[8] = depth; // bit depth
    ihdr[9] = 3; // indexed colour
    const png = new Uint8Array(8 + 4 * 12 + 13 + palette.length + packed.length);
    const view = new DataView(png.buffer);
    png.set([137, 80, 78, 71, 13, 10, 26, 10]);
    let pos = 8;
    function chunk(tag, payload) {
      view.setUint32(pos, payload.length);
      for (let k = 0; k < 4; k++) png[pos + 4 + k] = tag.charCodeAt(k);
      png.set(payload, pos + 8);
      const end = pos + 8 + payload.length;
      view.setUint32(end, crc32(png.subarray(pos + 4, end)));
      pos = end + 4;
    }
    chunk('IHDR', ihdr);
    chunk('PLTE', palette);
    chunk('IDAT', packed);
    chunk('IEND', []);
    return png;
  }

  // ZIP32 STORE: PNG is already compressed. Keep each complete entry as a
  // Blob so the final archive can reference its parts without a giant copy.
  function archive(now) {
    const parts = [], directory = [];
    let offset = 0, dirSize = 0;
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    function add(filename, bytes) {
      const name = new TextEncoder().encode(filename);
      const local = new Uint8Array(30 + name.length);
      const central = new Uint8Array(46 + name.length);
      if (offset + local.length + bytes.length + dirSize + central.length + 22 > maxArchive) throw tooBig;
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(10, time, true);
      lv.setUint16(12, date, true);
      lv.setUint32(14, crc32(bytes), true);
      lv.setUint32(18, bytes.length, true);
      lv.setUint32(22, bytes.length, true);
      lv.setUint16(26, name.length, true);
      local.set(name, 30);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      central.set(local.subarray(4, 30), 6);
      cv.setUint32(42, offset, true);
      central.set(name, 46);
      parts.push(new Blob([local, bytes]));
      directory.push(central);
      offset += local.length + bytes.length;
      dirSize += central.length;
    }
    function finish() {
      const tail = new DataView(new ArrayBuffer(22));
      tail.setUint32(0, 0x06054b50, true);
      tail.setUint16(8, directory.length, true);
      tail.setUint16(10, directory.length, true);
      tail.setUint32(12, dirSize, true);
      tail.setUint32(16, offset, true);
      return new Blob([...parts, ...directory, tail], { type: 'application/zip' });
    }
    return { add, finish };
  }

  // The download name is portable across filesystems. Only the last suffix
  // is an extension; dots inside the stem, spaces and Unicode are retained.
  function archiveName(sourceName, now) {
    const name = String(sourceName || '').normalize('NFC').trim();
    const dot = name.lastIndexOf('.');
    const clean = (dot > 0 ? name.slice(0, dot) : name)
      .replace(/[<>:"/\\|?*\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g, '_')
      .replace(/^[.\s]+|[.\s]+$/g, '');
    const encoder = new TextEncoder();
    let stem = '', bytes = 0;
    for (const char of clean) {
      bytes += encoder.encode(char).length;
      if (bytes > 200) break;
      stem += char;
    }
    stem = stem.replace(/[.\s]+$/g, '') || 'untitled';
    if (/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(stem)) stem = '_' + stem;
    const two = n => String(n).padStart(2, '0');
    const date = [now.getFullYear(), two(now.getMonth() + 1), two(now.getDate())].join('-');
    const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map(two).join('-');
    return stem + '-layers-' + date + '_' + time + '.zip';
  }

  function save(blob, filename) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = URL.createObjectURL(blob);
    link.hidden = true;
    dialog.append(link);
    try { link.click(); }
    finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 15000);
    }
  }

  async function exportAll() {
    const s = session;
    if (!s || !s.ready || s.job || s.limited || !dialog.open) return;
    const started = new Date();
    const filename = archiveName(getSourceName(), started);
    const job = s.job = {};
    const check = () => {
      if (session !== s || s.job !== job || !dialog.open) throw stopped;
    };
    s.count = 0;
    update(s, 'layersPacking');
    cancel.focus({ preventScroll: true });
    let outcome = 'layersSent';
    try {
      const zip = archive(started);
      for (const mode of planes) {
        await frame();
        check();
        const png = await encodePlane(s.source, mode, check);
        check();
        const prefix = mode.kind === 'rgbplane' ? 'RGB' : names[mode.channel];
        zip.add(prefix + '-b' + mode.bit + '.png', png);
        s.count++;
        update(s, 'layersPacking');
      }
      await frame();
      check();
      save(zip.finish(), filename);
    } catch (error) {
      if (error === stopped) return;
      if (error === tooBig) s.limited = true;
      outcome = s.limited ? 'layersTooBig' : 'layersError';
    } finally {
      if (session === s && s.job === job) {
        const focused = document.activeElement === cancel;
        s.job = null;
        update(s, outcome);
        if (focused) (s.limited ? byId('layersClose') : download).focus({ preventScroll: true });
      }
    }
  }

  function init(selectMode, sourceName, createDialogMotion) {
    getSourceName = sourceName;
    motion = createDialogMotion(dialog, byId('layersBtn'),
      () => { session = null; },           // invalidate any export immediately
      () => { grid.replaceChildren(); });  // retain thumbnails during the fade
    byId('layersBtn').addEventListener('click', show);
    byId('layersClose').addEventListener('click', close);
    dialog.addEventListener('close', () => {
      if (!dialog.open) { session = null; grid.replaceChildren(); }
    });
    grid.addEventListener('click', event => {
      const tile = event.target.closest('.layer-tile');
      if (!tile || !session || session.job) return;
      close();
      selectMode(tile.dataset.key);
    });
    cancel.addEventListener('click', () => {
      if (!session || !session.job) return;
      session.job = null;
      update(session, 'layersStopped');
      download.focus({ preventScroll: true });
    });
    download.addEventListener('click', exportAll);
  }

  global.StegLayers = { init, close, setModes };
})(window);
