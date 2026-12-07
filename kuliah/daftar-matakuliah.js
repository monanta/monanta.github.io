/* ============================================================
   DAFTAR MATA KULIAH
   ------------------------------------------------------------
   INI SATU-SATUNYA BERKAS YANG PERLU DIUBAH untuk menambah
   mata kuliah baru. Salin satu blok { ... } di bawah, ubah
   isinya, lalu taruh folder materinya di sebelah berkas ini.

   Arti tiap kolom:
     folder   nama folder materi, relatif terhadap halaman ini.
              Isi null bila materinya belum ada — kartunya tetap
              tampil, tetapi ditandai "belum tersedia".
     kode     kode mata kuliah; kosongkan dengan '' bila tak ada.
     nama     nama mata kuliah.
     sks      jumlah SKS (angka) atau null.
     semester label semester, dipakai untuk mengelompokkan kartu.
     dosen    nama pengampu; '' bila tidak ingin ditampilkan.
     ringkas  satu kalimat tentang isinya.
     topik    daftar kata kunci; muncul sebagai label dan ikut dicari.
     statistik  angka yang ingin dipamerkan di kartu, bebas.
                Contoh: { modul: 14, demo: 20, soal: 125 }
     warna    'biru' | 'jingga' | 'ungu' | 'hijau' | 'merah'
   ============================================================ */

window.KULIAH = {
  pemilik: 'Monanta Alfiareza',
  program: 'Magister Kecerdasan Artifisial · Universitas Gadjah Mada',

  matakuliah: [

    {
      folder: 'prinsip-kecerdasan-artifisial',
      kode: '',
      nama: 'Prinsip Kecerdasan Artifisial',
      sks: null,
      semester: 'Semester 1',
      dosen: 'Dr. Dyah Aruming Tyas',
      ringkas: 'Materi setelah Mid: pengenalan pola, sinyal 1D, fusi fitur, adversarial ML, algoritma klasik, sampai RAG.',
      topik: ['Pattern Recognition', 'Sinyal 1D', 'Feature Fusion', 'Multimodal Fusion',
              'Adversarial ML', 'Regresi', 'SVM', 'Random Forest', 'XGBoost', 'DBSCAN', 'NLP', 'RAG'],
      statistik: { modul: 14, demo: 20, soal: 125, kartu: 61 },
      warna: 'biru'
    },

    {
      folder: 'pembelajaran-mesin-dan-aplikasinya',
      kode: '',
      nama: 'Pembelajaran Mesin dan Aplikasinya',
      sks: null,
      semester: 'Semester 1',
      dosen: '',
      ringkas: 'Materi setelah UTS (Pertemuan 8\u201314): k-NN, pohon keputusan, SVM, ensemble, clustering, deteksi fraud, sampai mini hackathon.',
      topik: ['k-NN', 'Decision Tree', 'Gini & Entropi', 'SVM', 'Kernel Trick',
              'Bagging', 'Boosting', 'AdaBoost', 'Random Forest', 'K-Means',
              'Hierarchical', 'DBSCAN', 'Isolation Forest', 'Fraud Detection', 'Mini Hackathon'],
      statistik: { modul: 10, demo: 26, soal: 101, kartu: 51 },
      warna: 'merah'
    },

    /* ---- Contoh entri untuk mata kuliah yang materinya belum dibuat.
            Hapus saja blok yang tidak Anda perlukan. ---- */

    {
      folder: null,
      kode: '',
      nama: 'Agen Cerdas Enterprise',
      sks: null,
      semester: 'Semester 1',
      dosen: '',
      ringkas: 'Sistem multiagen untuk kebutuhan enterprise.',
      topik: ['Multiagent System', 'Agen Cerdas'],
      statistik: null,
      warna: 'jingga'
    },

    {
      folder: null,
      kode: 'MIK226405',
      nama: 'Sains dan Analisis Data',
      sks: null,
      semester: 'Semester 1',
      dosen: '',
      ringkas: 'Metode analisis data dan penarikan kesimpulan dari data.',
      topik: ['Analisis Data', 'Statistika'],
      statistik: null,
      warna: 'hijau'
    },

    {
      folder: null,
      kode: '',
      nama: 'Sistem Terinspirasi Makhluk Hidup',
      sks: null,
      semester: 'Semester 1',
      dosen: '',
      ringkas: 'Algoritma yang meniru perilaku dan mekanisme makhluk hidup.',
      topik: ['Bio-inspired', 'Swarm', 'Clustering'],
      statistik: null,
      warna: 'ungu'
    }

  ]
};
