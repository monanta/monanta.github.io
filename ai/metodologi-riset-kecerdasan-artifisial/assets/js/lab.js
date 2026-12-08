/* ========= Metodologi Riset AI - widget interaktif ========= */
const LAB = (() => {
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const words = (s) => (s.trim().match(/\S+/g) || []).length;
const hasNum = (s) => /\d/.test(s);
const li = (cls, t) => `<li class="${cls}">${t}</li>`;

/* ---------- Bab 1: perakit rumusan masalah & tujuan ---------- */
function problem(id) {
  const el = $(id); if (!el) return;
  el.innerHTML = `<div class="grid g2">
    <div class="form">
      <label>Metode SOTA yang dipakai sekarang<input id="${id}-m" value="YOLOv8"></label>
      <label>Keunggulan metode itu<input id="${id}-k" value="unggul dalam kecepatan inferensi"></label>
      <label>Kelemahan teknisnya<input id="${id}-w" value="memiliki tingkat False Negative yang tinggi"></label>
      <label>Bukti terukur (metrik + angka)<input id="${id}-e" value="F1-Score turun hingga di bawah 60%"></label>
      <label>Kondisi saat kelemahan muncul<input id="${id}-c" value="memproses citra termal dengan derau tinggi di malam hari"></label>
      <label>Dampaknya<input id="${id}-d" value="sistem rentan gagal mendeteksi objek secara real-time"></label>
      <label>Aktivitas teknis yang Anda usulkan<input id="${id}-a" value="integrasi mekanisme Spatial Attention pada arsitektur YOLOv8"></label>
    </div>
    <div>
      <h4 style="margin-top:0">Rumusan masalah</h4><div class="out" id="${id}-o1"></div>
      <h4>Tujuan penelitian</h4><div class="out" id="${id}-o2"></div>
      <ul class="checks" id="${id}-ck"></ul>
    </div></div>`;
  const g = (k) => $(`${id}-${k}`).value.trim();
  const draw = () => {
    const m = g('m'), k = g('k'), w = g('w'), e = g('e'), c = g('c'), d = g('d'), a = g('a');
    $(`${id}-o1`).textContent = `Meskipun ${m || '[metode]'} ${k || '[keunggulan]'}, metode ini ${w || '[kelemahan]'} (tercermin dari ${e || '[bukti terukur]'}) ketika ${c || '[kondisi]'}, sehingga ${d || '[dampak]'}.`;
    const metric = (e.match(/[A-Za-z][\w-]*(?:\s?Score)?/) || ['metrik tersebut'])[0];
    $(`${id}-o2`).textContent = `Memperbaiki kelemahan tersebut dan meningkatkan ${metric} saat ${c || '[kondisi]'} (target) melalui ${a || '[aktivitas teknis]'} (aktivitas).`;
    const all = [m, k, w, e, c, d, a].join(' ');
    $(`${id}-ck`).innerHTML =
      (/\?/.test(all) ? li('n', 'Ada tanda tanya. Rumusan masalah ditulis sebagai <strong>pernyataan</strong>, bukan pertanyaan.') : li('y', 'Berbentuk pernyataan, bukan pertanyaan.')) +
      (hasNum(e) ? li('y', 'Ada bukti terukur berupa angka.') : li('n', 'Bukti belum memuat angka. Sebutkan metrik dan nilainya.')) +
      (m && w ? li('y', 'Menyebut metode SOTA dan kelemahannya, jadi celahnya terlihat.') : li('n', 'Sebutkan metode yang ada dan kelemahannya.')) +
      (a ? li('y', 'Tujuan = aktivitas teknis + target terukur, dan metriknya sama dengan di rumusan masalah.') : li('n', 'Isi aktivitas teknis agar tujuan punya &ldquo;cara&rdquo;.'));
  };
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
  draw();
}

/* ---------- pemilah pilihan (dipakai di beberapa halaman) ---------- */
function sorter(id, opts, items, after) {
  const el = $(id); if (!el) return;
  const pick = {};
  el.innerHTML = items.map((it, i) => `<div class="sortrow"><div class="txt">${it.t}</div><div class="chips">${
    opts.map((o, k) => `<button class="chip" data-i="${i}" data-k="${k}">${o}</button>`).join('')}</div></div>`).join('') +
    `<div class="btnrow" style="margin-top:12px"><button class="btn" id="${id}-go">Periksa</button><button class="btn ghost" id="${id}-rs">Ulangi</button></div><div class="fb" id="${id}-fb"></div>`;
  el.querySelectorAll('.chip').forEach((b) => b.onclick = () => {
    const i = +b.dataset.i; pick[i] = +b.dataset.k;
    el.querySelectorAll(`.chip[data-i="${i}"]`).forEach((x) => x.classList.toggle('on', x === b));
  });
  $(`${id}-go`).onclick = () => {
    let ok = 0, why = [];
    items.forEach((it, i) => {
      el.querySelectorAll(`.chip[data-i="${i}"]`).forEach((x) => {
        x.classList.remove('on', 'right', 'wrong');
        if (+x.dataset.k === it.a) x.classList.add('right');
        else if (+x.dataset.k === pick[i]) x.classList.add('wrong');
      });
      if (pick[i] === it.a) ok++; else why.push(`<li>${it.why}</li>`);
    });
    const fb = $(`${id}-fb`);
    fb.className = 'fb show ' + (ok === items.length ? 'good' : 'poor');
    fb.innerHTML = `<b class="verdict">${ok}/${items.length} tepat.</b>${why.length ? '<ul style="margin:6px 0 0">' + why.join('') + '</ul>' : (after || 'Semua tepat.')}`;
  };
  $(`${id}-rs`).onclick = () => sorter(id, opts, items, after);
}

/* ---------- Bab 4: pembagian data ---------- */
function split(id) {
  const el = $(id); if (!el) return;
  el.innerHTML = `<div class="form grid g3">
      <label>Total data<input type="number" id="${id}-n" value="5000" min="10"></label>
      <label>Validation (%)<input type="range" id="${id}-v" min="5" max="30" value="15"></label>
      <label>Testing (%)<input type="range" id="${id}-t" min="5" max="30" value="15"></label></div>
    <div class="split" id="${id}-bar" style="margin:16px 0 8px"></div>
    <div class="small" id="${id}-txt"></div>
    <div class="btnrow" style="margin-top:12px"><button class="btn ghost" id="${id}-leak">Bagaimana kalau data testing dipakai untuk tuning?</button></div>
    <div class="fb" id="${id}-fb"></div>`;
  const draw = () => {
    const n = Math.max(10, +$(`${id}-n`).value || 0), v = +$(`${id}-v`).value, t = +$(`${id}-t`).value, tr = 100 - v - t;
    const c = (p) => Math.round(n * p / 100);
    $(`${id}-bar`).innerHTML = `<div style="flex-basis:${tr}%;background:var(--accent)">Training ${tr}%</div><div style="flex-basis:${v}%;background:var(--warn)">Val ${v}%</div><div style="flex-basis:${t}%;background:var(--ok)">Test ${t}%</div>`;
    $(`${id}-txt`).innerHTML = `<strong>${c(tr)}</strong> data untuk melatih bobot, <strong>${c(v)}</strong> untuk validasi selama training (memilih hyperparameter, mencegah overfitting), dan <strong>${c(t)}</strong> dikunci sampai model final selesai.`;
  };
  ['n', 'v', 't'].forEach((k) => $(`${id}-${k}`).addEventListener('input', draw));
  $(`${id}-leak`).onclick = () => {
    const fb = $(`${id}-fb`); fb.className = 'fb show poor';
    fb.innerHTML = '<b class="verdict">Itu data leakage.</b>Begitu skor testing ikut menentukan hyperparameter atau kapan training dihentikan, data uji tidak lagi &ldquo;belum pernah dilihat&rdquo;. Angka akhirnya jadi terlalu optimistis dan tidak mewakili performa di dunia nyata. Data testing hanya dikeluarkan <strong>satu kali</strong>, di ujung penelitian.';
  };
  draw();
}

/* ---------- Sitasi: pohon keputusan metadata ---------- */
function mendeley(id) {
  const el = $(id); if (!el) return;
  const N = {
    s: { q: 'Setelah PDF masuk ke Mendeley, apakah nomor DOI terdeteksi di panel detail?', a: [['Ya', 'm1'], ['Tidak', 'cari']] },
    cari: { q: 'Cari judul artikel di Google atau situs penerbit. Apakah DOI-nya ketemu?', a: [['Ketemu', 'm2'], ['Tidak ketemu', 'm3']] },
    m1: { r: 'Metode 1 &mdash; klik ikon kaca pembesar (Look Up)', d: 'Mendeley menarik metadata resmi dari Crossref dan menimpa data hasil baca PDF yang rusak. Cek hasilnya; kalau masih berantakan, lanjut ke impor RIS.', next: 'm3' },
    m2: { r: 'Metode 2 &mdash; tempel DOI secara manual, lalu Look Up', d: 'Salin DOI (misal <code>10.1016/j.jbiotec.2023.01.001</code>) ke kolom DOI, lalu klik kaca pembesar. Kalau data tetap rusak, lanjut ke impor RIS.', next: 'm3' },
    m3: { r: 'Metode 3 &mdash; impor berkas RIS dari situs penerbit', d: 'Di halaman artikel, klik <em>Export Citation / Cite</em>, pilih format RIS, lalu di Mendeley: <em>Add new &rarr; Import library &rarr; RIS</em>. Metadatanya persis sama dengan basis data penerbit.' },
  };
  const go = (k, path) => {
    const n = N[k];
    let h = path.map((p) => `<div class="small">&#10003; ${p}</div>`).join('');
    if (n.q) h += `<p style="margin-top:8px"><strong>${n.q}</strong></p><div class="btnrow">${n.a.map(([t, to]) => `<button class="btn" data-to="${to}" data-t="${esc(n.q.split('?')[0])}? ${t}">${t}</button>`).join('')}</div>`;
    else h += `<div class="note ok" style="margin-top:10px"><span class="tag">Langkah Anda</span><strong>${n.r}</strong><br>${n.d}</div>
      <div class="btnrow">${n.next ? `<button class="btn ghost" data-to="${n.next}" data-t="Data masih rusak">Data masih rusak</button>` : ''}<button class="btn ghost" data-to="s" data-reset="1">Mulai lagi</button></div>
      <p class="small" style="margin-top:10px">Apa pun jalurnya, tetap lampirkan PDF-nya ke entri itu (<em>Files &rarr; + Add File</em>) supaya bisa dianotasi dan dicari teksnya.</p>`;
    el.innerHTML = h;
    el.querySelectorAll('[data-to]').forEach((b) => b.onclick = () => go(b.dataset.to, b.dataset.reset ? [] : path.concat(b.dataset.t)));
  };
  go('s', []);
}

/* ---------- Publikasi: h-index ---------- */
function hindex(id) {
  const el = $(id); if (!el) return;
  el.innerHTML = `<div class="form"><label>Jumlah sitasi tiap paper, pisahkan dengan koma<input id="${id}-in" value="45, 22, 14, 11, 9, 7, 3, 1"></label></div>
    <div class="grid g3" style="margin-top:14px" id="${id}-st"></div><div id="${id}-ch"></div><p class="small" id="${id}-ex"></p>`;
  const draw = () => {
    const c = ($(`${id}-in`).value.match(/\d+/g) || []).map(Number).sort((a, b) => b - a).slice(0, 40);
    let h = 0; c.forEach((v, i) => { if (v >= i + 1) h = i + 1; });
    const i10 = c.filter((v) => v >= 10).length, tot = c.reduce((a, b) => a + b, 0);
    $(`${id}-st`).innerHTML = [['h-index', h], ['i10-index', i10], ['Total sitasi', tot]].map(([l, v]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join('');
    if (!c.length) { $(`${id}-ch`).innerHTML = ''; $(`${id}-ex`).textContent = ''; return; }
    const W = 640, H = 230, pl = 34, pb = 30, mx = Math.max(...c, c.length, 10), bw = (W - pl - 10) / c.length;
    const y = (v) => H - pb - (H - pb - 10) * Math.min(v, mx) / mx;
    let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;margin-top:12px" role="img" aria-label="Grafik sitasi per paper"><g font-family="system-ui,sans-serif" font-size="11">`;
    c.forEach((v, i) => {
      const x = pl + i * bw + bw * .15, inH = i < h;
      s += `<rect x="${x}" y="${y(v)}" width="${bw * .7}" height="${H - pb - y(v)}" rx="3" fill="${inH ? 'var(--t)' : 'var(--line-strong)'}"/>`;
      s += `<text x="${x + bw * .35}" y="${y(v) - 4}" text-anchor="middle" fill="var(--muted)">${v}</text>`;
      s += `<text x="${x + bw * .35}" y="${H - pb + 15}" text-anchor="middle" fill="var(--faint)">${i + 1}</text>`;
    });
    s += `<line x1="${pl}" y1="${H - pb}" x2="${W - 6}" y2="${H - pb}" stroke="var(--line-strong)"/>`;
    s += `<polyline fill="none" stroke="var(--warn)" stroke-width="1.6" stroke-dasharray="5 4" points="${c.map((_, i) => `${pl + i * bw + bw / 2},${y(i + 1)}`).join(' ')}"/>`;
    s += `<text x="${W - 8}" y="${y(c.length) - 6}" text-anchor="end" fill="var(--warn)">garis y = urutan paper</text>`;
    s += `<text x="${pl}" y="${H - 2}" fill="var(--faint)">urutan paper (sitasi terbanyak di kiri)</text></g></svg>`;
    $(`${id}-ch`).innerHTML = s;
    $(`${id}-ex`).innerHTML = `Urutkan dari sitasi terbanyak. h-index adalah urutan terakhir yang batangnya masih <strong>di atas atau menyentuh</strong> garis putus-putus: ada <strong>${h}</strong> paper yang masing-masing punya &ge; ${h} sitasi.${c.length > h ? ` Paper ke-${h + 1} hanya punya ${c[h]} sitasi, kurang dari ${h + 1}.` : ''}`;
  };
  $(`${id}-in`).addEventListener('input', draw); draw();
}

/* ---------- Publikasi: jadwal mundur ---------- */
function backward(id) {
  const el = $(id); if (!el) return;
  const d0 = new Date(); d0.setMonth(d0.getMonth() + 9);
  el.innerHTML = `<div class="form grid g3">
      <label>Target tanggal ujian<input type="date" id="${id}-d" value="${d0.toISOString().slice(0, 10)}"></label>
      <label>Perkiraan masa review (minggu)<input type="range" id="${id}-r" min="4" max="52" value="16"></label>
      <label>Waktu menulis naskah (minggu)<input type="range" id="${id}-w" min="4" max="16" value="8"></label></div>
    <ol class="steps" id="${id}-o" style="margin-top:18px"></ol><div class="note warn" id="${id}-n" style="display:none"></div>`;
  const f = (d) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const draw = () => {
    const ex = new Date($(`${id}-d`).value); if (isNaN(ex)) return;
    const r = +$(`${id}-r`).value, w = +$(`${id}-w`).value;
    const minus = (d, wk) => new Date(d.getTime() - wk * 7 * 864e5);
    const rev = minus(ex, 2), sub = minus(rev, r), start = minus(sub, w);
    $(`${id}-o`).innerHTML = [
      [`Mulai menulis naskah paling lambat ${f(start)}`, `${w} minggu persiapan, eksperimen pelengkap, dan penulisan.`],
      [`Submit naskah (D-Day): ${f(sub)}`, 'Semua yang terjadi setelah tanggal ini di luar kendali Anda.'],
      [`Masa review: ${r} minggu`, 'Termasuk kemungkinan satu putaran revisi. Jurnal bisa 3&ndash;12 bulan; konferensi biasanya lebih pasti.'],
      [`Revisi akhir & proofreading: ${f(rev)}`, 'Sisakan 1&ndash;2 minggu.'],
      [`Ujian: ${f(ex)}`, 'Target yang menjadi titik awal perhitungan mundur.'],
    ].map(([b, t]) => `<li><b>${b}</b>${t}</li>`).join('');
    const n = $(`${id}-n`);
    if (start < new Date()) { n.style.display = 'block'; n.innerHTML = '<span class="tag">Waktunya tidak cukup</span>Tanggal mulai menulis sudah lewat. Pilih venue dengan masa review lebih pendek (konferensi dengan jadwal pasti), atau geser target ujian.'; }
    else n.style.display = 'none';
  };
  ['d', 'r', 'w'].forEach((k) => $(`${id}-${k}`).addEventListener('input', draw)); draw();
}

/* ---------- Menulis paper: perakit abstrak ---------- */
function abstract(id) {
  const el = $(id); if (!el) return;
  const F = [
    ['ctx', 'Context &mdash; masalah nyata di domain ini', 'Tuberculosis screening from chest X-rays is still limited by the shortage of radiologists in rural hospitals.'],
    ['gap', 'Gap &mdash; kelemahan metode saat ini', 'Existing CNN-based detectors reach high accuracy but require large memory, which prevents deployment on low-cost devices.'],
    ['met', 'Proposed method &mdash; yang Anda tawarkan', 'We propose a lightweight CNN-Transformer with an attention block that emphasizes small lesion regions.'],
    ['exp', 'Experimental setup &mdash; dataset dan pembanding', 'The model is evaluated on two public chest X-ray datasets and compared against three recent state-of-the-art baselines.'],
    ['res', 'Results & impact &mdash; angka peningkatannya', 'It improves accuracy by 4.5% while reducing inference time by 20%, enabling screening on edge devices.'],
  ];
  el.innerHTML = `<div class="grid g2"><div class="form">${F.map(([k, l, v]) => `<label>${l}<textarea id="${id}-${k}">${v}</textarea></label>`).join('')}
    <label>Keywords (pisahkan dengan koma)<input id="${id}-kw" value="deep learning, tuberculosis detection, chest X-ray, attention mechanism, edge computing"></label></div>
    <div><h4 style="margin-top:0">Abstrak</h4><div class="out" id="${id}-o"></div><ul class="checks" id="${id}-ck"></ul></div></div>`;
  const draw = () => {
    const parts = F.map(([k]) => $(`${id}-${k}`).value.trim());
    const txt = parts.filter(Boolean).join(' ');
    const kw = $(`${id}-kw`).value.split(',').map((s) => s.trim()).filter(Boolean);
    $(`${id}-o`).innerHTML = esc(txt) + (kw.length ? `<br><br><em>Keywords:</em> ${esc(kw.join(', '))}` : '');
    const n = words(txt);
    $(`${id}-ck`).innerHTML =
      (parts.every(Boolean) ? li('y', 'Kelima kalimat terisi.') : li('n', 'Masih ada elemen yang kosong.')) +
      (n <= 200 ? li('y', `${n} kata (batas umum 200&ndash;250).`) : n <= 250 ? li('w', `${n} kata. Lewat 200, masih di bawah 250; cek batas venue.`) : li('n', `${n} kata, terlalu panjang.`)) +
      (hasNum(parts[4]) ? li('y', 'Hasil memuat angka.') : li('n', 'Kalimat hasil belum memuat angka peningkatan.')) +
      (/\[\d+\]|\(\w+[^)]*\d{4}\)|et al\./.test(txt) ? li('n', 'Ada sitasi. Abstrak tidak boleh memuat sitasi.') : li('y', 'Tidak ada sitasi.')) +
      (/[=∑∫^]|\\\w+/.test(txt) ? li('n', 'Ada rumus. Pindahkan ke badan naskah.') : li('y', 'Tidak ada rumus.')) +
      (/\b(revolutionary|perfect|sempurna|revolusioner|best ever)\b/i.test(txt) ? li('n', 'Ada klaim hiperbolis. Ganti dengan bahasa terukur.') : li('y', 'Tanpa klaim hiperbolis.')) +
      (kw.length === 5 ? li('y', '5 keywords.') : li('w', `${kw.length} keywords; latihan ini meminta 5.`));
  };
  el.querySelectorAll('textarea,input').forEach((i) => i.addEventListener('input', draw)); draw();
}

/* ---------- Menulis paper: ablation ---------- */
function ablation(id) {
  const el = $(id); if (!el) return;
  const rows = [['Model usulan (utuh)', 'A + B', 88.4], ['Tanpa modul Attention (A)', 'B saja', 86.4], ['Tanpa Augmentation (B)', 'A saja', 86.9], ['Baseline (tanpa A & B)', '&ndash;', 85.2]];
  el.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Skenario</th><th>Komponen aktif</th><th class="num">Akurasi (%)</th><th class="num">Drop dari model utuh</th></tr></thead><tbody>${
    rows.map(([s, k, v], i) => `<tr><td>${s}</td><td>${k}</td><td class="num"><input type="number" step="0.1" id="${id}-${i}" value="${v}" style="width:80px;font:inherit;text-align:right;background:var(--surface-2);border:1px solid var(--line);border-radius:6px;padding:2px 6px;color:var(--ink)"></td><td class="num" id="${id}-d${i}"></td></tr>`).join('')
  }</tbody></table></div><div id="${id}-ch"></div><div class="note" id="${id}-c"></div>`;
  const draw = () => {
    const v = rows.map((_, i) => +$(`${id}-${i}`).value);
    v.forEach((x, i) => $(`${id}-d${i}`).textContent = i ? (v[0] - x).toFixed(1).replace('.', ',') : '–');
    const dA = v[0] - v[1], dB = v[0] - v[2], tot = v[0] - v[3];
    const W = 640, H = 150, mx = Math.max(dA, dB, tot, 0.5);
    const bar = (y, val, lab, col) => `<text x="0" y="${y + 15}" font-size="12" fill="var(--muted)">${lab}</text><rect x="190" y="${y}" width="${Math.max(0, val) / mx * 360}" height="22" rx="4" fill="${col}"/><text x="${196 + Math.max(0, val) / mx * 360}" y="${y + 15}" font-size="12" font-weight="700" fill="var(--ink)">${val.toFixed(1).replace('.', ',')} poin</text>`;
    $(`${id}-ch`).innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;margin:8px 0" role="img" aria-label="Kontribusi tiap komponen"><g font-family="system-ui,sans-serif">${
      bar(10, dA, 'Kontribusi Attention (A)', 'var(--t)') + bar(50, dB, 'Kontribusi Augmentation (B)', 'var(--warn)') + bar(90, tot, 'Gabungan A + B', 'var(--ok)')}</g></svg>`;
    const big = dA >= dB ? 'Modul Attention (A)' : 'Augmentation (B)';
    const weak = [[dA, 'Attention'], [dB, 'Augmentation']].filter(([d]) => d < 0.3).map(([, n]) => n);
    $(`${id}-c`).innerHTML = `<span class="tag">Kesimpulan yang boleh ditulis</span>${big} memberi kontribusi terbesar: saat komponen itu dicabut, akurasi turun ${Math.max(dA, dB).toFixed(1).replace('.', ',')} poin.` +
      (weak.length ? ` Mencabut ${weak.join(' dan ')} hampir tidak mengubah akurasi, jadi komponen itu belum terbukti berguna dan hanya menambah beban komputasi.` : '') +
      (dA + dB > tot + 0.3 ? ' Jumlah drop masing-masing lebih besar dari drop gabungan, tanda kedua komponen saling tumpang tindih.' : '');
  };
  rows.forEach((_, i) => $(`${id}-${i}`).addEventListener('input', draw)); draw();
}

/* ---------- Peer-review: checklist jurnal predator ---------- */
function predator(id) {
  const el = $(id); if (!el) return;
  const F = [
    [3, 'Menjanjikan accept dalam waktu sangat singkat (misal &lt; 2 minggu).'],
    [3, 'Mencantumkan &ldquo;impact factor&rdquo; dari lembaga yang tidak dikenal (Global Impact Factor, dsb.).'],
    [2, 'Mengirim undangan submit lewat email massal dengan pujian berlebihan.'],
    [2, 'Dewan redaksi tidak bisa diverifikasi, atau nama pakar dicantumkan tanpa izin.'],
    [2, 'Biaya publikasi (APC) diminta di awal tanpa penjelasan proses editorial.'],
    [3, 'Proses peer-review tidak dijelaskan sama sekali.'],
    [3, 'Tidak ditemukan di Scopus Sources / Scimago, padahal mengaku terindeks.'],
    [3, 'Domain situs berbeda dari yang tercantum di Scopus untuk jurnal bernama sama (tanda jurnal kloningan).'],
    [1, 'Situs penuh salah ketik, iklan, dan kontak yang tidak jelas.'],
  ];
  el.innerHTML = F.map(([w, t], i) => `<label style="display:flex;gap:10px;align-items:flex-start;padding:6px 0;font-size:14.2px;cursor:pointer"><input type="checkbox" data-w="${w}" style="margin-top:5px">${t}</label>`).join('') +
    `<div class="meter"><i id="${id}-m"></i></div><div id="${id}-v" class="small"></div>`;
  const draw = () => {
    let s = 0, any3 = false;
    el.querySelectorAll('input:checked').forEach((c) => { s += +c.dataset.w; if (c.dataset.w === '3') any3 = true; });
    const max = F.reduce((a, [w]) => a + w, 0), p = s / max * 100;
    $(`${id}-m`).style.width = p + '%';
    $(`${id}-m`).style.background = s === 0 ? 'var(--ok)' : any3 || s >= 5 ? 'var(--bad)' : 'var(--warn)';
    $(`${id}-v`).innerHTML = s === 0 ? 'Belum ada tanda bahaya yang dicentang. Tetap cek indeksasi, ISSN, dan URL resmi sebelum submit.' :
      any3 || s >= 5 ? '<strong>Jangan submit.</strong> Satu tanda berat saja sudah cukup untuk curiga. Verifikasi lewat Scopus Sources, Scimago, dan panduan Think. Check. Submit., lalu diskusikan dengan pembimbing.' :
      '<strong>Waspada.</strong> Tanda ringan bisa saja kebetulan, tetapi verifikasi dulu sebelum mengirim naskah.';
  };
  el.querySelectorAll('input').forEach((c) => c.addEventListener('change', draw)); draw();
}

/* ---------- Peer-review: cover letter ---------- */
function cover(id) {
  const el = $(id); if (!el) return;
  const F = [['j', 'Nama jurnal', 'IEEE Transactions on Artificial Intelligence'], ['t', 'Judul naskah', 'A Lightweight CNN-Transformer for Lung Disease Classification on Chest X-Ray Images'],
    ['g', 'Masalah / gap', 'low accuracy of existing detectors on low-cost edge devices'], ['m', 'Metode usulan', 'lightweight CNN-Transformer with an attention block'],
    ['r', 'Hasil kunci', 'a 4.5% accuracy gain and 20% lower inference time'], ['s', 'Scope jurnal yang relevan', 'efficient and trustworthy AI systems'], ['n', 'Nama penulis korespondensi', 'Corresponding Author']];
  el.innerHTML = `<div class="grid g2"><div class="form">${F.map(([k, l, v]) => `<label>${l}<input id="${id}-${k}" value="${esc(v)}"></label>`).join('')}</div><div class="out mono" id="${id}-o"></div></div>`;
  const draw = () => {
    const g = (k) => $(`${id}-${k}`).value.trim() || `[${k}]`;
    $(`${id}-o`).textContent = `To: Editor-in-Chief\n${g('j')}\nSubject: Submission of Original Research Paper\n\nDear Editor-in-Chief,\n\nWe wish to submit an original research article entitled "${g('t')}" for consideration by ${g('j')}.\n\nOur study addresses the challenge of ${g('g')}. We propose a ${g('m')}, which achieves ${g('r')} compared with recent state-of-the-art baselines.\n\nGiven the journal's focus on ${g('s')}, we believe these findings will be of interest to your readers.\n\nWe confirm that this manuscript is original, has not been published elsewhere, and is not under consideration by another journal. All authors have approved the manuscript and declare no conflict of interest.\n\nSincerely,\n${g('n')}`;
  };
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw)); draw();
}

/* ---------- Trik UAS: pembagi waktu ---------- */
function timeplan(id) {
  const el = $(id); if (!el) return;
  el.innerHTML = `<div class="form grid g3">
      <label>Durasi ujian (menit)<input type="number" id="${id}-t" value="120" min="30"></label>
      <label>Membaca &amp; memetakan soal (menit)<input type="number" id="${id}-r" value="10" min="0"></label>
      <label>Memeriksa ulang di akhir (menit)<input type="number" id="${id}-c" value="10" min="0"></label></div>
    <div class="form" style="margin-top:12px"><label>Bobot tiap soal, pisahkan dengan koma (kosongkan bobotnya bila sama)<input id="${id}-w" value="7.5, 7.5, 7.5, 7.5"></label></div>
    <div class="split" id="${id}-bar" style="margin:16px 0 8px;height:40px"></div><ol class="steps" id="${id}-o" style="margin-top:14px"></ol>`;
  const pal = ['var(--accent)', 'var(--violet)', 'var(--ok)', 'var(--warn)', 'var(--bad)', 'var(--t)'];
  const draw = () => {
    const T = Math.max(1, +$(`${id}-t`).value || 0), R = +$(`${id}-r`).value || 0, C = +$(`${id}-c`).value || 0;
    let w = ($(`${id}-w`).value.match(/\d+(?:[.,]\d+)?/g) || ['1']).map((x) => parseFloat(x.replace(',', '.')));
    const sum = w.reduce((a, b) => a + b, 0), work = Math.max(0, T - R - C);
    const m = w.map((x) => Math.floor(work * x / sum));
    const pct = (v) => v / T * 100;
    $(`${id}-bar`).innerHTML = `<div style="flex-basis:${pct(R)}%;background:var(--faint)">baca</div>` +
      m.map((v, i) => `<div style="flex-basis:${pct(v)}%;background:${pal[i % pal.length]}">S${i + 1} · ${v}′</div>`).join('') +
      `<div style="flex-basis:${pct(C)}%;background:var(--faint)">cek</div>`;
    let t = R;
    $(`${id}-o`).innerHTML = `<li><b>Menit 0&ndash;${R}: baca semua soal</b>Tandai sub-soal (a, b), kata perintah (&ldquo;jelaskan&rdquo;, &ldquo;sebutkan&rdquo;, &ldquo;identifikasi tiga&rdquo;), lalu kerjakan dari soal yang paling Anda kuasai.</li>` +
      m.map((v, i) => { const a = t; t += v; return `<li><b>Soal ${i + 1}: menit ${a}&ndash;${t} (${v} menit)</b>Sekitar ${Math.max(1, Math.round(v * 0.15))} menit untuk kerangka, sisanya menulis. Kalau waktunya habis, tulis poin-poin sisanya dan pindah soal.</li>`; }).join('') +
      `<li><b>Menit ${t}&ndash;${T}: periksa ulang</b>Semua sub-soal terjawab? Jumlah faktor sesuai yang diminta? Ada contoh dari riset AI di tiap jawaban?</li>`;
  };
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw)); draw();
}

/* ---------- Trik UAS: simulasi ---------- */
function examsim(id, bank) {
  const el = $(id); if (!el) return;
  let left = 0, timer = null, picked = [];
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const tick = () => { left = Math.max(0, left - 1); $(`${id}-clk`).textContent = fmt(left); if (!left) { clearInterval(timer); timer = null; $(`${id}-clk`).textContent = 'Waktu habis'; } };
  el.innerHTML = `<div class="btnrow"><button class="btn" id="${id}-new">Acak 4 soal</button>
      <label class="small" style="display:flex;align-items:center;gap:6px">Durasi <select id="${id}-dur" style="font:inherit;background:var(--surface-2);color:var(--ink);border:1px solid var(--line);border-radius:7px;padding:3px 6px"><option value="30">30 menit (latihan cepat)</option><option value="60">60 menit</option><option value="120" selected>120 menit (seperti ujian)</option></select></label></div>
    <div id="${id}-box"><p class="small">Tekan &ldquo;Acak 4 soal&rdquo;. Kerjakan di kertas dengan buku terbuka, lalu buka kerangka jawabannya untuk menilai diri.</p></div>`;
  $(`${id}-new`).onclick = () => {
    const pool = bank.slice(); picked = [];
    while (picked.length < 4 && pool.length) picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    left = +$(`${id}-dur`).value * 60;
    if (timer) clearInterval(timer); timer = null;
    $(`${id}-box`).innerHTML = `<div style="display:flex;align-items:center;gap:12px;margin:10px 0"><span style="font-family:var(--mono);font-size:26px;font-weight:700" id="${id}-clk">${fmt(left)}</span><button class="btn ghost" id="${id}-go">Mulai</button></div>` +
      picked.map((q, i) => `<div class="card" style="margin:10px 0"><p style="margin:0 0 6px"><strong>Soal ${i + 1}.</strong> ${q.q}</p><p class="small" style="margin:0">Topik: <a href="${q.href}">${q.topik}</a></p>
        <details class="ans" style="box-shadow:none;margin:10px 0 0"><summary>Kerangka jawaban</summary><div>${q.k}</div></details></div>`).join('');
    $(`${id}-go`).onclick = (e) => {
      if (timer) { clearInterval(timer); timer = null; e.target.textContent = 'Lanjut'; }
      else if (left) { timer = setInterval(tick, 1000); e.target.textContent = 'Jeda'; }
    };
  };
}

return { problem, sorter, split, mendeley, hindex, backward, abstract, ablation, predator, cover, timeplan, examsim };
})();
