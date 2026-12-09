(function () {
  'use strict';

  var STORAGE_KEY = 'wb_rk_theme';
  var VALID = { mint: true, cyan: true, yellow: true, pink: true };

  function getSavedTheme() {
    try {
      var v = window.localStorage.getItem(STORAGE_KEY);
      if (v && VALID[v]) return v;
    } catch (e) {}
    return 'mint';
  }

  function applyTheme(theme) {
    if (!VALID[theme]) theme = 'mint';
    document.documentElement.setAttribute('data-rk-theme', theme);
    if (document.body) {
      document.body.setAttribute('data-rk-theme', theme);
    }
    var buttons = document.querySelectorAll('[data-rk-swatch]');
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i].getAttribute('data-rk-swatch') === theme;
      buttons[i].classList.toggle('is-active', active);
      buttons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
  }

  function copyToClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (onDone) onDone();
  }

  function initSwatches() {
    applyTheme(getSavedTheme());
    var buttons = document.querySelectorAll('[data-rk-swatch]');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var nextTheme = btn.getAttribute('data-rk-swatch');
          if (!VALID[nextTheme]) return;
          saveTheme(nextTheme);
          applyTheme(nextTheme);
        });
      })(buttons[i]);
    }
  }

  function initReadProgress() {
    var content = document.getElementById('post-content');
    if (!content) return;

    var bar = document.createElement('div');
    bar.id = 'rk-read-progress';
    bar.className = 'rk-read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    function update() {
      var doc = document.documentElement;
      var scrollTop = window.pageYOffset || doc.scrollTop || document.body.scrollTop || 0;
      var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      var pct = Math.max(0, Math.min(100, (scrollTop / maxScroll) * 100));
      bar.style.width = pct.toFixed(2) + '%';
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  function initCodeCopy() {
    var blocks = document.querySelectorAll('.post-content figure.highlight, .post-content > pre');
    for (var i = 0; i < blocks.length; i++) {
      (function (block) {
        if (block.querySelector('.rk-code-copy')) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rk-code-copy';
        btn.textContent = 'COPY';
        btn.setAttribute('aria-label', '复制代码');
        btn.addEventListener('click', function () {
          var codeEl = block.querySelector('.code pre') || block.querySelector('code') || block;
          var text = codeEl.innerText || codeEl.textContent || '';
          copyToClipboard(text.replace(/\n$/, ''), function () {
            btn.textContent = 'COPIED ✓';
            btn.classList.add('is-copied');
            setTimeout(function () {
              btn.textContent = 'COPY';
              btn.classList.remove('is-copied');
            }, 1800);
          });
        });
        block.appendChild(btn);
      })(blocks[i]);
    }
  }

  function initShareCopyLink() {
    var links = document.querySelectorAll('.rk-copy-link-btn');
    for (var i = 0; i < links.length; i++) {
      (function (el) {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          var targetUrl = el.getAttribute('data-url') || window.location.href;
          var origTitle = el.getAttribute('data-title') || '复制链接';
          copyToClipboard(targetUrl, function () {
            el.setAttribute('data-title', '已复制 ✓');
            el.classList.add('is-copied');
            setTimeout(function () {
              el.setAttribute('data-title', origTitle);
              el.classList.remove('is-copied');
            }, 1800);
          });
        });
      })(links[i]);
    }
  }

  function init() {
    initSwatches();
    initReadProgress();
    initCodeCopy();
    initShareCopyLink();
  }

  if (document.readyState !== 'loading') {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }
})();
