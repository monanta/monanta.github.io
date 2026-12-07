/* ============================================================
   Widget interaktif — semua perhitungan dijalankan sungguhan
   ============================================================ */
window.PKA = window.PKA || {};
PKA.widgets = {};

/* ---------- utilitas ---------- */
function cv(name, fallback) {
  var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback || '#888';
}
function el(tag, cls, html) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function shell(host, title, badge, bodyHTML, footHTML) {
  host.classList.add('widget');
  host.innerHTML =
    '<div class="widget-head"><span class="wt">' + title + '</span>' +
    (badge ? '<span class="wbadge">' + badge + '</span>' : '') + '</div>' +
    '<div class="widget-body">' + bodyHTML + '</div>' +
    (footHTML ? '<div class="widget-foot">' + footHTML + '</div>' : '');
  return host.querySelector('.widget-body');
}
function mkCanvas(parent, w, h) {
  var c = document.createElement('canvas');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr;
  c.style.width = '100%'; c.style.aspectRatio = w + ' / ' + h;
  var ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  c._w = w; c._h = h; c._dpr = dpr;
  parent.appendChild(c);
  return ctx;
}
function clearC(ctx, c) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, c.width, c.height); ctx.restore();
}
/* PRNG deterministik agar demo selalu sama */
function rng(seed) {
  var s = seed || 42;
  return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
function gauss(r) {
  var u = 1 - r(), v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function fmt(x, d) { return Number(x).toFixed(d == null ? 2 : d).replace('.', ','); }

/* ============================================================
   1 · Latihan kelas masalah
   ============================================================ */
PKA.widgets.problemClassDrill = function (host) {
  var cases = [
    { t: 'Sistem memindai citra darah dan menandai di mana saja ada sel yang terinfeksi malaria.', a: 0 },
    { t: 'Dari rekaman suara, sistem menentukan apakah pembicaranya laki-laki atau perempuan.', a: 1 },
    { t: 'Ribuan artikel berita dikelompokkan berdasarkan kemiripan isi; tidak ada daftar topik yang disiapkan sebelumnya.', a: 2 },
    { t: 'Sidik jari yang dipindai dicocokkan dengan basis data pegawai untuk menentukan siapa orangnya.', a: 3 },
    { t: 'Sistem memeriksa apakah wajah di kamera benar milik orang yang mengklaim identitas tertentu.', a: 3 },
    { t: 'Potongan citra kapal SAR dipilah menjadi bulk carrier, container ship, atau tanker.', a: 1 }
  ];
  var labels = ['Detection', 'Classification', 'Clustering', 'Identification / Verification'];
  var i = 0, score = 0, answered = false;
  var body = shell(host, 'Latihan: tentukan kelas masalahnya', 'drill',
    '<div id="pcd-q" class="qprompt" style="font-size:15.5px"></div><div class="opts" id="pcd-o"></div>' +
    '<div class="feedback" id="pcd-f"></div>' +
    '<div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px">' +
    '<span style="font-size:13px;color:var(--muted)" id="pcd-s"></span>' +
    '<button class="btn sm" id="pcd-n" disabled>Berikutnya →</button></div>');
  var qE = body.querySelector('#pcd-q'), oE = body.querySelector('#pcd-o'),
      fE = body.querySelector('#pcd-f'), sE = body.querySelector('#pcd-s'), nE = body.querySelector('#pcd-n');

  function draw() {
    answered = false; nE.disabled = true; fE.className = 'feedback';
    qE.textContent = cases[i].t;
    sE.textContent = 'Kasus ' + (i + 1) + ' dari ' + cases.length + ' · benar ' + score;
    oE.innerHTML = '';
    labels.forEach(function (L, k) {
      var b = el('button', 'opt', '<span class="lt">' + 'ABCD'[k] + '</span><span>' + L + '</span>');
      b.onclick = function () {
        if (answered) return; answered = true;
        var ok = k === cases[i].a;
        if (ok) { b.classList.add('correct'); score++; }
        else {
          b.classList.add('wrong');
          oE.children[cases[i].a].classList.add('correct');
        }
        Array.prototype.forEach.call(oE.children, function (c) { c.disabled = true; });
        fE.className = 'feedback show ' + (ok ? 'ok' : 'no');
        fE.innerHTML = '<b>' + (ok ? 'Tepat.' : 'Belum tepat.') + '</b>Jawabannya <strong>' + labels[cases[i].a] + '</strong>. ' +
          (cases[i].a === 0 ? 'Pertanyaannya "ada/tidak dan di mana".' :
           cases[i].a === 1 ? 'Label kelasnya sudah diketahui sejak awal.' :
           cases[i].a === 2 ? 'Label kelas belum diketahui — kelompok dinamai kelas ke-1, ke-2, dan seterusnya.' :
           'Yang ditanya adalah identitas individu, bukan sekadar kelas.');
        sE.textContent = 'Kasus ' + (i + 1) + ' dari ' + cases.length + ' · benar ' + score;
        nE.disabled = false;
      };
      oE.appendChild(b);
    });
  }
  nE.onclick = function () { i = (i + 1) % cases.length; if (i === 0) score = 0; draw(); };
  draw();
};

/* ============================================================
   2 · Pipeline pengenalan pola
   ============================================================ */
PKA.widgets.prPipeline = function (host) {
  var stages = [
    { n: 'Acquisition', d: 'Pengambilan data lewat sensor. Yang diatur: lokasi dan penempatan sensor, kalibrasi, pengaturan pencahayaan.', ex: 'Kamera di atas conveyor ikan; mikrofon untuk suara; elektroda untuk EEG.' },
    { n: 'Pre-processing', d: 'Enhancement — noise reduction dengan filter, transformasi citra (waktu/spasial ke frekuensi). Data normalization — normalisasi ukuran dan intensitas.', ex: 'Menghilangkan derau kamera; menyeragamkan kecerahan antar-citra.' },
    { n: 'Segmentation', d: 'Memilih RoI yang memuat satu objek dan memecah data menjadi segmen. Empat pendekatan: boundary based, thresholding, region based, motion based.', ex: 'Memisahkan dua ikan yang bertumpukan di conveyor.' },
    { n: 'Feature extraction', d: 'Fitur bergantung pada jenis data. Syarat fitur baik: distinguishing, robust, small in numbers, non-correlated.', ex: 'Teks: term, term frequency, term weight. Audio: spektrum, distribusi energi. Citra: warna, bentuk, topologi, tekstur.' },
    { n: 'Feature selection', d: 'Tidak terlalu sedikit, tidak terlalu banyak. Sebagian fitur lebih penting daripada yang lain, jadi fitur signifikan perlu dipilih.', ex: 'PCA, information gain, distribusi nilai atribut.' },
    { n: 'Feature matching', d: 'Membandingkan fitur dengan referensi.', ex: 'Similarity: cosine coefficient. Distance: Euclidean, Mahalanobis. Juga structural properties, correlation, string matching.' }
  ];
  var body = shell(host, 'Pipeline generik pengenalan pola — klik tiap tahap', 'eksplorasi',
    '<div id="pp-row" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px"></div>' +
    '<div id="pp-det" class="card flat" style="margin:0;min-height:120px"></div>',
    'Urutan ini dipakai identik pada materi sinyal 1D. Hafalkan sebagai satu rangkaian.');
  var row = body.querySelector('#pp-row'), det = body.querySelector('#pp-det');
  function show(k) {
    Array.prototype.forEach.call(row.children, function (c, j) { c.classList.toggle('on', j === k); });
    det.innerHTML = '<h4 style="margin-top:0">' + (k + 1) + '. ' + stages[k].n + '</h4><p>' + stages[k].d +
      '</p><p style="margin-bottom:0;font-size:13.5px;color:var(--muted)"><strong>Contoh:</strong> ' + stages[k].ex + '</p>';
  }
  stages.forEach(function (s, k) {
    var b = el('button', 'btn sm', (k + 1) + '. ' + s.n);
    b.style.flex = '1 1 auto';
    b.onclick = function () { show(k); };
    b.classList.add('ppbtn');
    row.appendChild(b);
  });
  var st = document.createElement('style');
  st.textContent = '.ppbtn.on{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:600}';
  if (!document.getElementById('ppstyle')) { st.id = 'ppstyle'; document.head.appendChild(st); }
  show(0);
};

/* ============================================================
   3 · Fish boundary — kompleksitas model vs generalisasi
   ============================================================ */
PKA.widgets.fishBoundary = function (host) {
  var body = shell(host, 'Kompleksitas model vs kemampuan generalisasi', 'simulasi',
    '<div class="ctrl"><div class="f"><label>Kompleksitas model <output id="fb-o">sedang</output></label>' +
    '<input type="range" id="fb-k" min="0" max="5" step="1" value="2"></div></div>' +
    '<div id="fb-c"></div><div class="readout" id="fb-r"></div>',
    'Dua fitur: kecerahan (lightness) dan lebar (width). Titik bulat = data latih, segitiga = data uji. Makin kompleks modelnya, batas keputusannya makin berkelok — akurasi latih naik, akurasi uji justru bisa turun.');
  var slider = body.querySelector('#fb-k'), out = body.querySelector('#fb-o'),
      cwrap = body.querySelector('#fb-c'), ro = body.querySelector('#fb-r');
  var ctx = mkCanvas(cwrap, 620, 300), cvs = cwrap.querySelector('canvas');

  var r = rng(7), train = [], test = [];
  function gen(arr, n) {
    for (var i = 0; i < n; i++) {
      var c = i % 2;
      var mx = c ? 0.62 : 0.38, my = c ? 0.58 : 0.42;
      arr.push({ x: Math.min(.96, Math.max(.04, mx + gauss(r) * 0.13)), y: Math.min(.96, Math.max(.04, my + gauss(r) * 0.14)), c: c });
    }
  }
  gen(train, 70); gen(test, 50);

  var ks = [31, 21, 13, 7, 3, 1], names = ['sangat sederhana', 'sederhana', 'sedang', 'agak kompleks', 'kompleks', 'sangat kompleks'];

  function knn(px, py, k, data) {
    var d = data.map(function (p) { return { d: (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py), c: p.c }; });
    d.sort(function (a, b) { return a.d - b.d; });
    var s = 0; for (var i = 0; i < k && i < d.length; i++) s += d[i].c;
    return s / Math.min(k, d.length) > 0.5 ? 1 : 0;
  }
  function acc(set, k, excludeSelf) {
    var ok = 0;
    set.forEach(function (p) {
      var data = train;
      if (excludeSelf) data = train.filter(function (q) { return q !== p; });
      if (knn(p.x, p.y, k, data) === p.c) ok++;
    });
    return ok / set.length;
  }

  function draw() {
    var idx = +slider.value, k = ks[idx];
    out.textContent = names[idx] + ' (k = ' + k + ')';
    var W = cvs._w, H = cvs._h, pad = 10;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    // decision regions
    var step = 5;
    for (var gx = pad; gx < W - pad; gx += step) {
      for (var gy = pad; gy < H - pad; gy += step) {
        var px = (gx - pad) / (W - 2 * pad), py = 1 - (gy - pad) / (H - 2 * pad);
        var c = knn(px, py, k, train);
        ctx.fillStyle = c ? 'rgba(180,83,26,.16)' : 'rgba(47,95,208,.16)';
        ctx.fillRect(gx, gy, step, step);
      }
    }
    function sx(p) { return pad + p.x * (W - 2 * pad); }
    function sy(p) { return pad + (1 - p.y) * (H - 2 * pad); }
    test.forEach(function (p) {
      ctx.beginPath();
      var x = sx(p), y = sy(p);
      ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y + 4); ctx.lineTo(x - 5, y + 4); ctx.closePath();
      ctx.fillStyle = p.c ? cv('--accent-2') : cv('--accent');
      ctx.globalAlpha = .55; ctx.fill(); ctx.globalAlpha = 1;
    });
    train.forEach(function (p) {
      ctx.beginPath(); ctx.arc(sx(p), sy(p), 4, 0, 6.2832);
      ctx.fillStyle = p.c ? cv('--accent-2') : cv('--accent'); ctx.fill();
      ctx.strokeStyle = cv('--surface'); ctx.lineWidth = 1.2; ctx.stroke();
    });
    ctx.fillStyle = cv('--faint'); ctx.font = '11px system-ui';
    ctx.fillText('kecerahan →', W - 86, H - 4);
    ctx.save(); ctx.translate(11, 58); ctx.rotate(-Math.PI / 2); ctx.fillText('lebar →', 0, 0); ctx.restore();

    var a1 = acc(train, k, true), a2 = acc(test, k, false);
    ro.innerHTML =
      '<div class="r"><span class="k">Akurasi latih</span><span class="v">' + fmt(a1 * 100, 1) + '%</span></div>' +
      '<div class="r"><span class="k">Akurasi uji</span><span class="v">' + fmt(a2 * 100, 1) + '%</span></div>' +
      '<div class="r"><span class="k">Selisih</span><span class="v" style="color:' + (a1 - a2 > .09 ? cv('--warn') : cv('--ok')) + '">' + fmt((a1 - a2) * 100, 1) + ' pt</span></div>';
  }
  slider.oninput = draw; draw();
  host._redraw = draw;
};

/* ============================================================
   4 · Sampling & aliasing
   ============================================================ */
PKA.widgets.samplingDemo = function (host) {
  var body = shell(host, 'Sampling, Nyquist, dan aliasing', 'simulasi',
    '<div class="ctrl">' +
    '<div class="f"><label>Frekuensi sinyal <output id="sd-fo">8 Hz</output></label><input type="range" id="sd-f" min="2" max="20" step="1" value="8"></div>' +
    '<div class="f"><label>Laju cuplik (sampling rate) <output id="sd-so">40 Hz</output></label><input type="range" id="sd-s" min="4" max="80" step="1" value="40"></div>' +
    '</div><div id="sd-c"></div><div class="readout" id="sd-r"></div>',
    'Garis biru = sinyal asli. Titik = hasil cuplikan. Garis oranye putus-putus = gelombang yang "terlihat" oleh sistem setelah dicuplik. Ketika laju cuplik turun di bawah Nyquist, keduanya berbeda — itulah aliasing.');
  var fS = body.querySelector('#sd-f'), sS = body.querySelector('#sd-s'),
      fO = body.querySelector('#sd-fo'), sO = body.querySelector('#sd-so'),
      ro = body.querySelector('#sd-r');
  var ctx = mkCanvas(body.querySelector('#sd-c'), 640, 240), cvs = body.querySelector('#sd-c canvas');

  function draw() {
    var f = +fS.value, fs = +sS.value;
    fO.textContent = f + ' Hz'; sO.textContent = fs + ' Hz';
    var W = cvs._w, H = cvs._h, pad = 26, mid = H / 2, amp = (H - 2 * pad) / 2, T = 1;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = cv('--line'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad, mid); ctx.lineTo(W - pad, mid); ctx.stroke();

    // sinyal asli
    ctx.strokeStyle = cv('--accent'); ctx.lineWidth = 2; ctx.beginPath();
    for (var i = 0; i <= 600; i++) {
      var t = i / 600 * T, x = pad + (i / 600) * (W - 2 * pad), y = mid - amp * Math.sin(2 * Math.PI * f * t);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();

    // alias: f_alias = |f - fs*round(f/fs)|
    var fa = Math.abs(f - fs * Math.round(f / fs));
    var aliasing = fs < 2 * f;
    if (aliasing) {
      ctx.strokeStyle = cv('--accent-2'); ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath();
      for (var j = 0; j <= 600; j++) {
        var t2 = j / 600 * T, x2 = pad + (j / 600) * (W - 2 * pad);
        var y2 = mid - amp * Math.sin(2 * Math.PI * fa * t2) * (Math.cos(Math.PI * Math.round(f / fs)) >= 0 ? 1 : -1);
        j ? ctx.lineTo(x2, y2) : ctx.moveTo(x2, y2);
      }
      ctx.stroke(); ctx.setLineDash([]);
    }

    // titik cuplik
    var n = Math.floor(fs * T);
    for (var k = 0; k <= n; k++) {
      var tk = k / fs; if (tk > T) break;
      var xk = pad + tk * (W - 2 * pad), yk = mid - amp * Math.sin(2 * Math.PI * f * tk);
      ctx.beginPath(); ctx.arc(xk, yk, 3.4, 0, 6.2832);
      ctx.fillStyle = cv('--ink'); ctx.fill();
      ctx.strokeStyle = cv('--line'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(xk, mid); ctx.lineTo(xk, yk); ctx.stroke();
    }
    ctx.fillStyle = cv('--faint'); ctx.font = '11px system-ui';
    ctx.fillText('1 detik', W - pad - 42, H - 8);

    ro.innerHTML =
      '<div class="r"><span class="k">Nyquist rate</span><span class="v">' + (2 * f) + ' Hz</span></div>' +
      '<div class="r"><span class="k">Laju cuplik</span><span class="v">' + fs + ' Hz</span></div>' +
      '<div class="r"><span class="k">Status</span><span class="v" style="font-size:13px;color:' + (aliasing ? cv('--warn') : cv('--ok')) + '">' +
      (aliasing ? 'ALIASING' : 'AMAN') + '</span></div>' +
      (aliasing ? '<div class="r"><span class="k">Frekuensi semu</span><span class="v">' + fmt(fa, 1) + ' Hz</span></div>' : '');
  }
  fS.oninput = draw; sS.oninput = draw; draw();
  host._redraw = draw;
};

/* ============================================================
   5 · Fitur domain waktu
   ============================================================ */
PKA.widgets.audioFeatures = function (host) {
  var body = shell(host, 'Hitung sendiri: average energy, ZCR, silence ratio', 'hitung',
    '<div class="ctrl">' +
    '<div class="f"><label>Frekuensi nada <output id="af-fo">6</output></label><input type="range" id="af-f" min="2" max="30" step="1" value="6"></div>' +
    '<div class="f"><label>Amplitudo <output id="af-ao">0,80</output></label><input type="range" id="af-a" min="5" max="100" step="5" value="80"></div>' +
    '<div class="f"><label>Derau <output id="af-no">0,05</output></label><input type="range" id="af-n" min="0" max="60" step="2" value="5"></div>' +
    '<div class="f"><label>Porsi hening <output id="af-so">30%</output></label><input type="range" id="af-s" min="0" max="80" step="5" value="30"></div>' +
    '</div><div id="af-c"></div><div class="readout" id="af-r"></div>',
    'Perhatikan: menaikkan derau menaikkan ZCR dengan tajam walau nadanya tidak berubah — itu sebabnya ZCR tinggi diasosiasikan dengan bunyi desis. Ambang hening dipasang pada |x| &lt; 0,05.');
  var ids = ['f', 'a', 'n', 's'], S = {};
  ids.forEach(function (i) { S[i] = body.querySelector('#af-' + i); });
  var O = {}; ids.forEach(function (i) { O[i] = body.querySelector('#af-' + i + 'o'); });
  var ro = body.querySelector('#af-r');
  var ctx = mkCanvas(body.querySelector('#af-c'), 640, 190), cvs = body.querySelector('#af-c canvas');

  function draw() {
    var f = +S.f.value, A = +S.a.value / 100, nz = +S.n.value / 100, sil = +S.s.value / 100;
    O.f.textContent = f; O.a.textContent = fmt(A, 2); O.n.textContent = fmt(nz, 2); O.s.textContent = (+S.s.value) + '%';
    var N = 512, x = new Float64Array(N), r = rng(99);
    for (var i = 0; i < N; i++) {
      var t = i / N;
      var active = (t < (1 - sil) * 0.55) || (t > 0.62 && t < 0.62 + (1 - sil) * 0.38);
      x[i] = (active ? A * Math.sin(2 * Math.PI * f * t) : 0) + nz * gauss(r) * 0.5;
      x[i] = Math.max(-1, Math.min(1, x[i]));
    }
    var energy = 0, zc = 0, silent = 0, TH = 0.05;
    for (var j = 0; j < N; j++) {
      energy += x[j] * x[j];
      if (Math.abs(x[j]) < TH) silent++;
      if (j > 0 && ((x[j] > 0 && x[j - 1] < 0) || (x[j] < 0 && x[j - 1] > 0))) zc++;
    }
    energy /= N;
    var zcr = zc / (N - 1), sr = silent / N;

    var W = cvs._w, H = cvs._h, pad = 12, mid = H / 2, amp = (H - 2 * pad) / 2;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    // silence band
    ctx.fillStyle = 'rgba(140,140,140,.16)';
    ctx.fillRect(pad, mid - amp * TH, W - 2 * pad, 2 * amp * TH);
    ctx.strokeStyle = cv('--line'); ctx.beginPath(); ctx.moveTo(pad, mid); ctx.lineTo(W - pad, mid); ctx.stroke();
    ctx.strokeStyle = cv('--accent'); ctx.lineWidth = 1.4; ctx.beginPath();
    for (var k = 0; k < N; k++) {
      var px = pad + k / (N - 1) * (W - 2 * pad), py = mid - x[k] * amp;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = cv('--faint'); ctx.font = '10.5px system-ui';
    ctx.fillText('pita hening |x| < 0,05', pad + 4, mid - amp * TH - 4);

    ro.innerHTML =
      '<div class="r"><span class="k">Average energy</span><span class="v">' + fmt(energy, 3) + '</span></div>' +
      '<div class="r"><span class="k">Zero crossings</span><span class="v">' + zc + '</span></div>' +
      '<div class="r"><span class="k">ZCR</span><span class="v">' + fmt(zcr, 3) + '</span></div>' +
      '<div class="r"><span class="k">Silence ratio</span><span class="v">' + fmt(sr * 100, 1) + '%</span></div>';
  }
  ids.forEach(function (i) { S[i].oninput = draw; });
  draw(); host._redraw = draw;
};

/* ============================================================
   6 · Spektrogram (DFT sungguhan)
   ============================================================ */
PKA.widgets.spectrogram = function (host) {
  var body = shell(host, 'Spektrogram dihitung dengan DFT', 'hitung',
    '<div class="ctrl"><div><label>Jenis sinyal</label><div class="seg" id="sp-seg">' +
    '<button data-k="0" class="on">Nada tetap</button><button data-k="1">Chirp naik</button>' +
    '<button data-k="2">Dua nada</button><button data-k="3">Nada + desis</button></div></div>' +
    '<div class="f"><label>Panjang frame <output id="sp-wo">64</output> sampel</label><input type="range" id="sp-w" min="32" max="128" step="32" value="64"></div></div>' +
    '<div id="sp-c"></div>',
    'Sumbu horizontal = waktu, sumbu vertikal = frekuensi, warna = intensitas (makin terang makin besar daya). Frame pendek memberi resolusi waktu baik tetapi frekuensi kabur — dan sebaliknya.');
  var seg = body.querySelector('#sp-seg'), wS = body.querySelector('#sp-w'), wO = body.querySelector('#sp-wo');
  var ctx = mkCanvas(body.querySelector('#sp-c'), 640, 260), cvs = body.querySelector('#sp-c canvas');
  var kind = 0;

  function dft(frame) {
    var N = frame.length, half = N >> 1, out = new Float64Array(half);
    for (var k = 0; k < half; k++) {
      var re = 0, im = 0;
      for (var n = 0; n < N; n++) {
        var a = -2 * Math.PI * k * n / N;
        re += frame[n] * Math.cos(a); im += frame[n] * Math.sin(a);
      }
      out[k] = Math.sqrt(re * re + im * im) / N;
    }
    return out;
  }
  function draw() {
    var FR = +wS.value; wO.textContent = FR;
    var N = 1024, sig = new Float64Array(N), r = rng(5);
    for (var i = 0; i < N; i++) {
      var t = i / N;
      if (kind === 0) sig[i] = Math.sin(2 * Math.PI * 60 * t);
      else if (kind === 1) sig[i] = Math.sin(2 * Math.PI * (10 + 140 * t) * t);
      else if (kind === 2) sig[i] = 0.7 * Math.sin(2 * Math.PI * 30 * t) + 0.7 * Math.sin(2 * Math.PI * 110 * t);
      else sig[i] = 0.8 * Math.sin(2 * Math.PI * 45 * t) + (t > 0.55 && t < 0.8 ? 0.6 * gauss(r) * 0.5 : 0);
    }
    var hop = Math.max(8, FR >> 1), cols = [], maxv = 1e-9;
    for (var s = 0; s + FR <= N; s += hop) {
      var fr = new Float64Array(FR);
      for (var j = 0; j < FR; j++) fr[j] = sig[s + j] * (0.54 - 0.46 * Math.cos(2 * Math.PI * j / (FR - 1)));
      var m = dft(fr); cols.push(m);
      for (var q = 0; q < m.length; q++) if (m[q] > maxv) maxv = m[q];
    }
    var W = cvs._w, H = cvs._h, L = 46, B = 22;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    var pw = (W - L - 8) / cols.length, bins = cols[0].length, ph = (H - B - 8) / bins;
    for (var c = 0; c < cols.length; c++) {
      for (var b = 0; b < bins; b++) {
        var v = Math.pow(cols[c][b] / maxv, 0.42);
        // palet gelap→terang (viridis sederhana)
        var R = Math.round(40 + 215 * Math.pow(v, 1.6));
        var G = Math.round(30 + 190 * v);
        var Bl = Math.round(90 + 60 * v - 60 * v * v);
        ctx.fillStyle = 'rgb(' + R + ',' + G + ',' + Bl + ')';
        ctx.fillRect(L + c * pw, 8 + (bins - 1 - b) * ph, Math.ceil(pw), Math.ceil(ph));
      }
    }
    ctx.fillStyle = cv('--muted'); ctx.font = '10.5px system-ui';
    ctx.fillText('frek.', 6, 16); ctx.fillText('tinggi', 4, 28);
    ctx.fillText('rendah', 4, H - B - 2);
    ctx.fillText('waktu →', W - 60, H - 6);
    ctx.fillText(cols.length + ' frame × ' + bins + ' bin', L + 4, H - 6);
  }
  Array.prototype.forEach.call(seg.children, function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); kind = +b.dataset.k; draw();
    };
  });
  wS.oninput = draw; draw(); host._redraw = draw;
};

/* ============================================================
   7 · Lokasi injeksi fitur
   ============================================================ */
PKA.widgets.injectionLocation = function (host) {
  var locs = [
    { n: 'Lokasi 1 — di dalam conv/residual/dense block', v: 'Tidak cocok', c: 'r', d: 'Dimensi fitur hand-crafted tidak cocok dengan peta fitur konvolusi, sehingga penggabungan sulit dilakukan.' },
    { n: 'Lokasi 2 — setelah flatten / GAP', v: 'Cocok untuk ResNet & DenseNet', c: 'b', d: 'Keduanya memakai global average pooling dan langsung menuju softmax, jadi titik ini praktis sama dengan FC terakhir.' },
    { n: 'Lokasi 3 — FC internal', v: 'Dapat melemahkan', c: 'r', d: 'Fitur tradisional masih harus melewati beberapa lapisan FC lagi, sehingga pengaruhnya bisa luntur sebelum sampai ke keputusan.' },
    { n: 'Lokasi 4 — FC terakhir', v: 'Direkomendasikan', c: 'g', d: 'Fitur tradisional langsung berkontribusi pada keputusan akhir tanpa dilemahkan lapisan berikutnya. Inilah praktik terbaik yang disimpulkan paper.' }
  ];
  var body = shell(host, 'Di mana fitur hand-crafted disuntikkan?', 'eksplorasi',
    '<div id="il-row" style="display:grid;gap:7px;margin-bottom:14px"></div>' +
    '<div id="il-det" class="card flat" style="margin:0;min-height:86px"></div>',
    'Paper menyimpulkan: injeksi pada FC terakhir dengan mode DUW-Cat-FN.');
  var row = body.querySelector('#il-row'), det = body.querySelector('#il-det');
  function show(k) {
    Array.prototype.forEach.call(row.children, function (c, j) { c.style.borderColor = j === k ? cv('--accent') : cv('--line-strong'); c.style.background = j === k ? cv('--accent-soft') : cv('--surface'); });
    det.innerHTML = '<h4 style="margin-top:0">' + locs[k].n + ' <span class="pill ' + locs[k].c + '">' + locs[k].v + '</span></h4><p style="margin-bottom:0">' + locs[k].d + '</p>';
  }
  locs.forEach(function (l, k) {
    var b = el('button', 'btn', '<span style="display:block;text-align:left">' + l.n + '</span>');
    b.style.width = '100%'; b.style.textAlign = 'left';
    b.onclick = function () { show(k); };
    row.appendChild(b);
  });
  show(3);
};

/* ============================================================
   8 · Hasil injeksi SAR
   ============================================================ */
PKA.widgets.sarResults = function (host) {
  var data = {
    open: { label: 'OpenSARShip-1.0 (3 kelas)', rows: [
      ['AlexNet', 70.05, 75.51, 'LRCS'], ['VGGNet', 70.51, 76.76, 'HOG'],
      ['ResNet', 72.54, 76.52, 'PAFs'], ['DenseNet', 74.96, 78.00, 'LRCS']] },
    fusar: { label: 'FUSAR-Ship (7 kelas)', rows: [
      ['AlexNet', 77.42, 84.17, 'LRCS'], ['VGGNet', 80.75, 85.91, 'PAFs'],
      ['ResNet', 81.20, 86.21, 'NGFs'], ['DenseNet', 84.14, 86.86, 'LRCS']] }
  };
  var body = shell(host, 'Akurasi sebelum vs sesudah injeksi', 'data',
    '<div class="ctrl"><div class="seg" id="sr-seg"><button data-k="open" class="on">OpenSARShip-1.0</button><button data-k="fusar">FUSAR-Ship</button></div></div>' +
    '<div id="sr-c"></div>',
    'Sumber: Table 4 dan Table 5 paper. Batang terang = backbone asli, batang gelap = hasil terbaik setelah injeksi; label di ujung menunjukkan fitur hand-crafted terbaik untuk backbone itu.');
  var seg = body.querySelector('#sr-seg'), wrap = body.querySelector('#sr-c');
  var ctx = mkCanvas(wrap, 640, 280), cvs = wrap.querySelector('canvas');
  var key = 'open';

  function draw() {
    var d = data[key], rows = d.rows;
    var W = cvs._w, H = cvs._h, L = 76, R = 16, T = 26, B = 34;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    var lo = 65, hi = 92, pw = W - L - R;
    function X(v) { return L + (v - lo) / (hi - lo) * pw; }
    ctx.strokeStyle = cv('--line'); ctx.fillStyle = cv('--faint'); ctx.font = '10.5px system-ui';
    for (var g = 65; g <= 90; g += 5) {
      ctx.beginPath(); ctx.moveTo(X(g), T - 6); ctx.lineTo(X(g), H - B); ctx.stroke();
      ctx.fillText(g + '%', X(g) - 10, H - B + 14);
    }
    var rh = (H - T - B) / rows.length;
    rows.forEach(function (r, i) {
      var y = T + i * rh + 6, bh = (rh - 18) / 2;
      ctx.fillStyle = cv('--ink'); ctx.font = '600 12px system-ui';
      ctx.fillText(r[0], 6, y + bh);
      ctx.fillStyle = cv('--accent-soft'); ctx.strokeStyle = cv('--accent'); ctx.lineWidth = 1;
      ctx.fillRect(L, y, X(r[1]) - L, bh); ctx.strokeRect(L, y, X(r[1]) - L, bh);
      ctx.fillStyle = cv('--accent'); ctx.font = '10.5px system-ui';
      ctx.fillText(fmt(r[1], 2), X(r[1]) + 5, y + bh - 2);
      ctx.fillStyle = cv('--accent-2');
      ctx.fillRect(L, y + bh + 3, X(r[2]) - L, bh);
      ctx.fillStyle = cv('--accent-2'); ctx.font = '600 10.5px system-ui';
      ctx.fillText(fmt(r[2], 2) + '  (' + r[3] + ', +' + fmt(r[2] - r[1], 2) + ')', X(r[2]) + 5, y + 2 * bh + 1);
    });
    ctx.fillStyle = cv('--muted'); ctx.font = '600 11.5px system-ui';
    ctx.fillText(d.label, L, 14);
  }
  Array.prototype.forEach.call(seg.children, function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); key = b.dataset.k; draw();
    };
  });
  draw(); host._redraw = draw;
};

/* ============================================================
   9 · Tahap fusi multimodal
   ============================================================ */
PKA.widgets.fusionStage = function (host) {
  var info = {
    early: { t: 'Early fusion — tingkat data', g: 'Sangat halus',
      d: 'Terjadi pada tahap input tiap cabang. Data mentah dipetakan ke ruang bersama lewat alignment dan translation, lalu digabung sebelum masuk backbone bersama. Hasilnya bentuk data yang lebih kaya dan ekspresif.',
      p: 'Cepat membangun relasi antar modalitas dan memanfaatkan informasi berharga dari banyak modalitas.',
      m: 'Kebutuhan komputasi lebih tinggi karena fusi terjadi pada dimensi data mentah yang besar.',
      ex: 'Vora dkk., PointPainting — fitur semantik citra difusikan ke titik LiDAR.' },
    deep: { t: 'Deep fusion — tingkat fitur', g: 'Halus',
      d: 'Terjadi pada tahap ekstraksi fitur. Tiap modalitas diproses backbone-nya sendiri menghasilkan fitur, lalu fitur dicampur di ruang fitur untuk saling menutupi kekurangan sebelum tahap prediksi.',
      p: 'Granularitas lebih kasar dari early fusion sehingga kebutuhan perangkat keras lebih rendah.',
      m: 'Risiko dimension explosion — performa turun dan informasi hilang bila dimensi fitur membengkak.',
      ex: 'Huang dkk., EPNet — fitur citra dan fitur titik dirangkai bertingkat.' },
    late: { t: 'Late fusion — tingkat keputusan', g: 'Kasar',
      d: 'Tiap modalitas punya cabang jaringan dan model prediksi sendiri. Keputusan akhir diperoleh dengan menggabungkan keluaran semua cabang, tanpa perlu menyelaraskan data mentah.',
      p: 'Memanfaatkan informasi keputusan tiap cabang secara independen; arsitekturnya lebih modular.',
      m: 'Sepenuhnya bergantung pada informasi unimodal — objek bisa terlewat atau salah terdeteksi.',
      ex: 'Pang dkk., CLOCs — kandidat objek kamera dan LiDAR digabung di tahap akhir.' },
    hybrid: { t: 'Hybrid fusion — gabungan bertingkat', g: 'Campuran',
      d: 'Menggabungkan informasi tingkat keputusan dari satu cabang dengan informasi tingkat data/fitur dari cabang lain, membentuk hubungan berjenjang (cascade). Biasanya satu cabang dominan, yang lain memberi informasi pendukung.',
      p: 'Menggabungkan kekuatan early, deep, dan late fusion sekaligus menutupi kelemahan fusi satu tingkat.',
      m: 'Kompleksitas struktur model dan kesulitan pelatihan naik signifikan.',
      ex: 'Dipakai luas ketika akurasi dan ketangguhan sangat dituntut (derau tinggi atau data hilang).' }
  };
  var body = shell(host, 'Di titik mana fusi terjadi?', 'eksplorasi',
    '<div class="svgwrap"><svg viewBox="0 0 700 150" id="fs-svg">' +
    '<defs><marker id="fsa" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#999"/></marker></defs>' +
    '<g font-family="system-ui" font-size="11.5" text-anchor="middle">' +
    '<rect x="8" y="52" width="96" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/><text x="56" y="77" fill="var(--ink)">Input mentah</text>' +
    '<line x1="108" y1="73" x2="146" y2="73" stroke="#999" marker-end="url(#fsa)"/>' +
    '<rect x="150" y="52" width="110" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/><text x="205" y="77" fill="var(--ink)">Preprocessing</text>' +
    '<line x1="264" y1="73" x2="302" y2="73" stroke="#999" marker-end="url(#fsa)"/>' +
    '<rect x="306" y="52" width="118" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/><text x="365" y="70" fill="var(--ink)">Backbone /</text><text x="365" y="85" fill="var(--ink)">ekstraksi fitur</text>' +
    '<line x1="428" y1="73" x2="466" y2="73" stroke="#999" marker-end="url(#fsa)"/>' +
    '<rect x="470" y="52" width="110" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/><text x="525" y="70" fill="var(--ink)">Model</text><text x="525" y="85" fill="var(--ink)">prediksi</text>' +
    '<line x1="584" y1="73" x2="614" y2="73" stroke="#999" marker-end="url(#fsa)"/>' +
    '<rect x="618" y="52" width="74" height="42" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/><text x="655" y="77" fill="var(--ink)">Output</text>' +
    '<g class="hot" data-k="early"><circle cx="127" cy="73" r="13" fill="var(--accent)"/><text x="127" y="77" fill="#fff" font-weight="700" font-size="11">E</text><text x="127" y="34" fill="var(--accent)" font-size="10.5" font-weight="700">EARLY</text></g>' +
    '<g class="hot" data-k="deep"><circle cx="447" cy="73" r="13" fill="var(--accent-2)"/><text x="447" y="77" fill="#fff" font-weight="700" font-size="11">D</text><text x="447" y="34" fill="var(--accent-2)" font-size="10.5" font-weight="700">DEEP</text></g>' +
    '<g class="hot" data-k="late"><circle cx="600" cy="73" r="13" fill="var(--violet)"/><text x="600" y="77" fill="#fff" font-weight="700" font-size="11">L</text><text x="600" y="34" fill="var(--violet)" font-size="10.5" font-weight="700">LATE</text></g>' +
    '<g class="hot" data-k="hybrid"><rect x="300" y="116" width="130" height="24" rx="12" fill="var(--ok-soft)" stroke="var(--ok)"/><text x="365" y="132" fill="var(--ok)" font-weight="700" font-size="10.5">HYBRID (campuran)</text></g>' +
    '</g></svg></div>' +
    '<div id="fs-det" class="card flat" style="margin:14px 0 0"></div>',
    'Klik huruf E, D, L, atau kotak HYBRID untuk melihat detailnya.');
  var det = body.querySelector('#fs-det');
  function show(k) {
    var o = info[k];
    det.innerHTML = '<h4 style="margin-top:0">' + o.t + ' <span class="pill">granularitas: ' + o.g + '</span></h4><p>' + o.d + '</p>' +
      '<div class="grid c2" style="margin:10px 0 0"><div class="mini" style="border-color:var(--ok)"><h6>Kelebihan</h6><p>' + o.p + '</p></div>' +
      '<div class="mini" style="border-color:var(--warn)"><h6>Kekurangan</h6><p>' + o.m + '</p></div></div>' +
      '<p style="margin:12px 0 0;font-size:13.5px;color:var(--muted)"><strong>Contoh riset:</strong> ' + o.ex + '</p>';
  }
  body.querySelectorAll('.hot').forEach(function (g) { g.onclick = function () { show(g.dataset.k); }; });
  show('early');
};

/* ============================================================
   10 · Pangsa aplikasi riset multimodal
   ============================================================ */
PKA.widgets.appShare = function (host) {
  var rows = [['Autonomous driving', 24], ['Smart healthcare', 20], ['Sentiment analysis', 17],
    ['Human-computer interaction', 13], ['Social network', 9], ['Industrial monitoring', 7],
    ['Agriculture', 5], ['Virtual reality', 3], ['Intelligent education', 2]];
  var body = shell(host, 'Pangsa riset multimodal menurut bidang aplikasi (2018–2023)', 'data',
    '<div id="as-c"></div>', 'Tiga bidang teratas — autonomous driving, smart healthcare, sentiment analysis — adalah fokus utama survei. Sumber: Fig. 9 Jiao dkk. (2024).');
  var ctx = mkCanvas(body.querySelector('#as-c'), 640, 300), cvs = body.querySelector('#as-c canvas');
  function draw() {
    var W = cvs._w, H = cvs._h, L = 176, R = 44, T = 10, B = 10;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    var rh = (H - T - B) / rows.length, pw = W - L - R, mx = 25;
    rows.forEach(function (r, i) {
      var y = T + i * rh, bh = rh - 9;
      ctx.fillStyle = cv('--ink'); ctx.font = '12px system-ui'; ctx.textAlign = 'right';
      ctx.fillText(r[0], L - 10, y + bh * 0.72);
      ctx.textAlign = 'left';
      var w = r[1] / mx * pw;
      ctx.fillStyle = i < 3 ? cv('--accent') : cv('--accent-soft');
      ctx.strokeStyle = cv('--accent'); ctx.lineWidth = 1;
      ctx.fillRect(L, y, w, bh);
      if (i >= 3) ctx.strokeRect(L, y, w, bh);
      ctx.fillStyle = cv('--ink'); ctx.font = '600 12px system-ui';
      ctx.fillText(r[1] + '%', L + w + 7, y + bh * 0.76);
    });
  }
  draw(); host._redraw = draw;
};

/* ============================================================
   11 · FGSM pada classifier linear sungguhan
   ============================================================ */
PKA.widgets.fgsmDemo = function (host) {
  var body = shell(host, 'FGSM: gradien dihitung sungguhan', 'simulasi',
    '<div class="ctrl"><div class="f"><label>Besar derau ε <output id="fg-o">0,00</output></label>' +
    '<input type="range" id="fg-e" min="0" max="40" step="1" value="0"></div>' +
    '<div><label>Mode</label><div class="seg" id="fg-seg"><button data-k="0" class="on">Non-targeted</button><button data-k="1">Targeted</button></div></div></div>' +
    '<div id="fg-c"></div><div class="readout" id="fg-r"></div>',
    'Classifier: regresi logistik 8×8 piksel, bobot w tetap. Gradien loss terhadap citra = (p−y)·w, sehingga sign-nya persis −sign(w) untuk kelas benar. Geser ε dan lihat keyakinan model berbalik padahal citranya hampir tidak berubah.');
  var S = body.querySelector('#fg-e'), O = body.querySelector('#fg-o'),
      seg = body.querySelector('#fg-seg'), ro = body.querySelector('#fg-r');
  var ctx = mkCanvas(body.querySelector('#fg-c'), 640, 200), cvs = body.querySelector('#fg-c canvas');
  var G = 8, mode = 0;
  // citra "X" vs "O"; bobot linear dirancang mendeteksi diagonal
  var x0 = new Float64Array(G * G), w = new Float64Array(G * G), b = -9.5;
  (function init() {
    var r = rng(3);
    for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) {
      var k = i * G + j;
      var diag = (i === j || i === G - 1 - j) ? 0.95 : 0.08;
      x0[k] = Math.min(1, Math.max(0, diag + gauss(r) * 0.035));
      w[k] = ((i === j || i === G - 1 - j) ? 1 : -0.38) + gauss(r) * 0.06;
    }
  })();
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  function dot(a, c) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * c[i]; return s; }

  function grid(ox, oy, cell, arr, title, signed) {
    for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) {
      var v = arr[i * G + j];
      if (signed) {
        var t = (v + 1) / 2;
        ctx.fillStyle = 'rgb(' + Math.round(40 + 200 * t) + ',' + Math.round(70 + 90 * Math.abs(v)) + ',' + Math.round(240 - 200 * t) + ')';
      } else {
        var g = Math.round(255 * Math.min(1, Math.max(0, v)));
        ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
      }
      ctx.fillRect(ox + j * cell, oy + i * cell, cell, cell);
    }
    ctx.strokeStyle = cv('--line-strong'); ctx.lineWidth = 1;
    ctx.strokeRect(ox, oy, G * cell, G * cell);
    ctx.fillStyle = cv('--muted'); ctx.font = '600 11.5px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(title, ox + G * cell / 2, oy + G * cell + 16);
    ctx.textAlign = 'left';
  }
  function draw() {
    var eps = +S.value / 100; O.textContent = fmt(eps, 2);
    var z0 = dot(x0, w) + b, p0 = sig(z0);
    // gradien loss untuk label benar y=1 : dL/dx = (p-1)*w
    var sgn = new Float64Array(G * G), adv = new Float64Array(G * G);
    for (var k = 0; k < G * G; k++) {
      var gk = (p0 - 1) * w[k];
      var s = gk > 0 ? 1 : (gk < 0 ? -1 : 0);
      if (mode === 1) s = -s; // targeted: turunkan loss kelas target (kelas 0)
      sgn[k] = s;
      adv[k] = Math.min(1, Math.max(0, x0[k] + eps * s));
    }
    var p1 = sig(dot(adv, w) + b);
    var W = cvs._w, H = cvs._h;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    var cell = 15, oy = 24;
    grid(44, oy, cell, x0, 'x asli', false);
    ctx.fillStyle = cv('--ink'); ctx.font = '20px system-ui'; ctx.fillText('+', 188, oy + 66);
    grid(214, oy, cell, sgn, 'ε · sign(∇ₓℒ)', true);
    ctx.fillStyle = cv('--ink'); ctx.fillText('=', 358, oy + 66);
    grid(384, oy, cell, adv, 'x_adv', false);
    // bar keyakinan
    var bx = 520, bw = 96;
    ctx.fillStyle = cv('--muted'); ctx.font = '11px system-ui';
    ctx.fillText('keyakinan kelas benar', bx, oy + 2);
    ctx.fillStyle = cv('--line'); ctx.fillRect(bx, oy + 14, bw, 14);
    ctx.fillStyle = cv('--accent'); ctx.fillRect(bx, oy + 14, bw * p0, 14);
    ctx.fillStyle = cv('--ink'); ctx.font = '600 11px system-ui';
    ctx.fillText('asli ' + fmt(p0 * 100, 1) + '%', bx, oy + 42);
    ctx.fillStyle = cv('--line'); ctx.fillRect(bx, oy + 54, bw, 14);
    ctx.fillStyle = p1 < .5 ? cv('--warn') : cv('--accent-2'); ctx.fillRect(bx, oy + 54, bw * p1, 14);
    ctx.fillStyle = cv('--ink');
    ctx.fillText('x_adv ' + fmt(p1 * 100, 1) + '%', bx, oy + 82);
    ctx.fillStyle = p1 < .5 ? cv('--warn') : cv('--ok'); ctx.font = '700 12px system-ui';
    ctx.fillText(p1 < .5 ? 'SALAH KLASIFIKASI' : 'masih benar', bx, oy + 108);

    var linf = eps, l0 = 0; for (var q = 0; q < G * G; q++) if (Math.abs(adv[q] - x0[q]) > 1e-9) l0++;
    ro.innerHTML =
      '<div class="r"><span class="k">p(kelas benar)</span><span class="v">' + fmt(p1 * 100, 1) + '%</span></div>' +
      '<div class="r"><span class="k">Norma ℓ∞</span><span class="v">' + fmt(linf, 2) + '</span></div>' +
      '<div class="r"><span class="k">Norma ℓ₀</span><span class="v">' + l0 + ' / 64</span></div>' +
      '<div class="r"><span class="k">Putusan</span><span class="v" style="font-size:13px;color:' + (p1 < .5 ? cv('--warn') : cv('--ok')) + '">' + (p1 < .5 ? 'tertipu' : 'bertahan') + '</span></div>';
  }
  S.oninput = draw;
  Array.prototype.forEach.call(seg.children, function (bn) {
    bn.onclick = function () {
      Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('on'); });
      bn.classList.add('on'); mode = +bn.dataset.k; draw();
    };
  });
  draw(); host._redraw = draw;
};

/* ============================================================
   12 · Kalkulator odds ratio
   ============================================================ */
PKA.widgets.oddsRatio = function (host) {
  var body = shell(host, 'Dari koefisien beta ke odds ratio', 'hitung',
    '<div class="ctrl"><div class="f"><label>Koefisien β (log odds) <output id="or-o">0,00</output></label>' +
    '<input type="range" id="or-b" min="-200" max="300" step="5" value="0"></div></div>' +
    '<div class="readout" id="or-r"></div><p id="or-t" style="margin:14px 0 0;font-size:15px"></p>',
    'Rumusnya: OR = exp(β). Perubahan odds dalam persen = (OR − 1) × 100%. Nilai netralnya OR = 1, yang berarti β = 0.');
  var S = body.querySelector('#or-b'), O = body.querySelector('#or-o'),
      ro = body.querySelector('#or-r'), tx = body.querySelector('#or-t');
  function draw() {
    var b = +S.value / 100, or = Math.exp(b), pct = (or - 1) * 100;
    O.textContent = fmt(b, 2);
    ro.innerHTML =
      '<div class="r"><span class="k">β</span><span class="v">' + fmt(b, 2) + '</span></div>' +
      '<div class="r"><span class="k">OR = exp(β)</span><span class="v">' + fmt(or, 3) + '</span></div>' +
      '<div class="r"><span class="k">Perubahan odds</span><span class="v" style="color:' + (pct >= 0 ? cv('--accent-2') : cv('--accent')) + '">' + (pct >= 0 ? '+' : '') + fmt(pct, 1) + '%</span></div>';
    var s;
    if (Math.abs(b) < 0.03) s = '<strong>OR ≈ 1</strong> — odds kedua kelompok praktis sama; tidak ada hubungan.';
    else if (b > 0) s = '<strong>OR &gt; 1</strong> — odds <strong>' + fmt(or, 2) + ' kali lipat</strong> pada kelompok yang dibandingkan, atau naik ' + fmt(pct, 1) + '%.';
    else s = '<strong>OR &lt; 1</strong> — odds <strong>turun ' + fmt(-pct, 1) + '%</strong> pada kelompok yang dibandingkan.';
    tx.innerHTML = s + ' <span style="color:var(--muted)">Contoh dari artikel: β usia menghasilkan OR = 0,946, yaitu penurunan odds 5,4% tiap tambahan 1 tahun.</span>';
  }
  S.oninput = draw; draw();
};

/* ============================================================
   13 · SVM margin (hinge loss + gradient descent)
   ============================================================ */
PKA.widgets.svmMargin = function (host) {
  var body = shell(host, 'Soft margin SVM — geser parameter C', 'simulasi',
    '<div class="ctrl"><div class="f"><label>Parameter C <output id="sv-o">1,0</output></label>' +
    '<input type="range" id="sv-c" min="-6" max="20" step="1" value="0"></div>' +
    '<div><label>&nbsp;</label><button class="btn sm" id="sv-n">Data baru</button></div></div>' +
    '<div id="sv-cv"></div><div class="readout" id="sv-r"></div>',
    'Garis tebal = hyperplane, garis putus-putus = batas margin, titik berlingkar = support vector (titik dengan y·f(x) ≤ 1). C kecil → margin lebar dan toleran; C besar → margin sempit dan berusaha nol kesalahan.');
  var S = body.querySelector('#sv-c'), O = body.querySelector('#sv-o'),
      NB = body.querySelector('#sv-n'), ro = body.querySelector('#sv-r');
  var ctx = mkCanvas(body.querySelector('#sv-cv'), 620, 300), cvs = body.querySelector('#sv-cv canvas');
  var pts = [], seed = 11;

  function gen() {
    var r = rng(seed); pts = [];
    for (var i = 0; i < 44; i++) {
      var c = i % 2 ? 1 : -1;
      var cx = c > 0 ? 0.68 : 0.32, cy = c > 0 ? 0.66 : 0.34;
      pts.push({ x: cx + gauss(r) * 0.105, y: cy + gauss(r) * 0.105, c: c });
    }
  }
  function train(C) {
    var w1 = 0, w2 = 0, b = 0, n = pts.length;
    for (var it = 0; it < 4000; it++) {
      var lr = 0.5 / (1 + it * 0.01);
      var g1 = w1, g2 = w2, gb = 0;
      for (var i = 0; i < n; i++) {
        var p = pts[i], m = p.c * (w1 * p.x + w2 * p.y + b);
        if (m < 1) { g1 -= C * p.c * p.x; g2 -= C * p.c * p.y; gb -= C * p.c; }
      }
      w1 -= lr * g1 / n * 4; w2 -= lr * g2 / n * 4; b -= lr * gb / n * 4;
    }
    return { w1: w1, w2: w2, b: b };
  }
  function draw() {
    var C = Math.pow(10, +S.value / 10);
    O.textContent = C >= 1 ? fmt(C, C >= 10 ? 0 : 1) : fmt(C, 2);
    var m = train(C);
    var W = cvs._w, H = cvs._h, pad = 12;
    function SX(x) { return pad + x * (W - 2 * pad); }
    function SY(y) { return pad + (1 - y) * (H - 2 * pad); }
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    // garis: w1*x + w2*y + b = k
    function line(k, style, dash) {
      ctx.strokeStyle = style; ctx.setLineDash(dash || []);
      ctx.lineWidth = dash ? 1.3 : 2.2; ctx.beginPath();
      var drawn = 0;
      for (var xi = -0.2; xi <= 1.2; xi += 0.005) {
        if (Math.abs(m.w2) < 1e-9) break;
        var yi = (k - m.b - m.w1 * xi) / m.w2;
        if (yi < -0.2 || yi > 1.2) { drawn = 0; continue; }
        var X = SX(xi), Y = SY(yi);
        drawn ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); drawn = 1;
      }
      ctx.stroke(); ctx.setLineDash([]);
    }
    line(1, cv('--faint'), [5, 4]); line(-1, cv('--faint'), [5, 4]); line(0, cv('--ink'));
    var nsv = 0, err = 0, hinge = 0;
    pts.forEach(function (p) {
      var f = m.w1 * p.x + m.w2 * p.y + m.b, mg = p.c * f;
      var sv = mg <= 1.0001;
      if (sv) nsv++;
      if (mg < 0) err++;
      hinge += Math.max(0, 1 - mg);
      ctx.beginPath(); ctx.arc(SX(p.x), SY(p.y), 4.6, 0, 6.2832);
      ctx.fillStyle = p.c > 0 ? cv('--accent-2') : cv('--accent'); ctx.fill();
      if (sv) { ctx.strokeStyle = cv('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(SX(p.x), SY(p.y), 8, 0, 6.2832); ctx.stroke(); }
    });
    var norm = Math.sqrt(m.w1 * m.w1 + m.w2 * m.w2);
    ro.innerHTML =
      '<div class="r"><span class="k">C</span><span class="v">' + (C >= 1 ? fmt(C, C >= 10 ? 0 : 1) : fmt(C, 2)) + '</span></div>' +
      '<div class="r"><span class="k">Lebar margin 2/‖w‖</span><span class="v">' + fmt(2 / Math.max(norm, 1e-6), 2) + '</span></div>' +
      '<div class="r"><span class="k">Support vector</span><span class="v">' + nsv + '</span></div>' +
      '<div class="r"><span class="k">Salah klasifikasi</span><span class="v">' + err + '</span></div>' +
      '<div class="r"><span class="k">Σ hinge (Σξᵢ)</span><span class="v">' + fmt(hinge, 2) + '</span></div>';
  }
  NB.onclick = function () { seed = Math.floor(Math.random() * 9999) + 1; gen(); draw(); };
  S.oninput = draw;
  gen(); draw(); host._redraw = draw;
};

/* ============================================================
   14 · Kernel trick 1D → 2D
   ============================================================ */
PKA.widgets.kernelTrick = function (host) {
  var body = shell(host, 'Kernel trick: dari 1D ke ruang fitur (x, x²)', 'animasi',
    '<div class="ctrl"><div class="seg" id="kt-seg"><button data-k="0" class="on">Ruang asli (1D)</button><button data-k="1">Ruang fitur (x, x²)</button></div></div>' +
    '<div id="kt-c"></div>',
    'Di 1D, tidak ada satu titik potong yang memisahkan kedua kelas. Setelah dipetakan ke (x, x²), satu garis lurus sudah cukup — inilah inti Teorema Cover dan alasan kernel trick bekerja.');
  var seg = body.querySelector('#kt-seg');
  var ctx = mkCanvas(body.querySelector('#kt-c'), 620, 280), cvs = body.querySelector('#kt-c canvas');
  var mode = 0, t = 0, anim = null;
  var data = [];
  (function () { for (var i = 0; i <= 24; i++) { var x = -2.4 + i * 0.2; data.push({ x: x, c: Math.abs(x) < 1.25 ? 1 : -1 }); } })();

  function render() {
    var W = cvs._w, H = cvs._h, padL = 40, padB = 34, padT = 14, padR = 14;
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    function SX(x) { return padL + (x + 2.6) / 5.2 * (W - padL - padR); }
    function SY(y) { return H - padB - (y / 6.6) * (H - padB - padT); }
    // sumbu
    ctx.strokeStyle = cv('--line-strong'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();
    ctx.fillStyle = cv('--faint'); ctx.font = '11px system-ui';
    ctx.fillText('x', W - padR - 10, H - padB + 16);
    if (t > 0.02) {
      ctx.beginPath(); ctx.moveTo(padL, H - padB); ctx.lineTo(padL, padT); ctx.stroke();
      ctx.save(); ctx.globalAlpha = t; ctx.fillText('x²', padL - 26, padT + 16); ctx.restore();
      // garis pemisah x² = 1.56
      ctx.save(); ctx.globalAlpha = t;
      ctx.strokeStyle = cv('--ink'); ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(padL, SY(1.56)); ctx.lineTo(W - padR, SY(1.56)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = cv('--ink'); ctx.font = '600 11px system-ui';
      ctx.fillText('x² = 1,56  →  satu garis lurus memisahkan', padL + 8, SY(1.56) - 7);
      ctx.restore();
    }
    data.forEach(function (p) {
      var y = t * p.x * p.x;
      ctx.beginPath(); ctx.arc(SX(p.x), SY(y), 5.2, 0, 6.2832);
      ctx.fillStyle = p.c > 0 ? cv('--accent-2') : cv('--accent'); ctx.fill();
      ctx.strokeStyle = cv('--surface'); ctx.lineWidth = 1.2; ctx.stroke();
    });
    if (t < 0.02) {
      ctx.fillStyle = cv('--warn'); ctx.font = '600 12px system-ui';
      ctx.fillText('Tidak ada satu titik potong yang memisahkan biru dari oranye.', padL + 6, padT + 26);
    }
  }
  function animate(target) {
    if (anim) cancelAnimationFrame(anim);
    (function step() {
      t += (target - t) * 0.12;
      if (Math.abs(target - t) < 0.002) t = target;
      render();
      if (t !== target) anim = requestAnimationFrame(step);
    })();
  }
  Array.prototype.forEach.call(seg.children, function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); mode = +b.dataset.k; animate(mode);
    };
  });
  render(); host._redraw = render;
};

/* ============================================================
   15 · Kalkulator Gini
   ============================================================ */
PKA.widgets.giniCalc = function (host) {
  var body = shell(host, 'Kalkulator impuritas Gini', 'hitung',
    '<div class="ctrl"><div class="f"><label>Dari 10 mahasiswa, yang memilih warteg: <output id="gi-o">5</output></label>' +
    '<input type="range" id="gi-n" min="0" max="10" step="1" value="5"></div></div>' +
    '<div id="gi-d" style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px"></div>' +
    '<div class="formula" id="gi-f" style="margin:0"></div><div class="readout" id="gi-r"></div>',
    'Gini = 0 berarti simpul murni sempurna (semua satu kelas) — inilah pertanyaan terbaik. Gini maksimum 0,5 untuk dua kelas, yaitu ketika proporsinya 50:50.');
  var S = body.querySelector('#gi-n'), O = body.querySelector('#gi-o'),
      D = body.querySelector('#gi-d'), F = body.querySelector('#gi-f'), R = body.querySelector('#gi-r');
  function draw() {
    var a = +S.value, b = 10 - a; O.textContent = a;
    var p1 = a / 10, p2 = b / 10, g = 1 - (p1 * p1 + p2 * p2);
    D.innerHTML = '';
    for (var i = 0; i < 10; i++) {
      var d = el('span', '', '');
      d.style.cssText = 'width:26px;height:26px;border-radius:50%;display:inline-block;background:' +
        (i < a ? cv('--accent') : cv('--accent-2'));
      D.appendChild(d);
    }
    F.textContent = 'Gini = 1 − (' + fmt(p1, 1) + '² + ' + fmt(p2, 1) + '²) = 1 − (' +
      fmt(p1 * p1, 2) + ' + ' + fmt(p2 * p2, 2) + ') = ' + fmt(g, 3);
    R.innerHTML = '<div class="r"><span class="k">Gini</span><span class="v" style="color:' +
      (g < 0.1 ? cv('--ok') : g > 0.45 ? cv('--warn') : cv('--ink')) + '">' + fmt(g, 3) + '</span></div>' +
      '<div class="r"><span class="k">Kemurnian</span><span class="v" style="font-size:13px">' +
      (g === 0 ? 'murni sempurna' : g > 0.45 ? 'paling campur' : 'sebagian') + '</span></div>';
  }
  S.oninput = draw; draw();
};

/* ============================================================
   16 · Voting Random Forest
   ============================================================ */
PKA.widgets.rfVoting = function (host) {
  var body = shell(host, 'Bootstrap dan voting: lima pohon memutuskan', 'simulasi',
    '<div class="ctrl"><button class="btn sm primary" id="rf-go">Latih ulang hutan</button>' +
    '<span style="font-size:13px;color:var(--muted)">Tiap klik mengambil sampel bootstrap baru</span></div>' +
    '<div id="rf-t" style="display:grid;gap:8px"></div>' +
    '<div class="readout" id="rf-r" style="margin-top:14px"></div>',
    'Data asli: 8 pelanggan (A–H). Perhatikan ada data yang terambil dua kali dan ada yang tidak terambil sama sekali — yang tidak terambil menjadi out-of-bag. Klasifikasi memakai modus, regresi memakai rata-rata.');
  var T = body.querySelector('#rf-t'), R = body.querySelector('#rf-r'), GO = body.querySelector('#rf-go');
  var names = 'ABCDEFGH'.split('');
  function run() {
    var trees = [], votes = 0, prices = [];
    T.innerHTML = '';
    for (var k = 0; k < 5; k++) {
      var samp = [], used = {};
      for (var i = 0; i < 8; i++) { var p = names[Math.floor(Math.random() * 8)]; samp.push(p); used[p] = 1; }
      var oob = names.filter(function (n) { return !used[n]; });
      // "pohon" sederhana: vote bergantung komposisi sampel
      var score = samp.filter(function (s) { return 'ACEG'.indexOf(s) >= 0; }).length;
      var v = score >= 4 ? 1 : 0; votes += v;
      var price = 12 + Math.round(score * 0.6) + (Math.random() < .5 ? 0 : 1);
      prices.push(price);
      var row = el('div', 'mini');
      row.innerHTML = '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<strong style="min-width:62px;font-size:13px">Pohon ' + (k + 1) + '</strong>' +
        '<span style="font-family:var(--mono);font-size:13px;letter-spacing:.18em">' + samp.join(' ') + '</span>' +
        '<span class="pill">OOB: ' + (oob.length ? oob.join(' ') : '—') + '</span>' +
        '<span class="pill ' + (v ? 'b' : 'a') + '" style="margin-left:auto">' + (v ? 'YA' : 'TIDAK') + '</span>' +
        '<span class="pill">Rp ' + price + 'k</span></div>';
      T.appendChild(row);
    }
    var avg = prices.reduce(function (a, b) { return a + b; }, 0) / prices.length;
    R.innerHTML =
      '<div class="r"><span class="k">Voting (klasifikasi)</span><span class="v" style="font-size:14px;color:' +
      (votes >= 3 ? cv('--accent-2') : cv('--accent')) + '">' + (votes >= 3 ? 'YA' : 'TIDAK') + ' (' + votes + '/5)</span></div>' +
      '<div class="r"><span class="k">Keyakinan</span><span class="v">' + Math.round(Math.max(votes, 5 - votes) / 5 * 100) + '%</span></div>' +
      '<div class="r"><span class="k">Rata-rata (regresi)</span><span class="v">Rp ' + fmt(avg, 1) + 'k</span></div>';
  }
  GO.onclick = run; run();
};

/* ============================================================
   17 · DBSCAN playground
   ============================================================ */
PKA.widgets.dbscanPlay = function (host) {
  var body = shell(host, 'DBSCAN playground — algoritma asli berjalan di sini', 'simulasi',
    '<div class="ctrl">' +
    '<div><label>Bentuk data</label><div class="seg" id="db-seg"><button data-k="0" class="on">Dua bulan sabit</button><button data-k="1">Tiga gumpalan</button><button data-k="2">Kepadatan beda</button></div></div>' +
    '<div class="f"><label>ε (epsilon) <output id="db-eo">0,06</output></label><input type="range" id="db-e" min="3" max="25" step="1" value="6"></div>' +
    '<div class="f"><label>MinPts <output id="db-mo">5</output></label><input type="range" id="db-m" min="2" max="18" step="1" value="5"></div>' +
    '</div><div id="db-c"></div><div class="readout" id="db-r"></div>',
    'Lingkaran penuh = core point, lingkaran kosong = border point, tanda × abu-abu = noise. Warna menandakan cluster. Coba naikkan ε sampai cluster melebur, lalu turunkan sampai semuanya jadi noise — persis fenomena yang dilaporkan paper hotspot kriminal.');
  var seg = body.querySelector('#db-seg'), eS = body.querySelector('#db-e'), mS = body.querySelector('#db-m'),
      eO = body.querySelector('#db-eo'), mO = body.querySelector('#db-mo'), ro = body.querySelector('#db-r');
  var ctx = mkCanvas(body.querySelector('#db-c'), 620, 330), cvs = body.querySelector('#db-c canvas');
  var kind = 0, P = [];
  var PAL = ['#2f5fd0', '#b4531a', '#1b7a4b', '#6b3fa0', '#c9a227', '#12868f', '#b3266e'];

  function gen() {
    var r = rng(2024); P = [];
    if (kind === 0) {
      for (var i = 0; i < 90; i++) {
        var a = Math.PI * (i / 90);
        P.push({ x: 0.26 + 0.21 * Math.cos(a) + gauss(r) * .016, y: 0.76 - 0.18 * Math.sin(a) + gauss(r) * .016 });
        P.push({ x: 0.68 + 0.21 * Math.cos(a) + gauss(r) * .016, y: 0.26 + 0.18 * Math.sin(a) + gauss(r) * .016 });
      }
      for (var j = 0; j < 10; j++) P.push({ x: r(), y: r() });
    } else if (kind === 1) {
      var cs = [[.25, .30], [.70, .28], [.48, .74]];
      cs.forEach(function (c) { for (var i = 0; i < 55; i++) P.push({ x: c[0] + gauss(r) * .062, y: c[1] + gauss(r) * .062 }); });
      for (var k = 0; k < 16; k++) P.push({ x: r(), y: r() });
    } else {
      for (var i2 = 0; i2 < 110; i2++) P.push({ x: .28 + gauss(r) * .042, y: .5 + gauss(r) * .042 });
      for (var i3 = 0; i3 < 55; i3++) P.push({ x: .72 + gauss(r) * .11, y: .5 + gauss(r) * .11 });
      for (var i4 = 0; i4 < 12; i4++) P.push({ x: r(), y: r() });
    }
    P = P.filter(function (p) { return p.x > .02 && p.x < .98 && p.y > .02 && p.y < .98; });
  }
  function dbscan(eps, minPts) {
    var n = P.length, lab = new Array(n).fill(0), core = new Array(n).fill(false), C = 0;
    var N = [];
    for (var i = 0; i < n; i++) {
      var nb = [];
      for (var j = 0; j < n; j++) {
        var dx = P[i].x - P[j].x, dy = P[i].y - P[j].y;
        if (dx * dx + dy * dy <= eps * eps) nb.push(j);
      }
      N.push(nb); core[i] = nb.length >= minPts;
    }
    for (var p = 0; p < n; p++) {
      if (lab[p] !== 0 || !core[p]) continue;
      C++; lab[p] = C;
      var stack = N[p].slice();
      while (stack.length) {
        var q = stack.pop();
        if (lab[q] === -1) lab[q] = C;
        if (lab[q] !== 0) continue;
        lab[q] = C;
        if (core[q]) stack = stack.concat(N[q]);
      }
    }
    for (var z = 0; z < n; z++) if (lab[z] === 0) lab[z] = -1;
    return { lab: lab, core: core, k: C };
  }
  function draw() {
    var eps = +eS.value / 100, minPts = +mS.value;
    eO.textContent = fmt(eps, 2); mO.textContent = minPts;
    var res = dbscan(eps, minPts);
    var W = cvs._w, H = cvs._h, pad = 14;
    function SX(x) { return pad + x * (W - 2 * pad); }
    function SY(y) { return pad + (1 - y) * (H - 2 * pad); }
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);
    // lingkaran eps contoh pada core pertama
    var showIdx = res.core.indexOf(true);
    if (showIdx >= 0) {
      ctx.strokeStyle = 'rgba(120,120,120,.5)'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(SX(P[showIdx].x), SY(P[showIdx].y), eps * (W - 2 * pad), 0, 6.2832); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = cv('--faint'); ctx.font = '10.5px system-ui';
      ctx.fillText('radius ε', SX(P[showIdx].x) + 5, SY(P[showIdx].y) - eps * (W - 2 * pad) - 5);
    }
    var nCore = 0, nNoise = 0, nBorder = 0;
    P.forEach(function (p, i) {
      var L = res.lab[i], X = SX(p.x), Y = SY(p.y);
      if (L === -1) {
        nNoise++;
        ctx.strokeStyle = 'rgba(140,144,156,.9)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(X - 3.4, Y - 3.4); ctx.lineTo(X + 3.4, Y + 3.4);
        ctx.moveTo(X + 3.4, Y - 3.4); ctx.lineTo(X - 3.4, Y + 3.4); ctx.stroke();
      } else {
        var col = PAL[(L - 1) % PAL.length];
        ctx.beginPath(); ctx.arc(X, Y, 4.2, 0, 6.2832);
        if (res.core[i]) { nCore++; ctx.fillStyle = col; ctx.fill(); }
        else { nBorder++; ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke(); }
      }
    });
    ro.innerHTML =
      '<div class="r"><span class="k">Cluster</span><span class="v">' + res.k + '</span></div>' +
      '<div class="r"><span class="k">Core</span><span class="v">' + nCore + '</span></div>' +
      '<div class="r"><span class="k">Border</span><span class="v">' + nBorder + '</span></div>' +
      '<div class="r"><span class="k">Noise</span><span class="v" style="color:' + (nNoise > P.length * .3 ? cv('--warn') : cv('--ink')) + '">' + nNoise + '</span></div>' +
      '<div class="r"><span class="k">Total titik</span><span class="v">' + P.length + '</span></div>';
  }
  Array.prototype.forEach.call(seg.children, function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); kind = +b.dataset.k; gen(); draw();
    };
  });
  eS.oninput = draw; mS.oninput = draw;
  gen(); draw(); host._redraw = draw;
};

/* ============================================================
   18 · BoW & TF-IDF
   ============================================================ */
PKA.widgets.tfidfCalc = function (host) {
  var body = shell(host, 'Hitung BoW dan TF–IDF dari dokumen Anda sendiri', 'hitung',
    '<div class="ctrl"><div class="f" style="flex:1 1 100%"><label>Tiga dokumen, satu per baris</label>' +
    '<textarea id="tf-t" rows="3">saya suka AI\nsaya suka kuliah AI\nkuliah pagi membosankan</textarea></div></div>' +
    '<div class="tw" id="tf-o" style="margin:0"></div>',
    'TF = jumlah kemunculan token di dokumen ÷ jumlah token dokumen. IDF = ln(N / df). TF-IDF = TF × IDF. Token yang muncul di semua dokumen memperoleh IDF = 0 — itulah arti "memberi bobot lebih tinggi pada istilah yang spesifik terhadap dokumen".');
  var TA = body.querySelector('#tf-t'), OUT = body.querySelector('#tf-o');
  function draw() {
    var docs = TA.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4);
    if (!docs.length) { OUT.innerHTML = '<p style="padding:14px;margin:0;color:var(--muted)">Tulis minimal satu dokumen.</p>'; return; }
    var toks = docs.map(function (d) { return d.toLowerCase().replace(/[^\wÀ-ÿ\s]/g, ' ').split(/\s+/).filter(Boolean); });
    var vocab = [];
    toks.forEach(function (t) { t.forEach(function (w) { if (vocab.indexOf(w) < 0) vocab.push(w); }); });
    vocab.sort();
    var N = docs.length;
    var df = vocab.map(function (w) { return toks.filter(function (t) { return t.indexOf(w) >= 0; }).length; });
    var h = '<table><thead><tr><th>Token</th><th class="num">df</th><th class="num">IDF</th>';
    for (var d = 0; d < N; d++) h += '<th class="num">BoW D' + (d + 1) + '</th>';
    for (var d2 = 0; d2 < N; d2++) h += '<th class="num">TF-IDF D' + (d2 + 1) + '</th>';
    h += '</tr></thead><tbody>';
    vocab.forEach(function (w, i) {
      var idf = Math.log(N / df[i]);
      h += '<tr><td><code>' + w + '</code></td><td class="num">' + df[i] + '</td><td class="num">' + fmt(idf, 3) + '</td>';
      for (var d3 = 0; d3 < N; d3++) {
        var c = toks[d3].filter(function (x) { return x === w; }).length;
        h += '<td class="num">' + c + '</td>';
      }
      for (var d4 = 0; d4 < N; d4++) {
        var c2 = toks[d4].filter(function (x) { return x === w; }).length;
        var tf = toks[d4].length ? c2 / toks[d4].length : 0;
        var v = tf * idf;
        h += '<td class="num" style="' + (v > 0 ? 'font-weight:700;color:var(--accent)' : 'color:var(--faint)') + '">' + fmt(v, 3) + '</td>';
      }
      h += '</tr>';
    });
    h += '</tbody></table>';
    OUT.innerHTML = h;
  }
  TA.oninput = draw; draw();
};

/* ============================================================
   19 · Gradient boosting: pohon belajar dari residual
   ============================================================ */
PKA.widgets.boostingDemo = function (host) {
  var body = shell(host, 'Boosting bertahap: stump demi stump', 'simulasi',
    '<div class="ctrl">' +
    '<div class="f"><label>Jumlah pohon M <output id="bo-mo">1</output></label><input type="range" id="bo-m" min="0" max="60" step="1" value="1"></div>' +
    '<div class="f"><label>Learning rate ν <output id="bo-lo">0,30</output></label><input type="range" id="bo-l" min="5" max="100" step="5" value="30"></div>' +
    '<div><label>&nbsp;</label><button class="btn sm" id="bo-p">▶ Jalankan</button></div>' +
    '</div><div id="bo-c"></div><div class="readout" id="bo-r"></div>',
    'Titik = data. Garis tebal = prediksi F(x) setelah M pohon. Batang di panel bawah = residual yang tersisa — inilah yang dipelajari pohon berikutnya. Setiap pohon adalah decision stump sungguhan: ambang potongnya dicari dengan meminimalkan SSE.');
  var mS = body.querySelector('#bo-m'), lS = body.querySelector('#bo-l'),
      mO = body.querySelector('#bo-mo'), lO = body.querySelector('#bo-lo'),
      playB = body.querySelector('#bo-p'), ro = body.querySelector('#bo-r');
  var ctx = mkCanvas(body.querySelector('#bo-c'), 640, 320), cvs = body.querySelector('#bo-c canvas');

  var N = 70, X = [], Y = [];
  (function () {
    var r = rng(17);
    for (var i = 0; i < N; i++) {
      var x = i / (N - 1);
      X.push(x);
      Y.push(0.52 + 0.34 * Math.sin(2 * Math.PI * x) + 0.22 * x + gauss(r) * 0.055);
    }
  })();

  var stumps = [], base = 0, cachedLr = -1;
  function fitAll(lr) {
    if (cachedLr === lr) return;
    cachedLr = lr; stumps = [];
    base = Y.reduce(function (a, b) { return a + b; }, 0) / N;
    var F = new Array(N).fill(base);
    for (var m = 0; m < 60; m++) {
      var res = Y.map(function (y, i) { return y - F[i]; });
      var best = null;
      for (var s = 2; s < N - 2; s++) {
        var thr = (X[s - 1] + X[s]) / 2, sl = 0, sr = 0, nl = 0, nr = 0;
        for (var i2 = 0; i2 < N; i2++) { if (X[i2] < thr) { sl += res[i2]; nl++; } else { sr += res[i2]; nr++; } }
        var ml = nl ? sl / nl : 0, mr = nr ? sr / nr : 0, sse = 0;
        for (var i3 = 0; i3 < N; i3++) { var d = res[i3] - (X[i3] < thr ? ml : mr); sse += d * d; }
        if (!best || sse < best.sse) best = { thr: thr, l: ml, r: mr, sse: sse };
      }
      stumps.push(best);
      for (var i4 = 0; i4 < N; i4++) F[i4] += lr * (X[i4] < best.thr ? best.l : best.r);
    }
  }
  function predict(x, M, lr) {
    var v = base;
    for (var m = 0; m < M; m++) v += lr * (x < stumps[m].thr ? stumps[m].l : stumps[m].r);
    return v;
  }
  function draw() {
    var M = +mS.value, lr = +lS.value / 100;
    mO.textContent = M; lO.textContent = fmt(lr, 2);
    fitAll(lr);
    var W = cvs._w, H = cvs._h, padL = 40, padR = 12, padT = 12;
    var topH = 200, gap = 16, botY = padT + topH + gap, botH = H - botY - 26;
    function SX(x) { return padL + x * (W - padL - padR); }
    function SY(y) { return padT + topH - ((y - 0.05) / 1.05) * topH; }
    clearC(ctx, cvs);
    ctx.fillStyle = cv('--surface-2'); ctx.fillRect(0, 0, W, H);

    // panel atas
    ctx.strokeStyle = cv('--line'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, padT + topH); ctx.lineTo(W - padR, padT + topH); ctx.stroke();
    ctx.strokeStyle = cv('--accent'); ctx.lineWidth = 2.4; ctx.beginPath();
    for (var g = 0; g <= 400; g++) {
      var xg = g / 400, yg = predict(xg, M, lr);
      g ? ctx.lineTo(SX(xg), SY(yg)) : ctx.moveTo(SX(xg), SY(yg));
    }
    ctx.stroke();
    for (var i = 0; i < N; i++) {
      ctx.beginPath(); ctx.arc(SX(X[i]), SY(Y[i]), 3, 0, 6.2832);
      ctx.fillStyle = cv('--ink'); ctx.globalAlpha = .55; ctx.fill(); ctx.globalAlpha = 1;
    }
    // ambang stump terakhir
    if (M > 0) {
      ctx.strokeStyle = cv('--accent-2'); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(SX(stumps[M - 1].thr), padT); ctx.lineTo(SX(stumps[M - 1].thr), padT + topH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = cv('--accent-2'); ctx.font = '10.5px system-ui';
      ctx.fillText('ambang pohon ke-' + M, Math.min(SX(stumps[M - 1].thr) + 4, W - 130), padT + 11);
    }
    ctx.fillStyle = cv('--muted'); ctx.font = '10.5px system-ui';
    ctx.fillText('y', 6, padT + 10); ctx.fillText('F(x)', W - padR - 30, padT + 10);

    // panel residual
    var mse = 0, maxr = 0.001;
    var R = [];
    for (var j = 0; j < N; j++) { var rr = Y[j] - predict(X[j], M, lr); R.push(rr); mse += rr * rr; if (Math.abs(rr) > maxr) maxr = Math.abs(rr); }
    mse /= N;
    var zero = botY + botH / 2;
    ctx.strokeStyle = cv('--line'); ctx.beginPath(); ctx.moveTo(padL, zero); ctx.lineTo(W - padR, zero); ctx.stroke();
    var scale = (botH / 2) / 0.45;
    for (var k = 0; k < N; k++) {
      var bx = SX(X[k]), bh = R[k] * scale;
      ctx.fillStyle = R[k] >= 0 ? cv('--accent-2') : cv('--violet');
      ctx.fillRect(bx - 2, bh >= 0 ? zero - bh : zero, 4, Math.max(1, Math.abs(bh)));
    }
    ctx.fillStyle = cv('--muted'); ctx.font = '10.5px system-ui';
    ctx.fillText('residual y − F(x)', padL, botY - 3);
    ctx.fillText('0', padL - 14, zero + 3);
    ctx.fillText('x →', W - padR - 24, H - 6);

    ro.innerHTML =
      '<div class="r"><span class="k">Pohon terpakai</span><span class="v">' + M + '</span></div>' +
      '<div class="r"><span class="k">Learning rate</span><span class="v">' + fmt(lr, 2) + '</span></div>' +
      '<div class="r"><span class="k">MSE latih</span><span class="v">' + fmt(mse, 4) + '</span></div>' +
      '<div class="r"><span class="k">Residual maks</span><span class="v">' + fmt(maxr, 3) + '</span></div>';
  }
  var timer = null;
  playB.onclick = function () {
    if (timer) { clearInterval(timer); timer = null; playB.textContent = '▶ Jalankan'; return; }
    playB.textContent = '⏸ Berhenti';
    mS.value = 0; draw();
    timer = setInterval(function () {
      var v = +mS.value;
      if (v >= 60) { clearInterval(timer); timer = null; playB.textContent = '▶ Jalankan'; return; }
      mS.value = v + 1; draw();
    }, 110);
  };
  mS.oninput = draw; lS.oninput = draw;
  draw(); host._redraw = draw;
};

/* ============================================================
   20 · RAG playground — retrieval dihitung sungguhan
   ============================================================ */
PKA.widgets.ragDemo = function (host) {
  var CORPUS = [
    { t: 'Modul 2 · Nyquist', s: 'Laju cuplik minimum adalah dua kali frekuensi tertinggi sinyal. Mencuplik di bawah nilai itu menyebabkan aliasing, yaitu gelombang hasil rekonstruksi tampak berfrekuensi lebih rendah daripada aslinya.' },
    { t: 'Modul 2 · Fitur audio', s: 'Tiga fitur domain waktu yang dipakai adalah average energy, zero crossing rate, dan silence ratio. Zero crossing rate menghitung berapa kali tanda sinyal berubah dalam satu frame.' },
    { t: 'Modul 3 · Injeksi fitur SAR', s: 'Fitur hand crafted seperti HOG, NGFs, LRCS, dan PAFs disuntikkan ke dalam CNN pada lapisan fully connected terakhir dengan mode DUW Cat FN. Akurasi naik pada semua kombinasi yang diuji.' },
    { t: 'Modul 4 · Tahap fusi', s: 'Fusi multimodal dibagi menurut tempat penggabungan terjadi: early fusion pada data mentah, deep fusion pada fitur, late fusion pada keputusan, dan hybrid fusion yang menggabungkan beberapa tingkat sekaligus.' },
    { t: 'Modul 5 · FGSM', s: 'Fast gradient sign method menambahkan derau sebesar epsilon searah tanda gradien loss terhadap citra masukan. Serangan ini bersifat white box karena penyerang harus mengetahui gradien model.' },
    { t: 'Modul 5 · Pertahanan', s: 'Adversarial training memperkaya data latih dengan contoh adversarial. Bila model dilatih hanya pada contoh adversarial, akurasi pada contoh biasa justru turun drastis.' },
    { t: 'Modul 7 · Soft margin SVM', s: 'Parameter C pada SVM mengatur penalti pelanggaran margin. Nilai C besar membuat margin sempit dan model berusaha nol kesalahan, nilai C kecil membuat margin lebar dan lebih toleran.' },
    { t: 'Modul 8 · Bootstrap', s: 'Pada random forest setiap pohon dilatih dari sampel bootstrap yang diambil acak dengan pengembalian. Sekitar enam puluh tiga koma dua persen data unik masuk, sisanya menjadi out of bag.' },
    { t: 'Modul 9 · Learning rate', s: 'Shrinkage atau learning rate mengendalikan kontribusi tiap pohon pada gradient boosting. Nilai kecil lebih tahan overfitting tetapi menuntut jumlah pohon yang lebih banyak.' },
    { t: 'Modul 10 · Parameter DBSCAN', s: 'DBSCAN memerlukan dua parameter yaitu epsilon sebagai radius pencarian tetangga dan MinPts sebagai jumlah minimum titik dalam radius itu termasuk dirinya sendiri.' },
    { t: 'Modul 12 · Cochleagram', s: 'Cochleagram dibentuk dengan gammatone filterbank delapan puluh satu kanal pada rentang dua puluh hertz sampai dua puluh ribu hertz, meniru cara koklea manusia menyaring frekuensi.' },
    { t: 'Modul 13 · Data leakage', s: 'Vectorizer, vocabulary, IDF, dan feature selector hanya boleh di fit pada data training. Bila informasi dari validation atau test ikut masuk, skor evaluasi menjadi terlalu optimistis.' }
  ];
  var PRESETS = ['berapa laju cuplik minimum supaya tidak aliasing',
                 'apa gunanya parameter C pada SVM',
                 'kenapa skor evaluasi bisa terlalu optimistis',
                 'pohon yang memperbaiki sisa kesalahan pohon sebelumnya',
                 'bagaimana telinga manusia menyaring bunyi'];

  var body = shell(host, 'RAG playground — ketik pertanyaan, lihat apa yang terambil', 'simulasi',
    '<div class="ctrl">' +
    '<div class="f" style="flex:1 1 100%"><label>Pertanyaan</label><input type="text" id="rg-q" value="berapa laju cuplik minimum supaya tidak aliasing"></div>' +
    '</div><div class="pills" id="rg-pre" style="margin-top:-6px"></div>' +
    '<div class="ctrl" style="margin-top:12px">' +
    '<div><label>Metode retrieval</label><div class="seg" id="rg-seg"><button data-k="tfidf" class="on">TF-IDF cosine</button><button data-k="bm25">BM25</button></div></div>' +
    '<div class="f" style="max-width:190px"><label>Ambil top-k <output id="rg-ko">3</output></label><input type="range" id="rg-k" min="1" max="6" step="1" value="3"></div>' +
    '</div>' +
    '<div id="rg-res"></div>' +
    '<h5 style="margin-top:20px">Prompt yang dirakit untuk LLM</h5>' +
    '<div class="formula" id="rg-prompt" style="white-space:pre-wrap"></div>',
    'Korpusnya 12 potongan materi kuliah ini. Perhatikan bedanya: TF-IDF cosine mencari kata yang sama, BM25 menormalkan panjang dokumen. Keduanya sparse — potongan yang benar bisa terlewat bila pertanyaan Anda tidak memakai kata yang sama, dan di situlah dense retrieval dibutuhkan.');

  var qE = body.querySelector('#rg-q'), preE = body.querySelector('#rg-pre'),
      seg = body.querySelector('#rg-seg'), kS = body.querySelector('#rg-k'),
      kO = body.querySelector('#rg-ko'), resE = body.querySelector('#rg-res'),
      prE = body.querySelector('#rg-prompt');
  var method = 'tfidf';

  function tok(s) { return s.toLowerCase().replace(/[^\wÀ-ÿ\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2; }); }
  var DOCS = CORPUS.map(function (c) { return tok(c.s + ' ' + c.t); });
  var Nd = DOCS.length;
  var avgdl = DOCS.reduce(function (a, d) { return a + d.length; }, 0) / Nd;
  var DF = {};
  DOCS.forEach(function (d) {
    var seen = {};
    d.forEach(function (w) { if (!seen[w]) { seen[w] = 1; DF[w] = (DF[w] || 0) + 1; } });
  });
  function tf(d, w) { var c = 0; for (var i = 0; i < d.length; i++) if (d[i] === w) c++; return c; }

  function scoreTfidf(q) {
    var qt = tok(q);
    return DOCS.map(function (d) {
      var dot = 0, nd = 0, nq = 0, terms = {};
      d.concat(qt).forEach(function (w) { terms[w] = 1; });
      Object.keys(terms).forEach(function (w) {
        var idf = Math.log((Nd + 1) / ((DF[w] || 0) + 1)) + 1;
        var a = (tf(d, w) / d.length) * idf;
        var b = (tf(qt, w) / Math.max(qt.length, 1)) * idf;
        dot += a * b; nd += a * a; nq += b * b;
      });
      return nd && nq ? dot / Math.sqrt(nd * nq) : 0;
    });
  }
  function scoreBm25(q) {
    var qt = tok(q), k1 = 1.5, bp = 0.75;
    return DOCS.map(function (d) {
      var s = 0;
      qt.forEach(function (w) {
        var f = tf(d, w); if (!f) return;
        var df = DF[w] || 0;
        var idf = Math.log(1 + (Nd - df + 0.5) / (df + 0.5));
        s += idf * (f * (k1 + 1)) / (f + k1 * (1 - bp + bp * d.length / avgdl));
      });
      return s;
    });
  }
  function run() {
    var q = qE.value, k = +kS.value; kO.textContent = k;
    var sc = method === 'tfidf' ? scoreTfidf(q) : scoreBm25(q);
    var mx = Math.max.apply(null, sc.concat([1e-9]));
    var idx = sc.map(function (v, i) { return { v: v, i: i }; })
                .sort(function (a, b) { return b.v - a.v; });
    var h = '<div class="tw" style="margin:14px 0 0"><table><thead><tr><th style="width:34px">#</th><th>Potongan</th><th style="width:170px">Skor</th></tr></thead><tbody>';
    idx.slice(0, Math.max(k + 4, 7)).forEach(function (o, rank) {
      var inside = rank < k;
      var w = Math.max(2, Math.round(o.v / mx * 100));
      h += '<tr style="' + (inside ? 'background:var(--accent-soft)' : 'opacity:.5') + '">' +
        '<td class="num">' + (rank + 1) + '</td>' +
        '<td><strong style="font-size:13px">' + CORPUS[o.i].t + '</strong>' +
        (inside ? ' <span class="pill a">terambil</span>' : '') +
        '<br><span style="font-size:12.5px;color:var(--muted)">' + CORPUS[o.i].s.slice(0, 96) + '…</span></td>' +
        '<td><div style="height:7px;background:var(--line);border-radius:99px;overflow:hidden">' +
        '<div style="height:100%;width:' + w + '%;background:' + (inside ? 'var(--accent)' : 'var(--faint)') + '"></div></div>' +
        '<span style="font-family:var(--mono);font-size:11.5px;color:var(--muted)">' + fmt(o.v, 3) + '</span></td></tr>';
    });
    h += '</tbody></table></div>';
    h += '<p style="font-size:12.5px;color:var(--faint);margin:8px 0 0">Menampilkan peringkat teratas saja dari ' + CORPUS.length + ' potongan; sisanya berskor lebih rendah.</p>';
    resE.innerHTML = h;

    var ctxTxt = idx.slice(0, k).map(function (o, n) {
      return '[' + (n + 1) + '] (' + CORPUS[o.i].t + ') ' + CORPUS[o.i].s;
    }).join('\n');
    prE.textContent =
      'Jawab HANYA berdasarkan konteks di bawah ini.\n' +
      'Bila jawabannya tidak ada dalam konteks, katakan tidak tahu.\n' +
      'Sertakan nomor sumber dalam kurung siku.\n\n' +
      'KONTEKS:\n' + ctxTxt + '\n\nPERTANYAAN: ' + q + '\n\nJAWABAN:';
  }
  PRESETS.forEach(function (p) {
    var b = el('span', 'pill', p);
    b.style.cursor = 'pointer';
    b.onclick = function () { qE.value = p; run(); };
    preE.appendChild(b);
  });
  Array.prototype.forEach.call(seg.children, function (b) {
    b.onclick = function () {
      Array.prototype.forEach.call(seg.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); method = b.dataset.k; run();
    };
  });
  qE.oninput = run; kS.oninput = run; run();
};
