/* Rekayasa Agen AI — mesin game bersama
   XP, level, streak harian, lencana misi, kuis, flashcard, dan game klasifikasi.
   Semua progres tersimpan di localStorage peramban ini saja. */
(function () {
  'use strict';

  var MODS = [
    { id: 'm1', file: '01-fondasi.html', nav: '1 · Fondasi', title: 'Dari Model ke Sistem Agentik', badge: '🧭', bname: 'Pembaca Peta' },
    { id: 'm2', file: '02-rag.html', nav: '2 · RAG', title: 'RAG — Memberi Agen Akses Pengetahuan', badge: '📚', bname: 'Pemburu Bukti' },
    { id: 'm3', file: '03-tool-use.html', nav: '3 · Tool Use', title: 'Tool Use — Tangan dan Kaki Agen', badge: '🔧', bname: 'Tukang Perkakas' },
    { id: 'm4', file: '04-memori.html', nav: '4 · Memori', title: 'Memori — Agen yang Tidak Lupa', badge: '🧠', bname: 'Penjaga Ingatan' },
    { id: 'm5', file: '05-multi-agen.html', nav: '5 · Multi-Agen', title: 'Multi-Agen — Ketika Satu Tidak Cukup', badge: '🐝', bname: 'Pengatur Gerombolan' },
    { id: 'm6', file: '06-evaluasi.html', nav: '6 · Evaluasi', title: 'Evaluasi — Bagaimana Tahu Ini Berhasil', badge: '📏', bname: 'Juri Adil' },
    { id: 'm7', file: '07-llm-internal.html', nav: '7 · Dalam LLM', title: 'Di Dalam LLM — yang Perlu Diketahui Pembangun', badge: '🔬', bname: 'Pembedah Model' },
    { id: 'm8', file: '08-framework.html', nav: '8 · Framework', title: 'Framework & Orkestrasi', badge: '🏗️', bname: 'Perakit Sistem' },
    { id: 'm9', file: '09-pola-desain.html', nav: '9 · Pola Desain', title: 'Pola Desain & Manajemen Konteks', badge: '🧩', bname: 'Perancang Pola' },
    { id: 'm10', file: '10-optimisasi.html', nav: '10 · Optimisasi', title: 'Optimisasi — Menyetel Prompt dan Bobot', badge: '📈', bname: 'Penyetel Ulung' },
    { id: 'm11', file: '11-data.html', nav: '11 · Data', title: 'Data untuk Agen — Mengumpulkan dan Menyaring', badge: '🗃️', bname: 'Kurator Data' },
    { id: 'm12', file: '12-keselamatan.html', nav: '12 · Keselamatan', title: 'Keselamatan Agen & Guardrails', badge: '🛡️', bname: 'Penjaga Gerbang' },
    { id: 'm13', file: '13-agen-koding.html', nav: '13 · Koding', title: 'Agen Koding & Perangkat Lunak', badge: '💻', bname: 'Insinyur Koding' },
    { id: 'm14', file: '14-agen-proaktif.html', nav: '14 · Proaktif', title: 'Agen Proaktif — Membantu Tanpa Diminta', badge: '🔮', bname: 'Pembaca Niat' }
  ];
  var LEVELS = [
    [0, 'Pemagang Agen'], [150, 'Perakit Pipeline'], [400, 'Insinyur Agen'], [750, 'Arsitek Sistem'],
    [1150, 'Penyetel Evaluasi'], [1600, 'Insinyur Senior'], [2150, 'Arsitek Agentic'], [2800, 'Legenda Agentic']
  ];

  var KEY = 'ra:v1';
  var S = load();
  function load() {
    var d = { xp: 0, got: {}, done: {}, req: {}, streak: { last: '', n: 0 }, best: {} };
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') { for (var k in d) if (v[k] !== undefined) d[k] = v[k]; } } catch (e) {}
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function levelOf(xp) {
    var i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
    var cur = LEVELS[i][0], nxt = LEVELS[i + 1] ? LEVELS[i + 1][0] : cur + 600;
    return { n: i + 1, title: LEVELS[i][1], pct: Math.min(100, (xp - cur) / (nxt - cur) * 100), next: nxt };
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function touchStreak() {
    var t = today(); if (S.streak.last === t) return;
    var y = new Date(); y.setDate(y.getDate() - 1);
    var ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    S.streak.n = S.streak.last === ys ? S.streak.n + 1 : 1; S.streak.last = t; save();
  }

  /* ---------- Toast & level up ---------- */
  var tbox;
  function toast(msg, xp) {
    if (!tbox) { tbox = document.createElement('div'); tbox.className = 'toasts'; tbox.setAttribute('aria-live', 'polite'); document.body.appendChild(tbox); }
    var t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = (xp ? '<span class="x">+' + xp + ' XP</span>' : '') + '<span>' + msg + '</span>';
    tbox.appendChild(t); setTimeout(function () { t.remove(); }, 3200);
  }
  function lvUp(L) {
    var o = document.createElement('div'); o.className = 'lvup';
    o.innerHTML = '<div class="box" role="dialog" aria-label="Naik level"><div class="eyebrow">Naik level</div><div class="n">' + L.n +
      '</div><h3 style="margin:8px 0 4px">' + L.title + '</h3><p class="muted small">Terus lanjutkan. Level berikutnya di ' + L.next + ' XP.</p><button class="btn">Lanjut</button></div>';
    document.body.appendChild(o);
    function close() { o.remove(); }
    o.querySelector('button').onclick = close; o.onclick = function (e) { if (e.target === o) close(); };
    o.querySelector('button').focus();
  }

  /* ---------- Award ---------- */
  function award(key, xp, label) {
    if (S.got[key]) return false;
    var before = levelOf(S.xp).n;
    S.got[key] = 1; S.xp += xp; save();
    toast(label || 'Berhasil', xp); hud(); paintLabs(); checkMod();
    var L = levelOf(S.xp); if (L.n > before) setTimeout(function () { lvUp(L); }, 500);
    return true;
  }

  /* ---------- Header ---------- */
  var MOD = document.body.getAttribute('data-mod') || '';
  function header() {
    var h = document.getElementById('top'); if (!h) return;
    var nav = MODS.map(function (m) {
      return '<a href="' + m.file + '" data-m="' + m.id + '"' + (m.id === MOD ? ' class="on" aria-current="page"' : '') + '>' + m.nav + '</a>';
    }).join('');
    h.className = 'top';
    h.innerHTML = '<div class="in"><a class="brand" href="index.html"><i>RA</i><span>Rekayasa Agen AI</span></a>' +
      '<div class="hud" title="Progres belajar"><span class="streak" id="hudS"></span><span class="lvl" id="hudL"></span>' +
      '<div class="xpbar" aria-hidden="true"><b id="hudB"></b></div><span class="xpn" id="hudX"></span></div>' +
      '<button class="iconbtn" id="thm" aria-label="Ganti tema terang atau gelap">◐</button></div><nav class="subnav" aria-label="Misi">' + nav + '</nav>';
    document.getElementById('thm').onclick = function () {
      var r = document.documentElement, dark = r.getAttribute('data-theme') === 'dark' ||
        (!r.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
      r.setAttribute('data-theme', dark ? 'light' : 'dark');
      try { localStorage.setItem('ra:theme', dark ? 'light' : 'dark'); } catch (e) {}
    };
  }
  function hud() {
    var L = levelOf(S.xp), g = function (i) { return document.getElementById(i); };
    if (!g('hudL')) return;
    g('hudL').textContent = 'Lv ' + L.n + ' · ' + L.title;
    g('hudB').style.width = L.pct + '%';
    g('hudX').textContent = S.xp + ' XP';
    g('hudS').textContent = S.streak.n > 1 ? '🔥 ' + S.streak.n + ' hari' : '';
    document.querySelectorAll('.subnav a').forEach(function (a) { a.classList.toggle('done', !!S.done[a.getAttribute('data-m')]); });
  }

  /* ---------- Lab ---------- */
  function paintLabs() {
    document.querySelectorAll('.lab[data-id]').forEach(function (l) {
      var r = l.querySelector('.rew'), id = l.getAttribute('data-id'), xp = l.getAttribute('data-xp') || 30;
      if (r) { r.textContent = S.got[id] ? '✓ ' + xp + ' XP' : '+' + xp + ' XP'; r.classList.toggle('got', !!S.got[id]); }
    });
    document.querySelectorAll('.objectives li[data-obj]').forEach(function (li) { li.classList.toggle('ok', !!S.got[li.getAttribute('data-obj')]); });
  }
  function labDone(id, label) {
    var l = document.querySelector('.lab[data-id="' + id + '"]');
    var xp = l ? +(l.getAttribute('data-xp') || 30) : 30;
    return award(id, xp, label || (l ? 'Lab selesai: ' + l.querySelector('h3').textContent : 'Lab selesai'));
  }
  function required() {
    var r = []; document.querySelectorAll('.lab[data-id]').forEach(function (l) { r.push(l.getAttribute('data-id')); });
    document.querySelectorAll('[data-quiz]').forEach(function (q) { r.push(q.getAttribute('data-quiz') + ':done'); });
    return r;
  }
  function checkMod() {
    if (!MOD) return;
    var req = required(); if (!req.length) return;
    S.req[MOD] = req; save();
    var all = req.every(function (k) { return S.got[k]; });
    var fin = document.querySelector('.finish');
    if (fin) {
      var left = req.filter(function (k) { return !S.got[k]; }).length;
      fin.classList.toggle('got', all);
      var st = fin.querySelector('.st');
      if (st) st.textContent = all ? 'Lencana didapat. Misi selesai!' : 'Selesaikan ' + left + ' tantangan lagi untuk membuka lencana.';
    }
    if (all && !S.done[MOD]) {
      S.done[MOD] = 1; save();
      var m = MODS.filter(function (x) { return x.id === MOD; })[0];
      award(MOD + ':badge', 50, 'Lencana baru: ' + (m ? m.badge + ' ' + m.bname : 'Misi selesai'));
      if (window.confetti) try { confetti({ particleCount: 90, spread: 70, origin: { y: .7 } }); } catch (e) {}
    }
    hud();
  }

  /* ---------- Kuis ---------- */
  function esc(s) { return String(s); }
  /* Fisher–Yates: urutan acak yang adil */
  function shuffled(n) {
    var a = []; for (var k = 0; k < n; k++) a.push(k);
    for (var j = n - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; }
    return a;
  }
  function quiz(el, items, opt) {
    opt = opt || {}; var id = opt.id || el.getAttribute('data-quiz') || 'quiz', xpEach = opt.xp || 10;
    el.classList.add('quiz'); el.setAttribute('data-quiz', id);
    var i = 0, score = 0, answered = false, order;
    function reorder() { order = opt.shuffle === false ? items.map(function (_, k) { return k; }) : shuffled(items.length); }
    reorder();
    function render() {
      if (i >= order.length) return end();
      var it = items[order[i]]; answered = false;
      /* pilihan jawaban diacak tiap kali soal tampil; data-k tetap indeks asli */
      el.innerHTML = '<div class="qh"><strong>' + (opt.title || 'Kuis cepat') + '</strong><span class="cnt">' + (i + 1) + ' / ' + order.length + '</span></div>' +
        '<div class="qb"><div class="qt">' + esc(it.q) + '</div><div class="opts">' +
        shuffled(it.o.length).map(function (k, p) { return '<button class="opt" data-k="' + k + '"><span class="k">' + 'ABCDE'[p] + '</span><span>' + it.o[k] + '</span></button>'; }).join('') +
        '</div><div class="fb"></div></div><div class="qf"><div class="meter"><b style="width:' + (i / order.length * 100) + '%"></b></div>' +
        '<button class="btn" disabled>Berikutnya</button></div>';
      var nx = el.querySelector('.qf .btn');
      el.querySelectorAll('.opt').forEach(function (b) {
        b.onclick = function () {
          if (answered) return; answered = true;
          var k = +b.getAttribute('data-k'), ok = k === it.a;
          el.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
          b.classList.add(ok ? 'right' : 'wrong');
          el.querySelector('.opt[data-k="' + it.a + '"]').classList.add('right');
          el.querySelector('.fb').innerHTML = '<div class="expl"><b>' + (ok ? 'Tepat.' : 'Belum tepat.') + '</b> ' + (it.e || '') + '</div>';
          if (ok) { score++; award(id + ':q' + order[i], xpEach, 'Jawaban benar'); }
          if (opt.onAnswer) opt.onAnswer(ok);
          nx.disabled = false; nx.textContent = i + 1 < order.length ? 'Berikutnya' : 'Lihat hasil'; nx.focus();
        };
      });
      nx.onclick = function () { i++; render(); };
    }
    function end() {
      var pct = Math.round(score / order.length * 100);
      S.best[id] = Math.max(S.best[id] || 0, pct); save();
      el.innerHTML = '<div class="qend"><div class="eyebrow">Hasil</div><div class="score">' + score + '/' + order.length + '</div>' +
        '<p class="muted">' + (pct >= 80 ? 'Mantap. Konsepnya sudah nempel.' : pct >= 50 ? 'Lumayan. Baca ulang bagian yang meleset, lalu coba lagi.' : 'Belum apa-apa. Ulangi setelah membaca sekali lagi — XP soal yang sudah benar tetap tersimpan.') +
        '</p><button class="btn ghost">Ulangi kuis</button></div>';
      el.querySelector('button').onclick = function () { i = 0; score = 0; reorder(); render(); };
      award(id + ':done', opt.doneXp || 20, 'Kuis selesai');
      if (opt.onEnd) opt.onEnd(score, order.length);
    }
    render();
  }

  /* ---------- Flashcard ---------- */
  function flips(el, cards) {
    el.classList.add('flips');
    el.innerHTML = cards.map(function (c) {
      return '<div class="flip" tabindex="0" role="button" aria-label="Balik kartu"><div class="in"><div class="f">' + c[0] + '<small>ketuk untuk membalik</small></div><div class="b">' + c[1] + '</div></div></div>';
    }).join('');
    var seen = {};
    el.querySelectorAll('.flip').forEach(function (f, k) {
      function t() { f.classList.toggle('on'); seen[k] = 1; if (Object.keys(seen).length === cards.length && el.getAttribute('data-id')) labDone(el.getAttribute('data-id'), 'Semua kartu sudah dibalik'); }
      f.onclick = t; f.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } };
    });
  }

  /* ---------- Game klasifikasi ---------- */
  function classify(el, cfg) {
    var right = 0, n = 0;
    /* urutan soal diacak supaya jawabannya tidak berurutan */
    el.innerHTML = shuffled(cfg.items.length).map(function (k) {
      var it = cfg.items[k];
      return '<div class="scn" data-k="' + k + '"><div class="q">' + it.q + '</div><div class="choice">' +
        cfg.options.map(function (o, j) { return '<button class="chip" data-j="' + j + '">' + o + '</button>'; }).join('') +
        '</div><div class="why">' + (it.why || '') + '</div></div>';
    }).join('') + '<div class="out" style="margin-top:6px"><b class="sc">0 / ' + cfg.items.length + '</b> benar</div>';
    el.querySelectorAll('.scn').forEach(function (s) {
      var it = cfg.items[+s.getAttribute('data-k')];
      s.querySelectorAll('.chip').forEach(function (c) {
        c.onclick = function () {
          if (s.classList.contains('done')) return;
          s.classList.add('done'); n++;
          var j = +c.getAttribute('data-j'), ok = j === it.a;
          if (ok) right++;
          c.classList.add(ok ? 'right' : 'wrong');
          s.querySelector('.chip[data-j="' + it.a + '"]').classList.add('right');
          el.querySelector('.sc').textContent = right + ' / ' + cfg.items.length;
          if (n === cfg.items.length) {
            var need = cfg.need || Math.ceil(cfg.items.length * .6);
            if (right >= need) labDone(cfg.id, 'Klasifikasi tuntas: ' + right + '/' + n);
            else {
              toast('Skor ' + right + '/' + n + '. Butuh ' + need + ' untuk XP — ulangi.');
              var b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = 'Ulangi'; b.style.marginLeft = '10px';
              b.onclick = function () { classify(el, cfg); }; el.querySelector('.out').appendChild(b);
            }
          }
        };
      });
    });
  }

  /* ---------- Util ---------- */
  function rp(x) { return 'Rp' + Math.round(x).toLocaleString('id-ID'); }
  function fmt(x, d) { return (+x).toLocaleString('id-ID', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function bindRange(ids, fn) {
    ids.forEach(function (id) {
      var i = document.getElementById(id); if (!i) return;
      var o = document.querySelector('output[for="' + id + '"]');
      function u() { if (o) o.textContent = i.getAttribute('data-fmt') === 'pct' ? i.value + '%' : (+i.value).toLocaleString('id-ID'); fn(); }
      i.addEventListener('input', u); if (o) o.textContent = i.getAttribute('data-fmt') === 'pct' ? i.value + '%' : (+i.value).toLocaleString('id-ID');
    });
    fn();
  }
  function wrapFigs() {
    document.querySelectorAll('figure.fig > svg').forEach(function (s) {
      var w = document.createElement('div'); w.className = 'sc'; s.parentNode.insertBefore(w, s); w.appendChild(s);
      var vb = (s.getAttribute('viewBox') || '').split(/\s+/); if (+vb[2] >= 640) s.classList.add('wide');
    });
  }

  /* ---------- Boot ---------- */
  try { var th = localStorage.getItem('ra:theme'); if (th) document.documentElement.setAttribute('data-theme', th); } catch (e) {}
  window.RA = {
    MODS: MODS, LEVELS: LEVELS, state: function () { return S; }, levelOf: levelOf, award: award, done: labDone, toast: toast,
    quiz: quiz, flips: flips, classify: classify, rp: rp, fmt: fmt, bindRange: bindRange,
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); }
  };
  function boot() { touchStreak(); header(); wrapFigs(); hud(); paintLabs(); setTimeout(checkMod, 0); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
