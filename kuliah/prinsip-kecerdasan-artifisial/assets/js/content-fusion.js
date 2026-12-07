/* ============================================================
   Modul 3–4 : Feature Fusion & Multimodal Fusion
   ============================================================ */
window.PKA = window.PKA || { modules: [], quiz: [], cards: [] };

PKA.modules.push({
  id: 'feature-fusion',
  num: 3,
  group: 'Fusi Fitur',
  title: 'Feature Fusion — Menyuntik Fitur Hand-Crafted ke CNN',
  short: 'Studi kasus klasifikasi kapal SAR: fitur buatan ahli tidak perlu dibuang.',
  kicker: 'Fusi · Zhang & Zhang, Remote Sensing 2021',
  lede: 'Pertanyaan pokoknya satu kalimat: setelah CNN hadir, apakah pengetahuan ahli benar-benar tidak berguna lagi? Paper ini menjawab tidak — fitur hand-crafted disuntikkan langsung ke dalam CNN dan akurasinya naik di semua kombinasi yang diuji.',
  html: `
<p class="pills">
  <span class="pill b">Injection of Traditional Hand-Crafted Features into Modern CNN-Based Models for SAR Ship Classification</span>
  <span class="pill">Tianwen Zhang &amp; Xiaoling Zhang</span><span class="pill">Remote Sensing, 2021</span><span class="pill">DOI 10.3390/rs13112091</span>
</p>

<h3>1. Mengapa klasifikasi kapal SAR penting</h3>
<p><strong>Synthetic Aperture Radar</strong> bekerja siang-malam dalam segala cuaca, sehingga menjadi tulang punggung pengawasan maritim: pemantauan lalu lintas laut, pengelolaan perikanan, operasi SAR dan tanggap darurat, serta pengawasan situasional.</p>

<h4>Celah riset</h4>
<div class="grid c2">
  <div class="mini"><h6>Sebelum paper ini</h6><p>Metode tradisional (KNN, SVM, MKL, TDDL) memakai fitur rancangan ahli — HOG, geometri, LRCS, PAFs. <strong>Dapat ditafsirkan</strong>, tetapi perlu dirancang manual.</p></div>
  <div class="mini"><h6>Pertanyaan risetnya</h6><p>CNN lebih akurat dan <em>end-to-end</em>, tetapi banyak model membuang fitur tradisional. Benarkah pengetahuan ahli sudah tidak berguna?</p></div>
</div>
<div class="callout remember"><div class="ct">Hipotesis paper</div><p>Gabungkan keduanya agar saling melengkapi. CNN tetap menjadi <strong>pengklasifikasi utama</strong>; fitur tradisional berperan sebagai “stimulan” atau petunjuk pendukung keputusan.</p></div>

<h4>Mengapa injeksi langsung, bukan pipeline pra/pasca-proses?</h4>
<ul>
  <li>Lebih mudah diimplementasikan daripada pipeline terpisah.</li>
  <li>Tidak membuang informasi citra aslinya.</li>
  <li>Tidak merambatkan error dari tahap sebelumnya.</li>
  <li>Tetap mendukung pelatihan dan pengujian <em>end-to-end</em>.</li>
</ul>

<h3>2. Empat fitur hand-crafted yang diuji</h3>
<div class="tw"><table>
<thead><tr><th>Fitur</th><th>Menangkap apa</th><th>Dimensi</th><th>Catatan</th></tr></thead>
<tbody>
<tr><td><strong>HOG</strong></td><td>Struktur bentuk &amp; gradien</td><td class="num">32.884</td><td>Langkah: hitung gradien → <em>orientation binning</em> → deskripsi blok. Dimensi di atas untuk citra 128×128.</td></tr>
<tr><td><strong>NGFs</strong> <span class="pill">Naive Geometric Features</span></td><td>Panjang, lebar, luas, rasio</td><td class="num">11</td><td>Dari dua besaran dasar L dan W diturunkan keliling 2(L+W), luas L×W, rasio L/W dan W/L, kompleksitas bentuk.</td></tr>
<tr><td><strong>LRCS</strong></td><td>Hamburan di haluan–tengah–buritan</td><td class="num">9</td><td>Kapal dibagi tiga bagian; tiap bagian dihitung sum, mean, dan std → 3 × 3 = 9 dimensi.</td></tr>
<tr><td><strong>PAFs</strong></td><td>Profil sepanjang sumbu utama</td><td class="num">50</td><td>Nilai dinormalisasi dari haluan ke buritan; berguna untuk bentuk kapal yang memanjang.</td></tr>
</tbody></table></div>

<div class="callout"><div class="ct">RMP — Rotation Maximum Projection</div>
<p>Cara memperoleh L dan W: citra diputar setiap <strong>5°</strong>, dan untuk setiap rotasi dihitung proyeksi arah-x. Lebar pulsa terbesar menandakan proyeksi maksimum sekaligus <strong>memperkirakan orientasi kapal</strong>. Setelah itu dilakukan proyeksi dua arah untuk memperoleh L dan W. Karena 360° ÷ 5° = <strong>72</strong>, paper menampilkan 72 sub-gambar proyeksi.</p></div>

<h3>3. Empat backbone CNN pembanding</h3>
<div class="tw"><table>
<thead><tr><th>Backbone</th><th>Struktur</th><th>Dimensi fitur terminal</th><th>Catatan</th></tr></thead>
<tbody>
<tr><td><strong>AlexNet</strong></td><td>4 blok konvolusi lalu di-flatten</td><td class="num">16.384</td><td>Masih punya FC internal, jadi lokasi injeksi perlu dipertimbangkan.</td></tr>
<tr><td><strong>VGGNet</strong></td><td>5 blok konvolusi, kernel 3×3</td><td class="num">8.192</td><td>Lebih dalam, cenderung menangkap fitur semantik lebih kaya.</td></tr>
<tr><td><strong>ResNet</strong></td><td>Residual block F(x)+x, global average pooling</td><td class="num">2.048</td><td>Mengatasi degradasi pada jaringan dalam; GAP langsung diikuti softmax.</td></tr>
<tr><td><strong>DenseNet</strong></td><td>Dense connectivity</td><td class="num">2.048</td><td>Fitur dipakai ulang; parameter lebih efisien, aliran gradien lebih lancar.</td></tr>
</tbody></table></div>

<h3>4. Di mana dan bagaimana menyuntikkannya</h3>
<p>Dua keputusan desain inti paper ini: <strong>lokasi</strong> injeksi dan <strong>mode</strong> injeksi. Klik tiap lokasi:</p>

<div data-widget="injectionLocation"></div>

<h4>Tujuh mode injeksi</h4>
<p>Singkatannya konsisten: <code>Cat</code> = concatenation, <code>DU</code> = dimension unification, <code>W</code> = weighting, <code>FN</code> = feature normalization.</p>
<div class="pills">
  <span class="pill">Cat</span><span class="pill">W-Cat</span><span class="pill">DU-Add</span><span class="pill">DUW-Add</span>
  <span class="pill">DU-Cat</span><span class="pill">DUW-Cat</span><span class="pill g">DUW-Cat-FN ← direkomendasikan</span>
</div>

<div class="grid c2">
  <div class="mini"><h6>Cat dan W-Cat</h6><p><strong>Cat:</strong> langsung menyambung fitur CNN dengan fitur hand-crafted. <strong>W-Cat:</strong> bobot α dan β dipelajari secara adaptif.</p></div>
  <div class="mini"><h6>DU — dimension unification</h6><p>MLP memetakan ruang fitur tradisional ke ruang fitur CNN: <code>f_DU(X) = ReLU(WX + b)</code>, dengan jumlah neuron terminal disetel sama dengan dimensi fitur CNN.</p></div>
  <div class="mini"><h6>W — weighting</h6><p>Bobot η dan λ mempelajari seberapa besar kontribusi masing-masing sumber fitur.</p></div>
  <div class="mini"><h6>FN — feature normalization</h6><p>Normalisasi L2 menstabilkan skala nilai fitur sebelum injeksi, mengatasi ketimpangan dimensi.</p></div>
</div>

<h4>Alur eksekusi akhir</h4>
<ol>
  <li>Masukan: potongan citra kapal SAR.</li>
  <li>Ekstraksi fitur hand-crafted.</li>
  <li>Normalisasi L2.</li>
  <li><em>Feature embedding</em> lewat MLP (dimension unification).</li>
  <li>Ekstraksi fitur abstrak oleh CNN.</li>
  <li>Penggabungan fitur berbobot (weighted concatenation).</li>
  <li>Keluaran klasifikasi.</li>
</ol>

<h3>5. Dataset dan hasil</h3>
<div class="grid c2">
  <div class="mini"><h6>OpenSARShip-1.0</h6><p>3 kelas: <em>bulk carrier</em>, <em>container ship</em>, <em>tanker</em>. Memakai Sentinel-1 SLC; kelas pada data latih diseimbangkan.</p></div>
  <div class="mini"><h6>FUSAR-Ship</h6><p>7 kelas kapal, dari Gaofen-3 quad-pol SAR; pembagian latih : uji = 7 : 3.</p></div>
</div>
<p style="font-size:13.5px;color:var(--muted)">Perangkat keras: Intel i9-9900K · RTX 2080Ti · RAM 32 GB · PyTorch dengan CUDA 10.1.</p>

<div data-widget="sarResults"></div>

<div class="callout remember"><div class="ct">Empat temuan yang perlu diingat</div>
<ul style="margin-bottom:0">
  <li><strong>Semua</strong> kombinasi injeksi menaikkan akurasi dibanding backbone aslinya.</li>
  <li>Tiap backbone punya kepekaan berbeda terhadap jenis fitur; tidak ada satu fitur yang selalu terbaik.</li>
  <li>Makin lemah backbone awalnya, makin besar kenaikan yang diperoleh.</li>
  <li>OpenSARShip-1.0 lebih sulit karena kapalnya lebih kecil dan citranya lebih menantang.</li>
</ul></div>

<h4>Kesimpulan paper</h4>
<p>Fitur hand-crafted sebaiknya <strong>tidak dibuang begitu saja</strong>. Praktik terbaik menurut paper: injeksi pada <strong>lapisan FC terakhir</strong>, dengan mode <strong>DUW-Cat-FN</strong>; kenaikan maksimum yang dicatat adalah <strong>+6,75%</strong> pada FUSAR-Ship. Interpretabilitas naik, akurasi juga naik.</p>

<div class="callout exam"><div class="ct">Tugas yang menempel pada materi ini</div>
<p>Cari <strong>2 paper (2020–2026)</strong> dari arXiv/IEEE/ACM/ScienceDirect/Springer yang mengusulkan atau membahas metode <em>multimodal fusion</em> — menggabungkan dua sumber data atau tipe fitur atau lebih (image+text, image+audio, hand-crafted+deep, multi-sensor). Untuk tiap paper ringkas: judul, penulis, tahun, sumber (link); masalah yang dibahas; metode fusi yang diusulkan (apa dan bagaimana); hasil utama; kaitannya dengan kuliah.</p></div>
`,
  check: [
    { q: 'Menurut paper, lokasi injeksi fitur hand-crafted yang direkomendasikan adalah…',
      o: ['Di dalam blok konvolusi/residual/dense', 'Setelah flatten atau GAP', 'Di FC internal', 'Di FC terakhir'], a: 3,
      e: 'Lokasi 1 bermasalah karena dimensi tidak cocok, lokasi 3 justru dapat melemahkan fitur tradisional. Lokasi 4 (FC terakhir) adalah rekomendasi paper.' },
    { q: 'Apa arti "DU" pada mode injeksi DUW-Cat-FN?',
      o: ['Dual Unification', 'Dimension Unification lewat MLP', 'Direct Update', 'Deep Upsampling'], a: 1,
      e: 'DU = dimension unification: sebuah MLP memetakan fitur tradisional ke ruang berdimensi sama dengan fitur CNN agar bisa digabung.' },
    { q: 'Mengapa AlexNet mendapat kenaikan akurasi terbesar (+6,75% pada FUSAR-Ship) dibanding DenseNet (+2,72%)?',
      o: ['Karena AlexNet lebih dalam', 'Karena backbone yang lebih lemah cenderung memperoleh gain lebih besar', 'Karena AlexNet memakai global average pooling', 'Karena LRCS hanya cocok untuk AlexNet'], a: 1,
      e: 'Salah satu temuan diskusi paper: makin lemah performa backbone awal, makin besar ruang perbaikan yang diberikan injeksi fitur tradisional.' }
  ]
});

PKA.modules.push({
  id: 'multimodal-fusion',
  num: 4,
  group: 'Fusi Fitur',
  title: 'Multimodal Fusion',
  short: 'Empat tahap fusi, tiga teknologi inti, dataset standar, dan tujuh tantangan terbuka.',
  kicker: 'Fusi · Jiao dkk., CMC 2024',
  lede: 'Satu survei besar yang memetakan seluruh lapangan: di mana fusi terjadi dalam pipeline (early, deep, late, hybrid), tiga teknologi yang membuatnya bekerja (representation, translation, alignment), dan tujuh masalah yang belum selesai.',
  html: `
<p class="pills">
  <span class="pill b">A Comprehensive Survey on Deep Learning Multi-Modal Fusion: Methods, Technologies and Applications</span>
  <span class="pill">Jiao, Guo, Feng, Chen &amp; Song</span><span class="pill">Computers, Materials &amp; Continua 80(1), 2024</span><span class="pill">DOI 10.32604/cmc.2024.053204</span>
</p>

<h3>1. Apa itu multimodal fusion dan mengapa dipakai</h3>
<p>Data dunia nyata datang dari banyak sumber yang saling terkait: teks, citra, video, audio, dan sensor. Metode multimodal memanfaatkan sifat <strong>saling melengkapi</strong> antar tipe data untuk menekan error akibat kualitas data yang buruk dan derau lintas modalitas.</p>

<div class="grid c3">
  <div class="mini"><h6>Data lebih kaya</h6><p>Gabungan modalitas memberi representasi yang lebih ekspresif daripada satu tipe data mana pun.</p></div>
  <div class="mini"><h6>Lebih tahan gangguan</h6><p>Ketika satu sensor gagal atau terhalang, modalitas lain dapat menggantikan informasi yang hilang.</p></div>
  <div class="mini"><h6>Prediksi lebih akurat</h6><p>Karakteristik yang saling melengkapi dan korelasi yang tinggi antar modalitas menaikkan akurasi deteksi.</p></div>
</div>

<div class="callout remember"><div class="ct">Contoh kanonik</div>
<p>Kamera kaya piksel tetapi <strong>tidak punya informasi kedalaman</strong>; LiDAR punya kedalaman tetapi <strong>resolusinya rendah</strong>. Fusi multimodal menggabungkan kekuatan tiap sensor dan tetap tangguh ketika salah satunya gagal atau terhalang objek.</p></div>

<h4>Sedikit sejarah dan tiga tantangan</h4>
<div class="grid c2">
  <div class="card flat"><h5 style="margin-top:0">Perjalanan riset</h5>
  <ul style="margin-bottom:0">
    <li><strong>1989</strong> — Yuhas dkk., integrasi sinyal audio-visual pertama memakai neural network untuk persepsi ucapan.</li>
    <li><strong>Klasik</strong> — co-training dan co-regularization memaksimalkan konsistensi antar modalitas.</li>
    <li><strong>Modern</strong> — deep learning merepresentasikan data di banyak level dan otomatis menangkap korelasi yang saling melengkapi.</li>
  </ul></div>
  <div class="card flat"><h5 style="margin-top:0">Tiga tantangan kunci</h5>
  <ol style="margin-bottom:0">
    <li><strong>Data heterogeneity</strong> — fusi yang keliru justru menambah derau dan menurunkan akurasi.</li>
    <li><strong>Sinkronisasi waktu/ruang</strong> — siklus akuisisi dan sudut pandang sensor berbeda, data sulit disejajarkan.</li>
    <li><strong>Model complexity</strong> — makin banyak bobot bebas, waktu latih dan inferensi membengkak.</li>
  </ol></div>
</div>

<h3>2. Empat tahap fusi — inti materi ini</h3>
<p>Klasifikasi metode fusi ditentukan oleh <strong>di mana dalam pipeline</strong> penggabungan data terjadi. Klik titik fusinya:</p>

<div data-widget="fusionStage"></div>

<div class="tw"><table>
<thead><tr><th>Metode</th><th>Granularitas</th><th>Kelebihan</th><th>Kekurangan</th></tr></thead>
<tbody>
<tr><td><strong>Early fusion</strong></td><td>Sangat halus</td><td>Memanfaatkan informasi lintas modal yang kaya</td><td>Biaya komputasi tinggi</td></tr>
<tr><td><strong>Deep fusion</strong></td><td>Halus</td><td>Kebutuhan perangkat keras lebih rendah</td><td>Ledakan dimensi (dimension explosion)</td></tr>
<tr><td><strong>Late fusion</strong></td><td>Kasar</td><td>Memakai informasi keputusan tiap cabang</td><td>Bergantung penuh pada informasi unimodal</td></tr>
<tr><td><strong>Hybrid fusion</strong></td><td>Campuran</td><td>Menggabungkan semua kelebihan</td><td>Kompleks dan sulit dilatih</td></tr>
</tbody></table></div>

<h4>Contoh riset untuk tiap tahap</h4>
<ul>
  <li><strong>Early</strong> — Vora dkk., <em>PointPainting</em>: fitur semantik citra difusikan ke titik LiDAR untuk deteksi objek 3D.</li>
  <li><strong>Deep</strong> — Huang dkk., <em>EPNet</em>: fitur citra dan fitur titik dirangkai bertingkat, memanfaatkan informasi mentah sekaligus semantik tingkat tinggi.</li>
  <li><strong>Late</strong> — Pang dkk., <em>CLOCs</em>: keluaran kandidat objek dari kamera dan LiDAR digabung pada tahap akhir.</li>
  <li><strong>Hybrid</strong> — dipakai luas ketika akurasi dan ketangguhan sangat dituntut (derau tinggi atau data hilang).</li>
</ul>

<div class="callout trap"><div class="ct">Catatan penutup bagian metode</div>
<p>Early dan deep fusion paling sering dipakai karena granularitasnya halus sehingga menangkap lebih banyak informasi berguna. Namun <strong>keduanya kurang fleksibel</strong>: mengubah modalitas masukan menuntut pelatihan ulang seluruh model.</p></div>

<h4>CNN vs Transformer dalam fusi</h4>
<div class="grid c2">
  <div class="mini"><h6>Berbasis CNN</h6><p>Mencegah overfitting dan menekan jumlah parameter pada citra. Contoh: Cai dkk. memetakan fitur multi-view ke ruang BEV; Wu dkk. (<em>VirConvNet</em>) memakai virtual sparse convolution untuk membuang voxel redundan. <strong>Keterbatasan:</strong> fokus pada informasi lokal, sulit menangkap dependensi jarak jauh.</p></div>
  <div class="mini"><h6>Berbasis Transformer</h6><p>Memakai mekanisme attention untuk dependensi jarak jauh tanpa rekurensi/konvolusi. Contoh: Liu dkk. (detektor objek berbasis transformer dengan knowledge distillation dan exemplar replay); Rong dkk. (strategi fusi fitur dinamis-statis dua jalur CNN + Transformer). <strong>Trade-off:</strong> kompleksitas model naik signifikan, tetapi akurasi membaik.</p></div>
</div>

<h3>3. Tiga teknologi inti fusi</h3>
<div class="grid c3">
  <div class="mini"><h6>01 · Data Representation</h6><p>Membangun vektor implisit yang menangkap informasi esensial data multimodal. Dua jenis: joint dan coordinated.</p></div>
  <div class="mini"><h6>02 · Data Translation</h6><p>Mengonversi antar modalitas untuk mengisi informasi yang hilang pada satu modalitas.</p></div>
  <div class="mini"><h6>03 · Data Alignment</h6><p>Menemukan korespondensi antar elemen modalitas dalam ruang dan waktu.</p></div>
</div>

<h4>Representation: joint vs coordinated</h4>
<div class="tw"><table>
<thead><tr><th>Kerangka</th><th>Karakteristik</th><th>Kelebihan</th><th>Kekurangan</th></tr></thead>
<tbody>
<tr><td><strong>Joint representation</strong></td><td>Semua representasi unimodal diproyeksikan ke <strong>satu ruang semantik bersama</strong>; jumlah modalitas &gt; jumlah representasi</td><td>Mengintegrasikan informasi, mengurangi representasi terpisah</td><td>Tidak bisa menyimpulkan modalitas individual</td></tr>
<tr><td><strong>Coordinated representation</strong></td><td>Tiap modalitas dipelajari terpisah lalu dikoordinasikan lewat kendala kemiripan/korelasi; jumlah modalitas = jumlah representasi</td><td>Memaksimalkan kemiripan/korelasi lintas modal</td><td>Dibatasi oleh jumlah modalitas</td></tr>
</tbody></table></div>
<p style="font-size:13.5px;color:var(--muted)">Contoh joint: Mohammed dkk. (MMHFNet) menggabungkan fitur level rendah dan tinggi untuk representasi gabungan adaptif. Contoh coordinated: Wu dkk., <em>Focal Modality-Aware Similarity-Preserving Loss</em> untuk pencocokan pejalan kaki antar kamera.</p>

<h4>Translation: enam teknik</h4>
<div class="grid c3">
  <div class="mini"><h6>Neural network</h6><p>Memetakan modalitas berbeda ke ruang semantik yang sama lewat pembelajaran.</p></div>
  <div class="mini"><h6>Graphical model</h6><p>Translasi direpresentasikan sebagai struktur graf, memanfaatkan propagasi dan agregasi.</p></div>
  <div class="mini"><h6>GAN</h6><p>Generator dan diskriminator bersaing menghasilkan translasi yang akurat.</p></div>
  <div class="mini"><h6>Grammar-based</h6><p>Deteksi konsep tingkat tinggi lalu digabung dengan grammar untuk menghasilkan modalitas target.</p></div>
  <div class="mini"><h6>Encoder–decoder</h6><p>Encoder mengubah sumber jadi representasi laten; decoder (RNN/LSTM) menghasilkan target.</p></div>
  <div class="mini"><h6>Continuous generation</h6><p>Konversi sumber → target secara daring per langkah waktu, misalnya text-to-speech.</p></div>
</div>

<h4>Alignment: dua sumbu pembagian</h4>
<div class="grid c2">
  <div class="mini"><h6>Explicit vs Implicit</h6><p><strong>Explicit</strong> langsung mencari relasi antar modalitas (penyelarasan suara–teks, penempatan citra/video). <strong>Implicit</strong> mempelajari penyelarasan sebagai langkah antara untuk tugas lain (cross-modal retrieval, VQA).</p></div>
  <div class="mini"><h6>Discrete vs Continuous</h6><p><strong>Discrete</strong> mengaitkan elemen diskret, cocok untuk data yang mudah disegmentasi. <strong>Continuous</strong> untuk sinyal kontinu dan data spatiotemporal yang sulit disegmentasi; memakai adversarial training.</p></div>
</div>
<p>Dua tantangan penyelarasan: <strong>perbedaan panjang</strong> antar modalitas dan <strong>perbedaan semantik</strong>. Contoh solusi: penyelarasan fitur dengan <em>cross-attention</em> (Chen dkk.; Li dkk., <em>DeepFusion</em>) untuk menyelaraskan citra kamera dengan point cloud LiDAR.</p>

<h3>4. Dataset standar</h3>
<div class="tw"><table>
<thead><tr><th>Bidang</th><th>Dataset</th><th>Catatan ringkas</th></tr></thead>
<tbody>
<tr><td rowspan="2"><strong>Autonomous driving</strong></td><td>KITTI (2012), Waymo (2019), NuScenes (2019), ApolloScape (2018), ONCE (2021)</td><td>KITTI: 4 kamera + Velodyne LiDAR, 7.481 latih / 7.518 uji, benchmark paling populer dengan tingkat easy/moderate/hard.</td></tr>
<tr><td colspan="2">NuScenes menilai AP berdasarkan <strong>jarak pusat</strong>, bukan tumpang tindih bounding box; cocok untuk 10 kategori objek.</td></tr>
<tr><td><strong>Smart healthcare</strong></td><td>DEAP (2012), SEED (2015), BRATS (2015), TCGA (2015), MedMD (2023)</td><td>BRATS: MRI T1/T1Gd/T2/T2-FLAIR, 8.160 scan dari 2.040 pasien — standar segmentasi tumor otak. MedMD: teks + citra, 5.000+ penyakit, 16 juta sampel.</td></tr>
<tr><td><strong>Sentiment analysis</strong></td><td>POM (2016), MOSI (2016), CMU-MOSEI (2018), MELD (2018), CH-SIMS (2020)</td><td>CMU-MOSEI: 3.228 video YouTube. MELD: 13.000 ujaran / 1.433 dialog dari serial Friends.</td></tr>
</tbody></table></div>

<h3>5. Aplikasi dan hasil</h3>
<p>Tren riset multimodal naik konsisten 2018–2023. Pangsa risetnya:</p>

<div data-widget="appShare"></div>

<h4>Angka benchmark yang disebut survei</h4>
<div class="tw"><table>
<thead><tr><th>Bidang</th><th>Metode</th><th>Tahap fusi</th><th>Dataset / tugas</th><th class="num">Skor</th></tr></thead>
<tbody>
<tr><td rowspan="3">Autonomous driving<br><span style="font-size:12px;color:var(--faint)">KITTI Cars, 3D detection</span></td><td>3D DualFusion (2022)</td><td>Deep</td><td>Easy / Mod / Hard</td><td class="num">91,01 / 82,40 / 79,39</td></tr>
<tr><td>CLOCs (2020)</td><td>Late</td><td>Easy / Mod / Hard</td><td class="num">88,94 / 80,67 / 77,15</td></tr>
<tr><td>EPNet (2020)</td><td>Deep</td><td>Easy / Mod / Hard</td><td class="num">89,81 / 79,28 / 74,59</td></tr>
<tr><td rowspan="2">Smart healthcare</td><td>BiomedGPT (2023)</td><td>Deep</td><td>Medical VQA · SLAKE</td><td class="num">86,1</td></tr>
<tr><td>SubOmiEmbed (2022)</td><td>Early</td><td>Klasifikasi kanker · TCGA</td><td class="num">96,3</td></tr>
<tr><td rowspan="3">Sentiment analysis</td><td>UniMSE (2022)</td><td>Deep</td><td>MOSI</td><td class="num">86,90</td></tr>
<tr><td>SPECTRA (2023)</td><td>Early</td><td>MOSI</td><td class="num">87,50</td></tr>
<tr><td>SeMUL-PCD (2023)</td><td>Deep</td><td>CMU-MOSEI</td><td class="num">88,62</td></tr>
</tbody></table></div>

<div class="callout remember"><div class="ct">Angka favorit penguji</div>
<p>Survei tahun 2015 menemukan <strong>85% sistem multimodal lebih akurat</strong> daripada sistem unimodal, dengan <strong>rata-rata peningkatan 9,83%</strong>.</p></div>

<h4>Multimodal dalam Large Language Model</h4>
<div class="grid c3">
  <div class="mini"><h6>CLIP</h6><p>Contrastive learning merepresentasikan citra dan teks dalam satu ruang embedding.</p></div>
  <div class="mini"><h6>DALL·E</h6><p>Arsitektur Transformer yang mempelajari relasi semantik teks–citra untuk pembangkitan gambar.</p></div>
  <div class="mini"><h6>LVLM / MM-LLM</h6><p>Memperluas LLM ke ranah visual; pelatihan hemat biaya sambil mempertahankan kemampuan nalar LLM.</p></div>
</div>

<h3>6. Tujuh tantangan terbuka</h3>
<div class="tw"><table>
<thead><tr><th>#</th><th>Tantangan</th><th>Masalah</th><th>Arah solusi</th></tr></thead>
<tbody>
<tr><td>1</td><td>Dataset quality</td><td>Skala kecil, kategori timpang, kesalahan anotasi</td><td>Data sintetis (awas domain gap), penyeimbangan kategori, banyak sensor pada satu rig</td></tr>
<tr><td>2</td><td>Information loss</td><td>Translasi format (3D→2D BEV) dan reduksi dimensi membuang informasi</td><td>Continuous convolution untuk fitur multi-skala; Neural Architecture Search untuk memilih tahap fusi optimal</td></tr>
<tr><td>3</td><td>Modality quantity</td><td>Fusi lebih dari 2 modalitas menambah derau, dimensi, dan kompleksitas</td><td>Reduksi dimensi (PCA, GPLVM), penyaringan/clustering fitur, uji dimensi iteratif</td></tr>
<tr><td>4</td><td>Error accumulation</td><td>Fusi yang keliru menambah derau yang terus menumpuk</td><td>Reduksi derau internal (filtering, PDE, low-rank matrix) dan pemilihan metode alignment/fusi yang tepat</td></tr>
<tr><td>5</td><td>Real-time guarantee</td><td>Parameter dan kompleksitas lebih besar daripada model unimodal</td><td>Pruning dan kuantisasi model, strategi kompresi</td></tr>
<tr><td>6</td><td>Dynamic environment</td><td>Distribusi data bergeser; retraining penuh mahal</td><td>Incremental learning: memakai data historis untuk memprediksi tren pergeseran distribusi</td></tr>
<tr><td>7</td><td>Time synchronization</td><td>Data antar sensor tidak selaras dalam waktu/ruang</td><td>Similarity measurement dan knowledge graph untuk alignment; mekanisme caching untuk latensi</td></tr>
</tbody></table></div>

<div class="callout"><div class="ct">Benang merah</div><p>Hampir semua tantangan riset fusi multimodal berakar pada satu hal yang sama: <strong>heterogenitas dan kualitas data</strong>.</p></div>
`,
  check: [
    { q: 'Fusi yang terjadi setelah masing-masing backbone menghasilkan fitur, tetapi sebelum tahap prediksi, disebut…',
      o: ['Early fusion', 'Deep fusion', 'Late fusion', 'Hybrid fusion'], a: 1,
      e: 'Deep fusion = fusi di level fitur. Early fusion di level data mentah, late fusion di level keputusan.' },
    { q: 'Kekurangan khas late fusion menurut survei adalah…',
      o: ['Biaya komputasi sangat tinggi', 'Ledakan dimensi fitur', 'Sepenuhnya bergantung pada informasi unimodal', 'Sulit dilatih karena strukturnya campuran'], a: 2,
      e: 'Karena tiap cabang memprediksi sendiri-sendiri, objek bisa terlewat atau salah terdeteksi akibat keterbatasan data modalitas itu sendiri.' },
    { q: 'Pada joint representation, hubungan jumlah modalitas dan jumlah representasi adalah…',
      o: ['Jumlah modalitas = jumlah representasi', 'Jumlah modalitas > jumlah representasi', 'Jumlah modalitas < jumlah representasi', 'Tidak ada hubungan'], a: 1,
      e: 'Joint: semua modalitas diproyeksikan ke satu ruang bersama, sehingga representasinya lebih sedikit daripada modalitasnya. Coordinated: satu representasi per modalitas.' }
  ]
});
