/* ============================================================
   Latihan soal bergaya UAS — esai/uraian
   Pola disarikan dari dua lembar UAS: Genap 2023/2024 dan
   Genap 2025/2026, keduanya diampu Dr. Dyah Aruming Tyas.
   Teks soal di bawah ini ditulis ulang, bukan salinan lembar asli.
   ============================================================ */
window.PKA = window.PKA || {};

PKA.uasFormat = {
  dosen: 'Dr. Dyah Aruming Tyas',
  sifat: 'Buku terbuka (tanpa laptop/gadget pada UAS Genap 2025/2026)',
  durasi: '100–120 menit',
  jumlah: '3–4 nomor, masing-masing dengan sub-soal a, b, c',
  bobot: 'Tiap nomor diberi bobot 3–5% dan dipetakan ke satu Course Outcome dan Program Learning Outcome',
  bentuk: 'Esai/uraian. Tidak ada pilihan ganda sama sekali.'
};

PKA.uasRiwayat = [
  { thn: 'Genap 2023/2024', mk: 'Pengantar Kecerdasan Artifisial', durasi: '100 menit', n: 3, isi: [
    { co: 'CO5 – PLO3', bobot: '5%', topik: 'Pengolahan bahasa alami', minta: 'Menjelaskan konsep tokenisasi dan POS tagging dengan contoh sederhana, lalu menilai satu aplikasi NLP sehari-hari dan mengusulkan perbaikannya.' },
    { co: 'CO6 – PLO4', bobot: '5%', topik: 'Pengenalan pola & computer vision', minta: 'Menjelaskan proses umum pengenalan pola, lalu tantangan implementasinya di bidang computer vision.' },
    { co: 'CO7 – PLO2', bobot: '5%', topik: 'Pembelajaran mesin', minta: 'Contoh penerapan pembelajaran terawasi dan tidak terawasi di dunia nyata; menyebut satu algoritma density-based clustering dan cara kerjanya; refleksi peran pribadi pada final project.' }
  ]},
  { thn: 'Genap 2025/2026', mk: 'Prinsip Kecerdasan Artifisial', durasi: '120 menit', n: 4, isi: [
    { co: 'CO2 – PLO2', bobot: '4%', topik: 'Pencarian solusi', minta: 'Dari peta Romania: menggambar graph sederhana, menyusun tree Breadth-First Search, lalu menentukan rute terpilih beserta path-cost-nya.' },
    { co: 'CO3 – PLO3', bobot: '3%', topik: 'Representasi pengetahuan', minta: 'Menuliskan representasi First-Order Logic untuk tiga kalimat bahasa Inggris.' },
    { co: 'CO5 – PLO3', bobot: '4%', topik: 'Pengenalan pola & computer vision', minta: 'Studi kasus klasifikasi score warna larutan teh dari foto: mengusulkan metode, menentukan fitur dan cara ekstraksinya, lalu menjelaskan proses matching secara berurutan.' },
    { co: 'CO6 – PLO4', bobot: '4%', topik: 'Pembelajaran mesin & tren riset', minta: 'Menjelaskan adversarial machine learning dan penyebab kerentanan model, lalu membedakan white-box dan black-box attack dengan contoh situasi.' }
  ]}
];

PKA.uasPola = [
  { v: 'Jelaskan konsep …', k: 'Definisi + mekanisme + mengapa penting. Hampir selalu diikuti permintaan contoh.' },
  { v: '… dan berikan contoh sederhana', k: 'Contoh harus konkret dan ringkas. Satu kalimat masukan–keluaran sudah cukup.' },
  { v: 'Jelaskan proses umum …', k: 'Minta urutan tahap. Jawab sebagai rangkaian bernomor, jangan paragraf mengambang.' },
  { v: 'Jelaskan perbedaan A dan B', k: 'Jawab dengan sumbu pembeda yang jelas, bukan dua definisi berdampingan. Sertakan contoh tiap sisi bila diminta.' },
  { v: 'Jelaskan tantangan yang mungkin dihadapi …', k: 'Sebut 3–4 tantangan, masing-masing dengan akibatnya. Menyebut nama saja tanpa akibat biasanya kurang nilai.' },
  { v: 'Metode yang akan Anda usulkan untuk kasus ini', k: 'Studi kasus terapan. Jawab mengikuti pipeline: akuisisi → praproses → segmentasi → ekstraksi fitur → seleksi → matching.' },
  { v: 'Sebutkan satu algoritma yang termasuk …', k: 'Pilih satu, lalu jelaskan cara kerjanya langkah demi langkah. Jangan menyebut banyak algoritma tanpa menjelaskan satu pun.' },
  { v: 'Berikan pendapat Anda …', k: 'Dinilai pada alasannya, bukan pada posisi yang dipilih. Sertakan dasar dari materi kuliah.' }
];

PKA.uasSoal = [

{ id: 'u1', co: 'CO5 – PLO3', bobot: '4%', tipe: 'Studi kasus terapan',
  modul: ['pattern-recognition'],
  judul: 'Klasifikasi tingkat kematangan buah kopi dari citra',
  intro: 'Sebuah koperasi petani kopi hendak membuat alat untuk memilah buah kopi menjadi empat kelas kematangan dari citra. Akuisisi memakai kamera yang dipasang pada jarak tetap di atas ban berjalan. Asumsikan data foto, label kelas, dan jumlah kelas sudah tersedia.',
  sub: [
    { t: 'a', q: 'Jelaskan secara umum metode yang akan Anda usulkan untuk kasus ini.' },
    { t: 'b', q: 'Jelaskan fitur yang akan Anda gunakan dan bagaimana Anda mengekstrak fitur tersebut.' },
    { t: 'c', q: 'Jelaskan secara urut proses matching atau klasifikasi untuk menentukan kelas kematangan dari data citra yang diuji.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'Sebut dulu kelas masalahnya: ini <strong>classification</strong>, bukan clustering, karena label kelas sudah diketahui.',
      'Usulkan pipeline generik dan sebutkan keenam tahapnya: akuisisi → praproses → segmentasi → ekstraksi fitur → seleksi fitur → pencocokan.',
      'Tegaskan dua fase sistemnya: training phase (menentukan fitur dan prosedur klasifikasi) dan recognition phase (memprediksi citra baru).',
      'Sebutkan pengendalian akuisisi: jarak kamera tetap, pencahayaan seragam, kalibrasi — karena variasi pencahayaan dan posisi adalah masalah potensial yang khas.',
      'Pilih pendekatan: statistical dengan fitur rancangan sendiri, atau neural network dengan conv+pooling yang mengambil alih ekstraksi fitur. Sebut alasannya.'
    ]},
    { t: 'b', poin: [
      'Fitur warna adalah yang paling relevan untuk kematangan: rerata dan simpangan baku tiap kanal, dan sebaiknya di ruang warna HSV karena Hue lebih tahan terhadap perubahan pencahayaan daripada RGB.',
      'Fitur bentuk dan ukuran: luas area, keliling, rasio sumbu — untuk memisahkan buah dari daun atau ranting.',
      'Fitur tekstur bila permukaan berbeda antar tingkat kematangan.',
      'Cara ekstraksi: segmentasi buah dari latar lewat thresholding atau region based, lalu hitung statistik hanya pada piksel di dalam region.',
      'Tutup dengan empat syarat fitur yang baik: distinguishing, robust, small in numbers, non-correlated — dan katakan fitur mana yang dibuang karena berkorelasi.'
    ]},
    { t: 'c', poin: [
      '1. Citra uji diakuisisi dengan pengaturan yang sama persis seperti data latih.',
      '2. Praproses: noise reduction dan normalisasi ukuran serta intensitas.',
      '3. Segmentasi region buah.',
      '4. Ekstraksi vektor fitur dengan rumus yang identik dengan tahap pelatihan.',
      '5. Seleksi/normalisasi fitur memakai parameter yang dihitung dari data latih saja.',
      '6. Matching: hitung jarak ke prototipe tiap kelas (Euclidean atau Mahalanobis) atau masukkan ke classifier terlatih; ambil kelas dengan skor tertinggi atau jarak terkecil.',
      '7. Sebut cara evaluasinya: akurasi dan confusion matrix pada data uji yang terpisah.'
    ]}
  ]},

{ id: 'u2', co: 'CO5 – PLO3', bobot: '4%', tipe: 'Studi kasus terapan',
  modul: ['sinyal-1d', 'cochleaspecnet'],
  judul: 'Deteksi kelainan paru dari rekaman suara batuk',
  intro: 'Sebuah puskesmas ingin menyaring pasien berdasarkan rekaman suara batuk, dengan dua kelas: perlu dirujuk dan tidak perlu dirujuk. Rekaman diambil memakai mikrofon ponsel di ruangan yang tidak kedap suara.',
  sub: [
    { t: 'a', q: 'Jelaskan proses umum pengenalan pola untuk data sinyal 1D pada kasus ini.' },
    { t: 'b', q: 'Tentukan laju cuplik yang Anda pakai dan jelaskan dasar penentuannya.' },
    { t: 'c', q: 'Sebutkan fitur domain waktu dan domain frekuensi yang akan Anda ekstrak, beserta alasannya.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'Akuisisi lewat mikrofon, lalu praproses: noise reduction karena ruangan tidak kedap, dan normalisasi amplitudo karena jarak mulut ke mikrofon berbeda-beda.',
      'Segmentasi: potong sinyal menjadi frame, dan pisahkan episode batuk dari keheningan di antaranya.',
      'Ekstraksi fitur domain waktu dan frekuensi, lalu seleksi fitur.',
      'Pencocokan dengan ukuran jarak (KNN, nearest mean), korelasi/cosine, atau ANN.',
      'Sebutkan bahwa urutannya identik dengan pipeline pengenalan pola umum; yang berbeda hanya isi tiap kotak.'
    ]},
    { t: 'b', poin: [
      'Dasar penentuannya adalah <strong>Nyquist rate = 2 × frekuensi tertinggi</strong> yang ingin dipertahankan.',
      'Suara manusia berada pada rentang 100–7.500 Hz, sehingga laju cuplik kualitas tinggi 16.000 Hz sudah memenuhi syarat.',
      'Jelaskan akibat bila laju cuplik kurang: aliasing, yaitu komponen frekuensi tinggi muncul sebagai frekuensi rendah palsu dan merusak fitur.',
      'Sebut 8.000 Hz (kualitas telepon, 300–3.400 Hz) sebagai alternatif hemat, dengan konsekuensi komponen di atas 4.000 Hz hilang.'
    ]},
    { t: 'c', poin: [
      'Domain waktu: <em>average energy</em> untuk kekuatan batuk, <em>zero-crossing rate</em> karena komponen desis berfrekuensi tinggi menaikkannya tajam, dan <em>silence ratio</em> untuk pola jeda antar-batuk.',
      'Domain frekuensi: <em>bandwidth</em> (diambil yang minimal 3 dB di atas silence), <em>energy distribution</em> termasuk spectral centroid atau brightness, <em>harmonicity</em>, dan <em>pitch</em>.',
      'Sebutkan spektrogram sebagai representasi waktu–frekuensi–amplitudo: potong sinyal jadi N bagian, FFT tiap potongan, petakan jadi kolom.',
      'Nilai tambah: sebutkan cochleagram dengan gammatone filterbank sebagai representasi yang meniru koklea, dan bahwa memasangkannya dengan spektrogram terbukti saling melengkapi.'
    ]}
  ]},

{ id: 'u3', co: 'CO5 – PLO3', bobot: '5%', tipe: 'Konsep',
  modul: ['pattern-recognition'],
  judul: 'Proses dan pendekatan pengenalan pola',
  sub: [
    { t: 'a', q: 'Jelaskan proses umum dalam pengenalan pola.' },
    { t: 'b', q: 'Jelaskan empat pendekatan pengenalan pola dan apa yang membedakannya.' },
    { t: 'c', q: 'Jelaskan tantangan yang mungkin dihadapi dalam implementasi pengenalan pola di bidang computer vision.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'Enam tahap berurutan: <strong>Acquisition → Pre-processing → Segmentation → Feature extraction → Feature selection → Feature matching</strong>.',
      'Jelaskan isi tiap tahap singkat: praproses mencakup enhancement (noise reduction, transformasi) dan normalisasi ukuran serta intensitas; segmentasi memilih RoI lewat boundary based, thresholding, region based, atau motion based.',
      'Seleksi fitur memakai PCA, information gain, atau distribusi nilai atribut.',
      'Pencocokan memakai cosine coefficient, jarak Euclidean atau Mahalanobis, structural properties, korelasi, atau string matching.',
      'Sebut juga dua fase sistem: training dan recognition.'
    ]},
    { t: 'b', poin: [
      '<strong>Template matching</strong> — representasi sampel/piksel/kurva, fungsi pengenalan korelasi atau ukuran jarak, kriteria classification error.',
      '<strong>Statistical</strong> — representasi fitur, fungsi pengenalan discriminant function, kriteria classification error. Tiap pola adalah satu titik di ruang berdimensi banyak.',
      '<strong>Syntactic/structural</strong> — representasi primitif, fungsi pengenalan aturan dan grammar, kriteria acceptance error.',
      '<strong>Neural network</strong> — representasi sampel/piksel/fitur, fungsi pengenalan network function, kriteria mean square error.',
      'Pembedanya adalah pasangan representasi–fungsi pengenalan–kriteria, bukan sekadar "pakai AI atau tidak".'
    ]},
    { t: 'c', poin: [
      'Variasi kondisi akuisisi: pencahayaan, posisi objek, derau kamera dan lingkungan.',
      'Segmentasi objek yang saling bertumpukan atau berhimpitan.',
      'Fitur yang berkorelasi tinggi belum tentu memperbaiki performa; ekstraksinya bisa mahal secara komputasi.',
      'Missing features dan kebutuhan pengetahuan domain yang baik.',
      'Model yang terlalu kompleks menghasilkan decision boundary rumit yang baik di data latih tetapi buruk di data baru.',
      'Nilai tambah: sebut kerentanan terhadap serangan adversarial pada sistem berbasis CNN.'
    ]}
  ]},

{ id: 'u4', co: 'CO6 – PLO4', bobot: '4%', tipe: 'Konsep',
  modul: ['adversarial-ml'],
  judul: 'Adversarial machine learning dan jenis serangannya',
  sub: [
    { t: 'a', q: 'Jelaskan apa yang dimaksud dengan adversarial machine learning dan mengapa model pembelajaran mesin rentan terhadap serangan adversarial.' },
    { t: 'b', q: 'Jelaskan perbedaan antara white-box attack dan black-box attack. Sertakan contoh situasi untuk masing-masing jenis serangan.' },
    { t: 'c', q: 'Jelaskan dua strategi pertahanan beserta keterbatasannya.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'AML adalah machine learning dalam setting adversarial — ada pihak yang sengaja berusaha menggagalkannya, dan tujuan utamanya tidak terdeteksi. Bidang ini berada di persimpangan ML dan keamanan komputer.',
      'Penyebab kerentanan: algoritma di aplikasi nyata umumnya dikejar akurasinya, sementara sangat sedikit teknik dan keputusan desain yang menjaga model tetap aman dan tangguh.',
      'Penyebab teknis: model bergantung pada gradien, sehingga perubahan kecil yang searah gradien loss dapat mengubah keluaran secara drastis meski tak terlihat oleh mata manusia.',
      'Beri bukti angka: akurasi GoogLeNet di MNIST turun dari 98% menjadi 18% oleh ProjGrad dan 1% oleh DeepFool; citra panda berkeyakinan 57,7% menjadi gibbon dengan keyakinan 99,3%.',
      'Sebut dampak nyata: rambu Stop dikenali sebagai Speed Limit 45 oleh mobil otonom — 100% berhasil di lab, 85% di lapangan.'
    ]},
    { t: 'b', poin: [
      '<strong>White-box</strong>: penyerang mengetahui arsitektur, parameter, dan gradien model. Contoh situasi: model open-source yang bobotnya dipublikasikan, atau pihak internal yang punya akses ke model perusahaan. Serangan khas: FGSM, BIM, PGD, DeepFool.',
      '<strong>Black-box</strong>: penyerang hanya bisa mengirim masukan dan mengamati keluaran. Contoh situasi: layanan pengenalan citra lewat API berbayar.',
      'Jelaskan mengapa black-box tetap berbahaya: <strong>transferability</strong>. Adversarial example yang sama sering salah diklasifikasikan oleh arsitektur berbeda (cross-model) dan oleh model yang dilatih pada subset data berbeda (cross-training set).',
      'Sebut tiga langkah penyerang black-box: latih model substitute sendiri secara white-box, bangkitkan sampel adversarial, terapkan ke model target.',
      'Nilai tambah: bedakan juga non-targeted (asal salah) dan targeted (harus salah ke kelas tertentu, lebih sulit).'
    ]},
    { t: 'c', poin: [
      '<strong>Adversarial training</strong> — data latih diperkaya dengan adversarial example dari jenis serangan yang diketahui. Keterbatasan: bila dilatih hanya pada adversarial example, akurasi pada contoh biasa turun drastis; dan pertahanan terbatas pada jenis serangan yang sudah diketahui.',
      '<strong>Gradient masking</strong> — menyembunyikan informasi gradien, misalnya distillation defense atau DefenseGAN. Keterbatasan: gradien hanya disamarkan, bukan dihilangkan; penyerang masih bisa memakai model substitute.',
      'Alternatif lain yang bisa disebut: detecting adversarial examples (Kernel Density, LID) dan robust optimization (regularization, certified defense yang menjamin aman di bawah batas perturbasi tertentu).',
      'Tutup dengan catatan bahwa adversarial example juga dapat dipakai untuk membuat model lebih akurat dan lebih tangguh.'
    ]}
  ]},

{ id: 'u5', co: 'CO6 – PLO4', bobot: '4%', tipe: 'Konsep',
  modul: ['adversarial-ml'],
  judul: 'Serangan pada tahap latih dan tahap uji',
  sub: [
    { t: 'a', q: 'Jelaskan perbedaan data poisoning attack dan evasion attack, termasuk tahap mana yang diserang masing-masing.' },
    { t: 'b', q: 'Tuliskan rumus FGSM dan jelaskan arti setiap komponennya.' },
    { t: 'c', q: 'Sebuah sistem deteksi intrusi jaringan belajar dari lalu lintas yang sebagian dapat dipengaruhi penyerang. Jenis serangan apa yang paling mengancam, dan bagaimana mitigasinya?' }
  ],
  kerangka: [
    { t: 'a', poin: [
      '<strong>Data poisoning (causative attack)</strong> menyerang fase <em>training</em>: menyisipkan masukan jahat, memodifikasi instance, atau mengganti label data latih (label flipping).',
      '<strong>Evasion (exploratory attack)</strong> menyerang fase <em>testing</em>: model sudah jadi dan tidak diubah; yang dimanipulasi adalah masukan saat inferensi. Ini jenis serangan yang paling umum diteliti.',
      'Keduanya bisa non-targeted maupun targeted.',
      'Contoh evasion yang bagus untuk disebut: permainan spam filtering, di mana penyerang menambahkan kata bernilai negatif sampai skornya turun di bawah ambang.'
    ]},
    { t: 'b', poin: [
      'x_adv = x + ε · sign( ∇ₓ ℒ( h(x, w), y ) )',
      '<strong>x</strong> citra asli, <strong>x_adv</strong> citra adversarial, <strong>y</strong> label yang benar, <strong>h(x,w)</strong> keluaran model berparameter w, <strong>ℒ</strong> fungsi loss.',
      '<strong>∇ₓ ℒ</strong> gradien loss terhadap citra masukan — bukan terhadap bobot. Inilah yang membuat FGSM tergolong white-box.',
      '<strong>sign(·)</strong> hanya mengambil arah, sehingga tiap piksel bergeser sebesar ε yang sama; akibatnya norma ℓ∞ perturbasi tepat sebesar ε.',
      '<strong>ε</strong> mengatur besar derau: makin besar makin mudah menipu model, tetapi makin kentara oleh mata.',
      'Tanda <strong>plus</strong> dipakai karena tujuannya <em>menaikkan</em> loss terhadap label benar. Pada serangan targeted tandanya menjadi minus, untuk menurunkan loss terhadap kelas target.'
    ]},
    { t: 'c', poin: [
      'Yang paling mengancam adalah <strong>data poisoning</strong>, karena data latih IDS berasal dari lalu lintas jaringan yang sebagian dikendalikan penyerang.',
      'Akibatnya batas keputusan bergeser sehingga pola serangan tertentu dianggap normal, dan kerusakannya menetap di model, bukan hanya pada satu permintaan.',
      'Mitigasi di hulu: kurasi dan validasi sumber data, deteksi outlier pada data latih, serta pembatasan siapa yang boleh menyumbang data berlabel.',
      'Mitigasi berjalan: pemantauan pergeseran distribusi — contohnya One-Class SVM yang dilatih pada data referensi lalu menandai masukan yang keluar dari batas distribusi normal.',
      'Mitigasi evaluasi: pakai metrik yang tahan ketimpangan kelas seperti MCC, bukan accuracy saja.'
    ]}
  ]},

{ id: 'u6', co: 'CO6 – PLO4', bobot: '5%', tipe: 'Konsep',
  modul: ['dbscan', 'random-forest'],
  judul: 'Pembelajaran terawasi, tidak terawasi, dan clustering berbasis kepadatan',
  sub: [
    { t: 'a', q: 'Berikan contoh penerapan pembelajaran mesin terawasi dan tidak terawasi dalam dunia nyata.' },
    { t: 'b', q: 'Sebutkan satu algoritma yang termasuk dalam density-based clustering dan jelaskan cara kerja algoritma tersebut.' },
    { t: 'c', q: 'Jelaskan kelebihan dan keterbatasan algoritma tersebut dibandingkan metode partitioning seperti K-Means.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      '<strong>Terawasi</strong>: label sudah diberikan pengguna untuk tiap data latih. Contoh: klasifikasi kapal SAR menjadi bulk carrier, container ship, tanker; deteksi penyakit jantung dari data klinis; deteksi intrusi normal vs attack.',
      '<strong>Tidak terawasi</strong>: sistem sendiri yang membentuk kelompok. Contoh: segmentasi pelanggan, pengelompokan dokumen berita, identifikasi hotspot kriminal dari koordinat kejadian.',
      'Tegaskan pembedanya: pada classification label kelas sudah diketahui, pada clustering belum — kelompoknya dinamai kelas ke-1, ke-2, dan seterusnya.'
    ]},
    { t: 'b', poin: [
      'Algoritma: <strong>DBSCAN</strong> (Ester dkk., 1996).',
      'Dua parameter: <strong>ε</strong> radius pencarian tetangga, dan <strong>MinPts</strong> jumlah minimum titik di dalam radius itu termasuk dirinya sendiri.',
      'Tiga tipe titik: <strong>core</strong> bila |Nε(p)| ≥ MinPts; <strong>border</strong> bila berada dalam radius core tetapi tetangganya sendiri kurang dari MinPts; <strong>noise</strong> bila bukan keduanya.',
      'Langkah kerja: pilih titik yang belum dikunjungi → REGIONQUERY mencari Nε(p) → uji apakah core → bila ya, EXPANDCLUSTER memperluas cluster ke seluruh titik yang density-reachable → ulangi sampai semua titik selesai.',
      'Sebut tiga relasi kepadatan: directly density-reachable, density-reachable (lewat rantai core point), dan density-connected.',
      'Catatan penting: border point ikut masuk cluster tetapi <strong>tidak</strong> dipakai untuk meneruskan ekspansi.'
    ]},
    { t: 'c', poin: [
      'Kelebihan: tidak perlu menentukan jumlah cluster di awal, mampu menangkap bentuk cluster yang tidak beraturan, dan mengenali noise secara eksplisit — ketiganya tidak dimiliki K-Means.',
      'Keterbatasan: sensitif terhadap ε dan MinPts; sulit bila kepadatan antar-cluster sangat berbeda; jarak kurang informatif pada dimensi tinggi.',
      'Kompleksitas brute force O(n²), dapat dipercepat dengan spatial indexing.',
      'Contoh konkret sensitivitas parameter: pada studi hotspot kriminal Chicago, EPS 0,5 menghasilkan 4 cluster sedangkan EPS 2,0 melebur menjadi 1 cluster.'
    ]}
  ]},

{ id: 'u7', co: 'CO6 – PLO4', bobot: '4%', tipe: 'Konsep',
  modul: ['random-forest', 'gradient-boosting'],
  judul: 'Ensemble learning: bagging dan boosting',
  sub: [
    { t: 'a', q: 'Jelaskan perbedaan bagging dan boosting, termasuk apa yang diperbaiki masing-masing.' },
    { t: 'b', q: 'Jelaskan cara kerja Random Forest dan mengapa keacakan diperlukan.' },
    { t: 'c', q: 'Dalam situasi seperti apa Anda memilih gradient boosting dibandingkan Random Forest?' }
  ],
  kerangka: [
    { t: 'a', poin: [
      '<strong>Bagging</strong>: model dilatih paralel dan independen pada sampel bootstrap berbeda, lalu digabung lewat voting (klasifikasi) atau rata-rata (regresi). Terutama menurunkan <strong>varians</strong>; memakai pohon dalam.',
      '<strong>Boosting</strong>: pohon disusun berurutan, tiap pohon memperbaiki arah gradien loss model saat ini, lalu kontribusinya dijumlahkan — bukan divoting. Terutama menurunkan <strong>bias</strong>; memakai pohon dangkal.',
      'Bagging mudah diparalelkan karena pohon saling bebas; boosting tidak, karena tiap pohon menunggu pohon sebelumnya.',
      'Risiko: bagging sulit overfit tetapi bisa kurang tajam; boosting mudah overfit bila pohon terlalu banyak atau learning rate terlalu besar.'
    ]},
    { t: 'b', poin: [
      'Empat langkah: ambil sampel bootstrap → tumbuhkan pohon dengan fitur acak di tiap percabangan → ulangi B kali → gabungkan dengan voting atau rata-rata.',
      '<strong>Keacakan baris</strong>: sampel bootstrap diambil dengan pengembalian, sehingga ≈63,2% data unik masuk dan ≈36,8% menjadi out-of-bag yang bisa dipakai sebagai ujian gratis.',
      '<strong>Keacakan kolom</strong>: tiap simpul hanya melirik sebagian fitur — √p untuk klasifikasi, p/3 untuk regresi.',
      'Alasan keacakan diperlukan: syarat kebijaksanaan orang banyak adalah pohon harus <strong>beragam</strong>. Tanpa keacakan fitur, semua pohon memilih split terbaik yang sama dan menjadi kembar, sehingga voting tidak berguna.',
      'Sebut pula pemilihan split lewat impuritas Gini = 1 − Σpᵢ².'
    ]},
    { t: 'c', poin: [
      'Pilih boosting ketika mengejar akurasi maksimum pada data tabular dan bersedia menyetel learning rate, kedalaman, dan jumlah pohon.',
      'Pilih Random Forest untuk baseline cepat dengan sedikit tuning, atau ketika ingin memakai OOB sebagai ujian gratis.',
      'LightGBM bila data besar dan waktu pelatihan menjadi kendala; CatBoost bila banyak fitur kategorikal berkardinalitas tinggi.',
      'Tambahkan kejujuran empiris: pada eksperimen Dual-IDS, CatBoost adalah model tunggal terbaik, tetapi setelah dibungkus bagging justru GBM klasik dengan 50 model yang unggul. Tidak ada algoritma boosting yang selalu menang.'
    ]}
  ]},

{ id: 'u8', co: 'CO6 – PLO4', bobot: '4%', tipe: 'Konsep',
  modul: ['svm'],
  judul: 'Support Vector Machine',
  sub: [
    { t: 'a', q: 'Jelaskan konsep margin dan support vector, serta mengapa SVM memilih margin maksimum.' },
    { t: 'b', q: 'Jelaskan perbedaan hard margin dan soft margin, serta peran parameter C.' },
    { t: 'c', q: 'Jelaskan kernel trick dan syarat sebuah fungsi dapat dipakai sebagai kernel.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'Margin adalah jarak minimum antara hyperplane dan data terdekat; support vector adalah titik-titik terdekat itu sendiri. Proses belajar SVM pada dasarnya adalah mencari support vector.',
      'Masalah yang dipecahkan: ada tak hingga banyaknya garis yang memisahkan dua kelas secara sempurna di data latih, tetapi tidak semuanya baik untuk data baru.',
      'Alasan memilih margin maksimum: prinsip <strong>Structural Risk Minimization</strong>, yang menyeimbangkan kesalahan latih dengan kompleksitas model — berbeda dari JST yang umumnya hanya memakai Empirical Risk Minimization.',
      'Akibatnya generalisasinya lebih baik; error generalisasi dipengaruhi error latih dan dimensi Vapnik-Chervonenkis.'
    ]},
    { t: 'b', poin: [
      'Hard margin: min ½‖w‖² dengan kendala yᵢ(wᵀxᵢ + b) ≥ 1. Menuntut seluruh data terpisah sempurna.',
      'Keterbatasannya nyata: di dunia nyata ada data yang tumpang tindih, noise, outlier, dan data yang tidak dapat dipisahkan secara linear.',
      'Soft margin: min ½‖w‖² + C·Σξᵢ dengan yᵢ(wᵀxᵢ + b) ≥ 1 − ξᵢ, ξᵢ ≥ 0. Slack variable ξᵢ = max(0, 1 − yᵢf(xᵢ)), yaitu hinge loss.',
      'Makna ξᵢ: nol berarti di luar margin dan benar; antara 0 dan 1 berarti di dalam margin tetapi sisi kelasnya masih benar; lebih dari 1 berarti salah diklasifikasikan.',
      'Peran C: penalti pelanggaran. C besar membuat margin sempit dan model berusaha nol kesalahan; C kecil membuat margin lebar dan lebih toleran. C dipilih lewat validasi.'
    ]},
    { t: 'c', poin: [
      'Masalahnya: data sering tidak terpisah secara linear. Solusinya memetakan data dengan Φ ke ruang berdimensi lebih tinggi, lalu membangun hyperplane linear di sana.',
      'Dasar teorinya Teorema Cover — makin tinggi dimensi, makin besar jumlah pola yang berpotensi dipisahkan secara linear. Catat bahwa teorema ini <strong>tidak menjamin</strong> setiap transformasi nonlinear pasti berhasil.',
      'Kernel trick: pada bentuk dual, data hanya muncul sebagai dot product, sehingga Φ(xᵢ)·Φ(xⱼ) dapat diganti langsung oleh K(xᵢ,xⱼ). Kita tidak perlu tahu Φ, dan tidak pernah menghitung dot product di dimensi tinggi.',
      'Syarat <strong>Teorema Mercer</strong>: K harus simetris, yaitu K(xᵢ,xⱼ) = K(xⱼ,xᵢ), dan positive semi-definite, yaitu cᵀKc ≥ 0 untuk setiap c.',
      'Sebut empat kernel umum: linear, RBF, polynomial, sigmoid — beserta rumusnya.'
    ]}
  ]},

{ id: 'u9', co: 'CO5 – PLO3', bobot: '4%', tipe: 'Konsep',
  modul: ['multimodal-fusion', 'feature-fusion'],
  judul: 'Fusi fitur dan fusi multimodal',
  sub: [
    { t: 'a', q: 'Jelaskan apa yang dimaksud multimodal fusion dan manfaat apa yang diharapkan darinya.' },
    { t: 'b', q: 'Jelaskan empat metode fusi berdasarkan tahap penggabungannya, beserta kelebihan dan kekurangan masing-masing.' },
    { t: 'c', q: 'Sebuah mobil otonom memakai kamera dan LiDAR. Jelaskan mengapa penggabungan keduanya diperlukan dan tahap fusi mana yang Anda pilih.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'Multimodal fusion memanfaatkan sifat saling melengkapi antar tipe data — teks, citra, video, audio, sensor — untuk menekan error akibat kualitas data buruk dan derau lintas modalitas.',
      'Tiga manfaat: data lebih kaya dan ekspresif, lebih tahan gangguan ketika satu sensor gagal atau terhalang, dan prediksi lebih akurat.',
      'Sertakan bukti angka: survei menemukan 85% sistem multimodal lebih akurat daripada unimodal, dengan rata-rata peningkatan 9,83%.',
      'Sebut tiga tantangan kuncinya: heterogenitas data, sinkronisasi waktu dan ruang, serta kompleksitas model.'
    ]},
    { t: 'b', poin: [
      '<strong>Early fusion</strong> — tingkat data, granularitas sangat halus. Kelebihan: memanfaatkan informasi lintas modal yang kaya. Kekurangan: biaya komputasi tinggi. Contoh: PointPainting.',
      '<strong>Deep fusion</strong> — tingkat fitur, granularitas halus. Kelebihan: kebutuhan perangkat keras lebih rendah. Kekurangan: dimension explosion. Contoh: EPNet.',
      '<strong>Late fusion</strong> — tingkat keputusan, granularitas kasar. Kelebihan: memakai informasi keputusan tiap cabang, arsitektur modular. Kekurangan: bergantung penuh pada informasi unimodal. Contoh: CLOCs.',
      '<strong>Hybrid fusion</strong> — campuran bertingkat. Kelebihan: menggabungkan semua kelebihan. Kekurangan: kompleks dan sulit dilatih.',
      'Catatan penutup: early dan deep paling sering dipakai, tetapi keduanya kurang fleksibel — mengubah modalitas masukan menuntut pelatihan ulang seluruh model.'
    ]},
    { t: 'c', poin: [
      'Alasan menggabungkan: kamera kaya piksel tetapi tidak punya informasi kedalaman; LiDAR punya kedalaman tetapi resolusinya rendah. Keduanya saling menutupi kekurangan.',
      'Ketangguhan: ketika satu sensor terhalang atau gagal, modalitas lain masih memberi informasi.',
      'Pilihan tahap harus disertai alasan. Deep fusion bila mengejar keseimbangan akurasi dan beban komputasi; hybrid bila ketangguhan sangat dituntut dan derau tinggi.',
      'Sebut masalah penyelarasan: perbedaan siklus akuisisi dan sudut pandang sensor, diatasi dengan alignment misalnya cross-attention seperti pada DeepFusion.',
      'Nilai tambah: kaitkan dengan feature fusion level fitur — injeksi fitur hand-crafted ke CNN pada lapisan FC terakhir menaikkan akurasi di semua kombinasi yang diuji, dengan gain maksimum +6,75%.'
    ]}
  ]},

{ id: 'u10', co: 'CO5 – PLO3', bobot: '5%', tipe: 'Konsep',
  modul: ['nlp-pipeline'],
  judul: 'Pengolahan bahasa alami',
  sub: [
    { t: 'a', q: 'Jelaskan konsep tokenisasi dan POS tagging pada NLP dan berikan contoh sederhana dari kedua konsep tersebut.' },
    { t: 'b', q: 'Jelaskan perbedaan representasi Bag of Words, TF-IDF, dan representasi kontekstual.' },
    { t: 'c', q: 'Berikan satu contoh aplikasi berbasis NLP dalam kehidupan sehari-hari dan pendapat Anda terkait pengembangan yang dapat dilakukan untuk mengatasi kelemahan aplikasi tersebut.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      '<strong>Tokenisasi</strong>: mengubah teks menjadi unit token sesuai tokenizer yang dipakai. Contoh: "Pelayanannya cepat sekali" → ["Pelayanannya", "cepat", "sekali"].',
      '<strong>POS tagging</strong>: memberi label kelas kata pada tiap token, bagian dari analisis sintaksis. Contoh: "Budi" → nomina, "membaca" → verba, "buku" → nomina.',
      'Kaitkan dengan lima tingkatan analisis bahasa: fonologi, morfologi, sintaksis, semantik, pragmatik. POS tagging berada di tingkat sintaksis.',
      'Catatan penting: ini perspektif linguistik, bukan urutan wajib — Transformer tidak harus menjalankan level ini secara eksplisit dan berurutan.'
    ]},
    { t: 'b', poin: [
      '<strong>BoW</strong>: merepresentasikan teks berdasarkan kemunculan token. Sederhana, tetapi <strong>tidak merepresentasikan urutan</strong>.',
      '<strong>TF-IDF</strong>: memberi bobot lebih tinggi pada istilah yang spesifik terhadap dokumen. TF = frekuensi token dibagi panjang dokumen; IDF = ln(N/df). Token yang muncul di semua dokumen memperoleh IDF nol.',
      '<strong>Word embedding</strong> seperti Word2Vec dan GloVe memanfaatkan informasi distribusional, tetapi satu kata selalu punya satu vektor.',
      '<strong>Representasi kontekstual</strong> seperti BERT dan IndoBERT: representasi token bergantung konteks, sehingga token yang sama bisa punya representasi berbeda pada kalimat berbeda.',
      'Tegaskan istilahnya: representation bukan model — representasi adalah cara informasi teks dipetakan ke bentuk yang dapat diproses model.'
    ]},
    { t: 'c', poin: [
      'Pilih satu aplikasi konkret: asisten suara, mesin penerjemah, filter spam, atau analisis sentimen ulasan produk.',
      'Sebutkan kelemahannya secara spesifik, misalnya gagal pada ambiguitas ("bisa" = mampu atau racun ular), pada negasi ("dia tidak buruk"), pada slang, typo, emoji, dan campuran bahasa.',
      'Usulkan perbaikan yang berdasar: fine-tuning dengan data domain lokal, penanganan negasi, pemakaian model kontekstual berbahasa Indonesia seperti IndoBERT, atau menambahkan retrieval agar jawabannya berdasar sumber.',
      'Tutup dengan cara mengukurnya: metrik otomatis sesuai task, ditambah error analysis pada contoh yang salah, dan evaluasi manusia bila keluarannya berupa teks bebas.'
    ]}
  ]},

{ id: 'u11', co: 'CO6 – PLO4', bobot: '4%', tipe: 'Tren riset',
  modul: ['rag', 'nlp-pipeline'],
  judul: 'Retrieval-Augmented Generation sebagai tren riset',
  sub: [
    { t: 'a', q: 'Jelaskan apa yang dimaksud Retrieval-Augmented Generation dan masalah apa yang diselesaikannya.' },
    { t: 'b', q: 'Jelaskan alur kerja RAG dari dokumen mentah sampai jawaban.' },
    { t: 'c', q: 'Kapan RAG lebih tepat dipilih dibandingkan fine-tuning? Jelaskan dasar pertimbangannya.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'RAG menggabungkan <strong>parametric memory</strong> (pengetahuan di dalam bobot LLM) dengan <strong>non-parametric memory</strong> (indeks dokumen di luar model).',
      'Masalah yang diselesaikan: pengetahuan model membeku pada tanggal pelatihan; halusinasi karena tidak ada sumber yang dirujuk; jawaban sulit dilacak kebenarannya; dan dokumen privat tidak pernah ada di data pelatihan model umum.',
      'Keunggulan praktisnya: isi indeks bisa ditambah, dikoreksi, atau dihapus <strong>tanpa melatih ulang model</strong>.',
      'Rujukan: Lewis dkk., NeurIPS 2020.'
    ]},
    { t: 'b', poin: [
      'Fase 1 — <strong>indexing</strong>, dikerjakan sekali di awal: dokumen dipotong menjadi chunk (dengan overlap), tiap chunk di-embed menjadi vektor, lalu disimpan di vector store.',
      'Fase 2 — per pertanyaan: pertanyaan di-embed → dicari chunk paling mirip → ambil k teratas → rakit prompt berisi konteks + pertanyaan + instruksi → LLM menghasilkan jawaban beserta sitasi.',
      'Sebut pilihan retrieval: sparse (TF-IDF, BM25) mencocokkan kata yang sama; dense (embedding) mencocokkan makna. Praktik umum menggabungkan keduanya lalu menyaring ulang dengan reranker cross-encoder.',
      'Sebut keputusan desain yang menentukan kualitas: ukuran chunk, nilai k, metadata sumber, dan instruksi agar model menjawab hanya dari konteks.'
    ]},
    { t: 'c', poin: [
      'RAG tepat untuk menambah <strong>pengetahuan dan fakta</strong> yang sering berubah, dan ketika jawaban harus dapat dilacak sumbernya.',
      'Fine-tuning tepat untuk menanamkan <strong>gaya, format, atau perilaku tugas</strong>, dan ketika biaya per pertanyaan harus rendah.',
      'Pembedanya: fine-tuning mengubah parameter, RAG tidak — konteks hasil retrieval masuk lewat prompt.',
      'Konsekuensi operasional: memperbarui RAG cukup mengubah isi indeks, sedangkan fine-tuning menuntut pelatihan ulang.',
      'Keduanya tidak saling meniadakan: fine-tuning untuk cara menjawab, RAG untuk bahan jawabannya.',
      'Tambahkan cara mengevaluasinya: dua lapis — retrieval (Recall@k, MRR, nDCG) dan generation (faithfulness, answer relevance). Bila jawabannya salah, periksa lapis retrieval dulu.'
    ]}
  ]},

{ id: 'u12', co: 'CO6 – PLO4', bobot: '4%', tipe: 'Konsep',
  modul: ['dual-ids', 'regresi'],
  judul: 'Evaluasi model pada data yang timpang',
  sub: [
    { t: 'a', q: 'Jelaskan mengapa accuracy dapat menyesatkan pada data dengan kelas yang sangat timpang.' },
    { t: 'b', q: 'Sebutkan metrik yang lebih tepat beserta apa yang diukur masing-masing.' },
    { t: 'c', q: 'Pada model regresi logistik, jelaskan cara menafsirkan odds ratio dan kapan hasilnya dinyatakan signifikan.' }
  ],
  kerangka: [
    { t: 'a', poin: [
      'Pada data sangat timpang, model yang selalu menebak kelas mayoritas sudah memperoleh accuracy tinggi tanpa pernah mendeteksi kelas minoritas.',
      'Contoh konkret: HIKARI-2021 memiliki rasio minoritas terhadap mayoritas 0,0728 — hanya 37.696 attack dari 555.278 instance.',
      'Akibatnya accuracy tinggi dapat menyembunyikan kegagalan total pada kelas yang justru paling penting.'
    ]},
    { t: 'b', poin: [
      '<strong>Precision</strong>: dari semua prediksi positif, berapa yang benar — relevan ketika false alarm mahal.',
      '<strong>Recall</strong>: dari semua positif sebenarnya, berapa yang berhasil ditemukan — relevan ketika kasus terlewat berbahaya.',
      '<strong>F1</strong>: rata-rata harmonik precision dan recall.',
      '<strong>MCC</strong>: memakai keempat nilai confusion matrix (TP, TN, FP, FN), sehingga memberi gambaran paling lengkap untuk data timpang.',
      '<strong>FPR</strong>: penting khusus untuk IDS, karena false alarm rate tinggi membuat sistem tidak terpakai.',
      'Tambahkan: untuk membandingkan banyak model pada banyak dataset, dipakai peringkat Friedman dan uji Nemenyi dengan critical difference.'
    ]},
    { t: 'c', poin: [
      'Pada regresi logistik, koefisien β menunjukkan perubahan <strong>log odds</strong>; odds ratio adalah eksponensialnya, OR = exp(β). Odds sendiri = p/(1−p).',
      'OR = 1 berarti tidak ada hubungan; OR > 1 berarti odds lebih tinggi; OR < 1 berarti odds lebih rendah. Perubahan dalam persen = (OR − 1) × 100%.',
      'Contoh pembacaan: OR usia 0,946 berarti tiap tambahan satu tahun dikaitkan dengan penurunan odds 5,4%.',
      'Signifikan bila <strong>p &lt; 0,05 dan IK 95% tidak mencakup 1</strong> — perhatikan nilai netralnya 1 untuk OR, bukan 0 seperti pada koefisien regresi linear.',
      'Tambahkan kehati-hatian: variabel yang signifikan di model univariabel bisa menjadi tidak signifikan di model multivariabel karena pengaruhnya dijelaskan variabel lain. Periksa multikolinearitas dengan VIF; nilai ≥ 5–10 menandakan kolinearitas tinggi.'
    ]}
  ]}

];
