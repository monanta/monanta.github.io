/* ============================================================
   Modul 8–10 : Random Forest, DBSCAN, Dual-IDS
   ============================================================ */
window.PKA = window.PKA || { modules: [], quiz: [], cards: [] };

PKA.modules.push({
  id: 'random-forest',
  num: 8,
  group: 'Algoritma',
  title: 'Random Forest & Ensemble Learning',
  short: 'Dari satu pohon ke hutan: bootstrap, fitur acak, voting, dan studi kasus AQI.',
  kicker: 'Algoritma klasik',
  lede: 'Satu pohon keputusan suka menghafal. Banyak pohon yang beragam, digabung lewat voting, jarang keliru bersama-sama. Dua sumber keacakan itulah seluruh rahasia Random Forest.',
  html: `
<h3>1. Fondasi: pohon keputusan</h3>
<p>Pohon keputusan pada dasarnya permainan tebak-tebakan ya/tidak. <strong>Simpul (node)</strong> = satu pertanyaan tentang data, <strong>cabang</strong> = jawaban ya atau tidak, <strong>daun (leaf)</strong> = keputusan akhir atau prediksi. Bedanya dengan aturan manual: pertanyaan-pertanyaan ini <strong>dipelajari sendiri dari data</strong>.</p>

<h4>Bagaimana pohon memilih pertanyaan terbaik — impuritas Gini</h4>
<div class="formula">Gini = 1 − Σ pᵢ²
<span class="note">Pilih pertanyaan yang paling menurunkan Gini, lalu ulangi di tiap cabang. Gini = 0 berarti simpul murni sempurna.</span></div>

<div data-widget="giniCalc"></div>

<div class="callout trap"><div class="ct">Masalah pohon tunggal: menghafal</div>
<p>Pada data kanker payudara Wisconsin (569 pasien, scikit-learn), satu pohon tanpa batasan mencapai <strong>100% akurasi di data latih</strong> tetapi hanya <strong>91,8% di data uji</strong>. Batas keputusannya berupa kotak-kotak kecil yang mengejar setiap titik, termasuk noise. <strong>Varians tinggi:</strong> ubah sedikit data latih, bentuk pohon bisa berubah total.</p>
<p style="margin-bottom:0">Analoginya: menyimpulkan “warteg bercat hijau pasti enak” hanya karena 3 warteg langganan Anda kebetulan bercat hijau.</p></div>

<h3>2. Posisi Random Forest dalam ensemble learning</h3>
<div class="svgwrap">
<svg viewBox="0 0 820 230" role="img" aria-label="Peta ensemble learning">
<g font-family="system-ui" text-anchor="middle">
  <rect x="260" y="6" width="300" height="42" rx="9" fill="var(--violet-soft)" stroke="var(--violet)"/>
  <text x="410" y="26" font-size="14" font-weight="700" fill="var(--violet)">Ensemble Learning</text>
  <text x="410" y="42" font-size="11" fill="var(--muted)">gabungkan banyak model agar lebih akurat</text>
  <line x1="410" y1="48" x2="410" y2="62" stroke="var(--faint)"/>
  <line x1="145" y1="62" x2="675" y2="62" stroke="var(--faint)"/>
  <line x1="145" y1="62" x2="145" y2="76" stroke="var(--faint)"/>
  <line x1="410" y1="62" x2="410" y2="76" stroke="var(--faint)"/>
  <line x1="675" y1="62" x2="675" y2="76" stroke="var(--faint)"/>

  <rect x="20" y="76" width="250" height="62" rx="9" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="145" y="97" font-size="13.5" font-weight="700" fill="var(--accent)">Bagging</text>
  <text x="145" y="114" font-size="11" fill="var(--muted)">model dilatih paralel dari data acak,</text>
  <text x="145" y="128" font-size="11" fill="var(--muted)">lalu di-voting</text>

  <rect x="285" y="76" width="250" height="62" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="410" y="97" font-size="13.5" font-weight="700" fill="var(--ink)">Boosting</text>
  <text x="410" y="114" font-size="11" fill="var(--muted)">model berurutan, tiap model</text>
  <text x="410" y="128" font-size="11" fill="var(--muted)">memperbaiki yang sebelumnya</text>

  <rect x="550" y="76" width="250" height="62" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="675" y="97" font-size="13.5" font-weight="700" fill="var(--ink)">Stacking</text>
  <text x="675" y="114" font-size="11" fill="var(--muted)">model berbeda jenis, ditimbang</text>
  <text x="675" y="128" font-size="11" fill="var(--muted)">oleh satu model atasan</text>

  <line x1="145" y1="138" x2="145" y2="156" stroke="var(--faint)"/>
  <rect x="20" y="156" width="250" height="46" rx="9" fill="var(--accent)" stroke="var(--accent)"/>
  <text x="145" y="175" font-size="13.5" font-weight="700" fill="#fff">Random Forest</text>
  <text x="145" y="191" font-size="11" fill="#e8eefc">bagging + pohon + fitur acak</text>

  <text x="410" y="166" font-size="11" fill="var(--muted)">AdaBoost · XGBoost · LightGBM</text>
  <text x="675" y="166" font-size="11" fill="var(--muted)">SVM + KNN + pohon → regresi logistik</text>
  <text x="410" y="220" font-size="11.5" fill="var(--faint)">Ensemble = musyawarah. Random Forest = musyawarah khusus para pohon, tiap pohon mencicipi data yang berbeda.</text>
</g>
</svg>
</div>

<div class="callout remember"><div class="ct">Syarat kebijaksanaan orang banyak</div>
<p>Pohon yang “biasa saja” bila digabung lewat voting bisa menjadi model yang sangat akurat — <strong>syaratnya pohon harus BERAGAM</strong>. Seratus pohon kembar sama saja dengan satu pohon. Perhitungannya memakai distribusi binomial dengan asumsi kesalahan antar-pohon independen.</p></div>

<h3>3. Dua bumbu rahasia: keacakan ganda</h3>
<div class="grid c2">
  <div class="card flat"><h5 style="margin-top:0">Bumbu 1 — acak baris data (bagging)</h5>
  <p>Tiap pohon belajar dari <strong>sampel bootstrap</strong>: diambil acak <em>dengan pengembalian</em>, sehingga satu data bisa terpilih berkali-kali dan sebagian tidak terpilih sama sekali.</p>
  <p style="margin-bottom:0">Pada data besar, kira-kira <strong>63,2%</strong> data unik masuk ke tiap sampel (≈ 1 − 1/e), dan <strong>36,8%</strong> sisanya menjadi <strong>out-of-bag (OOB)</strong> — ujian gratis tanpa menyisihkan data uji.</p></div>
  <div class="card flat"><h5 style="margin-top:0">Bumbu 2 — acak kolom fitur</h5>
  <p>Di <em>setiap percabangan</em>, pohon hanya boleh melirik sebagian fitur secara acak, diundi ulang di setiap simpul.</p>
  <p>Tanpa bumbu 2, semua pohon akan selalu bertanya fitur terkuat lebih dulu → pohon kembar → voting tak berguna.</p>
  <p style="margin-bottom:0"><strong>Aturan praktis:</strong> klasifikasi √p fitur, regresi p/3 fitur (p = jumlah fitur).</p></div>
</div>

<figure class="fig"><div class="svgwrap"><svg viewBox="0 0 860 242" role="img" aria-label="Keacakan ganda pada Random Forest"><g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif"><defs><marker id="mrf" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--faint)"/></marker></defs><text x="90" y="26" font-size="12.5" fill="var(--ink)" text-anchor="middle" font-weight="750">Data asli</text><text x="90" y="41" font-size="10.5" fill="var(--muted)" text-anchor="middle">6 baris · 5 fitur</text><text x="54" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">A</text><text x="78" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">B</text><text x="102" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">C</text><text x="126" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">D</text><text x="150" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">E</text><text x="32" y="84" font-size="11" fill="var(--muted)" text-anchor="middle">1</text><rect x="42" y="68" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="66" y="68" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="90" y="68" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="114" y="68" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="138" y="68" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><text x="32" y="108" font-size="11" fill="var(--muted)" text-anchor="middle">2</text><rect x="42" y="92" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="66" y="92" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="90" y="92" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="114" y="92" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="138" y="92" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><text x="32" y="132" font-size="11" fill="var(--muted)" text-anchor="middle">3</text><rect x="42" y="116" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="66" y="116" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="90" y="116" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="114" y="116" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="138" y="116" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><text x="32" y="156" font-size="11" fill="var(--muted)" text-anchor="middle">4</text><rect x="42" y="140" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="66" y="140" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="90" y="140" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="114" y="140" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="138" y="140" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><text x="32" y="180" font-size="11" fill="var(--muted)" text-anchor="middle">5</text><rect x="42" y="164" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="66" y="164" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="90" y="164" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="114" y="164" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="138" y="164" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><text x="32" y="204" font-size="11" fill="var(--muted)" text-anchor="middle">6</text><rect x="42" y="188" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="66" y="188" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="90" y="188" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="114" y="188" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><rect x="138" y="188" width="22" height="22" rx="3" fill="var(--surface-2)" stroke="var(--line)"/><text x="400" y="26" font-size="12.5" fill="var(--accent)" text-anchor="middle" font-weight="750">Pohon 1</text><text x="400" y="41" font-size="10.5" fill="var(--muted)" text-anchor="middle">baris bootstrap · fitur B, D</text><text x="364" y="62" font-size="11" fill="var(--faint)" text-anchor="middle" font-weight="700">A</text><text x="388" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">B</text><text x="412" y="62" font-size="11" fill="var(--faint)" text-anchor="middle" font-weight="700">C</text><text x="436" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">D</text><text x="460" y="62" font-size="11" fill="var(--faint)" text-anchor="middle" font-weight="700">E</text><text x="342" y="84" font-size="11" fill="var(--warn)" text-anchor="middle" font-weight="800">1</text><rect x="352" y="68" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="376" y="68" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="400" y="68" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="424" y="68" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="448" y="68" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><text x="342" y="108" font-size="11" fill="var(--warn)" text-anchor="middle" font-weight="800">1</text><rect x="352" y="92" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="376" y="92" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="400" y="92" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="424" y="92" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="448" y="92" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><text x="342" y="132" font-size="11" fill="var(--muted)" text-anchor="middle">3</text><rect x="352" y="116" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="376" y="116" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="400" y="116" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="424" y="116" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="448" y="116" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><text x="342" y="156" font-size="11" fill="var(--muted)" text-anchor="middle">4</text><rect x="352" y="140" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="376" y="140" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="400" y="140" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="424" y="140" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="448" y="140" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><text x="342" y="180" font-size="11" fill="var(--muted)" text-anchor="middle">6</text><rect x="352" y="164" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="376" y="164" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="400" y="164" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="424" y="164" width="22" height="22" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/><rect x="448" y="164" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><text x="680" y="26" font-size="12.5" fill="var(--accent-2)" text-anchor="middle" font-weight="750">Pohon 2</text><text x="680" y="41" font-size="10.5" fill="var(--muted)" text-anchor="middle">baris bootstrap · fitur A, E</text><text x="644" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">A</text><text x="668" y="62" font-size="11" fill="var(--faint)" text-anchor="middle" font-weight="700">B</text><text x="692" y="62" font-size="11" fill="var(--faint)" text-anchor="middle" font-weight="700">C</text><text x="716" y="62" font-size="11" fill="var(--faint)" text-anchor="middle" font-weight="700">D</text><text x="740" y="62" font-size="11" fill="var(--ink)" text-anchor="middle" font-weight="700">E</text><text x="622" y="84" font-size="11" fill="var(--muted)" text-anchor="middle">2</text><rect x="632" y="68" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><rect x="656" y="68" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="680" y="68" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="704" y="68" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="728" y="68" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><text x="622" y="108" font-size="11" fill="var(--warn)" text-anchor="middle" font-weight="800">3</text><rect x="632" y="92" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><rect x="656" y="92" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="680" y="92" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="704" y="92" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="728" y="92" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><text x="622" y="132" font-size="11" fill="var(--warn)" text-anchor="middle" font-weight="800">3</text><rect x="632" y="116" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><rect x="656" y="116" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="680" y="116" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="704" y="116" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="728" y="116" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><text x="622" y="156" font-size="11" fill="var(--muted)" text-anchor="middle">5</text><rect x="632" y="140" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><rect x="656" y="140" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="680" y="140" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="704" y="140" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="728" y="140" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><text x="622" y="180" font-size="11" fill="var(--muted)" text-anchor="middle">6</text><rect x="632" y="164" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><rect x="656" y="164" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="680" y="164" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="704" y="164" width="22" height="22" rx="3" fill="var(--surface)" stroke="var(--line)"/><rect x="728" y="164" width="22" height="22" rx="3" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/><line x1="175" y1="110" x2="322" y2="110" stroke="var(--faint)" stroke-width="1.4" marker-end="url(#mrf)"/><line x1="175" y1="140" x2="602" y2="160" stroke="var(--faint)" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#mrf)"/><text x="388" y="210" font-size="11" fill="var(--muted)" text-anchor="middle">OOB: baris 2 dan 5</text><text x="668" y="210" font-size="11" fill="var(--muted)" text-anchor="middle">OOB: baris 1 dan 4</text><text x="250" y="98" font-size="10.5" fill="var(--muted)" text-anchor="middle">acak baris + acak fitur</text><text x="20" y="232" font-size="10.5" fill="var(--muted)" text-anchor="start">Angka merah = baris yang terambil dua kali (sampling dengan pengembalian). Fitur diundi ulang di setiap percabangan; gambar ini menyederhanakannya per pohon.</text></g></svg></div><figcaption>Setiap pohon melihat versi data yang berbeda: barisnya diambil acak dengan pengembalian, dan fitur yang boleh dipakai juga diacak. Baris yang tidak terambil (OOB) menjadi data uji gratis untuk pohon itu.</figcaption></figure>
<p>Tujuan keduanya sama: menghasilkan pohon-pohon yang <strong>berbeda pendapat</strong>, sehingga kesalahannya saling meniadakan.</p>

<div data-widget="rfVoting"></div>

<h3>4. Algoritma dalam empat langkah</h3>
<div class="tw"><table>
<thead><tr><th>#</th><th>Langkah</th><th>Detail</th></tr></thead>
<tbody>
<tr><td>1</td><td>Ambil sampel bootstrap</td><td>dari data latih, dengan pengembalian</td></tr>
<tr><td>2</td><td>Tumbuhkan pohon</td><td>fitur acak di setiap cabang</td></tr>
<tr><td>3</td><td>Ulangi B kali</td><td>misalnya 100 sampai 500 pohon</td></tr>
<tr><td>4</td><td>Gabungkan</td><td>voting (klasifikasi) atau rata-rata (regresi)</td></tr>
</tbody></table></div>
<div class="formula">Klasifikasi : ŷ = modus { h₁(x), h₂(x), …, h_B(x) }
Regresi     : ŷ = (1/B) · Σ h_b(x)</div>

<h3>5. Studi kasus: prediksi kualitas udara India</h3>
<p class="pills">
  <span class="pill b">Explainable forecasting of air quality index using a hybrid random forest and ARIMA model</span>
  <span class="pill">Yenkikar, Mishra, Bali &amp; Ara</span><span class="pill">MethodsX 15 (2025) 103517</span>
</p>

<div class="grid c3">
  <div class="mini"><h6>Masalahnya</h6><p>Polusi udara memicu penyakit pernapasan dan jantung. AQI meringkas PM2.5, PM10, NO₂, SO₂, CO, dan O₃ menjadi satu angka.</p></div>
  <div class="mini"><h6>Tantangannya</h6><p>Hubungan polutan ke AQI <strong>tidak linear</strong>, dan AQI punya <strong>pola waktu musiman</strong>. ARIMA mengandaikan linear; banyak model ML sulit dijelaskan.</p></div>
  <div class="mini"><h6>Usulannya</h6><p>Random Forest untuk pola nonlinear + ARIMA untuk pola waktu yang tersisa + SHAP untuk menjelaskan fitur mana yang berpengaruh.</p></div>
</div>

<h4>Data dan temuan EDA</h4>
<ul>
  <li>5 berkas CSV dari Kaggle (<em>Air Quality Data in India</em>), harian &amp; per jam, per kota &amp; per stasiun.</li>
  <li>Rata-rata bergulir <strong>5 hari</strong> untuk mengisi data polutan yang hilang; fitur dengan <strong>&gt; 40% data hilang dibuang</strong>.</li>
  <li>Pembagian <strong>menurut waktu, bukan acak</strong>: latih 2015–18, uji 2019–20.</li>
  <li>Untuk ARIMA, AQI dirata-ratakan bulanan se-India.</li>
  <li>PM2.5 dan PM10 paling erat berkaitan dengan AQI; AQI memuncak pada musim dingin dan turun saat musim hujan; Delhi termasuk yang tertinggi, Mumbai dan Hyderabad lebih bersih.</li>
</ul>

<h4>Rancangan hibrida</h4>
<div class="formula">ŷ hibrida = ŷ_RF + ê_ARIMA
<span class="note">RF (200 pohon, fitur acak √p) menghasilkan prediksi dasar AQI; residual (aktual − prediksi RF) dipelajari ARIMA; keduanya dijumlahkan. SHAP dipakai untuk menjelaskan komponen RF.</span></div>
<p><strong>Mengapa perlu ARIMA?</strong> Pohon tidak punya ingatan urutan waktu, sehingga galatnya bisa saling berkaitan antarbulan. ARIMA menangkap pola itu.</p>
<p><strong>Catatan penting:</strong> paper memasang <code>bootstrap=False</code>, jadi keragaman pohon hanya datang dari fitur acak (bumbu 2), tanpa bumbu 1.</p>

<div class="grid c2">
  <div class="stat card flat"><span class="n">524,64 → 508,46</span><span class="l">MSE pada data uji: turun 16,18 poin (± 3,1%) — makin kecil makin baik</span></div>
  <div class="stat card flat"><span class="n">0,917 → 0,940</span><span class="l">R²: RF saja → RF + ARIMA — makin besar makin baik</span></div>
</div>
<p style="font-size:13px;color:var(--faint)">Pembanding LSTM, CNN-LSTM, XGBoost, GRU diambil dari literatur, bukan dijalankan ulang pada data yang sama.</p>

<h4>SHAP: menjelaskan isi hutan</h4>
<div class="grid c3">
  <div class="mini"><h6>Adil</h6><p>Membagi “jasa” tiap fitur pada prediksi, dihitung dari semua kombinasi fitur.</p></div>
  <div class="mini"><h6>Berpihak pada pohon</h6><p>TreeExplainer menjelaskan model Random Forest dengan cepat.</p></div>
  <div class="mini"><h6>Bisa ditindaklanjuti</h6><p>PM2.5 mendominasi → kebijakan fokus pada partikel halus. Selaras dengan EDA.</p></div>
</div>

<div class="callout remember"><div class="ct">Empat pelajaran studi kasus</div>
<ol style="margin-bottom:0">
  <li>Hutan kuat untuk pola nonlinear — RF saja sudah R² 0,917 pada data polutan yang rumit.</li>
  <li>Hutan bisa dilengkapi — untuk data berurutan, belajar dari sisa galat dengan model waktu seperti ARIMA.</li>
  <li>Akurat dan bisa dijelaskan — SHAP menunjukkan PM2.5, PM10, NO₂ sebagai penggerak utama.</li>
  <li>Validasi harus menghormati waktu — latih pada masa lalu, uji pada masa depan; jangan mengacak baris.</li>
</ol></div>
`,
  check: [
    { q: 'Kira-kira berapa persen data unik yang masuk ke satu sampel bootstrap pada dataset besar?',
      o: ['36,8%', '50%', '63,2%', '100%'], a: 2,
      e: 'Sekitar 63,2% (≈ 1 − 1/e) data unik masuk; 36,8% sisanya menjadi out-of-bag dan bisa dipakai sebagai ujian gratis.' },
    { q: 'Aturan praktis jumlah fitur yang boleh dilirik di tiap percabangan untuk tugas klasifikasi adalah…',
      o: ['p fitur (semua)', '√p fitur', 'p/3 fitur', 'log p fitur'], a: 1,
      e: 'Klasifikasi: √p. Regresi: p/3. Tanpa pembatasan fitur, semua pohon akan memilih split yang sama dan menjadi kembar.' },
    { q: 'Mengapa studi kasus AQI menambahkan ARIMA di atas Random Forest?',
      o: ['Karena RF tidak bisa menangani data nonlinear',
          'Karena pohon tidak punya ingatan urutan waktu sehingga galatnya saling berkaitan antarbulan',
          'Karena ARIMA lebih akurat daripada RF',
          'Karena SHAP hanya bekerja pada ARIMA'], a: 1,
      e: 'RF justru kuat untuk nonlinear. Kelemahannya: tidak mengenal urutan waktu, sehingga residualnya masih berpola. ARIMA mempelajari pola residual itu.' }
  ]
});

PKA.modules.push({
  id: 'dbscan',
  num: 10,
  group: 'Algoritma',
  title: 'DBSCAN — Clustering Berbasis Kepadatan',
  short: 'Dua parameter, tiga tipe titik, tiga relasi kepadatan, plus studi kasus hotspot kriminal.',
  kicker: 'Algoritma klasik',
  lede: 'Cluster adalah area berkepadatan tinggi yang dipisahkan oleh area lebih renggang. Dari satu kalimat itu lahir algoritma yang tidak perlu tahu jumlah cluster di awal, sanggup menangkap bentuk tidak beraturan, dan sekaligus mengenali noise.',
  html: `
<h3>1. Posisi DBSCAN dalam peta clustering</h3>
<p>Clustering mengelompokkan data yang serupa <strong>tanpa label kelas</strong>. Ada lima keluarga metode: <em>partitioning</em>, <em>hierarchical</em>, <em>grid-based</em>, <em>model-based</em>, dan <strong>density-based</strong> — tempat DBSCAN berada.</p>

<div class="tw"><table>
<thead><tr><th>Tahun</th><th>Tonggak</th><th>Kontribusi</th></tr></thead>
<tbody>
<tr><td><strong>1996</strong></td><td>Ester dkk. — DBSCAN diperkenalkan</td><td>Definisi, rumus, algoritma dasar</td></tr>
<tr><td>1999</td><td>Ankerst dkk. — OPTICS</td><td>Menangani multi-kepadatan</td></tr>
<tr><td>2015</td><td>Campello dkk. — HDBSCAN</td><td>Versi hierarkis</td></tr>
<tr><td>2017</td><td>Schubert dkk. — DBSCAN Revisited</td><td>Parameter dan kompleksitas baseline</td></tr>
<tr><td>2019–21</td><td>Lai dkk., Bushra &amp; Yi</td><td>Optimasi parameter dan tinjauan komparatif</td></tr>
</tbody></table></div>

<h3>2. Dua parameter, tiga tipe titik</h3>
<div class="grid c2">
  <div class="mini"><h6>ε (Epsilon)</h6><p>Radius pencarian tetangga.</p></div>
  <div class="mini"><h6>MinPts</h6><p>Jumlah minimum titik di dalam radius ε, <strong>termasuk titik itu sendiri</strong>.</p></div>
</div>
<div class="grid c3">
  <div class="mini"><h6><span class="pill a">Core</span></h6><p>Jumlah tetangga dalam radius ε ≥ MinPts. Inilah titik yang bisa memperluas cluster.</p></div>
  <div class="mini"><h6><span class="pill b">Border</span></h6><p>Dekat dengan core point tetapi tetangganya sendiri kurang dari MinPts. Ikut cluster, <strong>tetapi tidak memperluasnya</strong>.</p></div>
  <div class="mini"><h6><span class="pill r">Noise</span></h6><p>Bukan core maupun border.</p></div>
</div>

<h4>Tiga formula yang wajib dipahami</h4>
<div class="formula">1. Jarak Euclidean   : d(p,q) = √[ (xp − xq)² + (yp − yq)² ]
2. ε-neighborhood    : Nε(p) = { q ∈ D | d(p,q) ≤ ε }
3. Syarat core point : |Nε(p)| ≥ MinPts
<span class="note">Contoh: p = (0,0), q = (1,1) → d(p,q) = √2 ≈ 1,414; termasuk tetangga bila ε = 1,5.</span></div>

<h3>3. Tiga relasi kepadatan</h3>
<div class="grid c3">
  <div class="mini"><h6>Directly density-reachable</h6><p>q berada dalam radius ε dari sebuah <strong>core point</strong> p.</p></div>
  <div class="mini"><h6>Density-reachable</h6><p>Terdapat <strong>rantai core point</strong> yang menghubungkan p menuju q.</p></div>
  <div class="mini"><h6>Density-connected</h6><p>p dan q sama-sama terjangkau dari satu titik asal o.</p></div>
</div>
<div class="callout trap"><div class="ct">Catatan yang mudah terlewat</div><p>Border point <strong>dapat masuk cluster</strong>, tetapi <strong>tidak dipakai untuk meneruskan ekspansi</strong>. Hanya core point yang memperluas cluster.</p></div>

<h3>4. Algoritma baseline: REGIONQUERY + EXPANDCLUSTER</h3>
<ol>
  <li><strong>Input</strong> — D, ε, MinPts.</li>
  <li><strong>Pilih titik p</strong> yang belum dikunjungi.</li>
  <li><strong>REGIONQUERY</strong> — cari Nε(p).</li>
  <li><strong>Core test</strong> — apakah |Nε(p)| ≥ MinPts? Jika bukan core → tandai noise sementara.</li>
  <li><strong>EXPANDCLUSTER</strong> — perluas dari core; tetangga core masuk cluster yang sama.</li>
  <li>Ulangi sampai semua titik selesai → label cluster + noise final.</li>
</ol>

<h3>5. Mainkan sendiri</h3>
<p>Implementasi DBSCAN sungguhan berjalan di browser Anda. Geser ε dan MinPts, lihat titik mana yang menjadi core, border, dan noise:</p>

<div data-widget="dbscanPlay"></div>

<div class="callout remember"><div class="ct">Sensitivitas parameter</div>
<p><strong>ε terlalu kecil</strong> → banyak titik menjadi noise. <strong>ε sesuai</strong> → cluster terpisah jelas. <strong>ε terlalu besar</strong> → cluster melebur menjadi satu. <strong>MinPts lebih besar</strong> → syarat core lebih ketat. <em>k-distance plot</em> dapat membantu memilih ε.</p></div>

<h3>6. Kekuatan dan batasan</h3>
<div class="grid c2">
  <div class="card flat"><h5 style="margin-top:0">Kelebihan</h5>
  <ul style="margin-bottom:0">
    <li>Tidak perlu menentukan jumlah cluster di awal</li>
    <li>Mampu mendeteksi bentuk cluster yang tidak beraturan</li>
    <li>Mengenali noise dan outlier secara eksplisit</li>
  </ul></div>
  <div class="card flat"><h5 style="margin-top:0">Keterbatasan</h5>
  <ul style="margin-bottom:0">
    <li>Sensitif terhadap ε dan MinPts</li>
    <li>Sulit bila kepadatan antar-cluster sangat berbeda</li>
    <li>Jarak kurang informatif pada dimensi tinggi</li>
    <li>Kompleksitas brute force <strong>O(n²)</strong>; <em>spatial indexing</em> dapat mempercepat pada kondisi yang sesuai</li>
  </ul></div>
</div>

<h4>Aplikasi nyata</h4>
<div class="grid c3">
  <div class="mini"><h6>Computer vision</h6><p>Piksel + RGB untuk deteksi sepatu — Paral dkk., 2019.</p></div>
  <div class="mini"><h6>Target tracking</h6><p>Kelompok objek berdasarkan kemiripan gerak — Xue dkk., 2021.</p></div>
  <div class="mini"><h6>Transportasi</h6><p>DBSCAN membuang noise → K-Means menentukan pusat halte — Lu dkk., 2026.</p></div>
</div>

<h3>7. Review paper: DBSCAN untuk hotspot kriminal</h3>
<p class="pills">
  <span class="pill b">A 2D Clustering Based Hotspot Identification Approach for Spatio-Temporal Crime Prediction</span>
  <span class="pill">Iqbal dkk. (2025)</span><span class="pill">IJIMAI 9(5), 6–16</span>
</p>

<p><strong>Data:</strong> Crime in Chicago (Kaggle, Chicago PD) — <strong>529.531 record, 22 variabel</strong>. <strong>Kendala:</strong> kejahatan terkonsentrasi dan tiap algoritma clustering memberi hasil berbeda. <strong>Tujuan:</strong> memilih algoritma clustering yang paling sesuai untuk hotspot.</p>

<h4>Bagaimana DBSCAN dipakai di paper itu</h4>
<ul>
  <li><strong>Mekanisme:</strong> DBSCAN standar, tanpa menentukan k; mulai dari titik acak, cari tetangga dalam radius EPS; jika ≥ MinPts bentuk cluster dan perluas.</li>
  <li><strong>Data masukan:</strong> koordinat 2D lokasi kejadian, divisualisasikan per distrik. Normalisasi dipilih karena metode berbasis jarak sensitif terhadap skala fitur.</li>
  <li><strong>Parameter:</strong> EPS diuji pada dua nilai — <strong>0,5 dan 2,0</strong>. <strong>MinPts tidak dilaporkan.</strong></li>
  <li><strong>Validasi:</strong> Silhouette Score. Pembanding: K-Means, Agglomerative &amp; dendrogram (7 linkage), OPTICS, DENCLUE, Divisive.</li>
</ul>

<h4>Metrik evaluasi clustering (tanpa label)</h4>
<div class="tw"><table>
<thead><tr><th>Metrik</th><th>Arah</th><th>Apa yang diukur</th><th>Dipakai di paper?</th></tr></thead>
<tbody>
<tr><td><strong>Silhouette Coefficient</strong></td><td>−1…1, makin tinggi makin baik</td><td>Jarak titik ke anggota cluster-nya vs jarak ke cluster terdekat</td><td>17 dari 18 baris</td></tr>
<tr><td>Dunn's Index</td><td>makin tinggi makin baik</td><td>Jarak antar-cluster minimum ÷ ukuran cluster terbesar</td><td>dijelaskan, tidak dilaporkan</td></tr>
<tr><td>Intra &amp; inter-cluster</td><td>intra ↓ · inter ↑</td><td>Kedekatan dalam cluster vs jarak antar-cluster</td><td>dijelaskan, tidak dilaporkan</td></tr>
<tr><td>Elbow Method</td><td>titik siku kurva</td><td>Distorsi terhadap jumlah cluster k</td><td>baris 1–7</td></tr>
<tr><td>Calinski-Harabasz</td><td>makin tinggi makin baik</td><td>Rasio sebaran antar-cluster ÷ sebaran dalam cluster</td><td>baris 1–7</td></tr>
<tr><td>Davies-Bouldin</td><td>makin rendah makin baik</td><td>Rata-rata kemiripan tiap cluster dengan cluster paling mirip</td><td>hanya baris 1</td></tr>
</tbody></table></div>

<h4>Hasil yang jadi pelajaran</h4>
<div class="tw"><table>
<thead><tr><th>Metode</th><th class="num">Jumlah cluster</th><th class="num">Cluster optimal (Silhouette)</th><th class="num">Waktu (s)</th></tr></thead>
<tbody>
<tr><td>Agglomerative + scatter plot <span class="pill g">pilihan penulis</span></td><td class="num">4</td><td class="num">4</td><td class="num">0,2</td></tr>
<tr><td>DBSCAN (EPS 0,5)</td><td class="num">4</td><td class="num">3</td><td class="num">0,8</td></tr>
<tr><td>DBSCAN (EPS 2,0)</td><td class="num">1</td><td class="num">3</td><td class="num">0,8</td></tr>
<tr><td>OPTICS</td><td class="num">4</td><td class="num">3</td><td class="num">0,8</td></tr>
<tr><td>DENCLUE</td><td class="num">4</td><td class="num">2</td><td class="num">0,4</td></tr>
<tr><td>Dendrogram (7 linkage)</td><td class="num">1–4</td><td class="num">2–4</td><td class="num">33–48</td></tr>
<tr><td>Divisive Clustering</td><td class="num">3</td><td class="num">NA</td><td class="num">973,2</td></tr>
</tbody></table></div>

<p>Menaikkan EPS dari 0,5 ke 2,0 membuat <strong>4 cluster melebur menjadi 1</strong> — radius membesar, titik saling terhubung. K-Means (k = 4) dan DBSCAN (EPS 0,5) menghasilkan peta yang mirip, mengikuti batas distrik.</p>

<div class="callout trap"><div class="ct">Catatan kritis</div>
<p><strong>Kekuatan:</strong> dataset nyata dan besar, banyak algoritma dibandingkan pada data yang sama, EDA dan visualisasi spasial lengkap.</p>
<p style="margin-bottom:0"><strong>Kelemahan:</strong> MinPts tidak dilaporkan dan EPS hanya diuji 2 nilai; nilai Silhouette tidak ditampilkan dan hasil optimalnya (3) tidak cocok dengan cluster yang terbentuk (4 dan 1); klaim “prediksi” tanpa uji periode berikutnya maupun metrik prediksi; perbandingan waktu antar-metode tanpa info ukuran sampel dan lingkungan uji.</p></div>

<div class="callout remember"><div class="ct">Pelajaran utama</div><p>DBSCAN relevan untuk hotspot, tetapi <strong>EPS dan MinPts wajib di-tuning</strong>, dan <strong>clustering ≠ prediksi</strong>.</p></div>
`,
  check: [
    { q: 'Titik yang berada dalam radius ε dari sebuah core point tetapi tetangganya sendiri kurang dari MinPts disebut…',
      o: ['Core point', 'Border point', 'Noise point', 'Centroid'], a: 1,
      e: 'Border point ikut masuk ke cluster, tetapi tidak dipakai untuk meneruskan ekspansi cluster — hanya core point yang bisa.' },
    { q: 'Apa yang terjadi ketika ε diperbesar terlalu jauh?',
      o: ['Banyak titik menjadi noise', 'Cluster-cluster melebur menjadi satu', 'Jumlah cluster bertambah banyak', 'MinPts otomatis naik'], a: 1,
      e: 'Radius membesar membuat titik saling terhubung sehingga cluster melebur — persis yang terjadi di paper Iqbal dkk.: EPS 0,5 menghasilkan 4 cluster, EPS 2,0 hanya 1.' },
    { q: 'Kompleksitas DBSCAN versi brute force adalah…',
      o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], a: 2,
      e: 'Brute force O(n²) karena tiap titik harus dicek terhadap semua titik lain. Spatial indexing dapat mempercepatnya pada kondisi yang sesuai.' }
  ]
});

PKA.modules.push({
  id: 'dual-ids',
  num: 11,
  group: 'Algoritma',
  title: 'Dual-IDS — Bagging di Luar, Boosting di Dalam',
  short: 'Dua lapis ensemble untuk deteksi anomali jaringan, diuji pada tiga dataset intrusi.',
  kicker: 'Aplikasi',
  lede: 'Ide pokoknya satu kalimat: model yang sudah kuat pun dapat dijadikan base learner sebuah ensemble. GBDT biasanya berdiri sendiri; di sini puluhan GBDT dilatih pada bootstrap berbeda lalu divoting.',
  html: `
<p class="pills">
  <span class="pill b">Dual-IDS: A Bagging-Based Gradient Boosting Decision Tree Model for Network Anomaly Intrusion Detection System</span>
  <span class="pill">M. H. L. Louk &amp; B. A. Tama</span><span class="pill">Expert Systems With Applications 213 (2023) 119030</span>
</p>

<h3>1. Mengapa deteksi anomali jaringan masih sulit</h3>
<div class="grid c2">
  <div class="mini"><h6>Signature-based IDS</h6><p>Mengenali pola serangan yang <strong>sudah diketahui</strong>. Terbatas pada pola yang tersedia, sulit menangkap serangan baru atau variasinya.</p></div>
  <div class="mini"><h6>Anomaly-based IDS</h6><p>Mencari <strong>penyimpangan</strong> dari lalu lintas normal. Berpotensi mengenali serangan baru, tetapi cenderung <em>false alarm rate</em> tinggi.</p></div>
</div>
<p>Tantangan intinya: <strong>detection rate rendah dan false alarm rate tinggi</strong>. Satu classifier belum tentu efektif untuk seluruh kondisi jaringan — karena itu dipakai ensemble.</p>

<h4>Celah riset</h4>
<p>Tinjauan penulis atas penelitian 2019–2022 menemukan: voting, stacking, random forest, dan boosting sudah dipakai pada IDS, tetapi <strong>XGBoost dan LightGBM biasanya dipakai sebagai classifier mandiri</strong>, belum banyak dieksplorasi sebagai <em>base learner</em> di dalam ensemble lain; CatBoost bahkan belum ditemukan dalam literatur yang ditinjau. Solusinya bukan membuat algoritma boosting baru, melainkan <strong>menggabungkan bagging dan GBDT</strong>.</p>

<h3>2. Arsitektur Dual-IDS</h3>
<div class="svgwrap">
<svg viewBox="0 0 860 250" role="img" aria-label="Arsitektur Dual-IDS">
<defs><marker id="ah2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--faint)"/></marker></defs>
<g font-family="system-ui" font-size="12" text-anchor="middle">
  <rect x="8" y="98" width="104" height="48" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="60" y="118" font-weight="700" fill="var(--ink)">Dataset IDS</text>
  <text x="60" y="134" font-size="10.5" fill="var(--muted)">latih / uji</text>
  <line x1="116" y1="122" x2="142" y2="122" stroke="var(--faint)" marker-end="url(#ah2)"/>

  <text x="232" y="22" font-size="11" font-weight="700" fill="var(--accent)">LAPISAN LUAR: BAGGING</text>
  <rect x="146" y="32" width="172" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="232" y="56" fill="var(--accent)" font-weight="600">Bootstrap sample 1</text>
  <rect x="146" y="102" width="172" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="232" y="126" fill="var(--accent)" font-weight="600">Bootstrap sample 2</text>
  <rect x="146" y="172" width="172" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="232" y="196" fill="var(--accent)" font-weight="600">Bootstrap sample B</text>
  <text x="232" y="232" font-size="10.5" fill="var(--faint)">B ∈ {10, 20, 30, 50, 100}</text>

  <line x1="322" y1="52" x2="352" y2="52" stroke="var(--faint)" marker-end="url(#ah2)"/>
  <line x1="322" y1="122" x2="352" y2="122" stroke="var(--faint)" marker-end="url(#ah2)"/>
  <line x1="322" y1="192" x2="352" y2="192" stroke="var(--faint)" marker-end="url(#ah2)"/>

  <text x="443" y="22" font-size="11" font-weight="700" fill="var(--accent-2)">LAPISAN DALAM: BOOSTING</text>
  <rect x="356" y="32" width="174" height="40" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
  <text x="443" y="56" fill="var(--accent-2)" font-weight="600">GBDT 1 (banyak pohon)</text>
  <rect x="356" y="102" width="174" height="40" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
  <text x="443" y="126" fill="var(--accent-2)" font-weight="600">GBDT 2</text>
  <rect x="356" y="172" width="174" height="40" rx="8" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
  <text x="443" y="196" fill="var(--accent-2)" font-weight="600">GBDT B</text>

  <line x1="534" y1="52" x2="566" y2="100" stroke="var(--faint)" marker-end="url(#ah2)"/>
  <line x1="534" y1="122" x2="566" y2="122" stroke="var(--faint)" marker-end="url(#ah2)"/>
  <line x1="534" y1="192" x2="566" y2="144" stroke="var(--faint)" marker-end="url(#ah2)"/>

  <rect x="572" y="98" width="134" height="48" rx="9" fill="var(--violet-soft)" stroke="var(--violet)"/>
  <text x="639" y="118" fill="var(--violet)" font-weight="700">Majority voting</text>
  <text x="639" y="134" font-size="10.5" fill="var(--muted)">tiap model 1 suara</text>
  <line x1="710" y1="122" x2="738" y2="122" stroke="var(--faint)" marker-end="url(#ah2)"/>
  <rect x="744" y="98" width="110" height="48" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="799" y="118" font-weight="700" fill="var(--ink)">Normal</text>
  <text x="799" y="134" font-weight="700" fill="var(--ink)">atau Anomaly</text>
</g>
</svg>
</div>

<p>Karena GBDT sendiri sudah merupakan ensemble pohon, arsitektur ini disebut <strong>dual ensemble</strong>: bagging di lapisan luar, boosting di lapisan dalam. Keempat jenis GBDT (GBM, LightGBM, CatBoost, XGBoost) diuji sebagai <strong>skema bagging terpisah</strong> — bukan dicampur sekaligus dalam satu skema.</p>

<h4>Bagging vs boosting — bedakan dengan tegas</h4>
<div class="tw"><table>
<thead><tr><th></th><th>Bagging</th><th>Boosting</th></tr></thead>
<tbody>
<tr><td>Cara melatih</td><td>Model dilatih <strong>independen</strong> pada bootstrap berbeda</td><td>Pohon disusun <strong>berurutan</strong>, tiap pohon memperbaiki gradien loss model saat ini</td></tr>
<tr><td>Cara menggabung</td><td><strong>Majority voting</strong></td><td><strong>Penjumlahan kontribusi pohon</strong>, bukan voting</td></tr>
<tr><td>Efek utama</td><td>Menstabilkan keputusan (pola kesalahan berbeda saling meniadakan)</td><td>Mengurangi bias secara bertahap</td></tr>
</tbody></table></div>

<div class="callout"><div class="ct">Contoh bagging secara konkret</div>
<p>Data latih A B C D E. Ambil lima item acak <strong>dengan pengembalian</strong>: A bisa muncul dua kali, B bisa tidak terambil. Ulangi untuk membentuk sampel lain, lalu latih satu GBDT per sampel. Saat data uji masuk: jika 2 model memprediksi <em>attack</em> dan 1 model <em>normal</em>, hasil akhirnya <strong>attack</strong>.</p></div>

<h3>3. Empat varian gradient boosting</h3>
<div class="tw"><table>
<thead><tr><th>Algoritma</th><th>Fokus</th><th>Mekanisme kunci</th></tr></thead>
<tbody>
<tr><td><strong>GBM</strong></td><td>Gradient boosting klasik</td><td>Tiap iterasi menghitung arah koreksi loss dan melatih pohon baru. Kontribusi pohon dikendalikan <em>shrinkage</em> / learning rate; nilai kecil = pembaruan lebih pelan. Parameter yang di-tuning: interaction depth, n.trees, shrinkage.</td></tr>
<tr><td><strong>LightGBM</strong></td><td>Efisiensi pelatihan</td><td><em>Histogram</em>: fitur kontinu didiskretkan ke bin agar pencarian split lebih efisien. <em>Leaf-wise</em>: memilih daun dengan gain terbesar — pohon bisa lebih dalam, kedalaman perlu dikendalikan. <em>GOSS</em>: mempertahankan instance bergradien besar, mengambil sebagian instance bergradien kecil.</td></tr>
<tr><td><strong>CatBoost</strong></td><td>Fitur kategorikal &amp; prediction shift</td><td><em>Ordered target statistics</em>: kategori dikodekan memakai target observasi sebelumnya dalam urutan, menghindari kebocoran target. <em>Ordered boosting</em> mengurangi prediction shift. Memakai <em>symmetric decision trees</em> (split sama pada setiap kedalaman).</td></tr>
<tr><td><strong>XGBoost</strong></td><td>Regularisasi</td><td>Objektif menggabungkan loss dengan regularisasi pengendali kompleksitas pohon; memakai gradien orde pertama dan kedua (Hessian). Juga sparsity-aware dan multithreading. Tuning: nrounds, colsample_bytree, subsample, eta, max_depth.</td></tr>
</tbody></table></div>

<div class="callout trap"><div class="ct">Koreksi yang ditekankan presenter</div>
<p>Jangan mengatakan semua eksperimen memakai <em>ordered boosting</em>. Pada Table 3, boosting type untuk HIKARI adalah <strong>Ordered</strong>, sedangkan NSL-KDD dan UNSW memakai <strong>Plain</strong>.</p></div>

<h3>4. Data eksperimen</h3>
<div class="tw"><table>
<thead><tr><th>Dataset / subset</th><th class="num">Total latih</th><th class="num">Normal</th><th class="num">Attack</th><th class="num">Fitur</th></tr></thead>
<tbody>
<tr><td>HIKARI-2021</td><td class="num">555.278</td><td class="num">517.582</td><td class="num">37.696</td><td class="num">83</td></tr>
<tr><td>NSL-KDD (KDDTrain+)</td><td class="num">125.973</td><td class="num">58.630</td><td class="num">67.343</td><td class="num">41</td></tr>
<tr><td>NSL-KDD (20%)</td><td class="num">25.192</td><td class="num">13.449</td><td class="num">11.743</td><td class="num">41</td></tr>
<tr><td>UNSW-NB15 (Train)</td><td class="num">82.332</td><td class="num">37.000</td><td class="num">45.332</td><td class="num">44</td></tr>
</tbody></table></div>
<p>Tiga dataset publik, empat konfigurasi (NSL-KDD punya dua subset). <strong>HIKARI-2021 paling timpang</strong>: rasio minoritas/mayoritas = <strong>0,0728</strong>. Ketimpangan ini penting: model yang menebak “normal” terus-menerus bisa terlihat akurat padahal gagal mendeteksi serangan.</p>

<h3>5. Evaluasi — jangan hanya accuracy</h3>
<div class="grid c3">
  <div class="mini"><h6>Accuracy</h6><p>Proporsi seluruh prediksi benar. Menyesatkan pada data sangat timpang.</p></div>
  <div class="mini"><h6>Precision</h6><p>Dari semua prediksi positif, berapa yang benar.</p></div>
  <div class="mini"><h6>Recall</h6><p>Dari semua positif sebenarnya, berapa yang berhasil ditemukan.</p></div>
  <div class="mini"><h6>F1</h6><p>Rata-rata harmonik precision dan recall.</p></div>
  <div class="mini"><h6>MCC</h6><p>Memakai keempat nilai confusion matrix (TP, TN, FP, FN) — gambaran paling lengkap untuk data timpang.</p></div>
  <div class="mini"><h6>Tuning</h6><p><em>Random search</em> per GBDT pada tiap dataset, memakai mlr3 di R; ukuran bagging diuji 10, 20, 30, 50, 100.</p></div>
</div>

<h3>6. Hasil</h3>
<p>Pada NSL-KDD, garis GBM naik tajam dari model individual ke bagging lalu relatif stabil. Tetapi <strong>tidak semua panel menunjukkan kenaikan</strong>: pada UNSW-NB15 dan NSL-KDD 20%, beberapa skor GBM individual justru lebih tinggi, dan CatBoost unggul pada beberapa kondisi.</p>

<div class="tw"><table>
<thead><tr><th>Test set</th><th class="num">Accuracy</th><th class="num">FPR</th><th class="num">Precision</th><th class="num">Recall</th><th class="num">F1</th></tr></thead>
<tbody>
<tr><td>KDDTest+</td><td class="num">91,57%</td><td class="num">1,30%</td><td class="num">98,67%</td><td class="num">86,18%</td><td class="num">0,915</td></tr>
<tr><td>KDDTest-21</td><td class="num">82,35%</td><td class="num">6,09%</td><td class="num">97,83%</td><td class="num">79,79%</td><td class="num">0,867</td></tr>
<tr><td>UNSW-NB15_Test</td><td class="num">94,66%</td><td class="num">4,38%</td><td class="num">92,21%</td><td class="num">92,94%</td><td class="num">0,926</td></tr>
</tbody></table></div>
<p style="font-size:13px;color:var(--faint)">Baris Bagging-GBM dari Table 6–8 paper.</p>

<h4>Peringkat statistik: Friedman + Nemenyi</h4>
<p><strong>Friedman</strong> memberi peringkat model pada tiap dataset untuk tiap metrik, lalu merata-ratakannya — peringkat kecil lebih baik. <strong>Nemenyi</strong> memakai <em>critical difference</em> untuk menilai apakah perbedaan rank signifikan (α 0,05 dan 0,01).</p>
<ul>
  <li><strong>Model tunggal terbaik</strong> (Table 4): CatBoost untuk accuracy, precision, MCC, F1; GBM untuk recall.</li>
  <li><strong>Skema ensemble terbaik</strong> (Table 5): <strong>Bag-GBM-50</strong> untuk accuracy, MCC, F1; seri dengan Bag-GBM-100 pada recall. Precision terbaik: Bag-XGB-10.</li>
</ul>

<div class="callout trap"><div class="ct">Kejujuran membaca hasil</div>
<ul style="margin-bottom:0">
  <li>Pada KDDTest+, FPR 1,3% lebih rendah daripada semua pembanding yang melaporkan FPR, <strong>tetapi</strong> stacking Tama dkk. mencapai accuracy 92,17% (lebih tinggi dari 91,57%).</li>
  <li>Pada UNSW-NB15, accuracy 94,66% unggul, <strong>namun</strong> FPR 4,38% bukan yang terendah — Zhang dkk. 2,27%, Nazir &amp; Khan 3,7%.</li>
  <li>Paper tidak memberi perbandingan literatur setara pada HIKARI di Table 6–8.</li>
  <li>Rank terbaik saja tidak membuktikan semua pasangan berbeda signifikan.</li>
  <li>Definisi “positif” di teks paper adalah <em>attack</em>, tetapi Fig. 2 menampilkan <em>normal</em> sebagai positif — jangan menyebut angka recall sebagai detection rate attack tanpa klarifikasi.</li>
</ul>
<p style="margin-bottom:0">Kesimpulannya: model ini <strong>sangat kompetitif</strong>, bukan terbaik pada semua metrik dan semua dataset.</p></div>

<h4>Kesimpulan dan keterbatasan</h4>
<p>Bagging dengan <strong>50 GBM</strong> unggul secara agregat pada skema yang diuji. Intuisinya: model-model yang dilatih pada bootstrap berbeda menghasilkan pola kesalahan berbeda, sehingga voting menstabilkan keputusan. Keterbatasan: hanya beberapa dataset intrusi; penulis menyarankan pengujian pada lebih banyak skenario dan perbandingan dengan model deep learning untuk data tabular.</p>
<div class="callout remember"><div class="ct">Takeaway</div><p><strong>Model kuat pun dapat dijadikan base learner sebuah ensemble.</strong></p></div>
`,
  check: [
    { q: 'Mengapa Dual-IDS disebut "dual ensemble"?',
      o: ['Karena memakai dua dataset', 'Karena bagging di lapisan luar dan GBDT (yang sendirinya ensemble pohon) di lapisan dalam',
          'Karena menggabungkan dua jenis IDS', 'Karena memakai dua metrik evaluasi'], a: 1,
      e: 'GBDT sudah merupakan ensemble pohon. Membungkusnya lagi dengan bagging menghasilkan dua lapis ensemble: bagging di luar, boosting di dalam.' },
    { q: 'Pada dataset HIKARI-2021 yang rasio imbalance-nya 0,0728, metrik mana yang paling layak dipercaya?',
      o: ['Accuracy', 'Precision saja', 'MCC', 'Jumlah fitur'], a: 2,
      e: 'MCC memakai keempat nilai confusion matrix sehingga tidak mudah tertipu oleh data timpang. Accuracy bisa terlihat tinggi walau model gagal mendeteksi serangan.' },
    { q: 'Skema ensemble mana yang paling unggul secara agregat menurut peringkat Friedman?',
      o: ['Bag-XGB-10', 'Bag-CatBoost-100', 'Bag-GBM-50', 'LightGBM individual'], a: 2,
      e: 'Bag-GBM-50 terbaik untuk accuracy, MCC, dan F1, serta seri dengan Bag-GBM-100 pada recall. Bag-XGB-10 hanya unggul pada precision.' }
  ]
});
