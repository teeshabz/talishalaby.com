/* tali shalaby — site behaviour. no framework, no build step. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = window.matchMedia('(max-width: 760px)');

  /* ---------- the click sound (same one as date my map) ---------- */
  var ac = null;
  function click() {
    try {
      if (!ac) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
      }
      if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(1800, t);
      o.frequency.exponentialRampToValueAtTime(600, t + 0.02);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + 0.035);
    } catch (e) { /* sound is a nice-to-have */ }
  }
  document.querySelectorAll('[data-click]').forEach(function (el) {
    el.addEventListener('pointerdown', click);
  });

  /* ---------- email me: open mail and copy the address ---------- */
  var mail = document.querySelector('.mailme');
  if (mail) {
    var tip = mail.querySelector('.mtip'), tipT = null;
    mail.addEventListener('click', function () {
      var addr = mail.getAttribute('data-email');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(function () {
          tip.textContent = 'copied ' + addr + ' ✓';
          tip.classList.add('on');
          clearTimeout(tipT);
          tipT = setTimeout(function () { tip.classList.remove('on'); }, 2200);
        }, function () {});
      }
    });
  }

  /* ---------- globe: spins once when the home page loads ---------- */
  var globe = document.querySelector('.globe[data-spin]');
  if (globe && !reduceMotion) {
    var sprite = new Image();
    sprite.onload = sprite.onerror = function () {
      setTimeout(function () {
        var N = 48, dur = 1900, t0 = null;
        function step(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          var f = p < 1 ? Math.floor(e * N) % N : 0;
          globe.style.backgroundPosition = '-' + (f * globe.offsetWidth) + 'px 0';
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }, 150);
    };
    sprite.src = '/assets/img/globe-sprite.png';
  }

  /* ---------- home photo window ---------- */
  var pw = document.querySelector('[data-photos]');
  if (pw) {
    var photos = JSON.parse(pw.getAttribute('data-photos'));
    var pi = 0, img = pw.querySelector('.pimg'), name = pw.querySelector('.pfile');
    photos.forEach(function (p) { var i = new Image(); i.src = p.src; });
    function showPhoto(d) {
      click();
      pi = (pi + d + photos.length) % photos.length;
      img.src = photos[pi].src; img.alt = photos[pi].alt; name.textContent = photos[pi].file;
    }
    pw.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { showPhoto(+b.getAttribute('data-dir')); });
    });
  }

  /* ---------- screenshot / photo carousels inside entries ---------- */
  document.querySelectorAll('.carousel').forEach(function (c) {
    var slides = c.querySelectorAll('.slide'), label = c.querySelector('.clabel'), i = 0;
    c.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        slides[i].classList.remove('on');
        i = (i + (+b.getAttribute('data-dir')) + slides.length) % slides.length;
        slides[i].classList.add('on');
        if (label) label.textContent = slides[i].getAttribute('data-label');
      });
    });
  });

  /* ---------- the window on work / fun / writing ----------
     desktop: list on the left, entry on the right, first entry open by default.
     phone: the list first; tap an entry to open it, "◂ back" (or the browser back button) returns. */
  var win = document.querySelector('.window[data-entries]');
  if (win) {
    var rows = win.querySelectorAll('.row[data-id]');
    var entries = win.querySelectorAll('.entry');
    var bar = win.querySelector('.wbar span');
    var panel = win.querySelector('.wpanel');
    var first = entries[0].getAttribute('data-id');

    function idFromHash() {
      var h = decodeURIComponent(location.hash.replace('#', ''));
      return win.querySelector('.entry[data-id="' + h + '"]') ? h : null;
    }

    function render() {
      var id = idFromHash();
      var single = win.classList.contains('single');
      if (!id && (!phone.matches || single)) id = first;
      win.setAttribute('data-view', id ? 'entry' : 'list');
      rows.forEach(function (r) {
        var on = r.getAttribute('data-id') === id;
        r.classList.toggle('sel', on);
        r.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      entries.forEach(function (e) {
        var on = e.getAttribute('data-id') === id;
        if (on && e.hidden) {
          e.hidden = false;
          e.classList.remove('sheet-in'); void e.offsetWidth; e.classList.add('sheet-in');
        } else if (!on) {
          e.hidden = true;
        }
      });
      var cur = id && win.querySelector('.entry[data-id="' + id + '"]');
      bar.textContent = cur ? cur.getAttribute('data-file') : rows.length + ' files';
      panel.scrollTop = 0;
    }

    rows.forEach(function (r) {
      r.addEventListener('click', function () {
        click();
        var id = r.getAttribute('data-id');
        if (phone.matches) {
          history.pushState({ entry: id }, '', '#' + id);
          render();
          var top = win.getBoundingClientRect().top + window.scrollY - 12;
          if (window.scrollY > top) window.scrollTo(0, top);
        } else {
          history.replaceState(null, '', '#' + id);
          render();
        }
      });
    });

    var backBtn = win.querySelector('.back');
    if (backBtn) backBtn.addEventListener('click', function () {
      click();
      if (history.state && history.state.entry) {
        history.back();
      } else {
        history.replaceState(null, '', location.pathname);
        render();
      }
    });

    window.addEventListener('popstate', render);
    window.addEventListener('hashchange', render);
    if (phone.addEventListener) phone.addEventListener('change', render);
    render();
  }
})();
