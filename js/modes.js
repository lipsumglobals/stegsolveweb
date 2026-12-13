(function (global) {
  'use strict';

  var CHANNEL_KEYS = ['plane_red', 'plane_green', 'plane_blue', 'plane_alpha'];

  function build() {
    var t = global.StegI18n.t;
    var modes = [];

    modes.push({ key: 'normal', cat: 'basic', kind: 'normal', name: t('mode_normal') });
    modes.push({ key: 'invert', cat: 'basic', kind: 'invert', name: t('mode_invert') });
    modes.push({ key: 'gray', cat: 'basic', kind: 'gray', name: t('mode_gray') });

    modes.push({ key: 'ch0', cat: 'channels', kind: 'channel', channel: 0, name: t('mode_red') });
    modes.push({ key: 'ch1', cat: 'channels', kind: 'channel', channel: 1, name: t('mode_green') });
    modes.push({ key: 'ch2', cat: 'channels', kind: 'channel', channel: 2, name: t('mode_blue') });
    modes.push({ key: 'ch3', cat: 'channels', kind: 'channel', channel: 3, name: t('mode_alpha') });

    for (var ch = 0; ch < 4; ch++) {
      for (var bit = 0; bit < 8; bit++) {
        modes.push({
          key: 'p-' + ch + '-' + bit,
          cat: 'bitplanes',
          kind: 'plane',
          channel: ch,
          bit: bit,
          name: t('mode_plane', { ch: t(CHANNEL_KEYS[ch]), bit: bit })
        });
      }
    }

    for (var rgbBit = 0; rgbBit < 8; rgbBit++) {
      modes.push({
        key: 'rgb-' + rgbBit,
        cat: 'bitplanes',
        kind: 'rgbplane',
        bit: rgbBit,
        name: t('mode_rgbplane', { bit: rgbBit })
      });
    }

    modes.push({ key: 'xor_rg', cat: 'bitwise', kind: 'xor2', a: 0, b: 1, name: t('mode_xor_rg') });
    modes.push({ key: 'xor_rb', cat: 'bitwise', kind: 'xor2', a: 0, b: 2, name: t('mode_xor_rb') });
    modes.push({ key: 'xor_gb', cat: 'bitwise', kind: 'xor2', a: 1, b: 2, name: t('mode_xor_gb') });
    modes.push({ key: 'xor_rgb', cat: 'bitwise', kind: 'xor3', name: t('mode_xor_rgb') });

    modes.push({ key: 'rnd1', cat: 'maps', kind: 'random', map: 0, name: t('mode_random', { n: 1 }) });
    modes.push({ key: 'rnd2', cat: 'maps', kind: 'random', map: 1, name: t('mode_random', { n: 2 }) });
    modes.push({ key: 'rnd3', cat: 'maps', kind: 'random', map: 2, name: t('mode_random', { n: 3 }) });

    return modes;
  }

  global.StegModes = { build: build };
})(window);
