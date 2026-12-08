/* ============================================================
   Modul 1–2 : Pattern Recognition & Sinyal 1D
   Sumber: materi Dyah Aruming Tyas
   ============================================================ */
window.PKA = window.PKA || { modules: [], quiz: [], cards: [] };

PKA.modules.push({
  id: 'pattern-recognition',
  num: 1,
  group: 'Fondasi',
  title: 'Pengantar Pattern Recognition',
  short: 'Pola, kelas masalah, pipeline generik, dan empat pendekatan pengenalan pola.',
  kicker: 'Fondasi · Dyah Aruming Tyas',
  lede: 'Pattern recognition adalah teori, algoritma, dan sistem untuk memasukkan sebuah pola ke dalam satu kategori. Semua modul berikutnya berdiri di atas satu kerangka yang sama: akuisisi → praproses → segmentasi → ekstraksi fitur → seleksi fitur → pencocokan.',
  html: `
<h3>1. Pola, kelas pola, dan data</h3>

<div class="grid c3">
  <div class="mini"><h6>Pattern</h6><p>Objek, proses, atau peristiwa yang <strong>bisa diberi nama (identitas)</strong>. Secara operasional: sehimpunan hasil pengukuran yang mendeskripsikan objek itu.</p></div>
  <div class="mini"><h6>Pattern class</h6><p>Kelompok pola yang memiliki atribut tertentu — kumpulan objek yang identik atau mirip. Proses pengenalan = memasukkan objek ke salah satu kelas.</p></div>
  <div class="mini"><h6>Pattern recognition</h6><p>Teori, algoritma, dan sistem untuk menentukan sebuah pola masuk kategori mana; menghubungkan pola baru dengan pola yang sudah dikenal.</p></div>
</div>

<h4>Empat tipe data dan contohnya</h4>
<div class="tw"><table>
<thead><tr><th>Tipe data</th><th>Contoh aplikasi</th></tr></thead>
<tbody>
<tr><td><strong>Teks</strong></td><td>Klasifikasi dokumen, clustering dokumen</td></tr>
<tr><td><strong>Sinyal 1D (audio)</strong></td><td>Identifikasi pembicara, voice recognition, deteksi TBC</td></tr>
<tr><td><strong>Citra 2D</strong></td><td>Deteksi wajah, identifikasi sidik jari, deteksi thalassemia, klasifikasi fase malaria</td></tr>
<tr><td><strong>Video 3D</strong></td><td>Pelacakan kendaraan, pengenalan pelat nomor</td></tr>
</tbody></table></div>

<div class="callout remember"><div class="ct">Ingat ini</div>
<p><strong>Machine Learning vs Pattern Recognition:</strong> bidang yang sama, sudut pandang berbeda. ML lahir dari <em>computer science</em>, PR lahir dari <em>engineering</em>. Keduanya sama-sama berusaha membangun sistem pemrosesan informasi berkinerja tinggi.</p></div>

<h4>Well-posed learning problem (definisi Mitchell)</h4>
<div class="formula">Program komputer belajar dari pengalaman <strong>E</strong> terhadap kelas tugas <strong>T</strong> yang diukur dengan performa <strong>P</strong>,
jika performa pada T — diukur dengan P — <strong>meningkat seiring pengalaman E</strong>.
<span class="note">Hafalkan trio T–P–E; ini definisi yang paling sering ditanyakan.</span></div>

<h3>2. Empat kelas masalah</h3>
<p>Setiap persoalan pengenalan pola jatuh ke salah satu dari empat kelas. Membedakannya adalah soal klasik.</p>

<div class="grid c4">
  <div class="mini"><h6>Detection</h6><p>Ada atau tidak ada objeknya? Di mana letaknya? Contoh: <em>face detection</em>.</p></div>
  <div class="mini"><h6>Classification</h6><p>Masuk kelas yang mana? <strong>Label kelas sudah diketahui.</strong> Contoh: pria/wanita.</p></div>
  <div class="mini"><h6>Clustering</h6><p>Kelompokkan yang mirip. <strong>Label kelas belum diketahui</strong>, kelompok dinamai kelas ke-1, ke-2, …</p></div>
  <div class="mini"><h6>Identification / Verification</h6><p>Siapa orang ini (identifikasi), atau benarkah dia orang yang diklaim (verifikasi)? Contoh: <em>face identification</em>.</p></div>
</div>

<div data-widget="problemClassDrill"></div>

<div class="callout trap"><div class="ct">Jebakan yang sering keliru</div>
<p>Pada slide Case #4, gambar A adalah <strong>face identification</strong> (mencocokkan wajah dengan identitas tertentu) dan gambar B adalah <strong>face detection</strong> (menemukan ada wajah di citra). Perbedaannya bukan pada data, tapi pada <em>pertanyaan yang diajukan</em>.</p></div>

<h3>3. Dua fase sistem pengenalan pola</h3>
<div class="grid c2">
  <div class="card flat"><h4 style="margin-top:0">Training phase (learning)</h4>
  <p>Sejumlah sampel dipelajari untuk menentukan <strong>fitur apa</strong> yang akan dipakai dan <strong>prosedur klasifikasi</strong> mana yang dipilih.</p>
  <ul>
    <li><strong>Supervised:</strong> pengguna memberi label kelas atau nilai/bobot untuk setiap pola data latih.</li>
    <li><strong>Unsupervised:</strong> sistem sendiri yang membentuk cluster atau kelompok dari data latih.</li>
  </ul></div>
  <div class="card flat"><h4 style="margin-top:0">Recognition phase</h4>
  <p>Fitur diekstraksi dari data baru, lalu kelasnya ditentukan dengan prosedur yang sudah dipelajari.</p>
  <p class="pills"><span class="pill a">feature vector x ∈ X</span><span class="pill b">hidden state y ∈ Y</span><span class="pill v">classifier q: X → Y</span></p>
  </div>
</div>

<figure class="fig"><div class="svgwrap"><svg viewBox="0 0 860 186" role="img" aria-label="Dua fase sistem pengenalan pola"><g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif"><defs><marker id="m2f" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--faint)"/></marker></defs><text x="10" y="22" font-size="11" fill="var(--accent)" text-anchor="start" font-weight="800">TRAINING PHASE · belajar dari contoh</text><rect x="10" y="34" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="80" y="59" font-size="12.5" fill="var(--ink)" text-anchor="middle">Data latih + label</text><line x1="152" y1="54" x2="177" y2="54" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="180" y="34" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="250" y="59" font-size="12.5" fill="var(--ink)" text-anchor="middle">Praproses</text><line x1="322" y1="54" x2="347" y2="54" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="350" y="34" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="420" y="59" font-size="12.5" fill="var(--ink)" text-anchor="middle">Ekstraksi fitur</text><line x1="492" y1="54" x2="517" y2="54" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="520" y="34" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="590" y="59" font-size="12.5" fill="var(--ink)" text-anchor="middle">Belajar</text><line x1="662" y1="54" x2="687" y2="54" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="690" y="34" width="140" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/><text x="760" y="59" font-size="12.5" fill="var(--ink)" text-anchor="middle" font-weight="650">Classifier q</text><text x="10" y="122" font-size="11" fill="var(--accent-2)" text-anchor="start" font-weight="800">RECOGNITION PHASE · memakai yang sudah dipelajari</text><rect x="10" y="134" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="80" y="159" font-size="12.5" fill="var(--ink)" text-anchor="middle">Data baru</text><line x1="152" y1="154" x2="177" y2="154" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="180" y="134" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="250" y="159" font-size="12.5" fill="var(--ink)" text-anchor="middle">Praproses</text><line x1="322" y1="154" x2="347" y2="154" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="350" y="134" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="420" y="159" font-size="12.5" fill="var(--ink)" text-anchor="middle">Ekstraksi fitur x</text><line x1="492" y1="154" x2="517" y2="154" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="520" y="134" width="140" height="40" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1"/><text x="590" y="159" font-size="12.5" fill="var(--ink)" text-anchor="middle">Klasifikasi q(x)</text><line x1="662" y1="154" x2="687" y2="154" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#m2f)"/><rect x="690" y="134" width="140" height="40" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)" stroke-width="1.5"/><text x="760" y="159" font-size="12.5" fill="var(--ink)" text-anchor="middle" font-weight="650">Kelas ŷ</text><path d="M760,74 C760,104 590,100 590,131" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#m2f)"/><text x="770" y="104" font-size="11" fill="var(--accent)" text-anchor="start" font-weight="650">dipakai ulang</text></g></svg></div><figcaption>Kedua fase memakai praproses dan ekstraksi fitur yang sama. Bedanya, fase training menghasilkan classifier q dari data berlabel, sedangkan fase recognition memakai q itu untuk menebak kelas data baru.</figcaption></figure>

<h4>Konsep fundamental</h4>
<ul>
  <li><strong>Feature vector x ∈ X</strong> — berasal dari pengukuran; x adalah satu titik di ruang vektor.</li>
  <li><strong>Hidden state y ∈ Y</strong> — tidak bisa diukur langsung; pola dengan hidden state sama berada di kelas yang sama.</li>
  <li><strong>Task</strong> — merancang classifier (decision rule) q: X → Y yang menentukan hidden state dari observasi.</li>
</ul>

<div class="formula">Contoh: pengenalan joki kuda — fitur = (tinggi, berat), Y = {H, J}, ruang vektor = ℝ²
Data latih: {(x₁,y₁), (x₂,y₂), …, (xₙ,yₙ)}
q(x) = J  jika  w·x + b &lt; 0
q(x) = H  jika  w·x + b ≥ 0
<span class="note">Inilah bentuk paling dasar linear classifier; SVM nanti hanya mempertajam cara memilih w dan b.</span></div>

<h3>4. Design cycle dan pipeline generik</h3>
<p>Lima langkah design cycle: <strong>(1)</strong> kumpulkan data latih &amp; uji, <strong>(2)</strong> tentukan fitur berdasarkan domain data, <strong>(3)</strong> bangun model, <strong>(4)</strong> latih secara supervised/unsupervised, <strong>(5)</strong> evaluasi performa pada data yang tersedia.</p>

<div data-widget="prPipeline"></div>

<div class="callout exam"><div class="ct">Sering ditanyakan</div>
<p>Hafalkan urutan enam tahap generic process ini apa adanya: <strong>Acquisition → Pre-processing → Segmentation → Feature extraction → Feature selection → Feature matching</strong>. Urutan yang sama dipakai lagi persis di materi sinyal 1D.</p></div>

<h4>Empat syarat fitur yang baik</h4>
<div class="grid c4">
  <div class="mini"><h6>Distinguishing</h6><p>Membedakan antar kelas.</p></div>
  <div class="mini"><h6>Robust</h6><p>Tahan terhadap variasi dan derau.</p></div>
  <div class="mini"><h6>Small in numbers</h6><p>Jumlahnya sedikit.</p></div>
  <div class="mini"><h6>Non-correlated</h6><p>Tidak saling berkorelasi.</p></div>
</div>

<h3>5. Empat pendekatan pengenalan pola</h3>
<div class="tw"><table>
<thead><tr><th>Pendekatan</th><th>Representasi</th><th>Fungsi pengenalan</th><th>Kriteria khas</th></tr></thead>
<tbody>
<tr><td><strong>Template matching</strong></td><td>Sampel, piksel, kurva</td><td>Korelasi, ukuran jarak</td><td>Classification error</td></tr>
<tr><td><strong>Statistical</strong></td><td>Fitur</td><td>Discriminant function</td><td>Classification error</td></tr>
<tr><td><strong>Syntactic / structural</strong></td><td>Primitif</td><td>Aturan, grammar</td><td>Acceptance error</td></tr>
<tr><td><strong>Neural network</strong></td><td>Sampel, piksel, fitur</td><td>Network function</td><td>Mean square error</td></tr>
</tbody></table></div>

<div class="grid c2">
  <div class="mini"><h6>Template matching</h6><p>Memakai template; kecocokan ditandai korelasi atau ukuran jarak; region yang bertumpang tindih digabung.</p></div>
  <div class="mini"><h6>Statistical</h6><p>Memakai teori probabilitas dan statistik. Sebaran statistik fitur tiap kelas berbeda; pola diklasifikasikan lewat teori keputusan statistik. Setiap pola = satu titik di ruang berdimensi banyak.</p></div>
  <div class="mini"><h6>Syntactic / structural</h6><p>Kelas pola direpresentasikan sebagai struktur formal: grammar, string, automata.</p></div>
  <div class="mini"><h6>Neural network</h6><p>Mesin klasifikasi berbasis model neuron manusia: bangun model → ekstraksi fitur (bila perlu) → latih → uji dan terapkan.</p></div>
</div>

<h4>Tiga varian arsitektur neural network pada pipeline</h4>
<div class="tw"><table>
<thead><tr><th>Varian</th><th>Rangkaian</th><th>Catatan</th></tr></thead>
<tbody>
<tr><td>Contoh 1</td><td>Pre-processing → Segmentation → Feature extraction → Feature selection → <strong>MLP</strong></td><td>ANN hanya dipakai untuk <em>feature matching</em>. Node input = jumlah fitur; node output: klasifikasi C atau n (2ⁿ ≥ C), identifikasi O atau n (2ⁿ ≥ O).</td></tr>
<tr><td>Contoh 2</td><td>Pre-processing → Segmentation → <strong>Conv + pooling</strong> → MLP</td><td>Conv &amp; pooling mengambil alih ekstraksi dan seleksi fitur.</td></tr>
<tr><td>Contoh 3</td><td><strong>Conv + pooling</strong> → MLP</td><td>Bila data bersih dan satu objek per datum, praproses dan segmentasi dibuang.</td></tr>
</tbody></table></div>

<h3>6. Studi kasus: klasifikasi ikan salmon vs sea bass</h3>
<p>Masalahnya: menentukan spesies ikan di atas <em>conveyor</em>, dan menemukan fitur apa yang memberi hasil baik.</p>

<div class="grid c3">
  <div class="mini"><h6>Masalah potensial</h6><p>Kondisi pencahayaan, posisi ikan di conveyor, derau dari kamera dan lingkungan.</p></div>
  <div class="mini"><h6>Akuisisi</h6><p>Pengambilan citra/video, kalibrasi kamera, penataan posisi kamera dan pencahayaan.</p></div>
  <div class="mini"><h6>Segmentasi</h6><p>Memisahkan ikan yang bertumpukan; bisa memakai panjang, kecerahan, lebar, jumlah &amp; bentuk sirip, posisi mulut.</p></div>
</div>

<p>Satu fitur sering tidak cukup; dua fitur biasanya lebih baik. Tapi <strong>model yang makin kompleks menghasilkan decision boundary yang makin rumit</strong> — dan belum tentu lebih baik di data baru. Geser sendiri kompleksitasnya:</p>

<div data-widget="fishBoundary"></div>

<div class="callout trap"><div class="ct">Isu ekstraksi fitur yang disebut di slide</div>
<ul style="margin-bottom:0">
  <li>Fitur yang berkorelasi tinggi belum tentu memperbaiki performa.</li>
  <li>Ekstraksi fitur bisa sulit dan mahal secara komputasi.</li>
  <li>Fitur bisa hilang (missing features).</li>
  <li>Sering butuh pengetahuan domain yang baik.</li>
</ul></div>

<h3>7. Persepsi manusia vs mesin</h3>
<p>Manusia menerima stimulus dari lingkungan dan bereaksi: mengenali wajah, memahami ucapan, membaca tulisan tangan, membedakan makanan dari baunya. Konsep PR adalah membangun mesin dengan kemampuan serupa. Riset persepsi mesin membantu kita memahami sistem pengenalan pola alami — walaupun banyak teknik numerik yang dipakai manusia <em>tidak</em> punya padanan di sistem alami.</p>
`,
  check: [
    { q: 'Sebuah sistem menerima foto kerumunan dan diminta menandai di mana saja ada wajah, tanpa perlu tahu siapa orangnya. Ini kelas masalah apa?',
      o: ['Detection', 'Classification', 'Identification', 'Clustering'], a: 0,
      e: 'Pertanyaannya "ada atau tidak, dan di mana" — itu detection. Begitu ditanya "siapa orangnya", barulah menjadi identification.' },
    { q: 'Urutan generic process pengenalan pola yang benar adalah…',
      o: ['Acquisition → Segmentation → Pre-processing → Feature extraction → Feature matching → Feature selection',
          'Acquisition → Pre-processing → Segmentation → Feature extraction → Feature selection → Feature matching',
          'Pre-processing → Acquisition → Feature extraction → Segmentation → Feature selection → Feature matching',
          'Acquisition → Feature extraction → Pre-processing → Segmentation → Feature selection → Feature matching'], a: 1,
      e: 'Praproses mendahului segmentasi, dan seleksi fitur selalu setelah ekstraksi fitur, sebelum pencocokan.' },
    { q: 'Pendekatan pengenalan pola yang memakai kriteria khas "acceptance error" adalah…',
      o: ['Template matching', 'Statistical', 'Syntactic / structural', 'Neural network'], a: 2,
      e: 'Pendekatan sintaktik merepresentasikan kelas sebagai grammar/string/automata, sehingga kriterianya adalah apakah string diterima oleh grammar — acceptance error.' }
  ]
});

PKA.modules.push({
  id: 'sinyal-1d',
  num: 2,
  group: 'Fondasi',
  title: 'Sinyal 1D & Ekstraksi Fitur Audio',
  short: 'Sampling, Nyquist, aliasing, fitur domain waktu dan frekuensi, spektrogram.',
  kicker: 'Fondasi · Dyah Aruming Tyas',
  lede: 'Pipeline-nya sama persis dengan pengenalan pola umum; yang berubah hanya isi tiap kotak. Di sinilah muncul angka-angka yang wajib hafal: Nyquist, laju cuplik suara manusia, dan tiga fitur domain waktu.',
  html: `
<h3>1. Aplikasi sinyal 1D</h3>
<div class="tw"><table>
<thead><tr><th>Domain</th><th>Aplikasi</th><th>Pola masukan</th><th>Kelas</th></tr></thead>
<tbody>
<tr><td>Diagnostik</td><td>Analisis ECG, EEG</td><td>Gelombang ECG/EEG</td><td>Normal, anomali</td></tr>
<tr><td>Biometrik</td><td>Identifikasi personal (voice print)</td><td>Gelombang suara</td><td>Pengguna terotorisasi</td></tr>
<tr><td>Speech recognition</td><td>Transkripsi notulen rapat</td><td>Gelombang suara</td><td>Kata, kalimat</td></tr>
<tr><td>Speech recognition</td><td>Layanan direktori telepon tanpa operator</td><td>Gelombang suara</td><td>Kata terucap</td></tr>
<tr><td>Diagnostik</td><td>Deteksi tuberkulosis</td><td>Volatile organic compound</td><td>Tb+ / Tb−</td></tr>
</tbody></table></div>

<p><strong>Akuisisi</strong> bisa lewat mikrofon, sensor gas, atau elektroda — tergantung sinyalnya.</p>

<h3>2. Properti sinyal dan sampling</h3>
<p class="pills"><span class="pill">Amplitudo</span><span class="pill">Panjang gelombang</span><span class="pill">Frekuensi</span><span class="pill">Fase</span><span class="pill a">Sampling</span><span class="pill a">Kuantisasi</span><span class="pill a">Sampling rate</span></p>

<div class="callout remember"><div class="ct">Nyquist rate</div>
<p><strong>Laju cuplik minimum = 2 × frekuensi tertinggi sinyal yang dicuplik.</strong> Mencuplik tepat pada frekuensi sinyal, atau pada 1,5× frekuensi sinyal, menghasilkan <strong>aliasing</strong>: sinyal rekonstruksi tampak berfrekuensi lebih rendah daripada aslinya.</p></div>

<p>Buktikan sendiri — geser laju cuplik di bawah Nyquist dan lihat gelombang palsu yang muncul:</p>

<div data-widget="samplingDemo"></div>

<h4>Angka yang wajib hafal</h4>
<div class="tw"><table>
<thead><tr><th>Sinyal</th><th>Rentang frekuensi</th><th>Sampling rate</th></tr></thead>
<tbody>
<tr><td>Suara manusia</td><td>100 – 7.500 Hz</td><td>—</td></tr>
<tr><td>Suara manusia, kualitas tinggi</td><td>100 – 7.500 Hz</td><td><strong>16.000 Hz</strong></td></tr>
<tr><td>Suara manusia, kualitas telepon</td><td>300 – 3.400 Hz (atau 300 – 3.000 Hz)</td><td><strong>8.000 Hz</strong></td></tr>
<tr><td>Musik</td><td>20 – 20.000 Hz</td><td><strong>42.000 Hz</strong></td></tr>
</tbody></table></div>

<p>Dua ukuran kualitas yang disebut: <strong>signal to noise ratio (SNR)</strong> dan <strong>signal to quantization noise ratio (SQNR)</strong>. SQNR dipengaruhi jumlah bit kuantisasi — makin banyak level, makin kecil derau kuantisasi.</p>

<h3>3. Alur pemrosesan sinyal 1D</h3>
<div class="svgwrap">
<svg viewBox="0 0 880 150" role="img" aria-label="Alur pemrosesan sinyal 1D">
  <defs><marker id="ah1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--faint)"/></marker></defs>
  <g font-family="system-ui" font-size="12.5" text-anchor="middle">
    <g>
      <rect x="6" y="38" width="124" height="48" rx="9" fill="var(--accent-soft)" stroke="var(--accent)"/>
      <text x="68" y="60" fill="var(--accent)" font-weight="700">Acquisition</text>
      <text x="68" y="76" fill="var(--muted)" font-size="11">mic · sensor · elektroda</text>
    </g>
    <line x1="134" y1="62" x2="158" y2="62" stroke="var(--faint)" marker-end="url(#ah1)"/>
    <g>
      <rect x="162" y="38" width="124" height="48" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)"/>
      <text x="224" y="60" font-weight="700" fill="var(--ink)">Pre-processing</text>
      <text x="224" y="76" fill="var(--muted)" font-size="11">filter · normalisasi</text>
    </g>
    <line x1="290" y1="62" x2="314" y2="62" stroke="var(--faint)" marker-end="url(#ah1)"/>
    <g>
      <rect x="318" y="38" width="124" height="48" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)"/>
      <text x="380" y="60" font-weight="700" fill="var(--ink)">Segmentation</text>
      <text x="380" y="76" fill="var(--muted)" font-size="11">frame / ROI sinyal</text>
    </g>
    <line x1="446" y1="62" x2="470" y2="62" stroke="var(--faint)" marker-end="url(#ah1)"/>
    <g>
      <rect x="474" y="38" width="124" height="48" rx="9" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
      <text x="536" y="60" fill="var(--accent-2)" font-weight="700">Feature extr.</text>
      <text x="536" y="76" fill="var(--muted)" font-size="11">waktu · frekuensi</text>
    </g>
    <line x1="602" y1="62" x2="626" y2="62" stroke="var(--faint)" marker-end="url(#ah1)"/>
    <g>
      <rect x="630" y="38" width="112" height="48" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)"/>
      <text x="686" y="60" font-weight="700" fill="var(--ink)">Feature sel.</text>
      <text x="686" y="76" fill="var(--muted)" font-size="11">PCA · info gain</text>
    </g>
    <line x1="746" y1="62" x2="766" y2="62" stroke="var(--faint)" marker-end="url(#ah1)"/>
    <g>
      <rect x="770" y="38" width="104" height="48" rx="9" fill="var(--violet-soft)" stroke="var(--violet)"/>
      <text x="822" y="60" fill="var(--violet)" font-weight="700">Matching</text>
      <text x="822" y="76" fill="var(--muted)" font-size="11">KNN · ANN</text>
    </g>
    <text x="440" y="124" fill="var(--faint)" font-size="11.5">Pencocokan: jarak (NN, KNN, nearest mean) · korelasi &amp; cosine coefficient · ANN</text>
  </g>
</svg>
</div>

<h3>4. Fitur domain waktu</h3>
<p>Tiga fitur ini dihitung per frame dan paling sering ditanyakan. Mainkan sinyalnya dan lihat ketiganya berubah:</p>

<div data-widget="audioFeatures"></div>

<div class="grid c3">
  <div class="mini"><h6>Average energy</h6><p>Rata-rata kuadrat amplitudo dalam satu frame. Menunjukkan seberapa keras sinyal.</p></div>
  <div class="mini"><h6>Zero-crossing rate</h6><p>Berapa kali sinyal berganti tanda. <code>sgn x(n)</code> bernilai 1 bila x(n) positif dan −1 bila negatif. ZCR tinggi ≈ bunyi desis / frekuensi tinggi.</p></div>
  <div class="mini"><h6>Silence ratio</h6><p>Rasio antara jumlah periode hening terhadap panjang total potongan audio.</p></div>
</div>

<div class="formula">ZCR  = ½ · Σ | sgn x(n) − sgn x(n−1) |     dengan sgn x(n) = +1 bila x(n) &gt; 0, −1 bila x(n) &lt; 0
Energy = (1/N) · Σ x(n)²
Silence ratio = (total durasi hening) / (total durasi audio)</div>

<h3>5. Fitur domain frekuensi</h3>
<div class="tw"><table>
<thead><tr><th>Fitur</th><th>Definisi menurut slide</th></tr></thead>
<tbody>
<tr><td><strong>Bandwidth</strong></td><td>Frekuensi tertinggi − frekuensi terendah, diambil yang <strong>minimal 3 dB di atas silence</strong>.</td></tr>
<tr><td><strong>Energy distribution</strong></td><td>Spektrum energi: pita rendah, pita tinggi, dan <em>spectral centroid</em> (brightness).</td></tr>
<tr><td><strong>Harmonicity</strong></td><td>Keberadaan frekuensi dominan yang merupakan kelipatan bulat dari frekuensi fundamental. Contoh: 400, 800, 1200, 1600 Hz dengan f₀ = 400 Hz.</td></tr>
<tr><td><strong>Pitch</strong></td><td>Persepsi tinggi-rendah nada; terkait frekuensi fundamental.</td></tr>
</tbody></table></div>

<h3>6. Spektrogram</h3>
<p>Spektrogram menampilkan hubungan <strong>waktu – frekuensi – amplitudo</strong> sekaligus: frekuensi di sumbu vertikal, waktu di sumbu horizontal, dan intensitas/daya sinyal sebagai gradasi warna (paling gelap = amplitudo/daya terbesar).</p>

<div class="callout"><div class="ct">Cara membuatnya — tiga langkah</div>
<p><strong>1.</strong> Potong sinyal 1D menjadi N bagian. <strong>2.</strong> Ubah tiap potongan menjadi spektrum dengan FFT. <strong>3.</strong> Petakan tiap spektrum menjadi satu kolom spektrogram.</p></div>

<p>Di bawah ini spektrogram dihitung sungguhan dengan DFT di browser Anda. Ubah jenis sinyalnya dan amati jejak frekuensinya:</p>

<div data-widget="spectrogram"></div>

<div class="callout exam"><div class="ct">Coba sendiri</div>
<p>Ambil sinyal 1D apa saja dengan minimal 2 kelas, lalu bangun pipeline klasifikasinya. Tuliskan langkah pemrosesan satu per satu, hasil eksperimen beserta pembahasannya, dan simpan source code untuk proses utamanya.</p></div>
`,
  check: [
    { q: 'Sinyal musik memiliki kandungan frekuensi hingga 20.000 Hz. Berapa laju cuplik minimum (Nyquist rate) agar tidak terjadi aliasing?',
      o: ['10.000 Hz', '20.000 Hz', '40.000 Hz', '42.000 Hz'], a: 2,
      e: 'Nyquist rate = 2 × frekuensi tertinggi = 2 × 20.000 = 40.000 Hz. Angka 42.000 Hz yang disebut di slide adalah laju cuplik praktis yang dipakai, sudah di atas Nyquist.' },
    { q: 'Fitur yang mengukur berapa kali sinyal berganti tanda dalam satu frame disebut…',
      o: ['Average energy', 'Zero-crossing rate', 'Silence ratio', 'Spectral centroid'], a: 1,
      e: 'Zero-crossing rate memakai fungsi sgn x(n): +1 bila positif, −1 bila negatif, lalu menghitung berapa kali tandanya berubah.' },
    { q: 'Pada spektrogram, informasi apa yang ditunjukkan oleh gradasi warna (grayscale)?',
      o: ['Waktu', 'Frekuensi', 'Intensitas atau daya sinyal', 'Fase sinyal'], a: 2,
      e: 'Sumbu horizontal = waktu, sumbu vertikal = frekuensi, dan grayscale = intensitas/daya; yang paling gelap menandakan amplitudo terbesar.' }
  ]
});
