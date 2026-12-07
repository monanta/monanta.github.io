/* ============================================================
   Aplikasi: routing, navigasi, progres, kuis, kartu hafalan
   ============================================================ */
(function () {
  'use strict';

  var M = PKA.modules.sort(function (a, b) { return a.num - b.num; });
  var view = document.getElementById('view');
  var nav = document.getElementById('nav');

  /* ---------- penyimpanan ---------- */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem('pka.' + k); return v == null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem('pka.' + k, JSON.stringify(v)); } catch (e) { }
    }
  };
  var progress = store.get('progress', {});
  var mem = {};   // cadangan bila localStorage diblokir

  function saveProgress() { store.set('progress', progress); mem.progress = progress; }
  function pct() {
    var done = M.filter(function (m) { return progress[m.id]; }).length;
    return Math.round(done / M.length * 100);
  }
  function refreshProgress() {
    var p = pct();
    document.getElementById('progBar').style.width = p + '%';
    document.getElementById('progTxt').textContent = p + '%';
    nav.querySelectorAll('a[data-mid]').forEach(function (a) {
      a.classList.toggle('done', !!progress[a.dataset.mid]);
    });
  }

  /* ---------- tema ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    store.set('theme', t);
    setTimeout(function () {
      document.querySelectorAll('.widget').forEach(function (w) { if (w._redraw) w._redraw(); });
    }, 30);
  }
  var savedTheme = store.get('theme', null);
  if (savedTheme) applyTheme(savedTheme);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) applyTheme('dark');
  function toggleTheme() {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  }
  document.getElementById('themeBtn').onclick = toggleTheme;
  document.getElementById('themeBtn2').onclick = toggleTheme;

  document.getElementById('resetBtn').onclick = function () {
    if (!confirm('Hapus semua progres belajar yang tersimpan?')) return;
    progress = {}; saveProgress(); refreshProgress(); route();
  };

  /* ---------- menu mobile ---------- */
  var menuBtn = document.getElementById('menuBtn'), scrim = document.getElementById('scrim');
  menuBtn.onclick = function () { document.body.classList.toggle('navopen'); };
  scrim.onclick = function () { document.body.classList.remove('navopen'); };

  /* ---------- navigasi ---------- */
  function buildNav() {
    var html = '<div class="nav-group"><a href="#/" data-r="/">' +
      '<span class="num" style="background:transparent;border:0;font-size:14px">⌂</span><span>Beranda</span></a></div>';
    var groups = [];
    M.forEach(function (m) { if (groups.indexOf(m.group) < 0) groups.push(m.group); });
    groups.forEach(function (g) {
      html += '<div class="nav-group"><span>' + g + '</span>';
      M.filter(function (m) { return m.group === g; }).forEach(function (m) {
        html += '<a href="#/m/' + m.id + '" data-mid="' + m.id + '" data-r="/m/' + m.id + '">' +
          '<span class="num"><span>' + m.num + '</span></span><span>' + m.title + '</span></a>';
      });
      html += '</div>';
    });
    html += '<div class="nav-group"><span>Latihan</span>' +
      '<a href="#/latihan" data-r="/latihan"><span class="num" style="background:var(--violet-soft);border-color:var(--violet);color:var(--violet)">?</span><span>Latihan soal</span></a>' +
      '<a href="#/kartu" data-r="/kartu"><span class="num" style="background:var(--accent-2-soft);border-color:var(--accent-2);color:var(--accent-2)">⬚</span><span>Kartu hafalan</span></a>' +
      '<a href="#/rumus" data-r="/rumus"><span class="num" style="background:var(--ok-soft);border-color:var(--ok);color:var(--ok)">Σ</span><span>Rumus &amp; angka kunci</span></a>' +
      '<a href="#/uas" data-r="/uas"><span class="num" style="background:var(--warn-soft);border-color:var(--warn);color:var(--warn)">✎</span><span>Latihan soal UAS</span></a></div>';
    nav.innerHTML = html;
  }

  function markActive(r) {
    nav.querySelectorAll('a').forEach(function (a) { a.classList.toggle('active', a.dataset.r === r); });
  }

  /* ---------- komponen kuis ---------- */
  function quizBlock(questions, opts) {
    opts = opts || {};
    var i = 0, correct = 0, answers = [];
    var wrap = document.createElement('div');
    wrap.className = 'quiz';
    wrap.innerHTML =
      '<div class="quiz-head"><span class="qt">' + (opts.title || 'Cek pemahaman') + '</span>' +
      '<span class="qmeta" id="q-meta"></span></div>' +
      '<div class="quiz-body" id="q-body"></div>' +
      '<div class="quiz-foot"><span style="font-size:12.5px;color:var(--muted)" id="q-hint">Pilih satu jawaban</span>' +
      '<button class="btn primary sm" id="q-next" disabled>Lanjut →</button></div>';
    var bodyE = wrap.querySelector('#q-body'), metaE = wrap.querySelector('#q-meta'),
        nextE = wrap.querySelector('#q-next'), hintE = wrap.querySelector('#q-hint');

    function renderQ() {
      var q = questions[i];
      metaE.textContent = 'Soal ' + (i + 1) + ' / ' + questions.length + ' · benar ' + correct;
      nextE.disabled = true; nextE.textContent = i === questions.length - 1 ? 'Lihat hasil →' : 'Lanjut →';
      hintE.textContent = 'Pilih satu jawaban';
      var topic = '';
      if (opts.showTopic) {
        var mm = M.filter(function (x) { return x.id === q.m; })[0];
        if (mm) topic = '<span class="qtopic">' + mm.num + ' · ' + mm.title + '</span>';
      }
      bodyE.innerHTML = '<div class="qprompt">' + topic + (q.q || q.question) + '</div><div class="opts"></div>' +
        '<div class="feedback"></div>';
      var optsE = bodyE.querySelector('.opts'), fbE = bodyE.querySelector('.feedback');
      var list = q.o || q.options;
      var answered = false;
      list.forEach(function (text, k) {
        var b = document.createElement('button');
        b.className = 'opt';
        b.innerHTML = '<span class="lt">' + 'ABCDE'[k] + '</span><span>' + text + '</span>';
        b.onclick = function () {
          if (answered) return; answered = true;
          var ok = k === q.a;
          if (ok) { correct++; b.classList.add('correct'); }
          else { b.classList.add('wrong'); optsE.children[q.a].classList.add('correct'); }
          Array.prototype.forEach.call(optsE.children, function (c) { c.disabled = true; });
          fbE.className = 'feedback show ' + (ok ? 'ok' : 'no');
          fbE.innerHTML = '<b>' + (ok ? 'Benar.' : 'Belum tepat.') + '</b>' + q.e;
          answers.push({ q: q, ok: ok });
          metaE.textContent = 'Soal ' + (i + 1) + ' / ' + questions.length + ' · benar ' + correct;
          nextE.disabled = false;
          hintE.textContent = ok ? 'Bagus — lanjutkan.' : 'Baca penjelasannya sebelum lanjut.';
        };
        optsE.appendChild(b);
      });
    }
    function renderScore() {
      var p = Math.round(correct / questions.length * 100);
      var byTopic = {};
      answers.forEach(function (a) {
        var key = a.q.m || 'x';
        byTopic[key] = byTopic[key] || { n: 0, ok: 0 };
        byTopic[key].n++; if (a.ok) byTopic[key].ok++;
      });
      var bars = '';
      if (opts.showTopic) {
        bars = '<div class="bars">';
        Object.keys(byTopic).forEach(function (k) {
          var mm = M.filter(function (x) { return x.id === k; })[0];
          var t = byTopic[k], w = Math.round(t.ok / t.n * 100);
          bars += '<div class="b"><span>' + (mm ? mm.num + '. ' + mm.title : k) + '</span>' +
            '<span class="bt"><span class="bf" style="width:' + w + '%;background:' +
            (w >= 80 ? 'var(--ok)' : w >= 50 ? 'var(--accent)' : 'var(--warn)') + '"></span></span>' +
            '<span style="text-align:right">' + t.ok + '/' + t.n + '</span></div>';
        });
        bars += '</div>';
      }
      var wrongs = answers.filter(function (a) { return !a.ok; });
      var review = '';
      if (wrongs.length) {
        review = '<div style="margin-top:28px;text-align:left"><h4 style="margin-top:0">Yang perlu diulang</h4>';
        wrongs.forEach(function (a) {
          review += '<div class="reveal"><div class="q">' + (a.q.q || a.q.question) +
            '<span class="hint">klik</span></div><div class="a"><strong>Jawaban: ' +
            (a.q.o || a.q.options)[a.q.a] + '</strong><br>' + a.q.e + '</div></div>';
        });
        review += '</div>';
      }
      bodyE.innerHTML = '<div class="scorecard"><div class="big" style="color:' +
        (p >= 80 ? 'var(--ok)' : p >= 50 ? 'var(--accent)' : 'var(--warn)') + '">' + p + '%</div>' +
        '<div class="sub">' + correct + ' benar dari ' + questions.length + ' soal' +
        (p >= 80 ? ' — penguasaan sudah kuat.' : p >= 50 ? ' — sebagian sudah, sebagian perlu diulang.' : ' — baca ulang modulnya lalu coba lagi.') +
        '</div>' + bars + review + '</div>';
      metaE.textContent = 'Selesai';
      hintE.textContent = '';
      nextE.textContent = 'Ulangi ↻'; nextE.disabled = false;
      nextE.onclick = function () {
        i = 0; correct = 0; answers = [];
        if (opts.reshuffle) questions = opts.reshuffle();
        nextE.onclick = advance; renderQ();
      };
      bindReveals(bodyE);
      if (opts.onDone) opts.onDone(p);
    }
    function advance() {
      if (i === questions.length - 1) renderScore();
      else { i++; renderQ(); wrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }
    nextE.onclick = advance;
    renderQ();
    return wrap;
  }

  function bindReveals(root) {
    root.querySelectorAll('.reveal').forEach(function (r) {
      r.onclick = function () { r.classList.add('open'); };
    });
  }

  /* ---------- halaman: beranda ---------- */
  function pageHome() {
    var cards = M.map(function (m) {
      return '<a class="modcard' + (progress[m.id] ? ' done' : '') + '" href="#/m/' + m.id + '">' +
        '<span class="tick">✓</span><span class="mnum">MODUL ' + m.num + '</span>' +
        '<h4>' + m.title + '</h4><p>' + m.short + '</p></a>';
    }).join('');
    view.innerHTML =
      '<div class="hero"><h2>Materi setelah Mid, dibuat untuk dipahami<br>dan diingat</h2>' +
      '<p>Empat belas modul dari seluruh slide kuliah dan presentasi kelompok, dilengkapi 20 demo yang menghitung sungguhan di browser Anda, ' +
      PKA.quiz.length + ' latihan soal berpenjelasan, dan ' + PKA.cards.length + ' kartu hafalan.</p>' +
      '<div class="cta"><a class="btn primary" href="#/m/' + M[0].id + '">Mulai dari modul 1 →</a>' +
      '<a class="btn" href="#/latihan">Langsung latihan soal</a>' +
      '<a class="btn" href="#/uas">Latihan soal UAS (esai)</a></div></div>' +

      '<div class="grid c4"><div class="stat card flat"><span class="n">' + M.length + '</span><span class="l">modul materi</span></div>' +
      '<div class="stat card flat"><span class="n">20</span><span class="l">demo interaktif</span></div>' +
      '<div class="stat card flat"><span class="n">' + PKA.quiz.length + '</span><span class="l">soal latihan</span></div>' +
      '<div class="stat card flat"><span class="n">' + pct() + '%</span><span class="l">progres Anda</span></div></div>' +

      '<h3>Peta materi</h3><div class="modcards">' + cards + '</div>' +

      '<h3>Cara memakainya</h3>' +
      '<div class="grid c3">' +
      '<div class="mini"><h6>1 · Baca sambil mencoba</h6><p>Setiap konsep yang bisa digeser, digeser. Aliasing, margin SVM, dan ε pada DBSCAN jauh lebih melekat setelah dilihat berubah sendiri.</p></div>' +
      '<div class="mini"><h6>2 · Kerjakan cek pemahaman</h6><p>Di akhir tiap modul ada tiga soal. Modul ditandai selesai setelah ketiganya dikerjakan — progres tersimpan di browser ini.</p></div>' +
      '<div class="mini"><h6>3 · Ulang dengan kartu dan latihan</h6><p>Kartu hafalan untuk definisi dan angka; latihan soal acak untuk menguji silang antar modul sebelum ujian.</p></div>' +
      '</div>' +

      '<div class="callout"><div class="ct">Sumber</div>' +
      '<p>Seluruh isi diambil dari berkas di folder <code>setelah Mid</code>, dengan penulis sesuai halaman judul masing-masing slide:</p>' +
      '<ul style="margin-bottom:0">' +
      '<li><strong>Dr. Dyah Aruming Tyas</strong> (Dept. Computer Science and Electronics UGM), pengampu mata kuliah — <em>Introduction to Pattern Recognition</em> dan <em>1D Signal Properties</em>.</li>' +
      '<li><strong>Dr. Alex Vakanski</strong> — <em>Introduction to Adversarial Machine Learning</em>, CS 502 Fall 2020, Lecture 1.</li>' +
      '<li><strong>Presentasi paper, tanpa nama penyaji di halaman judul</strong> — Feature Fusion (Zhang &amp; Zhang, 2021), Multimodal Fusion (Jiao dkk., 2024), dan CochleaSpecNet (Namey dkk., 2024).</li>' +
      '<li><strong>Presentasi kelompok</strong> — Regresi, DBSCAN, Random Forest, SVM, Dual-IDS, dan Pipeline NLP.</li>' +
      '<li><strong>Tambahan di luar slide</strong> — modul 9 (Gradient Boosting &amp; XGBoost) dan modul 14 (RAG) disusun sebagai pelengkap, dengan rujukan dicantumkan di dalam modulnya.</li>' +
      '</ul></div>';
    markActive('/');
    document.getElementById('mobileTitle').textContent = 'PKA Interaktif';
  }

  /* ---------- halaman: modul ---------- */
  function pageModule(id) {
    var idx = -1;
    M.forEach(function (m, k) { if (m.id === id) idx = k; });
    if (idx < 0) { location.hash = '#/'; return; }
    var m = M[idx], prev = M[idx - 1], next = M[idx + 1];

    view.innerHTML =
      '<p class="kicker">Modul ' + m.num + ' · ' + m.kicker + '</p>' +
      '<h2 class="page-title">' + m.title + '</h2>' +
      '<p class="lede">' + m.lede + '</p>' +
      m.html +
      '<h3>Cek pemahaman</h3><div id="mod-quiz"></div>' +
      '<div class="pagenav">' +
      (prev ? '<a href="#/m/' + prev.id + '"><small>← Sebelumnya</small><b>' + prev.title + '</b></a>' : '<span></span>') +
      (next ? '<a class="next" href="#/m/' + next.id + '"><small>Berikutnya →</small><b>' + next.title + '</b></a>'
            : '<a class="next" href="#/latihan"><small>Berikutnya →</small><b>Latihan soal</b></a>') +
      '</div>';

    // widget
    view.querySelectorAll('[data-widget]').forEach(function (hostEl) {
      var fn = PKA.widgets[hostEl.dataset.widget];
      if (fn) { try { fn(hostEl); } catch (e) { hostEl.innerHTML = '<p style="color:var(--muted)">Demo tidak dapat dimuat.</p>'; } }
    });
    bindReveals(view);

    // kuis modul
    var qs = m.check.map(function (c) { return { q: c.q, o: c.o, a: c.a, e: c.e, m: m.id }; });
    document.getElementById('mod-quiz').appendChild(quizBlock(qs, {
      title: 'Tiga soal untuk modul ' + m.num,
      onDone: function () { progress[m.id] = true; saveProgress(); refreshProgress(); }
    }));

    markActive('/m/' + m.id);
    document.getElementById('mobileTitle').textContent = m.num + '. ' + m.title;
    window.scrollTo(0, 0);
  }

  /* ---------- halaman: latihan soal ---------- */
  function pageLatihan() {
    var opts = '<option value="all">Semua modul (' + PKA.quiz.length + ' soal)</option>';
    M.forEach(function (m) {
      var n = PKA.quiz.filter(function (q) { return q.m === m.id; }).length;
      if (n) opts += '<option value="' + m.id + '">' + m.num + '. ' + m.title + ' (' + n + ')</option>';
    });
    view.innerHTML =
      '<p class="kicker">Latihan</p><h2 class="page-title">Latihan soal</h2>' +
      '<p class="lede">' + PKA.quiz.length + ' soal pilihan ganda dari seluruh materi setelah Mid. Setiap jawaban langsung diberi penjelasan, dan di akhir sesi ada rincian penguasaan per modul.</p>' +
      '<div class="card"><div class="ctrl" style="margin-bottom:0">' +
      '<div class="f"><label>Cakupan</label><select id="lt-m">' + opts + '</select></div>' +
      '<div class="f" style="max-width:150px"><label>Jumlah soal</label><select id="lt-n">' +
      '<option value="10">10 soal</option><option value="20" selected>20 soal</option><option value="40">40 soal</option><option value="999">Semua</option></select></div>' +
      '<div><label>&nbsp;</label><button class="btn primary" id="lt-go">Mulai sesi</button></div>' +
      '</div></div><div id="lt-q"></div>';

    var mSel = document.getElementById('lt-m'), nSel = document.getElementById('lt-n'),
        go = document.getElementById('lt-go'), slot = document.getElementById('lt-q');

    function pick() {
      var pool = PKA.quiz.filter(function (q) { return mSel.value === 'all' || q.m === mSel.value; });
      pool = pool.slice();
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
      }
      return pool.slice(0, Math.min(+nSel.value, pool.length));
    }
    go.onclick = function () {
      slot.innerHTML = '';
      var qs = pick();
      slot.appendChild(quizBlock(qs, { title: 'Sesi latihan · ' + qs.length + ' soal', showTopic: true, reshuffle: pick }));
      slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    go.click();
    markActive('/latihan');
    document.getElementById('mobileTitle').textContent = 'Latihan soal';
    window.scrollTo(0, 0);
  }

  /* ---------- halaman: kartu hafalan ---------- */
  function pageKartu() {
    var opts = '<option value="all">Semua modul (' + PKA.cards.length + ' kartu)</option>';
    M.forEach(function (m) {
      var n = PKA.cards.filter(function (c) { return c.m === m.id; }).length;
      if (n) opts += '<option value="' + m.id + '">' + m.num + '. ' + m.title + ' (' + n + ')</option>';
    });
    view.innerHTML =
      '<p class="kicker">Latihan</p><h2 class="page-title">Kartu hafalan</h2>' +
      '<p class="lede">Klik kartu untuk membaliknya. Berisi definisi, daftar, dan angka yang paling sering ditanyakan — bagian yang memang harus dihafal, bukan dipahami saja.</p>' +
      '<div class="card"><div class="ctrl" style="margin-bottom:0">' +
      '<div class="f"><label>Modul</label><select id="kt-m">' + opts + '</select></div>' +
      '<div><label>&nbsp;</label><button class="btn" id="kt-sh">Acak urutan</button></div>' +
      '<div><label>&nbsp;</label><button class="btn ghost" id="kt-all">Balik semua</button></div>' +
      '</div></div><div class="fcdeck" id="kt-d"></div>';
    var sel = document.getElementById('kt-m'), deck = document.getElementById('kt-d');
    var order = null;
    function render() {
      var list = PKA.cards.filter(function (c) { return sel.value === 'all' || c.m === sel.value; });
      if (order) list = order.filter(function (c) { return sel.value === 'all' || c.m === sel.value; });
      deck.innerHTML = '';
      list.forEach(function (c) {
        var d = document.createElement('div'); d.className = 'fc';
        d.innerHTML = '<div class="fc-inner"><div class="fc-face fc-front">' + c.f +
          '</div><div class="fc-face fc-back">' + c.b + '</div></div>';
        d.onclick = function () { d.classList.toggle('flipped'); };
        deck.appendChild(d);
      });
    }
    sel.onchange = render;
    document.getElementById('kt-sh').onclick = function () {
      order = PKA.cards.slice();
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
      render();
    };
    document.getElementById('kt-all').onclick = function () {
      var any = deck.querySelector('.fc:not(.flipped)');
      deck.querySelectorAll('.fc').forEach(function (f) { f.classList.toggle('flipped', !!any); });
    };
    render();
    markActive('/kartu');
    document.getElementById('mobileTitle').textContent = 'Kartu hafalan';
    window.scrollTo(0, 0);
  }

  /* ---------- halaman: rumus & angka ---------- */
  function pageRumus() {
    view.innerHTML =
      '<p class="kicker">Referensi cepat</p><h2 class="page-title">Rumus &amp; angka kunci</h2>' +
      '<p class="lede">Satu halaman berisi semua yang berbentuk rumus atau angka pasti dari materi setelah Mid. Cocok dibaca lima menit sebelum ujian, atau dicetak.</p>' +

      '<h3>Sinyal 1D</h3>' +
      `<div class="formula">Nyquist rate = 2 × frekuensi tertinggi sinyal

Average energy = (1/N) · Σ x(n)²
Zero-crossing rate = ½ · Σ | sgn x(n) − sgn x(n−1) |,  sgn x(n) = +1 bila x(n) &gt; 0, −1 bila x(n) &lt; 0
Silence ratio = (total durasi hening) / (total durasi audio)
Bandwidth = frekuensi tertinggi − terendah, minimal 3 dB di atas silence</div>` +
      '<div class="tw"><table><thead><tr><th>Sinyal</th><th>Rentang</th><th>Sampling rate</th></tr></thead><tbody>' +
      '<tr><td>Suara manusia kualitas tinggi</td><td>100 – 7.500 Hz</td><td>16.000 Hz</td></tr>' +
      '<tr><td>Suara manusia kualitas telepon</td><td>300 – 3.400 Hz</td><td>8.000 Hz</td></tr>' +
      '<tr><td>Musik</td><td>20 – 20.000 Hz</td><td>42.000 Hz</td></tr></tbody></table></div>' +

      '<h3>Adversarial ML</h3>' +
      `<div class="formula">FGSM         : x_adv = x + ε · sign( ∇ₓ ℒ( h(x,w), y ) )
BIM          : x_adv⁽ᵗ⁾ = x⁽ᵗ⁻¹⁾ + α · sign( ∇ₓ ℒ( h(x⁽ᵗ⁻¹⁾), y ) )
PGD          : x_adv⁽ᵗ⁾ = Π_ε [ x⁽ᵗ⁻¹⁾ + α · sign( ∇ₓ ℒ( h(x⁽ᵗ⁻¹⁾), y ) ) ]
PGD targeted : x_adv⁽ᵗ⁾ = Π_ε [ x⁽ᵗ⁻¹⁾ − α · sign( ∇ₓ ℒ( h(x⁽ᵗ⁻¹⁾), t ) ) ]

Norma: ℓ₀ jumlah piksel berubah · ℓ₁ Manhattan · ℓ₂ Euclidean · ℓ∞ perubahan maksimum satu piksel</div>` +

      '<h3>Regresi</h3>' +
      `<div class="formula">Y = β₀ + β₁X + ε
Odds = p / (1 − p)
OR = exp(β)      ·      perubahan odds (%) = (OR − 1) × 100%
Signifikan bila p &lt; 0,05 dan IK 95% tidak mencakup 1 (OR) atau 0 (β)
VIF ≥ 5–10 menandakan multikolinearitas tinggi</div>` +

      '<h3>SVM</h3>' +
      `<div class="formula">Hard margin : min ½‖w‖²            s.t. yᵢ(wᵀxᵢ + b) ≥ 1
Soft margin : min ½‖w‖² + C Σ ξᵢ   s.t. yᵢ(wᵀxᵢ + b) ≥ 1 − ξᵢ,  ξᵢ ≥ 0
ξᵢ = max( 0, 1 − yᵢ f(xᵢ) )        ·      lebar margin = 2 / ‖w‖

Kernel : linear xᵢ·xⱼ | RBF exp(−‖xᵢ−xⱼ‖²/2σ²) | polynomial (xᵢ·xⱼ+1)ᵖ | sigmoid tanh(α xᵢ·xⱼ + β)
Mercer : K simetris dan positive semi-definite (cᵀKc ≥ 0)
Multikelas : One vs Others q classifier · One vs One q(q−1)/2 classifier</div>` +

      '<h3>Random Forest</h3>' +
      `<div class="formula">Gini = 1 − Σ pᵢ²
Klasifikasi : ŷ = modus { h₁(x), …, h_B(x) }
Regresi     : ŷ = (1/B) · Σ h_b(x)
Bootstrap   : ≈ 63,2% data unik masuk (1 − 1/e), ≈ 36,8% menjadi out-of-bag
Fitur acak  : klasifikasi √p · regresi p/3</div>` +

      '<h3>DBSCAN</h3>' +
      `<div class="formula">d(p,q) = √[ (xp−xq)² + (yp−yq)² ]
Nε(p)  = { q ∈ D | d(p,q) ≤ ε }
Core   : |Nε(p)| ≥ MinPts          ·      kompleksitas brute force O(n²)</div>` +

      '<h3>Angka hasil yang sering ditanya</h3>' +
      '<div class="tw"><table><thead><tr><th>Materi</th><th>Angka</th><th>Konteks</th></tr></thead><tbody>' +
      '<tr><td>Feature fusion</td><td>HOG 32.884 · NGFs 11 · LRCS 9 · PAFs 50</td><td>dimensi fitur hand-crafted</td></tr>' +
      '<tr><td>Feature fusion</td><td>+6,75%</td><td>gain maksimum, AlexNet + LRCS di FUSAR-Ship</td></tr>' +
      '<tr><td>Feature fusion</td><td>76,76% · 86,86%</td><td>terbaik OpenSARShip (VGG+HOG) · FUSAR (DenseNet+LRCS)</td></tr>' +
      '<tr><td>Multimodal</td><td>85% · 9,83%</td><td>sistem multimodal lebih akurat · rata-rata peningkatan</td></tr>' +
      '<tr><td>Multimodal</td><td>24% · 20% · 17%</td><td>pangsa riset: autonomous driving · healthcare · sentiment</td></tr>' +
      '<tr><td>Adversarial ML</td><td>98% → 18% / 1%</td><td>GoogLeNet MNIST di bawah ProjGrad / DeepFool</td></tr>' +
      '<tr><td>Adversarial ML</td><td>100% / 85%</td><td>sukses serangan rambu Stop: lab / lapangan</td></tr>' +
      '<tr><td>Regresi</td><td>1.012 · R² 0,037 · pseudo-R² 0,55</td><td>peserta · variasi kolesterol dijelaskan usia · kecocokan model logistik</td></tr>' +
      '<tr><td>SVM / OCSVM</td><td>ν 0,01 · 21 fitur · 30.000 sampel</td><td>konfigurasi dan simulasi drift</td></tr>' +
      '<tr><td>Random Forest</td><td>R² 0,917 → 0,940</td><td>RF saja → RF + ARIMA pada AQI</td></tr>' +
      '<tr><td>DBSCAN</td><td>529.531 record · EPS 0,5 → 4 cluster · EPS 2,0 → 1 cluster</td><td>paper hotspot kriminal Chicago</td></tr>' +
      '<tr><td>Dual-IDS</td><td>0,0728 · Bag-GBM-50</td><td>rasio imbalance HIKARI · skema terbaik</td></tr>' +
      '<tr><td>CochleaSpecNet</td><td>92,08% · 82,40% · 2,75M</td><td>BanglaSER · RAVDESS · jumlah parameter</td></tr>' +
      '<tr><td>CochleaSpecNet</td><td>81 kanal · 20–20.000 Hz · 16 kHz</td><td>gammatone · rentang · sampling rate setelah resampling</td></tr>' +
      '</tbody></table></div>' +

      '<div class="pagenav"><a href="#/kartu"><small>← Ulang hafalan</small><b>Kartu hafalan</b></a>' +
      '<a class="next" href="#/latihan"><small>Uji diri →</small><b>Latihan soal</b></a></div>';
    markActive('/rumus');
    document.getElementById('mobileTitle').textContent = 'Rumus & angka kunci';
    window.scrollTo(0, 0);
  }

  /* ---------- halaman: latihan soal UAS (esai) ---------- */
  function pageUAS() {
    var F = PKA.uasFormat, R = PKA.uasRiwayat, P = PKA.uasPola, S = PKA.uasSoal;

    var riwayat = R.map(function (y) {
      return '<h4>' + y.thn + ' · ' + y.mk + '</h4>' +
        '<p style="font-size:13.5px;color:var(--muted);margin-bottom:8px">' + y.durasi + ' · ' + y.n + ' nomor</p>' +
        '<div class="tw" style="margin-top:0"><table><thead><tr><th style="width:116px">CO – PLO</th><th style="width:58px">Bobot</th><th style="width:190px">Topik</th><th>Yang diminta</th></tr></thead><tbody>' +
        y.isi.map(function (i) {
          return '<tr><td><code>' + i.co + '</code></td><td class="num">' + i.bobot + '</td><td><strong>' + i.topik + '</strong></td><td>' + i.minta + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }).join('');

    var pola = P.map(function (x) {
      return '<tr><td><strong>' + x.v + '</strong></td><td>' + x.k + '</td></tr>';
    }).join('');

    var opts = '<option value="all">Semua topik (' + S.length + ' soal)</option>';
    M.forEach(function (m) {
      var n = S.filter(function (q) { return (q.modul || []).indexOf(m.id) >= 0; }).length;
      if (n) opts += '<option value="' + m.id + '">' + m.num + '. ' + m.title + ' (' + n + ')</option>';
    });

    view.innerHTML =
      '<p class="kicker">Latihan</p><h2 class="page-title">Latihan soal UAS</h2>' +
      '<p class="lede">Ujian mata kuliah ini berbentuk <strong>esai</strong>, bukan pilihan ganda. Halaman ini berisi ' + S.length +
      ' soal latihan yang ditulis mengikuti pola dua lembar UAS sebelumnya, lengkap dengan kerangka jawabannya.</p>' +

      '<div class="callout trap"><div class="ct">Baca ini lebih dulu</div>' +
      '<p>Soal UAS mencakup <strong>seluruh materi satu semester</strong>, bukan hanya materi setelah Mid. Lembar Genap 2025/2026 memuat pencarian solusi (BFS pada peta Romania, path-cost) dan First-Order Logic — dua topik sebelum Mid yang <strong>belum ada di situs ini</strong>. Siapkan keduanya dari slide aslinya.</p>' +
      '<p style="margin-bottom:0">Latihan pilihan ganda di halaman sebelumnya tetap berguna untuk mengecek hafalan dengan cepat, tetapi <strong>bentuknya tidak sama dengan ujian</strong>. Halaman inilah yang mengikuti bentuk ujian.</p></div>' +

      '<h3>Anatomi soal</h3>' +
      '<div class="grid c3">' +
      '<div class="mini"><h6>Bentuk</h6><p>' + F.bentuk + '</p></div>' +
      '<div class="mini"><h6>Struktur</h6><p>' + F.jumlah + '</p></div>' +
      '<div class="mini"><h6>Bobot</h6><p>' + F.bobot + '</p></div>' +
      '<div class="mini"><h6>Durasi</h6><p>' + F.durasi + '</p></div>' +
      '<div class="mini"><h6>Sifat ujian</h6><p>' + F.sifat + '</p></div>' +
      '<div class="mini"><h6>Pengampu</h6><p>' + F.dosen + '</p></div>' +
      '</div>' +

      '<div class="callout remember"><div class="ct">Konsekuensi untuk cara menjawab</div>' +
      '<p>Karena ujian bersifat buku terbuka, nilai tidak datang dari mengingat definisi — buku Anda sudah memuatnya. Nilai datang dari <strong>menyusun jawaban terstruktur</strong>: menyebut tahap secara berurutan, memberi contoh konkret, dan menjelaskan <em>mengapa</em>, bukan sekadar <em>apa</em>.</p>' +
      '<p style="margin-bottom:0">Setiap nomor berbobot 3–5% dan dipetakan ke satu CO. Perhatikan kata perintahnya — "jelaskan proses" menuntut urutan, "jelaskan perbedaan" menuntut sumbu pembeda, "berikan contoh" menuntut kasus konkret.</p></div>' +

      '<h3>Kata perintah yang dipakai dan artinya</h3>' +
      '<div class="tw"><table><thead><tr><th style="width:280px">Kata perintah</th><th>Yang sebenarnya diminta</th></tr></thead><tbody>' + pola + '</tbody></table></div>' +

      '<h3>Dua lembar UAS sebelumnya</h3>' +
      '<p>Berikut peta topiknya. Teks soal aslinya sengaja tidak disalin ke halaman ini karena situs ini terbit di web.</p>' +
      riwayat +

      '<h3>Soal latihan</h3>' +
      '<div class="card"><div class="ctrl" style="margin-bottom:0">' +
      '<div class="f"><label>Saring menurut modul</label><select id="us-f">' + opts + '</select></div>' +
      '<div><label>&nbsp;</label><button class="btn ghost" id="us-all">Buka semua kerangka</button></div>' +
      '</div></div>' +
      '<div id="us-list"></div>' +

      '<div class="pagenav"><a href="#/rumus"><small>← Referensi cepat</small><b>Rumus &amp; angka kunci</b></a>' +
      '<a class="next" href="#/latihan"><small>Cek hafalan →</small><b>Latihan pilihan ganda</b></a></div>';

    var sel = document.getElementById('us-f'), list = document.getElementById('us-list');

    function kartu(q) {
      var mods = (q.modul || []).map(function (id) {
        var mm = M.filter(function (x) { return x.id === id; })[0];
        return mm ? '<a class="pill a" href="#/m/' + mm.id + '" style="text-decoration:none">modul ' + mm.num + ' · ' + mm.title + '</a>' : '';
      }).join(' ');
      var soal = q.sub.map(function (x) {
        return '<li style="margin-bottom:7px"><strong>' + x.t + '.</strong> ' + x.q + '</li>';
      }).join('');
      var ker = q.kerangka.map(function (x) {
        return '<h5 style="margin:14px 0 6px">Kerangka jawaban ' + x.t + '</h5><ul style="margin-bottom:0">' +
          x.poin.map(function (p2) { return '<li>' + p2 + '</li>'; }).join('') + '</ul>';
      }).join('');
      return '<div class="widget" data-mods="' + (q.modul || []).join(' ') + '">' +
        '<div class="widget-head"><span class="wt">' + q.judul + '</span>' +
        '<span class="wbadge">' + q.tipe + '</span>' +
        '<span class="pill" style="margin-left:auto"><code>' + q.co + '</code> · ' + q.bobot + '</span></div>' +
        '<div class="widget-body">' +
        (q.intro ? '<p style="font-style:italic;color:var(--muted)">' + q.intro + '</p>' : '') +
        '<ul style="list-style:none;padding-left:0;margin-bottom:14px">' + soal + '</ul>' +
        '<div class="pills" style="margin:0 0 4px">' + mods + '</div>' +
        '<details class="ker"><summary style="cursor:pointer;font-weight:650;font-size:14px;padding:10px 0 0;color:var(--accent)">Tampilkan kerangka jawaban</summary>' +
        '<div style="padding-top:4px">' + ker + '</div></details>' +
        '</div></div>';
    }

    function render() {
      var f = sel.value;
      var isi = S.filter(function (q) { return f === 'all' || (q.modul || []).indexOf(f) >= 0; });
      list.innerHTML = isi.length ? isi.map(kartu).join('')
        : '<div class="callout">Belum ada soal latihan untuk modul itu.</div>';
    }
    sel.onchange = render;
    document.getElementById('us-all').onclick = function () {
      var any = list.querySelector('details:not([open])');
      list.querySelectorAll('details').forEach(function (d) { d.open = !!any; });
    };
    render();

    markActive('/uas');
    document.getElementById('mobileTitle').textContent = 'Latihan soal UAS';
    window.scrollTo(0, 0);
  }

  /* ---------- router ---------- */
  function route() {
    document.body.classList.remove('navopen');
    var h = location.hash.replace(/^#/, '') || '/';
    if (h.indexOf('/m/') === 0) pageModule(h.slice(3));
    else if (h === '/latihan') pageLatihan();
    else if (h === '/kartu') pageKartu();
    else if (h === '/rumus') pageRumus();
    else if (h === '/uas') pageUAS();
    else pageHome();
    refreshProgress();
  }

  buildNav();
  window.addEventListener('hashchange', route);
  route();

  /* navigasi keyboard antar modul */
  document.addEventListener('keydown', function (e) {
    if (e.target.matches('input,textarea,select')) return;
    var h = location.hash.replace(/^#/, '');
    if (h.indexOf('/m/') !== 0) return;
    var id = h.slice(3), idx = -1;
    M.forEach(function (m, k) { if (m.id === id) idx = k; });
    if (e.key === 'ArrowRight' && M[idx + 1]) location.hash = '#/m/' + M[idx + 1].id;
    if (e.key === 'ArrowLeft' && M[idx - 1]) location.hash = '#/m/' + M[idx - 1].id;
  });
})();
