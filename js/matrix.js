(function () {
  'use strict';

  var canvas = document.getElementById('topbarMatrix');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var cell = 6;
  var cols = 0;
  var rows = 0;
  var cells = [];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timer = null;

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    var w = Math.max(1, Math.floor(rect.width / cell));
    var h = Math.max(1, Math.floor(rect.height / cell));
    if (w === cols && h === rows) return;
    cols = w;
    rows = h;
    canvas.width = w;
    canvas.height = h;
    cells = new Array(w * h);
    for (var i = 0; i < cells.length; i++) {
      cells[i] = Math.random() < 0.16 ? Math.random() : 0;
    }
    draw();
  }

  function draw() {
    var dark = document.documentElement.dataset.theme === 'dark';
    ctx.clearRect(0, 0, cols, rows);
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        var v = cells[y * cols + x];
        if (v <= 0.02) continue;
        if (v > 0.92) {
          ctx.fillStyle = dark
            ? 'rgba(91, 157, 255, ' + ((v - 0.85) * 2.2).toFixed(2) + ')'
            : 'rgba(37, 99, 235, ' + ((v - 0.85) * 1.6).toFixed(2) + ')';
        } else {
          ctx.fillStyle = dark
            ? 'rgba(255, 255, 255, ' + (v * 0.06).toFixed(3) + ')'
            : 'rgba(17, 24, 39, ' + (v * 0.045).toFixed(3) + ')';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  function step() {
    for (var i = 0; i < cells.length; i++) {
      if (Math.random() < 0.03) {
        cells[i] = Math.random() < 0.22 ? Math.random() : 0;
      }
    }
    draw();
  }

  resize();
  window.addEventListener('resize', resize);
  if (!reduced) {
    timer = window.setInterval(step, 420);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && timer) {
        clearInterval(timer);
        timer = null;
      } else if (!document.hidden && !timer) {
        timer = window.setInterval(step, 420);
      }
    });
  }
})();
