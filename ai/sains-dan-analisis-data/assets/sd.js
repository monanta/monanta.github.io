/* Sains dan Analisis Data — skrip bersama
   Kuis, flashcard, checklist tersimpan, dan pelacak progres modul. */
(function () {
  'use strict';

  var NS = 'sd-uas:';
  function get(k, d) {
    try { var v = localStorage.getItem(NS + k); return v === null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function set(k, v) {
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* mode privat */ }
  }

  /* ---------- Diagram lebar: bungkus agar bisa digeser di layar kecil ---------- */
  function initFigs() {
    document.querySelectorAll('figure.fig > svg').forEach(function (svg) {
      var w = document.createElement('div');
      w.className = 'figscroll';
      svg.parentNode.insertBefore(w, svg);
      w.appendChild(svg);
    });
  }

  /* ---------- 1. Flashcard ---------- */
  function initFlips() {
    document.querySelectorAll('.flip').forEach(function (el) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      function toggle() { el.classList.toggle('on'); }
      el.addEventListener('click', toggle);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  /* ---------- 2. Checklist tersimpan ---------- */
  function initChecks() {
    document.querySelectorAll('.checks input[type=checkbox]').forEach(function (box) {
      var id = box.id;
      if (!id) return;
      if (get('chk:' + id, false)) { box.checked = true; }
      var li = box.closest('li');
      if (li) li.classList.toggle('done', box.checked);
      box.addEventListener('change', function () {
        set('chk:' + id, box.checked);
        if (li) li.classList.toggle('done', box.checked);
      });
    });
  }

  /* ---------- 3. Chip filter ---------- */
  function initChips() {
    document.querySelectorAll('[data-chipset]').forEach(function (bar) {
      var target = document.querySelector(bar.getAttribute('data-chipset'));
      if (!target) return;
      bar.querySelectorAll('.chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          bar.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
          chip.classList.add('on');
          var f = chip.getAttribute('data-filter');
          target.querySelectorAll('[data-tag]').forEach(function (item) {
            var show = (f === 'all') || item.getAttribute('data-tag').split(' ').indexOf(f) > -1;
            item.style.display = show ? '' : 'none';
          });
        });
      });
    });
  }

  /* ---------- 4. Mesin kuis ---------- */
  /* Pemakaian: SD.quiz('#id-wadah', [{q, opts:[], a:index, e:'pembahasan'}], {judul}) */
  function quiz(sel, items, opts) {
    var root = document.querySelector(sel);
    if (!root) return;
    opts = opts || {};
    var order = items.map(function (_, i) { return i; });
    var i = 0, score = 0, answered = false, done = false;

    root.classList.add('quiz');
    root.innerHTML =
      '<div class="qhead"><strong>' + (opts.judul || 'Latihan') + '</strong>' +
      '<span class="cnt"></span></div>' +
      '<div class="qbody"></div>' +
      '<div class="qfoot"><div class="bar"><i style="width:0"></i></div>' +
      '<button class="btn" data-next>Lanjut</button></div>';

    var head = root.querySelector('.cnt');
    var body = root.querySelector('.qbody');
    var bar  = root.querySelector('.bar i');
    var next = root.querySelector('[data-next]');

    function render() {
      answered = false; done = false;
      var it = items[order[i]];
      head.textContent = (i + 1) + ' / ' + items.length + '  ·  benar ' + score;
      bar.style.width = (i / items.length * 100) + '%';
      next.disabled = true;
      next.textContent = (i === items.length - 1) ? 'Lihat hasil' : 'Lanjut';

      var html = '<div class="qtext">' + it.q + '</div>';
      it.opts.forEach(function (o, k) {
        html += '<button class="opt" data-k="' + k + '"><span class="k">' +
                'ABCDE'[k] + '</span><span>' + o + '</span></button>';
      });
      body.innerHTML = html;

      body.querySelectorAll('.opt').forEach(function (b) {
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var k = +b.getAttribute('data-k');
          if (k === it.a) { score++; b.classList.add('right'); }
          else {
            b.classList.add('wrong');
            body.querySelector('.opt[data-k="' + it.a + '"]').classList.add('right');
          }
          body.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
          var e = document.createElement('div');
          e.className = 'expl';
          e.innerHTML = '<b>' + (k === it.a ? 'Tepat.' : 'Belum tepat.') + '</b>' + it.e;
          body.appendChild(e);
          head.textContent = (i + 1) + ' / ' + items.length + '  ·  benar ' + score;
          next.disabled = false;
          next.focus();
        });
      });
    }

    function finish() {
      done = true;
      var pct = Math.round(score / items.length * 100);
      var verdict = pct >= 85 ? 'Siap. Tinggal pertajam yang masih ragu.'
                  : pct >= 65 ? 'Sudah bagus — ulangi modul untuk butir yang salah.'
                  : 'Baca ulang modulnya dulu, lalu kerjakan lagi.';
      bar.style.width = '100%';
      head.textContent = 'selesai';
      body.innerHTML =
        '<div style="text-align:center;padding:18px 0">' +
        '<div style="font-family:var(--serif);font-size:3.4rem;line-height:1;color:var(--gold)">' + pct + '%</div>' +
        '<p class="muted" style="margin-top:10px">' + score + ' benar dari ' + items.length + ' soal.<br>' + verdict + '</p>' +
        '</div>';
      next.textContent = 'Ulangi';
      next.disabled = false;
      var prev = get('quizbest:' + sel, 0);
      if (pct > prev) set('quizbest:' + sel, pct);
    }

    function advance() {
      if (done) {
        i = 0; score = 0;
        order.sort(function () { return Math.random() - 0.5; });
        render();
        return;
      }
      if (!answered) return;
      if (i === items.length - 1) { finish(); return; }
      i++; render();
    }

    next.addEventListener('click', advance);
    render();
  }

  /* ---------- 5. Progres modul di halaman hub ---------- */
  function markVisited() {
    var page = document.body.getAttribute('data-page');
    if (!page || page === 'index') return;
    var seen = get('seen', {});
    seen[page] = true;
    set('seen', seen);
  }
  function paintProgress() {
    var seen = get('seen', {});
    var cards = document.querySelectorAll('[data-mod]');
    if (!cards.length) return;
    var n = 0;
    cards.forEach(function (c) {
      var id = c.getAttribute('data-mod');
      var slot = c.querySelector('[data-status]');
      if (seen[id]) {
        n++;
        if (slot) slot.innerHTML = '<span class="pill g">sudah dibuka</span>';
      } else if (slot) {
        slot.innerHTML = '<span class="pill">belum dibuka</span>';
      }
    });
    var out = document.querySelector('[data-progress]');
    if (out) {
      out.innerHTML = '<span class="bar" style="max-width:220px"><i style="width:' +
        (n / cards.length * 100) + '%"></i></span><span>' + n + ' dari ' + cards.length + ' modul dibuka</span>';
    }
  }

  /* ---------- 6. Sorot nav aktif ---------- */
  function initNav() {
    var page = document.body.getAttribute('data-page');
    document.querySelectorAll('.topbar nav a').forEach(function (a) {
      if (a.getAttribute('data-for') === page) a.classList.add('on');
    });
  }

  function boot() {
    initFigs(); initFlips(); initChecks(); initChips(); initNav();
    markVisited(); paintProgress();
  }

  window.SD = { quiz: quiz, get: get, set: set };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
