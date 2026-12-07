/* ============================================================
   Modul 9 : Gradient Boosting, XGBoost, LightGBM, CatBoost
   Sumber utama: bagian 4.2 paper Dual-IDS (Louk & Tama, 2023),
   dilengkapi rumusan standar gradient boosting.
   ============================================================ */
window.PKA = window.PKA || { modules: [], quiz: [], cards: [] };

PKA.modules.push({
  id: 'gradient-boosting',
  num: 9,
  group: 'Algoritma',
  title: 'Gradient Boosting & XGBoost',
  short: 'Pohon yang belajar dari sisa kesalahan: GBM, XGBoost, LightGBM, CatBoost.',
  kicker: 'Algoritma · pelengkap Dual-IDS',
  lede: 'Random Forest menanam banyak pohon sekaligus lalu memungutnya suara. Boosting menanam pohon satu per satu, dan setiap pohon baru hanya mengurus sisa kesalahan pohon-pohon sebelumnya. Perbedaan satu kalimat itu melahirkan keluarga algoritma yang mendominasi data tabular.',
  html: `
<h3>1. Bagging vs boosting — bedakan dengan tegas</h3>
<div class="tw"><table>
<thead><tr><th></th><th>Bagging (Random Forest)</th><th>Boosting (GBM, XGBoost, …)</th></tr></thead>
<tbody>
<tr><td>Cara melatih</td><td>Paralel dan <strong>independen</strong>, tiap model pada sampel bootstrap berbeda</td><td><strong>Berurutan</strong>, tiap pohon memperbaiki kesalahan model saat ini</td></tr>
<tr><td>Cara menggabung</td><td>Voting (klasifikasi) atau rata-rata (regresi)</td><td><strong>Penjumlahan</strong> kontribusi pohon, bukan voting</td></tr>
<tr><td>Jenis pohon</td><td>Pohon dalam, varians tinggi</td><td>Pohon dangkal (<em>weak learner</em>), bias tinggi</td></tr>
<tr><td>Yang diperbaiki</td><td>Terutama <strong>varians</strong></td><td>Terutama <strong>bias</strong></td></tr>
<tr><td>Risiko utama</td><td>Sulit overfit, tetapi bisa kurang tajam</td><td>Mudah overfit bila pohon terlalu banyak atau learning rate terlalu besar</td></tr>
<tr><td>Paralelisasi</td><td>Mudah — pohon saling bebas</td><td>Sulit antar-pohon; paralelisasi terjadi di dalam pencarian split</td></tr>
</tbody></table></div>

<div class="callout remember"><div class="ct">Kalimat kunci</div>
<p>Bagging: <strong>banyak pendapat yang berbeda, lalu dirata-ratakan</strong>. Boosting: <strong>satu pendapat yang terus diperbaiki</strong>. Pada Dual-IDS keduanya ditumpuk — bagging di luar, boosting di dalam.</p></div>

<h3>2. Cara kerja gradient boosting</h3>
<p>Model dibangun secara bertahap (<em>stage-wise additive</em>). Mulai dari tebakan paling sederhana, lalu setiap pohon baru dilatih untuk memperbaiki arah gradien loss dari model saat ini.</p>

<div class="formula">F₀(x) = tebakan awal        (regresi: rata-rata y)

untuk m = 1 … M:
    rᵢ = −[ ∂ℒ(yᵢ, F(xᵢ)) / ∂F(xᵢ) ]        ← pseudo-residual
    hₘ = pohon yang dilatih pada (xᵢ, rᵢ)
    Fₘ(x) = Fₘ₋₁(x) + ν · hₘ(x)             ← ν = shrinkage / learning rate

Prediksi akhir : F_M(x) = F₀(x) + ν · Σₘ hₘ(x)
<span class="note">Untuk loss kuadrat, pseudo-residual persis sama dengan sisa biasa rᵢ = yᵢ − F(xᵢ). Itulah mengapa boosting sering dijelaskan sebagai "pohon yang belajar dari sisa kesalahan".</span></div>

<p>Lihat sendiri pohon-pohon itu menumpuk. Setiap pohon di bawah ini adalah <em>decision stump</em> sungguhan yang dicari dengan meminimalkan SSE pada residual:</p>

<div data-widget="boostingDemo"></div>

<div class="callout trap"><div class="ct">Peran shrinkage (learning rate) ν</div>
<p>Nilai ν kecil membuat kontribusi tiap pohon kecil, sehingga pembaruan lebih pelan dan model lebih tahan overfitting — tetapi butuh <strong>lebih banyak pohon</strong>. Nilai ν besar cepat turun errornya lalu cepat pula overfit. Pada paper Dual-IDS, contoh untuk HIKARI-2021 adalah <code>interaction depth 10</code>, <code>n.trees 500</code>, <code>shrinkage 0,005</code> — ν sangat kecil diimbangi 500 pohon.</p></div>

<h3>3. Empat anggota keluarga</h3>
<div class="tw"><table>
<thead><tr><th>Algoritma</th><th>Fokus utama</th><th>Mekanisme khas</th><th>Parameter yang biasa di-tuning</th></tr></thead>
<tbody>
<tr><td><strong>GBM</strong><br><span style="font-size:12px;color:var(--faint)">gradient boosting klasik</span></td><td>Bentuk dasar</td><td>Tiap iterasi menghitung arah koreksi loss dan melatih pohon baru; kontribusinya dikendalikan shrinkage.</td><td>interaction depth · n.trees · shrinkage</td></tr>
<tr><td><strong>XGBoost</strong></td><td>Regularisasi &amp; kecepatan</td><td>Objektif = loss + <strong>regularisasi</strong> pengendali kompleksitas pohon. Memakai gradien orde pertama <em>dan kedua</em> (Hessian). Ditambah <em>sparsity-aware split finding</em> dan <em>multithreading</em>.</td><td>nrounds · colsample_bytree · subsample · eta · max_depth</td></tr>
<tr><td><strong>LightGBM</strong></td><td>Efisiensi pelatihan</td><td><em>Histogram</em>: fitur kontinu didiskretkan ke bin agar pencarian split efisien. <em>Leaf-wise</em>: pecah daun dengan gain terbesar — pohon bisa lebih dalam, kedalaman perlu dikendalikan. <em>GOSS</em>: pertahankan instance bergradien besar, ambil sebagian yang bergradien kecil.</td><td>num_leaves · max_depth · learning_rate</td></tr>
<tr><td><strong>CatBoost</strong></td><td>Fitur kategorikal &amp; prediction shift</td><td><em>Ordered target statistics</em>: kategori dikodekan memakai target observasi sebelumnya dalam urutan, menghindari kebocoran target. <em>Ordered boosting</em> menekan prediction shift. Memakai <em>symmetric decision trees</em> — split sama di setiap kedalaman.</td><td>depth · boosting type (Ordered / Plain) · learning_rate</td></tr>
</tbody></table></div>

<div class="callout"><div class="ct">Tiga istilah yang sering tertukar</div>
<ul style="margin-bottom:0">
  <li><strong>Level-wise vs leaf-wise.</strong> XGBoost klasik menumbuhkan pohon per level (seimbang); LightGBM memilih daun dengan gain terbesar, sehingga pohonnya bisa jauh lebih dalam dan tidak seimbang.</li>
  <li><strong>Hessian.</strong> Turunan kedua loss. XGBoost memakainya agar perkiraan penurunan loss per split lebih akurat daripada hanya memakai gradien.</li>
  <li><strong>Prediction shift.</strong> Bias yang muncul karena target sebuah observasi ikut dipakai untuk mengkodekan fiturnya sendiri. Itulah yang dicegah ordered target statistics pada CatBoost.</li>
</ul></div>

<h3>4. Kapan memilih yang mana</h3>
<div class="grid c2">
  <div class="mini"><h6>Pilih Random Forest bila…</h6><p>Ingin baseline cepat dengan sedikit tuning, data tidak terlalu besar, dan Anda butuh OOB sebagai ujian gratis. Sulit dibuat overfit.</p></div>
  <div class="mini"><h6>Pilih gradient boosting bila…</h6><p>Mengejar akurasi maksimum pada data tabular dan bersedia menyetel learning rate, kedalaman, dan jumlah pohon.</p></div>
  <div class="mini"><h6>Pilih LightGBM bila…</h6><p>Datanya besar dan waktu pelatihan jadi kendala.</p></div>
  <div class="mini"><h6>Pilih CatBoost bila…</h6><p>Banyak fitur kategorikal dengan kardinalitas tinggi yang merepotkan kalau di-one-hot.</p></div>
</div>

<div class="callout trap"><div class="ct">Temuan empiris dari Dual-IDS yang menahan generalisasi</div>
<p>Pada eksperimen Louk &amp; Tama, <strong>CatBoost adalah model tunggal terbaik</strong> untuk accuracy, precision, MCC, dan F1 — sedangkan efisiensi LightGBM <strong>tidak menjamin</strong> bagging meningkatkan performanya. Setelah dibungkus bagging, justru <strong>GBM klasik dengan 50 model</strong> yang unggul secara agregat. Artinya: tidak ada algoritma boosting yang selalu menang; pemilihan tetap harus berdasarkan beberapa ukuran performa pada data Anda sendiri.</p></div>

<h3>5. Hubungannya dengan materi lain</h3>
<ul>
  <li><strong>Random Forest (modul 8)</strong> — sama-sama ensemble pohon, tetapi bagging bukan boosting. Pada studi kasus AQI, XGBoost muncul sebagai salah satu pembanding dari literatur.</li>
  <li><strong>Dual-IDS (modul 11)</strong> — keempat algoritma di atas diuji sebagai <em>base learner</em> di dalam skema bagging. Inilah penerapan langsungnya.</li>
  <li><strong>Adversarial ML (modul 5)</strong> — model boosting pada data tabular juga rentan terhadap evasion attack; prinsip pertahanannya sama.</li>
  <li><strong>SHAP (modul 8)</strong> — TreeExplainer bekerja untuk Random Forest maupun model boosting, sehingga keduanya tetap bisa dijelaskan.</li>
</ul>
`,
  check: [
    { q: 'Apa yang dipelajari oleh pohon ke-m dalam gradient boosting?',
      o: ['Sampel bootstrap baru dari data asli', 'Pseudo-residual (arah gradien negatif loss) dari model saat ini',
          'Subset fitur acak', 'Rata-rata prediksi pohon sebelumnya'], a: 1,
      e: 'Tiap pohon baru dilatih pada pseudo-residual rᵢ = −∂ℒ/∂F(xᵢ). Untuk loss kuadrat, itu persis sisa yᵢ − F(xᵢ).' },
    { q: 'Learning rate (shrinkage) ν yang sangat kecil menuntut…',
      o: ['Pohon yang lebih dangkal', 'Jumlah pohon yang lebih banyak', 'Fitur yang lebih sedikit', 'Data latih yang lebih kecil'], a: 1,
      e: 'ν kecil membuat tiap pohon berkontribusi sedikit sehingga lebih tahan overfitting, tetapi butuh lebih banyak pohon. Contoh Dual-IDS: shrinkage 0,005 dengan 500 pohon.' },
    { q: 'Ciri khas yang membedakan XGBoost dari GBM klasik adalah…',
      o: ['Memakai voting alih-alih penjumlahan', 'Objektifnya menggabungkan loss dengan regularisasi serta memakai gradien orde pertama dan kedua (Hessian)',
          'Melatih pohon secara paralel dan independen', 'Tidak memerlukan learning rate'], a: 1,
      e: 'XGBoost tetap melatih pohon berurutan, tetapi menambahkan regularisasi pengendali kompleksitas dan memanfaatkan informasi Hessian, plus sparsity-aware split finding dan multithreading.' }
  ]
});
