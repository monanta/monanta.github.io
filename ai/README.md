# Materi Belajar AI

Halaman daftar materi belajar terbuka tentang kecerdasan artifisial dan machine learning. Setiap seri materi berdiri di foldernya sendiri dan tidak saling bergantung — menambah yang baru tidak akan merusak yang lama.

## Struktur

```
kuliah/
  index.html                 halaman daftar
  daftar-matakuliah.js       ← satu-satunya berkas yang perlu diubah
  README.md
  assets/
    css/style.css            sistem desain bersama (warna, tipografi, komponen)
    js/hub.js                penyaringan, pengelompokan per bidang, tema gelap
  prinsip-kecerdasan-artifisial/
    index.html               materi interaktif, berdiri sendiri
    assets/...
  pembelajaran-mesin-dan-aplikasinya/
    *.html                   satu halaman per topik
    assets/...
  metodologi-riset-kecerdasan-artifisial/
    *.html                   satu halaman per topik (Bab 1–4, sitasi, publikasi, peer-review)
    assets/js/core.js        navigasi, tema, kuis, kartu ingatan
    assets/js/lab.js         alat interaktif (rumusan masalah, h-index, abstrak, ablation, ...)
```

## Menambah materi baru

**1 — taruh foldernya.** Buat folder di dalam `kuliah/` dengan `index.html` di dalamnya, misalnya `kuliah/sains-dan-analisis-data/index.html`. Pakai huruf kecil dan tanda hubung pada nama folder.

**2 — daftarkan.** Buka `daftar-matakuliah.js`, salin satu blok `{ ... }`, lalu ubah isinya:

```js
{
  folder: 'sains-dan-analisis-data',   // null bila materinya belum ada
  kode: '',
  nama: 'Sains dan Analisis Data',
  bidang: 'Kecerdasan Artifisial',
  ringkas: 'Satu kalimat tentang isinya.',
  topik: ['Regresi', 'Visualisasi'],
  statistik: { modul: 10, demo: 6, soal: 60 },
  warna: 'hijau'                       // biru · jingga · ungu · hijau · merah
}
```

**3 — naikkan versi.** Di `index.html`, ubah angka `?v=` pada `daftar-matakuliah.js` (misalnya ke tanggal hari ini). Tanpa ini, peramban pengunjung bisa memakai daftar lama dari cache selama beberapa menit.

Selesai. Kartunya langsung muncul, ikut tersaring kotak pencarian, dan masuk ke kelompok bidang yang sesuai.

Catatan kecil:

- `folder: null` membuat kartunya tampil dengan tanda **segera** dan tidak bisa diklik. Berguna untuk menandai materi yang sedang disiapkan.
- Kunci pada `statistik` ditampilkan apa adanya, jadi `{ bab: 12, latihan: 40 }` juga boleh. Isi `null` bila tidak ingin menampilkan apa-apa.
- Label bidang bebas. Nilai yang sama dikelompokkan menjadi satu bagian, dan urutan bagiannya mengikuti urutan kemunculan pertama di dalam array.

## Supaya materi baru seragam

Materi baru boleh dibuat dengan cara apa pun. Bila ingin tampilannya seragam dengan Prinsip Kecerdasan Artifisial, salin `assets/css/style.css` ke folder materi yang baru, lalu pakai kelas yang sudah tersedia: `.card`, `.callout` (varian `remember`, `trap`, `exam`), `.grid.c2`–`.c4`, `.mini`, `.tw > table`, `.formula`, `.pill`, `.widget`, `.quiz`, `.fc` untuk kartu hafalan.

Semua gaya memakai variabel CSS, sehingga tema gelap ikut bekerja tanpa penyesuaian tambahan.

## Menjalankan secara lokal

Cukup buka `index.html` lewat peramban. Tidak ada proses build, tidak ada dependensi, dan tidak perlu koneksi internet.

Satu hal yang perlu diketahui: tautan kartu memakai alamat folder seperti `prinsip-kecerdasan-artifisial/`. Pada GitHub Pages alamat itu otomatis mengambil `index.html` di dalamnya. Bila dibuka langsung sebagai berkas lokal (`file://`), sebagian peramban tidak melakukan hal yang sama — jalankan server statis sederhana bila perlu:

```
python -m http.server 8000
```

lalu buka `http://localhost:8000/kuliah/`.
