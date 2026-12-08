/* ============================================================
   Modul 11–12 : Studi Kasus CochleaSpecNet & Pipeline NLP
   ============================================================ */
window.PKA = window.PKA || { modules: [], quiz: [], cards: [] };

PKA.modules.push({
  id: 'cochleaspecnet',
  num: 12,
  group: 'Aplikasi',
  title: 'Studi Kasus: CochleaSpecNet (Speech Emotion Recognition)',
  short: 'Dua fitur spektral, dua cabang CNN-GRU, multi-head attention — 92,08% di BanglaSER.',
  kicker: 'Studi kasus · IEEE Access 2024',
  lede: 'Ini contoh paling lengkap yang menyatukan seluruh materi: pipeline sinyal 1D, dua representasi spektral, fusi fitur dua cabang, dan ablation study yang membenarkan setiap keputusan desain.',
  html: `
<p class="pills">
  <span class="pill b">CochleaSpecNet: An Attention-Based Dual-Branch Hybrid CNN-GRU Network for Speech Emotion Recognition Using Cochleagram and Spectrogram</span>
  <span class="pill">Namey, Akter, Hossain &amp; Dewan</span><span class="pill">CUET Bangladesh · Athabasca University</span><span class="pill">IEEE Access 2024 · DOI 10.1109/ACCESS.2024.3517733</span>
</p>

<h3>1. Mengapa Speech Emotion Recognition</h3>
<div class="grid c4">
  <div class="mini"><h6>Healthcare</h6><p>Memantau kondisi emosi pasien; mendukung diagnosis kecemasan, depresi, gangguan suasana hati.</p></div>
  <div class="mini"><h6>Keamanan</h6><p>Mendeteksi aktivitas mencurigakan atau tekanan emosional di penegakan hukum, bandara, transit.</p></div>
  <div class="mini"><h6>HCI</h6><p>Call center, e-learning, gaming, perbankan, sistem umpan balik pelanggan.</p></div>
  <div class="mini"><h6>Ilmu komunikasi</h6><p>Nada, pitch, kekerasan, dan durasi suara membawa informasi emosional <strong>di luar kata-katanya</strong>.</p></div>
</div>

<h4>Empat celah riset yang diangkat</h4>
<ol>
  <li><strong>Single-feature limitation</strong> — kebanyakan model hanya memakai MFCC atau spektrogram saja, kehilangan informasi komplementer.</li>
  <li><strong>Spatial-only atau temporal-only</strong> — model CNN saja mengabaikan dependensi urutan; LSTM/GRU saja melewatkan pola spasial.</li>
  <li><strong>Tidak biologically-inspired</strong> — sistem SER yang ada belum meniru perilaku pemrosesan frekuensi koklea manusia.</li>
  <li><strong>Bahasa Bangla kurang terwakili</strong> — sangat sedikit studi SER untuk Bangla, padahal dituturkan ~230 juta orang.</li>
</ol>

<div class="tw"><table>
<thead><tr><th>Studi terdahulu</th><th>Metode</th><th>Fitur</th><th>Dataset</th><th class="num">Akurasi</th></tr></thead>
<tbody>
<tr><td>Aziz dkk. [9]</td><td>CNN</td><td>MFCC</td><td>BanglaSER</td><td class="num">78%</td></tr>
<tr><td>Ayadi dkk. [10]</td><td>CNN-LSTM</td><td>MFCC</td><td>RAVDESS</td><td class="num">53,3%</td></tr>
<tr><td>Lee dkk. [11]</td><td>DNN</td><td>MFCC</td><td>RAVDESS</td><td class="num">68,5%</td></tr>
<tr><td>Kumbhar dkk. [13]</td><td>LSTM</td><td>MFCC</td><td>RAVDESS</td><td class="num">84,8%</td></tr>
<tr><td>Wani dkk. [14]</td><td>DCNN</td><td>Spectrogram</td><td>RAVDESS</td><td class="num">87,8%</td></tr>
<tr><td>Sultana dkk. [15]</td><td>CNN-BiLSTM</td><td>MFCC</td><td>SUBESCO</td><td class="num">86,9%</td></tr>
</tbody></table></div>
<p style="font-size:13.5px;color:var(--muted)">Benang merahnya: masukan satu fitur dan/atau arsitektur satu cabang — spasial <em>atau</em> temporal, jarang keduanya seimbang.</p>

<h3>2. Preprocessing — empat langkah</h3>
<div class="grid c4">
  <div class="mini"><h6>1 · Resampling</h6><p>RAVDESS (48 kHz) dan BanglaSER (44,1 kHz) sama-sama dikonversi ke <strong>16 kHz</strong>, sesuai rentang frekuensi dasar suara manusia.</p></div>
  <div class="mini"><h6>2 · Padding</h6><p><em>Zero-padding</em> menyamakan panjang audio berdasarkan jumlah sampel.</p></div>
  <div class="mini"><h6>3 · Encoding</h6><p>Label emosi diubah menjadi vektor numerik (one-hot): 5 kelas BanglaSER, 8 kelas RAVDESS.</p></div>
  <div class="mini"><h6>4 · Augmentation</h6><p>Derau Gaussian putih + <em>random shifting</em> memperbanyak variasi data latih tanpa merekam baru.</p></div>
</div>
<p><strong>Penambahan noise statis:</strong> derau Gaussian putih ditambahkan agar model tahan gangguan. <strong>Random shifting:</strong> sinyal digeser sedikit ke kiri/kanan dalam durasi sama — pola gelombang tetap, hanya ada keterlambatan kecil; membuat model robust terhadap pergeseran waktu.</p>

<h3>3. Dua fitur spektral yang saling melengkapi</h3>
<div class="grid c2">
  <div class="card flat"><h5 style="margin-top:0">Cochleagram — meniru koklea</h5>
  <p>Rantai prosesnya: <strong>pre-emphasis &amp; windowing → gammatone filterbank (81 kanal) → envelope extraction → downsampling → kompresi logaritmik</strong>.</p>
  <ul>
    <li><em>Pre-emphasis</em> memperkuat frekuensi tinggi yang amplitudonya biasanya lebih kecil; <em>windowing</em> membagi sinyal menjadi frame bergerak agar analisis frekuensi lebih akurat.</li>
    <li><em>Gammatone filterbank</em> meniru cara koklea manusia memproses frekuensi. Dipakai <strong>81 kanal</strong>, rentang <strong>20 Hz – 20.000 Hz</strong>, dengan non-linearitas pada hasilnya.</li>
    <li><em>Envelope extraction</em> mengambil amplop amplitudo tiap pita frekuensi.</li>
    <li><em>Downsampling</em> menghemat memori — tetapi dalam penelitian ini <strong>tidak dilakukan downsampling tambahan</strong>.</li>
  </ul>
  <div class="formula" style="margin-bottom:0">h(f,t) = t^(m−1) · e^(−2πbt) · cos(2πft),  t ≥ 1</div>
  </div>

  <div class="card flat"><h5 style="margin-top:0">Spectrogram — magnitudo FFT</h5>
  <p>Rantai prosesnya: <strong>pre-emphasis → framing (overlapping) → windowing → FFT → magnitude</strong>.</p>
  <ul style="margin-bottom:0">
    <li><em>Pre-emphasis</em>: high-pass filtering untuk mengompensasi pelemahan alami frekuensi tinggi.</li>
    <li>Sinyal dibagi menjadi frame pendek yang <strong>saling tumpang tindih</strong> untuk menangkap fluktuasi jangka pendek.</li>
    <li><em>Windowing</em> mengurangi <strong>spectral leakage</strong> saat transformasi Fourier. Paper mencatat window persegi panjang cenderung mempertahankan informasi frekuensi asli lebih baik dan menghasilkan noise lebih sedikit dibanding Hamming/Hanning pada kondisi tertentu.</li>
    <li>FFT mengubah tiap frame ke domain frekuensi; magnitudo hasil FFT kompleks menjadi <em>magnitude spectrogram</em>.</li>
  </ul>
  </div>
</div>

<div class="callout remember"><div class="ct">Mengapa dipasangkan</div>
<p><strong>Spectrogram</strong> mencerminkan bagaimana manusia mempersepsi frekuensi relatif (pitch). <strong>Cochleagram</strong> mencerminkan bagaimana telinga secara fisik menyaring frekuensi. Digabung, keduanya memberi pandangan spasial-spektral yang saling melengkapi.</p></div>

<h3>4. Arsitektur dual-branch</h3>
<p>Dua cabang identik, satu untuk tiap fitur, lalu digabung:</p>
<div class="formula">Cabang 1 (Cochleagram) : Conv2D 64 → Conv2D 128 → MaxPool → Conv2D 256 → MaxPool + BatchNorm
                         → GRU 64 → GRU 128 → Multi-Head Attention (4 head) → Dropout

Cabang 2 (Spectrogram) : struktur sama persis

                         → Concatenate feature maps → Flatten → Softmax classifier
<span class="note">Pembagian peran: CNN menangkap pola spasial, GRU memodelkan dependensi temporal, attention menimbang frame paling informatif.</span></div>
<figure class="fig"><div class="svgwrap"><svg viewBox="0 0 860 215" role="img" aria-label="Arsitektur dual-branch CochleaSpecNet"><g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif"><defs><marker id="mdb" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--faint)"/></marker></defs><rect x="10" y="90" width="80" height="44" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1"/><text x="50" y="109" font-size="12.5" fill="var(--ink)" text-anchor="middle" font-weight="700">Audio</text><text x="50" y="124" font-size="10.5" fill="var(--muted)" text-anchor="middle">ucapan</text><path d="M92,112 C106,112 104,60 118,60" fill="none" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="120" y="40" width="110" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/><text x="175" y="58" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">Cochleagram</text><text x="175" y="72" font-size="10.5" fill="var(--muted)" text-anchor="middle">gammatone</text><line x1="232" y1="60" x2="247" y2="60" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="250" y="40" width="110" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="305" y="58" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">CNN</text><text x="305" y="72" font-size="10.5" fill="var(--muted)" text-anchor="middle">Conv2D ×3</text><line x1="362" y1="60" x2="377" y2="60" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="380" y="40" width="80" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="420" y="58" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">GRU ×2</text><text x="420" y="72" font-size="10.5" fill="var(--muted)" text-anchor="middle">temporal</text><line x1="462" y1="60" x2="477" y2="60" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="480" y="40" width="110" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="535" y="58" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">Attention</text><text x="535" y="72" font-size="10.5" fill="var(--muted)" text-anchor="middle">4 head</text><path d="M592,60 C612,60 606,112 622,112" fill="none" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><path d="M92,112 C106,112 104,180 118,180" fill="none" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="120" y="160" width="110" height="40" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)" stroke-width="1.5"/><text x="175" y="178" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">Spectrogram</text><text x="175" y="192" font-size="10.5" fill="var(--muted)" text-anchor="middle">STFT</text><line x1="232" y1="180" x2="247" y2="180" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="250" y="160" width="110" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="305" y="178" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">CNN</text><text x="305" y="192" font-size="10.5" fill="var(--muted)" text-anchor="middle">Conv2D ×3</text><line x1="362" y1="180" x2="377" y2="180" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="380" y="160" width="80" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="420" y="178" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">GRU ×2</text><text x="420" y="192" font-size="10.5" fill="var(--muted)" text-anchor="middle">temporal</text><line x1="462" y1="180" x2="477" y2="180" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="480" y="160" width="110" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="535" y="178" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="650">Attention</text><text x="535" y="192" font-size="10.5" fill="var(--muted)" text-anchor="middle">4 head</text><path d="M592,180 C612,180 606,112 622,112" fill="none" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="625" y="90" width="100" height="44" rx="8" fill="var(--violet-soft)" stroke="var(--violet)" stroke-width="1.5"/><text x="675" y="109" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="700">Concatenate</text><text x="675" y="124" font-size="10.5" fill="var(--muted)" text-anchor="middle">gabung fitur</text><line x1="727" y1="112" x2="742" y2="112" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mdb)"/><rect x="745" y="90" width="105" height="44" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1"/><text x="797" y="109" font-size="12" fill="var(--ink)" text-anchor="middle" font-weight="700">Softmax</text><text x="797" y="124" font-size="10.5" fill="var(--muted)" text-anchor="middle">kelas emosi</text><text x="350" y="120" font-size="11" fill="var(--muted)" text-anchor="middle" font-style="italic">struktur kedua cabang sama persis</text></g></svg></div><figcaption>Satu rekaman ucapan diubah menjadi dua gambar waktu–frekuensi. Masing-masing diproses cabang identik (CNN untuk pola spasial, GRU untuk urutan waktu, attention untuk frame terpenting), lalu fiturnya digabung sebelum klasifikasi emosi.</figcaption></figure>
<h3>5. Dataset dan setup pelatihan</h3>
<div class="grid c2">
  <div class="mini"><h6>BanglaSER</h6><p>34 penutur (17 L / 17 P), usia 19–47; 1.467 rekaman, <strong>5 emosi</strong>: angry, happy, sad, neutral, surprise. Setelah augmentasi: <strong>4.416 sampel</strong>.</p></div>
  <div class="mini"><h6>RAVDESS</h6><p>24 aktor Amerika (12 L / 12 P); 1.440 berkas audio, <strong>8 emosi</strong> (tambahan: calm, fear, disgust). Setelah augmentasi: <strong>4.320 sampel</strong>.</p></div>
</div>
<p>Kedua dataset <em>class-imbalanced</em> → <strong>random oversampling</strong> diterapkan setelah augmentasi untuk menyeimbangkan kelas sebelum pembagian train/val/test.</p>

<div class="tw"><table>
<thead><tr><th>Hyperparameter</th><th>Nilai</th><th>Hyperparameter</th><th>Nilai</th></tr></thead>
<tbody>
<tr><td>Epochs</td><td>50</td><td>Batch size</td><td>32</td></tr>
<tr><td>Optimizer</td><td>Adam</td><td>Learning rate</td><td>0,001</td></tr>
<tr><td>Loss function</td><td>Categorical Cross-Entropy</td><td>Dropout</td><td>0,2</td></tr>
<tr><td>Regularization</td><td>L2, rate 0,1</td><td>Output activation</td><td>Softmax</td></tr>
</tbody></table></div>
<p style="font-size:13px;color:var(--faint)">Implementasi: Google Colaboratory (GPU), Python 3.10.12, NumPy 1.25.2, Pandas 2.0.3.</p>

<h3>6. Hasil</h3>
<div class="grid c4">
  <div class="stat card flat"><span class="n">92,08%</span><span class="l">Akurasi BanglaSER (5 emosi), F1 0,92</span></div>
  <div class="stat card flat"><span class="n">82,40%</span><span class="l">Akurasi RAVDESS (8 emosi), F1 0,83</span></div>
  <div class="stat card flat"><span class="n">+31,4 poin</span><span class="l">Efek augmentasi di BanglaSER: 60,67% → 92,08%</span></div>
  <div class="stat card flat"><span class="n">+34,1 poin</span><span class="l">Efek augmentasi di RAVDESS: 48,26% → 82,40%</span></div>
</div>

<div class="tw"><table>
<thead><tr><th>BanglaSER</th><th class="num">Precision</th><th class="num">Recall</th><th class="num">F1</th></tr></thead>
<tbody>
<tr><td>Angry</td><td class="num">0,89</td><td class="num">0,95</td><td class="num">0,92</td></tr>
<tr><td>Happy</td><td class="num">0,97</td><td class="num">0,93</td><td class="num">0,95</td></tr>
<tr><td>Neutral</td><td class="num">0,97</td><td class="num">0,91</td><td class="num">0,94</td></tr>
<tr><td>Sad</td><td class="num">0,96</td><td class="num">0,90</td><td class="num">0,93</td></tr>
<tr><td>Surprise</td><td class="num">0,84</td><td class="num">0,91</td><td class="num">0,87</td></tr>
<tr><td><strong>Weighted avg</strong></td><td class="num"><strong>0,92</strong></td><td class="num"><strong>0,92</strong></td><td class="num"><strong>0,92</strong></td></tr>
</tbody></table></div>
<p>Terkuat: Happy (F1 0,95). Terlemah: Surprise (F1 0,87) — model sesekali mengacaukan Neutral dan Sad dengan Surprise.</p>

<p><strong>Mengapa RAVDESS lebih rendah?</strong> 8 kelas emosi vs 5 kelas BanglaSER — lebih banyak kelas, lebih besar potensi tumpang tindih (misalnya Happy vs Angry/Fear). Neutral punya recall tinggi (0,98) tetapi precision rendah (0,58); jumlah sampelnya hanya 96. Kelas kuat: Calm (F1 0,91), Surprise (0,88); lemah: Happy (0,74), Neutral (0,73).</p>

<h4>Ablation study — membenarkan setiap keputusan</h4>
<div class="tw"><table>
<thead><tr><th>Temuan</th><th>Besar efek</th></tr></thead>
<tbody>
<tr><td>CNN saja mengabaikan dependensi urutan → baseline lemah</td><td>—</td></tr>
<tr><td>Menambahkan GRU/BiLSTM menangkap pola temporal</td><td><strong>+13 poin</strong></td></tr>
<tr><td>Cochleagram + Spectrogram mengalahkan Cochleagram + MFCC</td><td><strong>+9,38 poin</strong> (BanglaSER), <strong>+6 poin</strong> (RAVDESS)</td></tr>
<tr><td>Multi-head attention mengalahkan soft attention</td><td>pada akurasi maupun F1</td></tr>
</tbody></table></div>

<h4>Perbandingan dengan model SER lain</h4>
<div class="tw"><table>
<thead><tr><th>Model</th><th>Dataset</th><th>Fitur</th><th class="num">Params</th><th class="num">Akurasi</th></tr></thead>
<tbody>
<tr><td>[9] CNN</td><td>BanglaSER</td><td>MFCC</td><td class="num">447M</td><td class="num">78%</td></tr>
<tr><td>[10] CNN-LSTM</td><td>RAVDESS</td><td>MFCC</td><td class="num">31M</td><td class="num">53,3%</td></tr>
<tr><td>[13] LSTM</td><td>RAVDESS</td><td>MFCC</td><td class="num">0,09M</td><td class="num">84,8%</td></tr>
<tr><td>[11] DNN</td><td>RAVDESS</td><td>MFCC</td><td class="num">0,18M</td><td class="num">68,5%</td></tr>
<tr><td>[14] DSCNN</td><td>RAVDESS</td><td>Spectrogram</td><td class="num">2,3M</td><td class="num">87,8%</td></tr>
<tr><td><strong>Proposed</strong></td><td>BanglaSER</td><td>Cochleagram + Spectrogram</td><td class="num">2,75M</td><td class="num"><strong>92,08%</strong></td></tr>
<tr><td><strong>Proposed</strong></td><td>RAVDESS</td><td>Cochleagram + Spectrogram</td><td class="num">2,75M</td><td class="num"><strong>82,40%</strong></td></tr>
</tbody></table></div>

<div class="callout remember"><div class="ct">Poin kunci</div>
<p>Model usulan hanya memakai <strong>2,75 juta parameter</strong> — jauh lebih sedikit daripada 447 juta milik [9] — sambil mencapai akurasi BanglaSER tertinggi di perbandingan ini. Efisiensi dan akurasi tidak selalu berlawanan.</p></div>

<p><strong>Arah pengembangan:</strong> masukan multi-modal (citra/teks), menggabungkan informasi domain waktu dan frekuensi, serta tuning lebih lanjut untuk menutup selisih generalisasi pada RAVDESS.</p>
`,
  check: [
    { q: 'Berapa kanal gammatone filterbank yang dipakai dan pada rentang frekuensi berapa?',
      o: ['40 kanal, 20–8.000 Hz', '81 kanal, 20–20.000 Hz', '128 kanal, 100–7.500 Hz', '64 kanal, 300–3.400 Hz'], a: 1,
      e: '81 kanal gammatone dengan rentang 20 Hz sampai 20.000 Hz, lalu diterapkan non-linearitas pada hasil cochleagram.' },
    { q: 'Mengapa akurasi di RAVDESS (82,40%) lebih rendah daripada BanglaSER (92,08%)?',
      o: ['Karena RAVDESS tidak diaugmentasi', 'Karena RAVDESS punya 8 kelas emosi sementara BanglaSER 5, sehingga lebih banyak potensi tumpang tindih',
          'Karena RAVDESS memakai sampling rate berbeda', 'Karena model dilatih lebih sedikit epoch di RAVDESS'], a: 1,
      e: 'Lebih banyak kelas = lebih banyak kemungkinan kebingungan antar emosi (Happy vs Angry/Fear). Neutral di RAVDESS juga hanya punya 96 sampel sehingga precision-nya rendah.' },
    { q: 'Apa peran multi-head attention dalam arsitektur ini?',
      o: ['Mengekstraksi pola spasial dari spektrogram', 'Memodelkan dependensi temporal menggantikan GRU',
          'Menimbang frame mana yang paling informatif setelah layer GRU', 'Menyeimbangkan kelas yang timpang'], a: 2,
      e: 'Pembagian perannya: CNN = pola spasial, GRU = dependensi temporal, multi-head attention (4 head) = menimbang frame paling informatif setelah GRU.' }
  ]
});

PKA.modules.push({
  id: 'nlp-pipeline',
  num: 13,
  group: 'Aplikasi',
  title: 'Pipeline Pemrosesan Bahasa Alami',
  short: 'Dari teks mentah ke representasi, tugas, dan evaluasi — classical vs modern.',
  kicker: 'Aplikasi · NLP',
  lede: 'Tiga pesan yang dipegang sepanjang modul ini: pipeline NLP tidak selalu linear, preprocessing dan feature engineering bersifat task/model-dependent, dan evaluasi harus mengikuti task lalu diikuti error analysis.',
  html: `
<h3>1. Apa itu NLP dan mengapa bahasa sulit</h3>
<p>NLP adalah bidang komputasional untuk memproses dan menghasilkan bahasa manusia. <strong>Input:</strong> teks, dokumen, percakapan, instruksi. <strong>Proses:</strong> representasi + pemodelan bahasa. <strong>Output:</strong> label, entitas, jawaban, dokumen terurut, terjemahan, atau teks baru.</p>

<div class="grid c3">
  <div class="mini"><h6>Understanding</h6><p>classification · NER · QA</p></div>
  <div class="mini"><h6>Retrieval / Extraction</h6><p>search · similarity · information extraction</p></div>
  <div class="mini"><h6>Generation</h6><p>translation · summarization · dialogue</p></div>
</div>

<h4>Empat sumber kesulitan</h4>
<div class="grid c2">
  <div class="mini"><h6>Ambiguitas</h6><p>“Bisa” dapat berarti <em>mampu</em> atau <em>racun ular</em>.</p></div>
  <div class="mini"><h6>Konteks</h6><p>“Dia tidak buruk” berbeda makna dari “Dia buruk”.</p></div>
  <div class="mini"><h6>Variasi bahasa</h6><p>Slang, typo, emoji, singkatan, campuran bahasa, istilah khas domain.</p></div>
  <div class="mini"><h6>Pengetahuan &amp; konteks dokumen</h6><p>Makna bisa bergantung pada relasi antarkalimat dan pengetahuan eksternal.</p></div>
</div>
<div class="callout remember"><div class="ct">Implikasinya untuk pipeline</div><p>Tidak semua teks perlu “dibersihkan” secara agresif. Representasi, model, dan evaluasi harus dipilih <strong>sesuai task</strong>.</p></div>

<h4>Lima tingkatan analisis bahasa</h4>
<p class="pills">
  <span class="pill">Fonologi — bunyi bahasa, relevan pada speech NLP</span>
  <span class="pill">Morfologi — bentuk kata, morfem, imbuhan</span>
  <span class="pill">Sintaksis — struktur dan hubungan antar kata</span>
  <span class="pill">Semantik — makna literal dan relasi makna</span>
  <span class="pill">Pragmatik — makna dalam konteks penggunaan</span>
</p>
<p><strong>Catatan:</strong> ini perspektif linguistik, bukan urutan wajib. Transformer tidak harus menjalankan level ini secara eksplisit dan berurutan.</p>

<h3>2. Universal NLP pipeline</h3>
<div class="svgwrap">
<svg viewBox="0 0 880 120" role="img" aria-label="Universal NLP pipeline">
<defs><marker id="ah3" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="var(--faint)"/></marker></defs>
<g font-family="system-ui" font-size="11.5" text-anchor="middle">
  <g id="p1"><rect x="4" y="30" width="110" height="46" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="59" y="50" font-weight="700" fill="var(--accent)">1 · Data</text><text x="59" y="66" fill="var(--muted)" font-size="10">acquisition + quality</text></g>
  <line x1="118" y1="53" x2="134" y2="53" stroke="var(--faint)" marker-end="url(#ah3)"/>
  <g><rect x="138" y="30" width="104" height="46" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="190" y="50" font-weight="700" fill="var(--ink)">2 · Split</text><text x="190" y="66" fill="var(--muted)" font-size="10">train/val/test</text></g>
  <line x1="246" y1="53" x2="262" y2="53" stroke="var(--faint)" marker-end="url(#ah3)"/>
  <g><rect x="266" y="30" width="110" height="46" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="321" y="50" font-weight="700" fill="var(--ink)">3 · Prepare</text><text x="321" y="66" fill="var(--muted)" font-size="10">tokenization</text></g>
  <line x1="380" y1="53" x2="396" y2="53" stroke="var(--faint)" marker-end="url(#ah3)"/>
  <g><rect x="400" y="30" width="112" height="46" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
  <text x="456" y="50" font-weight="700" fill="var(--accent-2)">4 · Represent</text><text x="456" y="66" fill="var(--muted)" font-size="10">features/embeddings</text></g>
  <line x1="516" y1="53" x2="532" y2="53" stroke="var(--faint)" marker-end="url(#ah3)"/>
  <g><rect x="536" y="30" width="104" height="46" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="588" y="50" font-weight="700" fill="var(--ink)">5 · Adapt</text><text x="588" y="66" fill="var(--muted)" font-size="10">train/finetune/prompt</text></g>
  <line x1="644" y1="53" x2="660" y2="53" stroke="var(--faint)" marker-end="url(#ah3)"/>
  <g><rect x="664" y="30" width="100" height="46" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="714" y="50" font-weight="700" fill="var(--ink)">6 · Inference</text><text x="714" y="66" fill="var(--muted)" font-size="10">task output</text></g>
  <line x1="768" y1="53" x2="784" y2="53" stroke="var(--faint)" marker-end="url(#ah3)"/>
  <g><rect x="788" y="30" width="88" height="46" rx="8" fill="var(--violet-soft)" stroke="var(--violet)"/>
  <text x="832" y="50" font-weight="700" fill="var(--violet)">7 · Evaluate</text><text x="832" y="66" fill="var(--muted)" font-size="10">metrics + error</text></g>
  <path d="M832 80 L832 100 L59 100 L59 80" fill="none" stroke="var(--faint)" stroke-dasharray="4 3" marker-end="url(#ah3)"/>
  <text x="446" y="113" fill="var(--faint)" font-size="10.5">feedback loop · pipeline bersifat modular dan task-dependent, beberapa langkah dapat dilewati</text>
</g>
</svg>
</div>

<div class="grid c3">
  <div class="mini"><h6>Classical branch</h6><p>Preprocessing → TF-IDF → feature selection → ML model</p></div>
  <div class="mini"><h6>Modern branch</h6><p>Tokenizer → pretrained Transformer → fine-tuning / inference</p></div>
  <div class="mini"><h6>Generative / RAG branch</h6><p>Prompt → retrieval (opsional) → LLM → generated output</p></div>
</div>

<div class="callout remember"><div class="ct">Prinsip kunci classical vs modern</div>
<p>Preprocessing klasik seperti <strong>stemming atau stopword removal tidak selalu diperlukan</strong> pada model pretrained. Keduanya valid; perbedaannya terutama pada cara representasi dan pemodelan.</p></div>

<h3>3. Data: akuisisi, kualitas, dan pembagian</h3>
<div class="grid c3">
  <div class="mini"><h6>Sumber data</h6><p>Media sosial · review produk · berita &amp; artikel · percakapan/transkrip · dataset publik · dokumen internal domain-specific.</p></div>
  <div class="mini"><h6>Quality checks</h6><p>Duplikasi &amp; near-duplicate · missing/malformed text · label quality · class imbalance · privacy &amp; licensing · cakupan domain/bahasa.</p></div>
  <div class="mini"><h6>Raw text ≠ data buruk</h6><p>Kapitalisasi, emoji, hashtag, typo, dan punctuation dapat menjadi <strong>sinyal</strong> — atau noise — tergantung task.</p></div>
</div>

<h4>Split dan data leakage</h4>
<div class="tw"><table>
<thead><tr><th>Bagian</th><th>Fungsi</th></tr></thead>
<tbody>
<tr><td><strong>Train</strong></td><td>Belajar parameter model</td></tr>
<tr><td><strong>Validation</strong></td><td>Memilih hyperparameter / threshold / model</td></tr>
<tr><td><strong>Test</strong></td><td>Evaluasi akhir setelah model terkunci</td></tr>
</tbody></table></div>
<div class="callout trap"><div class="ct">Aturan transformasi — sumber leakage paling umum</div>
<p><strong>Fit</strong> vocabulary, vectorizer, IDF, dan feature selector <strong>hanya pada training</strong>. Terapkan parameter yang sama ke validation dan test. Bila informasi dari validation/test masuk ke proses training atau tuning, skornya menjadi terlalu optimistis.</p>
<p style="margin-bottom:0">Pembagian 80/10/10 adalah <em>contoh</em>, bukan aturan baku — bergantung ukuran, task, dan unit independensi data.</p></div>

<h3>4. Preprocessing: apa dan kapan</h3>
<div class="tw"><table>
<thead><tr><th>Langkah</th><th>Kapan berguna</th></tr></thead>
<tbody>
<tr><td>Cleaning / normalization</td><td>Hapus artefak tertentu bila memang tidak informatif</td></tr>
<tr><td>Tokenization</td><td>Ubah teks menjadi unit token sesuai tokenizer</td></tr>
<tr><td>Stopword removal</td><td><strong>Opsional</strong>; dapat menghilangkan informasi</td></tr>
<tr><td>Stemming / lemmatization</td><td>Berguna pada sebagian pipeline classical; <strong>tidak otomatis diperlukan</strong> pada pretrained Transformer</td></tr>
<tr><td>Negation handling</td><td>Berguna untuk task tertentu, misalnya sentiment</td></tr>
</tbody></table></div>
<p><strong>Rule of thumb:</strong> pertahankan sinyal yang relevan dengan task; jangan membersihkan informasi secara otomatis.</p>

<h3>5. Representasi teks</h3>
<p>Empat tingkatan representasi, dari yang paling sederhana. Hitung sendiri BoW dan TF-IDF-nya:</p>

<div data-widget="tfidfCalc"></div>

<div class="grid c4">
  <div class="mini"><h6>BoW</h6><p>Merepresentasikan teks berdasarkan kemunculan token; sederhana tetapi <strong>tidak merepresentasikan urutan</strong>.</p></div>
  <div class="mini"><h6>TF–IDF</h6><p>Memberi bobot lebih tinggi pada istilah yang <strong>spesifik terhadap dokumen</strong>.</p></div>
  <div class="mini"><h6>Word embeddings</h6><p>Vektor kata yang memanfaatkan informasi distribusional (Word2Vec, GloVe).</p></div>
  <div class="mini"><h6>Contextual</h6><p>BERT / IndoBERT: representasi token <strong>bergantung konteks</strong> — token sama bisa punya representasi berbeda.</p></div>
</div>
<div class="callout"><div class="ct">Istilah penting</div><p><strong>Representation ≠ model.</strong> Representation adalah cara informasi teks dipetakan ke bentuk yang dapat diproses model.</p></div>

<h3>6. Transformer dan contextual language model</h3>
<div class="formula">Tokens → Embeddings (token + positional) → Self-attention → Contextual states
<span class="note">Self-attention memungkinkan setiap token mengakses konteks token lain dalam kalimat yang sama.</span></div>
<div class="grid c2">
  <div class="mini"><h6>BERT</h6><p><em>Pretrained bidirectional Transformer-based language representation model</em>, lalu di-fine-tune untuk downstream task. Devlin dkk. (2019).</p></div>
  <div class="mini"><h6>IndoBERT</h6><p>Pretrained language model untuk bahasa Indonesia; dapat dipakai pada berbagai task NLP. Koto dkk. (2020), IndoLEM.</p></div>
</div>

<h3>7. Adapt: training, fine-tuning, prompting, inference</h3>
<div class="tw"><table>
<thead><tr><th>Strategi</th><th>Yang terjadi</th><th>Mengubah parameter?</th><th>Contoh</th></tr></thead>
<tbody>
<tr><td><strong>Training</strong></td><td>Model mempelajari parameter dari data training</td><td>Ya</td><td>Logistic Regression, neural network</td></tr>
<tr><td><strong>Fine-tuning</strong></td><td>Pretrained model diadaptasi dengan data task-specific</td><td>Ya</td><td>BERT → sentiment / NER / QA</td></tr>
<tr><td><strong>Prompting</strong></td><td>Task diberikan lewat instruksi / contoh di dalam input</td><td><strong>Umumnya tidak</strong></td><td>LLM few-shot, Brown dkk. (2020)</td></tr>
<tr><td><strong>Inference</strong></td><td>Input baru → output</td><td>Tidak</td><td>—</td></tr>
</tbody></table></div>

<h3>8. Landscape task dan metriknya</h3>
<p>Task menentukan bentuk output, model, <strong>dan metrik evaluasi</strong>.</p>
<div class="tw"><table>
<thead><tr><th>Task</th><th>Contoh</th><th>Metrik</th></tr></thead>
<tbody>
<tr><td>Classification</td><td>sentiment, topic, intent</td><td>Accuracy · Precision · Recall · F1</td></tr>
<tr><td>Sequence labeling</td><td>POS, NER</td><td>entity-level Precision · Recall · F1</td></tr>
<tr><td>Parsing</td><td>dependency / constituency</td><td>—</td></tr>
<tr><td>Information extraction</td><td>entities, relations, events</td><td>—</td></tr>
<tr><td>Question answering</td><td>extractive / generative QA</td><td>Exact Match · F1</td></tr>
<tr><td>Similarity / retrieval</td><td>semantic search, ranking</td><td>Recall@k · MRR · MAP · nDCG</td></tr>
<tr><td>Generation</td><td>summarization, dialogue</td><td>ROUGE / semantic metrics + human evaluation</td></tr>
<tr><td>Translation</td><td>source → target language</td><td>BLEU · learned metrics · human evaluation</td></tr>
</tbody></table></div>
<p><strong>Prinsip evaluasi:</strong> tidak ada satu metrik yang cukup untuk semua task. Evaluasi sebaiknya mencakup <em>automatic metrics</em>, <em>error analysis</em>, dan bila relevan <em>human evaluation</em>.</p>

<h3>9. Similarity, retrieval, dan RAG</h3>
<div class="grid c3">
  <div class="mini"><h6>Semantic similarity</h6><p>Embedding A ↔ Embedding B → similarity score. Reimers &amp; Gurevych (2019), Sentence-BERT.</p></div>
  <div class="mini"><h6>Information retrieval</h6><p>Query → ambil dokumen kandidat → ranking.</p></div>
  <div class="mini"><h6>RAG</h6><p>Query → retrieve evidence → LLM menghasilkan jawaban. Retrieved context menjadi sumber tambahan bagi generator. Lewis dkk. (2020).</p></div>
</div>
<p><strong>Contoh:</strong> query “cara merawat gigi” dengan dokumen relevan “tips menjaga kesehatan gigi” — sistem dapat memberi ranking berdasarkan semantic similarity meskipun katanya tidak sama persis.</p>

<h3>10. Error analysis, deployment, monitoring</h3>
<div class="grid c3">
  <div class="mini"><h6>Error analysis</h6><p>False positives / false negatives · contoh sulit &amp; ambigu · domain shift · kesalahan tokenisasi atau retrieval · bias label / anotasi.</p></div>
  <div class="mini"><h6>Iteration</h6><p>Perbaiki data → representasi → model → prompt/retrieval → evaluasi ulang.</p></div>
  <div class="mini"><h6>Deployment</h6><p>Latency · memory/cost · robustness · monitoring drift · data &amp; model versioning.</p></div>
</div>

<h3>11. Contoh end-to-end: sentiment analysis bahasa Indonesia</h3>
<div class="formula">RAW  : "Pelayanannya CEPAT banget!!! 😊"
PREP : pertahankan emoji jika informatif
TOKEN: tokenizer model
MODEL: IndoBERT + classifier
OUT  : Positif
<span class="note">Alternatif classical: TF-IDF → Logistic Regression. Alternatif modern: Tokenizer → IndoBERT → fine-tuning → prediction. Evaluasi: F1 / precision / recall + error analysis pada contoh yang salah.</span></div>

<div class="callout remember"><div class="ct">Tiga pesan utama</div>
<ol style="margin-bottom:0">
  <li>NLP pipeline tidak selalu linear.</li>
  <li>Preprocessing dan feature engineering bersifat <strong>task/model-dependent</strong>.</li>
  <li>Evaluasi harus mengikuti task dan diikuti error analysis.</li>
</ol>
<p style="margin-bottom:0;margin-top:10px"><strong>Final pipeline:</strong> Data → Prepare → Represent → Adapt → Task → Inference → Evaluate → Iterate.</p></div>

<h4>Referensi utama</h4>
<ul style="font-size:13.5px;color:var(--muted)">
  <li>Vaswani dkk. (2017). <em>Attention Is All You Need.</em> NeurIPS.</li>
  <li>Devlin dkk. (2019). <em>BERT.</em> NAACL-HLT. DOI 10.18653/v1/N19-1423.</li>
  <li>Mikolov dkk. (2013). <em>Efficient Estimation of Word Representations in Vector Space.</em> ICLR.</li>
  <li>Pennington dkk. (2014). <em>GloVe.</em> EMNLP. DOI 10.3115/v1/D14-1162.</li>
  <li>Koto dkk. (2020). <em>IndoLEM and IndoBERT.</em> COLING. DOI 10.18653/v1/2020.coling-main.66.</li>
  <li>Reimers &amp; Gurevych (2019). <em>Sentence-BERT.</em> EMNLP-IJCNLP. DOI 10.18653/v1/D19-1410.</li>
  <li>Brown dkk. (2020). <em>Language Models are Few-Shot Learners.</em> NeurIPS.</li>
  <li>Lewis dkk. (2020). <em>Retrieval-Augmented Generation.</em> NeurIPS.</li>
  <li>Papineni dkk. (2002). <em>BLEU.</em> ACL. · Rajpurkar dkk. (2016). <em>SQuAD.</em> EMNLP. · Lin (2004). <em>ROUGE.</em></li>
</ul>
`,
  check: [
    { q: 'Vectorizer TF-IDF seharusnya di-fit pada bagian data yang mana?',
      o: ['Seluruh data sebelum displit', 'Hanya data training', 'Data training + validation', 'Data test saja'], a: 1,
      e: 'Fit hanya pada training, lalu parameter yang sama diterapkan ke validation dan test. Fit pada seluruh data adalah data leakage dan membuat skor terlalu optimistis.' },
    { q: 'Perbedaan mendasar prompting dibanding fine-tuning adalah…',
      o: ['Prompting membutuhkan lebih banyak data berlabel', 'Prompting umumnya tidak mengubah parameter model',
          'Prompting hanya bisa untuk klasifikasi', 'Prompting selalu lebih akurat'], a: 1,
      e: 'Training dan fine-tuning mengubah parameter; prompting memberi task lewat instruksi atau contoh di dalam input tanpa mengubah parameter.' },
    { q: 'Metrik yang tepat untuk task retrieval adalah…',
      o: ['BLEU dan ROUGE', 'Exact Match dan F1', 'Recall@k, MRR, MAP, nDCG', 'Entity-level precision'], a: 2,
      e: 'BLEU untuk translation, ROUGE untuk summarization, Exact Match/F1 untuk QA, entity-level P/R/F1 untuk NER. Retrieval memakai Recall@k, MRR, MAP, nDCG.' }
  ]
});
