/* ============================================================
   Halaman daftar mata kuliah
   Membaca window.KULIAH dari daftar-matakuliah.js
   ============================================================ */
(function () {
  'use strict';

  var DATA = window.KULIAH || { pemilik: '', program: '', matakuliah: [] };
  var MK = DATA.matakuliah || [];

  var WARNA = {
    biru: 'var(--accent)', jingga: 'var(--accent-2)', ungu: 'var(--violet)',
    hijau: 'var(--ok)', merah: 'var(--warn)'
  };
  var LABEL = {
    modul: 'modul', demo: 'demo', soal: 'soal', kartu: 'kartu',
    bab: 'bab', latihan: 'latihan', materi: 'materi', video: 'video'
  };

  /* ---------- tema ---------- */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('kuliah.theme', t); } catch (e) { }
  }
  var saved = null;
  try { saved = localStorage.getItem('kuliah.theme'); } catch (e) { }
  if (saved) setTheme(saved);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) setTheme('dark');
  document.getElementById('themeBtn').onclick = function () {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  };

  /* ---------- kepala halaman ---------- */
  document.getElementById('who').textContent =
    [DATA.pemilik, DATA.program].filter(Boolean).join(' · ');

  var tersedia = MK.filter(function (m) { return m.folder; }).length;
  document.getElementById('foot').innerHTML =
    tersedia + ' dari ' + MK.length + ' mata kuliah sudah punya materi. ' +
    'Menambah yang baru cukup lewat <code>daftar-matakuliah.js</code>.';

  /* ---------- kartu ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function kartu(m) {
    var live = !!m.folder;
    var warna = WARNA[m.warna] || 'var(--accent)';
    var tag = (m.topik || []).slice(0, 7).map(function (t) {
      return '<span class="tag">' + esc(t) + '</span>';
    }).join('');
    var lebih = (m.topik || []).length > 7 ? '<span class="tag">+' + ((m.topik || []).length - 7) + '</span>' : '';
    var st = '';
    if (m.statistik) {
      st = '<div class="stats">' + Object.keys(m.statistik).map(function (k) {
        return '<div><b>' + esc(m.statistik[k]) + '</b><span>' + esc(LABEL[k] || k) + '</span></div>';
      }).join('') + '</div>';
    }
    var meta = [m.kode, m.sks ? m.sks + ' SKS' : ''].filter(Boolean).join(' · ');
    var tag2 = live ? 'a' : 'div';
    // saat dibuka sebagai berkas lokal (file://), sebagian peramban tidak
    // otomatis mengambil index.html dari sebuah folder — jadi sebutkan saja.
    var suffix = location.protocol === 'file:' ? '/index.html' : '/';
    var href = live ? ' href="' + esc(m.folder) + suffix + '"' : '';
    return '<' + tag2 + href + ' class="mk ' + (live ? 'live' : 'soon') + '" style="--mkc:' + warna + '">' +
      (live ? '' : '<span class="badge">segera</span>') +
      (meta ? '<span class="kode">' + esc(meta) + '</span>' : '') +
      '<h3>' + esc(m.nama) + '</h3>' +
      (m.dosen ? '<p class="dosen">' + esc(m.dosen) + '</p>' : '') +
      (m.ringkas ? '<p class="ring">' + esc(m.ringkas) + '</p>' : '<p class="ring"></p>') +
      (tag ? '<div class="tags">' + tag + lebih + '</div>' : '') +
      st +
      '<span class="go">' + (live ? 'Buka materi →' : 'Materi belum tersedia') + '</span>' +
      '</' + tag2 + '>';
  }

  /* ---------- render ---------- */
  var listE = document.getElementById('list'), qE = document.getElementById('q'),
      cE = document.getElementById('counter');

  function render() {
    var q = qE.value.trim().toLowerCase();
    var hasil = MK.filter(function (m) {
      if (!q) return true;
      var hay = [m.nama, m.kode, m.dosen, m.ringkas, m.semester]
        .concat(m.topik || []).join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });

    cE.textContent = q
      ? hasil.length + ' dari ' + MK.length + ' mata kuliah'
      : MK.length + ' mata kuliah';

    if (!hasil.length) {
      listE.innerHTML = '<div class="empty">Tidak ada mata kuliah yang cocok dengan <strong>' +
        esc(qE.value) + '</strong>.</div>';
      return;
    }

    var sem = [];
    hasil.forEach(function (m) {
      var s = m.semester || 'Lainnya';
      if (sem.indexOf(s) < 0) sem.push(s);
    });

    listE.innerHTML = sem.map(function (s) {
      var isi = hasil.filter(function (m) { return (m.semester || 'Lainnya') === s; });
      return '<section class="semgroup"><h2>' + esc(s) + ' · ' + isi.length + ' mata kuliah</h2>' +
        '<div class="cards">' + isi.map(kartu).join('') + '</div></section>';
    }).join('');
  }

  qE.addEventListener('input', render);
  qE.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { qE.value = ''; render(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== qE) { e.preventDefault(); qE.focus(); }
  });
  render();
})();
