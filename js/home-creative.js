(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  ready(function () {
    var root = document.getElementById('wb-geek-home');
    if (!root) return;

    document.body.classList.add('wb-home-active');

    /* 1. Nickname Terminal Scramble / Decode Cycler */
    var aliases = ['wistbean', '小帅b', '彬哥', 'bean哥'];
    var aliasBtn = document.getElementById('rk-alias-btn');
    var aliasText = document.getElementById('rk-alias-value');
    var aliasIdx = 0;
    var scrambleTimer = null;
    var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-/';

    function scrambleTo(target) {
      if (!aliasText) return;
      if (scrambleTimer) clearInterval(scrambleTimer);
      var frame = 0;
      var totalFrames = 10;
      scrambleTimer = setInterval(function () {
        frame += 1;
        if (frame >= totalFrames) {
          clearInterval(scrambleTimer);
          aliasText.textContent = target;
          return;
        }
        var out = '';
        var keepLen = Math.floor((frame / totalFrames) * target.length);
        for (var i = 0; i < target.length; i++) {
          if (i < keepLen) {
            out += target.charAt(i);
          } else {
            out += glyphs.charAt(Math.floor(Math.random() * glyphs.length));
          }
        }
        aliasText.textContent = out;
      }, 36);
    }

    if (aliasBtn) {
      aliasBtn.addEventListener('click', function () {
        aliasIdx = (aliasIdx + 1) % aliases.length;
        scrambleTo(aliases[aliasIdx]);
      });
    }

    /* 3. Dual-Mode Terminal Switcher + Activity Log Injector */
    var modeData = {
      work: {
        title: 'WORK_FOCUS // 专注模式已锁定',
        desc: '工作或者专注的时候，关闭了大部分通知，手机静音加震动。如果不分轻重缓急硬要打断我，是真的容易发飙。',
        prompt: 'wistbean@focus:~$',
        actions: [
          { label: '关闭大部分通知', log: '[SYS] notifications -> MUTED (whitelist: critical only)' },
          { label: '手机静音+震动', log: '[DEV] audio_profile -> SILENT + VIBRATE_MIN' },
          { label: '切入写代码/写文章心流', log: '[FLOW] state="无她，无欲，无求" | BGM_RECOMMENDED=true' }
        ]
      },
      off: {
        title: 'OFF_DUTY // 下班松弛模式',
        desc: '不工作的时候性格老好了：酒吧、唱K、按摩、烧烤都行，能一起开心折腾就完事。',
        prompt: 'wistbean@chill:~$',
        actions: [
          { label: '酒吧', log: '[CHILL] venue="酒吧" -> status: READY_TO_ROLL' },
          { label: '唱K', log: '[CHILL] venue="唱K" -> mic_check: OK' },
          { label: '按摩', log: '[CHILL] venue="按摩" -> spine_recovery: +100%' },
          { label: '烧烤', log: '[CHILL] venue="烧烤" -> skewers_ordered: true' }
        ]
      }
    };

    var modeTabs = document.querySelectorAll('[data-rk-mode]');
    var modeTitle = document.getElementById('rk-mode-title');
    var modeDesc = document.getElementById('rk-mode-desc');
    var modeActionsEl = document.getElementById('rk-mode-actions');
    var termLogEl = document.getElementById('rk-console-log');
    var termPromptTitle = document.getElementById('rk-term-prompt-title');

    function nowStamp() {
      var d = new Date();
      var hh = String(d.getHours()).padStart(2, '0');
      var mm = String(d.getMinutes()).padStart(2, '0');
      var ss = String(d.getSeconds()).padStart(2, '0');
      return hh + ':' + mm + ':' + ss;
    }

    function appendLog(tag, message) {
      if (!termLogEl) return;
      var line = document.createElement('div');
      line.className = 'rk-log-line';
      var tsSpan = document.createElement('span');
      tsSpan.className = 'rk-log-ts';
      tsSpan.textContent = '[' + nowStamp() + ']';
      var tagSpan = document.createElement('span');
      tagSpan.className = 'rk-log-tag';
      tagSpan.textContent = tag;
      var textNode = document.createTextNode(message);
      line.appendChild(tsSpan);
      line.appendChild(tagSpan);
      line.appendChild(textNode);
      termLogEl.appendChild(line);
      termLogEl.scrollTop = termLogEl.scrollHeight;
    }

    function renderMode(modeKey) {
      var cfg = modeData[modeKey];
      if (!cfg) return;

      modeTabs.forEach(function (tab) {
        var active = tab.getAttribute('data-rk-mode') === modeKey;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (modeTitle) modeTitle.textContent = cfg.title;
      if (modeDesc) modeDesc.textContent = cfg.desc;
      if (termPromptTitle) termPromptTitle.textContent = cfg.prompt + ' mode=' + modeKey;

      if (modeActionsEl) {
        modeActionsEl.innerHTML = '';
        cfg.actions.forEach(function (act) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'rk-mode-action-btn';
          btn.textContent = act.label;
          btn.addEventListener('click', function () {
            appendLog('EXEC', act.log);
          });
          modeActionsEl.appendChild(btn);
        });
      }

      appendLog('SWITCH', 'mode -> ' + modeKey.toUpperCase());
    }

    modeTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        renderMode(tab.getAttribute('data-rk-mode'));
      });
    });

    if (modeTabs.length) {
      renderMode('work');
    }

    /* 4. Copy Helpers (Hero gzh quick copy & Connect #rk-copy-gzh) */
    function copyText(value, onDone) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(onDone, function () {
          fallbackCopy(value, onDone);
        });
      } else {
        fallbackCopy(value, onDone);
      }
    }

    function fallbackCopy(value, onDone) {
      var ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      onDone();
    }

    var heroCmdBtn = document.getElementById('rk-hero-copy-btn');
    var heroCmdState = document.getElementById('rk-hero-copy-state');
    if (heroCmdBtn && heroCmdState) {
      heroCmdBtn.addEventListener('click', function () {
        copyText('帅彬老仙', function () {
          heroCmdState.textContent = 'COPIED';
          setTimeout(function () {
            heroCmdState.textContent = 'COPY';
          }, 1800);
        });
      });
    }

    var connectGzhBtn = document.getElementById('rk-copy-gzh');
    var connectGzhBadge = document.getElementById('rk-copy-gzh-badge');
    if (connectGzhBtn && connectGzhBadge) {
      connectGzhBtn.addEventListener('click', function () {
        copyText('帅彬老仙', function () {
          connectGzhBadge.textContent = 'COPIED ✓';
          appendLog('CLIPBOARD', 'copied WeChat Official Account: 帅彬老仙');
          setTimeout(function () {
            connectGzhBadge.textContent = 'COPY: 帅彬老仙';
          }, 2000);
        });
      });
    }

    /* 5. Minimal Ambient Synth BGM Toggle (Zero external audio files) */
    var bgmBtn = document.getElementById('rk-bgm-btn');
    var audioCtx = null;
    var bgmInterval = null;
    var bgmPlaying = false;
    var scaleNotes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
    var noteStep = 0;

    function playAmbientNote() {
      if (!audioCtx) return;
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(scaleNotes[noteStep % scaleNotes.length], now);
      noteStep += 1;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    }

    if (bgmBtn) {
      bgmBtn.addEventListener('click', function () {
        var AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCtor) return;

        if (!bgmPlaying) {
          if (!audioCtx) audioCtx = new AudioContextCtor();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          playAmbientNote();
          bgmInterval = setInterval(playAmbientNote, 900);
          bgmPlaying = true;
          bgmBtn.classList.add('is-playing');
          bgmBtn.textContent = 'BGM: ON';
          appendLog('AUDIO', 'ambient BGM flow enabled');
        } else {
          clearInterval(bgmInterval);
          bgmPlaying = false;
          bgmBtn.classList.remove('is-playing');
          bgmBtn.textContent = 'BGM: OFF';
          appendLog('AUDIO', 'ambient BGM paused');
        }
      });
    }

    /* 6. Smooth In-Page Anchor Scroll */
    var anchors = root.querySelectorAll('a[href^="#rk-"]');
    anchors.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  });
})();
