/* ============================================================
   Modul 5–7 : Adversarial ML, Regresi, SVM
   ============================================================ */
window.PKA = window.PKA || { modules: [], quiz: [], cards: [] };

PKA.modules.push({
  id: 'adversarial-ml',
  num: 5,
  group: 'Keamanan Model',
  title: 'Adversarial Machine Learning',
  short: 'Taksonomi serangan, enam serangan klasik, dan empat keluarga pertahanan.',
  kicker: 'Keamanan · Vakanski, CS 502',
  lede: 'AML berada di persimpangan machine learning dan keamanan komputer. Model yang akurat belum tentu aman: perubahan piksel yang tak terlihat mata manusia bisa menjatuhkan akurasi GoogLeNet pada MNIST dari 98% menjadi 18%, bahkan 1%.',
  html: `
<h3>1. Mengapa adversarial ML</h3>
<p>Algoritma ML di aplikasi nyata umumnya dikejar akurasinya; <strong>sedikit sekali teknik dan keputusan desain yang menjaga model tetap aman dan tangguh</strong>. AML adalah ML dalam setting adversarial — ada pihak yang sengaja berusaha menggagalkannya, dan tujuan utamanya adalah tidak terdeteksi.</p>

<div class="grid c4">
  <div class="stat card flat"><span class="n">98% → 18%</span><span class="l">Akurasi GoogLeNet di MNIST saat diserang <strong>ProjGrad</strong></span></div>
  <div class="stat card flat"><span class="n">98% → 1%</span><span class="l">Akurasi yang sama saat diserang <strong>DeepFool</strong></span></div>
  <div class="stat card flat"><span class="n">57,7% → 99,3%</span><span class="l">Panda (57,7%) menjadi gibbon dengan keyakinan 99,3% setelah ditambah derau kecil</span></div>
  <div class="stat card flat"><span class="n">100% / 85%</span><span class="l">Sukses serangan tambalan pada rambu Stop: uji lab / uji lapangan</span></div>
</div>

<h4>Contoh adversarial example yang terkenal</h4>
<ul>
  <li>Citra panda yang dimodifikasi sedikit diklasifikasikan sebagai <strong>gibbon</strong>, padahal bagi mata manusia tidak berbeda.</li>
  <li>Rambu <strong>Stop</strong> dengan tambalan adversarial dikenali mobil otonom sebagai rambu <em>Speed Limit 45</em> (Eykholt dkk., 2017) — 100% berhasil di lab, 85% di lapangan.</li>
  <li>Kura-kura hasil cetak 3D diklasifikasikan DNN sebagai <strong>senapan</strong>.</li>
  <li>Orang yang memakai <em>adversarial patch</em> tidak terdeteksi oleh detektor orang YOLOv2.</li>
  <li>Penyalahgunaan: GAN untuk <em>deep fake</em> — implikasinya menyentuh pemilu, trolling otomatis, dan bukti di pengadilan.</li>
</ul>

<h3>2. Taksonomi serangan — kerangka wajib hafal</h3>
<div class="svgwrap">
<svg viewBox="0 0 860 300" role="img" aria-label="Taksonomi serangan adversarial">
<g font-family="system-ui" text-anchor="middle">
  <rect x="330" y="8" width="200" height="40" rx="9" fill="var(--violet-soft)" stroke="var(--violet)"/>
  <text x="430" y="33" font-size="14" font-weight="700" fill="var(--violet)">Serangan AML</text>
  <line x1="430" y1="48" x2="430" y2="64" stroke="var(--faint)"/>
  <line x1="200" y1="64" x2="660" y2="64" stroke="var(--faint)"/>
  <line x1="200" y1="64" x2="200" y2="80" stroke="var(--faint)"/>
  <line x1="660" y1="64" x2="660" y2="80" stroke="var(--faint)"/>

  <rect x="78" y="80" width="244" height="58" rx="9" fill="var(--warn-soft)" stroke="var(--warn)"/>
  <text x="200" y="102" font-size="13.5" font-weight="700" fill="var(--warn)">Data poisoning (causative)</text>
  <text x="200" y="121" font-size="11.5" fill="var(--muted)">menyerang fase TRAINING</text>

  <rect x="538" y="80" width="244" height="58" rx="9" fill="var(--accent-soft)" stroke="var(--accent)"/>
  <text x="660" y="102" font-size="13.5" font-weight="700" fill="var(--accent)">Evasion (exploratory)</text>
  <text x="660" y="121" font-size="11.5" fill="var(--muted)">menyerang fase TESTING · paling umum</text>

  <line x1="660" y1="138" x2="660" y2="152" stroke="var(--faint)"/>
  <line x1="570" y1="152" x2="750" y2="152" stroke="var(--faint)"/>
  <line x1="570" y1="152" x2="570" y2="166" stroke="var(--faint)"/>
  <line x1="750" y1="152" x2="750" y2="166" stroke="var(--faint)"/>
  <rect x="498" y="166" width="144" height="50" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="570" y="186" font-size="12.5" font-weight="700" fill="var(--ink)">White-box</text>
  <text x="570" y="203" font-size="11" fill="var(--muted)">tahu parameter &amp; gradien</text>
  <rect x="678" y="166" width="144" height="50" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="750" y="186" font-size="12.5" font-weight="700" fill="var(--ink)">Black-box</text>
  <text x="750" y="203" font-size="11" fill="var(--muted)">hanya bisa query model</text>

  <line x1="200" y1="138" x2="200" y2="166" stroke="var(--faint)"/>
  <rect x="78" y="166" width="244" height="50" rx="8" fill="var(--surface-2)" stroke="var(--line-strong)"/>
  <text x="200" y="186" font-size="12" fill="var(--ink)">sisip data jahat · ubah instance</text>
  <text x="200" y="203" font-size="12" fill="var(--ink)">· ganti label data latih</text>

  <rect x="200" y="244" width="460" height="46" rx="9" fill="var(--accent-2-soft)" stroke="var(--accent-2)"/>
  <text x="430" y="263" font-size="12.5" font-weight="700" fill="var(--accent-2)">Keduanya bisa non-targeted atau targeted</text>
  <text x="430" y="280" font-size="11.5" fill="var(--muted)">non-targeted: asal salah · targeted: harus salah ke kelas tertentu (lebih sulit)</text>
</g>
</svg>
</div>

<div class="grid c2">
  <div class="mini"><h6>Non-targeted attack</h6><p>Tujuannya menyesatkan classifier ke <em>label apa pun</em> selain label sebenarnya. Mayoritas riset memakai tujuan ini. Contoh: perturbasi citra tank militer agar diprediksi sebagai kelas apa pun selain tank.</p></div>
  <div class="mini"><h6>Targeted attack</h6><p>Tujuannya menyesatkan classifier ke <em>label target tertentu</em>. Lebih sulit. Contoh: kura-kura harus diprediksi sebagai senapan; rambu Stop harus diprediksi sebagai Speed Limit.</p></div>
</div>

<h3>3. Serangan pada data: data poisoning lebih dekat</h3>
<p>Kalau evasion menyerang model yang sudah jadi, <strong>poisoning menyerang bahan bakunya</strong>. Slide menyebut tiga caranya: menyisipkan masukan jahat ke dalam data latih, mengubah instance yang sudah ada, dan mengganti label data latih. Tujuannya memengaruhi atau merusak model maupun algoritma pembelajarannya sendiri.</p>

<div class="tw"><table>
<thead><tr><th>Bentuk</th><th>Yang dilakukan penyerang</th><th>Akibat khas</th></tr></thead>
<tbody>
<tr><td><strong>Penyisipan data jahat</strong></td><td>Menambahkan contoh baru yang menggeser batas keputusan</td><td>Akurasi keseluruhan turun</td></tr>
<tr><td><strong>Modifikasi instance</strong></td><td>Mengubah nilai fitur pada data latih yang sudah ada</td><td>Model belajar relasi yang salah</td></tr>
<tr><td><strong>Label flipping</strong></td><td>Mengganti label contoh latih</td><td>Kelas tertentu jadi sulit dikenali</td></tr>
</tbody></table></div>

<div class="callout"><div class="ct">Mengapa ini relevan di luar citra</div>
<p>Permainan spam filtering di bawah adalah contoh klasiknya: data yang masuk ke sistem dikendalikan sebagian oleh pihak yang ingin lolos. Hal yang sama berlaku untuk sistem yang belajar dari data pengguna — ulasan, log jaringan, atau laporan yang dikirim publik. Pada IDS (modul 11), data latih berasal dari lalu lintas jaringan yang justru bisa dipengaruhi penyerang.</p>
<p style="margin-bottom:0"><strong>Pertahanan yang masuk akal</strong> karena itu bergeser ke hulu: kurasi dan validasi sumber data, deteksi outlier pada data latih, serta pemantauan pergeseran distribusi — yang terakhir persis yang dikerjakan One-Class SVM di modul 7.</p></div>

<h3>4. Rumusan matematis evasion attack</h3>
<div class="formula">Diberikan citra x yang diberi label C(x) = q.
Buat x_adv = x + δ sedemikian hingga jarak D(x, x_adv) = D(x, x+δ) <strong>minimal</strong>,
dan C(x_adv) = C(x + δ) = t ≠ q, dengan setiap elemen x+δ berada di [0,1] agar tetap citra yang valid.</div>
<figure class="fig"><div class="svgwrap"><svg viewBox="0 0 760 200" role="img" aria-label="Ilustrasi adversarial example"><g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif"><rect x="29" y="29" width="114" height="114" fill="var(--surface)" stroke="var(--line-strong)"/><rect x="44" y="44" width="14" height="14" fill="var(--ink)"/><rect x="58" y="44" width="14" height="14" fill="var(--ink)"/><rect x="72" y="44" width="14" height="14" fill="var(--ink)"/><rect x="86" y="44" width="14" height="14" fill="var(--ink)"/><rect x="100" y="44" width="14" height="14" fill="var(--ink)"/><rect x="114" y="44" width="14" height="14" fill="var(--ink)"/><rect x="114" y="58" width="14" height="14" fill="var(--ink)"/><rect x="100" y="72" width="14" height="14" fill="var(--ink)"/><rect x="86" y="86" width="14" height="14" fill="var(--ink)"/><rect x="72" y="100" width="14" height="14" fill="var(--ink)"/><rect x="72" y="114" width="14" height="14" fill="var(--ink)"/><text x="86" y="166" font-size="12.5" fill="var(--ink)" text-anchor="middle" font-weight="700">x  (citra asli)</text><text x="86" y="184" font-size="12" fill="var(--ok)" text-anchor="middle">prediksi: 7 ✓</text><text x="170" y="94" font-size="26" fill="var(--muted)" text-anchor="middle">+</text><rect x="199" y="29" width="114" height="114" fill="var(--surface)" stroke="var(--line-strong)"/><rect x="200" y="30" width="14" height="14" fill="var(--accent)" fill-opacity="0.73"/><rect x="214" y="30" width="14" height="14" fill="var(--accent)" fill-opacity="0.59"/><rect x="228" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.67"/><rect x="242" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.46"/><rect x="256" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.71"/><rect x="270" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.32"/><rect x="284" y="30" width="14" height="14" fill="var(--accent)" fill-opacity="0.49"/><rect x="298" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.34"/><rect x="200" y="44" width="14" height="14" fill="var(--accent)" fill-opacity="0.33"/><rect x="214" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.73"/><rect x="228" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.56"/><rect x="242" y="44" width="14" height="14" fill="var(--accent)" fill-opacity="0.32"/><rect x="256" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.32"/><rect x="270" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.43"/><rect x="284" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.54"/><rect x="298" y="44" width="14" height="14" fill="var(--accent)" fill-opacity="0.55"/><rect x="200" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.35"/><rect x="214" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.47"/><rect x="228" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.55"/><rect x="242" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.52"/><rect x="256" y="58" width="14" height="14" fill="var(--accent)" fill-opacity="0.65"/><rect x="270" y="58" width="14" height="14" fill="var(--accent)" fill-opacity="0.56"/><rect x="284" y="58" width="14" height="14" fill="var(--accent)" fill-opacity="0.46"/><rect x="298" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.66"/><rect x="200" y="72" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.34"/><rect x="214" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.54"/><rect x="228" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.63"/><rect x="242" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.57"/><rect x="256" y="72" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.35"/><rect x="270" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.37"/><rect x="284" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.37"/><rect x="298" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.49"/><rect x="200" y="86" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.64"/><rect x="214" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.45"/><rect x="228" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.57"/><rect x="242" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.33"/><rect x="256" y="86" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.73"/><rect x="270" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.61"/><rect x="284" y="86" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.33"/><rect x="298" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.59"/><rect x="200" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.43"/><rect x="214" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.70"/><rect x="228" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.31"/><rect x="242" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.46"/><rect x="256" y="100" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.52"/><rect x="270" y="100" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.65"/><rect x="284" y="100" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.63"/><rect x="298" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.48"/><rect x="200" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.34"/><rect x="214" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.48"/><rect x="228" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.70"/><rect x="242" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.69"/><rect x="256" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.62"/><rect x="270" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.61"/><rect x="284" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.73"/><rect x="298" y="114" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.34"/><rect x="200" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.40"/><rect x="214" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.31"/><rect x="228" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.42"/><rect x="242" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.37"/><rect x="256" y="128" width="14" height="14" fill="var(--accent)" fill-opacity="0.57"/><rect x="270" y="128" width="14" height="14" fill="var(--accent)" fill-opacity="0.73"/><rect x="284" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.51"/><rect x="298" y="128" width="14" height="14" fill="var(--accent)" fill-opacity="0.48"/><text x="256" y="166" font-size="12.5" fill="var(--ink)" text-anchor="middle" font-weight="700">δ  (perturbasi)</text><text x="256" y="184" font-size="12" fill="var(--muted)" text-anchor="middle">kecil: ‖δ‖∞ ≤ ε</text><text x="340" y="94" font-size="26" fill="var(--muted)" text-anchor="middle">=</text><rect x="369" y="29" width="114" height="114" fill="var(--surface)" stroke="var(--line-strong)"/><rect x="370" y="30" width="14" height="14" fill="var(--accent)" fill-opacity="0.15"/><rect x="384" y="30" width="14" height="14" fill="var(--accent)" fill-opacity="0.13"/><rect x="398" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.14"/><rect x="412" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.10"/><rect x="426" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.15"/><rect x="440" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="454" y="30" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><rect x="468" y="30" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="370" y="44" width="14" height="14" fill="var(--accent)" fill-opacity="0.07"/><rect x="384" y="44" width="14" height="14" fill="var(--ink)"/><rect x="384" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.15"/><rect x="398" y="44" width="14" height="14" fill="var(--ink)"/><rect x="398" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.12"/><rect x="412" y="44" width="14" height="14" fill="var(--ink)"/><rect x="412" y="44" width="14" height="14" fill="var(--accent)" fill-opacity="0.07"/><rect x="426" y="44" width="14" height="14" fill="var(--ink)"/><rect x="426" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="440" y="44" width="14" height="14" fill="var(--ink)"/><rect x="440" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.09"/><rect x="454" y="44" width="14" height="14" fill="var(--ink)"/><rect x="454" y="44" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.12"/><rect x="468" y="44" width="14" height="14" fill="var(--accent)" fill-opacity="0.12"/><rect x="370" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="384" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.10"/><rect x="398" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.12"/><rect x="412" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.11"/><rect x="426" y="58" width="14" height="14" fill="var(--accent)" fill-opacity="0.14"/><rect x="440" y="58" width="14" height="14" fill="var(--accent)" fill-opacity="0.12"/><rect x="454" y="58" width="14" height="14" fill="var(--ink)"/><rect x="454" y="58" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><rect x="468" y="58" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.14"/><rect x="370" y="72" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="384" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.11"/><rect x="398" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.13"/><rect x="412" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.12"/><rect x="426" y="72" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.08"/><rect x="440" y="72" width="14" height="14" fill="var(--ink)"/><rect x="440" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.08"/><rect x="454" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.08"/><rect x="468" y="72" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><rect x="370" y="86" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.14"/><rect x="384" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><rect x="398" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.12"/><rect x="412" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.07"/><rect x="426" y="86" width="14" height="14" fill="var(--ink)"/><rect x="426" y="86" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.15"/><rect x="440" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.13"/><rect x="454" y="86" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="468" y="86" width="14" height="14" fill="var(--accent)" fill-opacity="0.13"/><rect x="370" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.09"/><rect x="384" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.15"/><rect x="398" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.07"/><rect x="412" y="100" width="14" height="14" fill="var(--ink)"/><rect x="412" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><rect x="426" y="100" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.11"/><rect x="440" y="100" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.14"/><rect x="454" y="100" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.13"/><rect x="468" y="100" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><rect x="370" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.07"/><rect x="384" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><rect x="398" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.15"/><rect x="412" y="114" width="14" height="14" fill="var(--ink)"/><rect x="412" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.15"/><rect x="426" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.13"/><rect x="440" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.13"/><rect x="454" y="114" width="14" height="14" fill="var(--accent)" fill-opacity="0.16"/><rect x="468" y="114" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="370" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.09"/><rect x="384" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.07"/><rect x="398" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.09"/><rect x="412" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.08"/><rect x="426" y="128" width="14" height="14" fill="var(--accent)" fill-opacity="0.12"/><rect x="440" y="128" width="14" height="14" fill="var(--accent)" fill-opacity="0.16"/><rect x="454" y="128" width="14" height="14" fill="var(--accent-2)" fill-opacity="0.11"/><rect x="468" y="128" width="14" height="14" fill="var(--accent)" fill-opacity="0.10"/><text x="426" y="166" font-size="12.5" fill="var(--ink)" text-anchor="middle" font-weight="700">x_adv = x + δ</text><text x="426" y="184" font-size="12" fill="var(--warn)" text-anchor="middle">prediksi: 1 ✗</text><text x="520" y="52" font-size="12.5" fill="var(--muted)" text-anchor="start">Bagi manusia:</text><text x="520" y="71" font-size="12.5" fill="var(--ink)" text-anchor="start" font-weight="700">masih angka 7.</text><text x="520" y="100" font-size="12.5" fill="var(--muted)" text-anchor="start">Bagi model:</text><text x="520" y="119" font-size="12.5" fill="var(--warn)" text-anchor="start" font-weight="700">kelasnya berubah.</text><text x="520" y="148" font-size="12.5" fill="var(--muted)" text-anchor="start">Itulah evasion attack —</text><text x="520" y="167" font-size="12.5" fill="var(--muted)" text-anchor="start">δ dicari sekecil mungkin</text><text x="520" y="186" font-size="12.5" fill="var(--muted)" text-anchor="start">agar C(x + δ) ≠ C(x).</text></g></svg></div><figcaption>Ilustrasi skematis: perturbasi δ yang hampir tak terlihat ditambahkan ke citra, tetapi cukup untuk mengubah keputusan model. Metrik jarak di bawah ini mengukur seberapa besar δ boleh dibuat.</figcaption></figure>
<h4>Empat metrik jarak</h4>
<div class="tw"><table>
<thead><tr><th>Norma</th><th>Arti</th><th>Interpretasi pada citra</th></tr></thead>
<tbody>
<tr><td><strong>ℓ₀</strong></td><td>Jumlah elemen yang berbeda antara x dan x_adv</td><td>Berapa banyak piksel yang diubah</td></tr>
<tr><td><strong>ℓ₁</strong></td><td>City-block / Manhattan distance</td><td>Total besar perubahan</td></tr>
<tr><td><strong>ℓ₂</strong></td><td>Euclidean distance / mean-squared error</td><td>Besar perubahan secara geometris</td></tr>
<tr><td><strong>ℓ∞</strong></td><td>Perubahan maksimum pada salah satu piksel</td><td>Seberapa “kentara” satu piksel berubah</td></tr>
</tbody></table></div>

<h3>5. Enam serangan klasik</h3>

<div class="tw"><table>
<thead><tr><th>Serangan</th><th>Sifat</th><th>Inti</th></tr></thead>
<tbody>
<tr><td><strong>Noise attack</strong></td><td>Non-targeted, black-box</td><td>Bentuk paling sederhana: derau acak tanpa informasi apa pun, di Python dibuat dengan <code>randn()</code> (distribusi normal, mean 0, std 1). Contoh: gorilla → fountain.</td></tr>
<tr><td><strong>Semantic attack</strong></td><td>Hosseini (2017)</td><td>Memakai <em>negative image</em>: semua intensitas piksel dibalik tandanya. Contoh: gorilla → weimaraner.</td></tr>
<tr><td><strong>FGSM</strong></td><td>White-box, non-targeted, satu langkah</td><td>Goodfellow (2015). Derau dihitung sebagai gradien fungsi loss terhadap citra untuk label benar — menaikkan loss kelas benar.</td></tr>
<tr><td><strong>BIM</strong></td><td>Iteratif</td><td>Kurakin (2017). Varian FGSM yang menambahkan derau berulang kali dalam t iterasi dengan langkah α.</td></tr>
<tr><td><strong>PGD</strong></td><td>“Serangan first-order terkuat”</td><td>Madry (2017). Perluasan BIM: setiap langkah diproyeksikan kembali ke ε-ball di sekitar x dengan fungsi proyeksi Π, dan inisialisasi x acak seragam di [−ε, ε].</td></tr>
<tr><td><strong>DeepFool</strong></td><td>Untargeted, white-box</td><td>Moosavi-Dezfooli (2015). Mencari perturbasi <strong>sekecil mungkin</strong> yang masih menyebabkan salah klasifikasi.</td></tr>
<tr><td><strong>CW attack</strong></td><td>Carlini–Wagner</td><td>Serangan klasik berbasis optimasi.</td></tr>
</tbody></table></div>

<h4>Tiga rumus yang saling bertingkat</h4>
<div class="formula">FGSM : x_adv = x + ε · sign( ∇ₓ ℒ( h(x, w), y ) )
BIM  : x_adv⁽ᵗ⁾ = x⁽ᵗ⁻¹⁾ + α · sign( ∇ₓ ℒ( h(x⁽ᵗ⁻¹⁾), y ) )
PGD  : x_adv⁽ᵗ⁾ = Π_ε [ x⁽ᵗ⁻¹⁾ + α · sign( ∇ₓ ℒ( h(x⁽ᵗ⁻¹⁾), y ) ) ]
PGD targeted : x_adv⁽ᵗ⁾ = Π_ε [ x⁽ᵗ⁻¹⁾ − α · sign( ∇ₓ ℒ( h(x⁽ᵗ⁻¹⁾), t ) ) ]
<span class="note">Perhatikan tandanya: non-targeted <strong>menaikkan</strong> loss terhadap label benar (+), targeted <strong>menurunkan</strong> loss terhadap label target (−). ε = besar derau, α = besar langkah per iterasi, Π = proyeksi ke ε-ball.</span></div>

<p>Coba sendiri FGSM pada classifier linear sungguhan di bawah ini. Gradiennya dihitung betulan, bukan animasi:</p>

<div data-widget="fgsmDemo"></div>

<h4>DeepFool secara geometris</h4>
<p>Untuk classifier linear dua kelas, garis pemisah disebut <strong>hyperplane</strong>. DeepFool memproyeksikan x ke hyperplane lalu mendorongnya sedikit melewatinya, sehingga salah diklasifikasikan dengan perturbasi minimal. Pada kasus multikelas, DeepFool mencari <strong>hyperplane terdekat</strong> dari x₀ — yaitu kelas paling mirip. Untuk classifier nonlinear seperti neural network, prosesnya iteratif: di setiap iterasi fungsi classifier dilinearkan di sekitar citra saat ini, perturbasi minimal dihitung, dan algoritma berhenti ketika kelasnya berubah.</p>

<div class="callout trap"><div class="ct">Bedakan DeepFool dan FGSM</div><p>Keduanya bisa mengubah “whale” menjadi “turtle”, tetapi <strong>DeepFool menghasilkan perturbasi yang lebih kecil</strong> karena memang dioptimalkan untuk itu; FGSM hanya satu langkah seukuran ε.</p></div>

<h3>6. Serangan black-box: transferability</h3>
<div class="grid c2">
  <div class="mini"><h6>Cross-model transferability</h6><p>Adversarial example yang sama sering salah diklasifikasikan oleh berbagai classifier dengan arsitektur berbeda.</p></div>
  <div class="mini"><h6>Cross-training set transferability</h6><p>Adversarial example yang sama sering salah diklasifikasikan oleh model yang dilatih pada subset data latih yang berbeda.</p></div>
</div>
<p>Karena itu penyerang dapat <em>reverse-engineer</em> classifier dengan tiga langkah: <strong>(1)</strong> melatih model pengganti (substitute) miliknya sendiri secara white-box, <strong>(2)</strong> membangkitkan sampel adversarial, <strong>(3)</strong> menerapkannya ke model target.</p>

<h4>Permainan spam filtering — ilustrasi adversarial game</h4>
<div class="tw"><table>
<thead><tr><th>Babak</th><th>Isi email</th><th>Bobot</th><th>Skor</th><th>Putusan</th></tr></thead>
<tbody>
<tr><td>1. Filter menang</td><td>“Cheap mortgage now!!!”</td><td>cheap 1,0 · mortgage 1,5</td><td class="num">2,5</td><td><span class="pill r">Spam</span> (ambang 1,0)</td></tr>
<tr><td>2. Spammer beradaptasi</td><td>+ “Eugene Oregon”</td><td>Eugene −1,0 · Oregon −1,0</td><td class="num">0,5</td><td><span class="pill g">Lolos</span></td></tr>
<tr><td>3. Filter beradaptasi</td><td>sama</td><td>cheap 1,5 · mortgage 2,0 · Eugene −0,5 · Oregon −0,5</td><td class="num">2,5</td><td><span class="pill r">Spam</span></td></tr>
</tbody></table></div>

<h3>7. Empat keluarga pertahanan</h3>
<div class="grid c2">
  <div class="card flat"><h5 style="margin-top:0">Adversarial training</h5>
  <p>Data latih diperkaya dengan adversarial example dari jenis serangan yang diketahui — untuk tiap input latih ditambahkan satu adversarial example.</p>
  <p><strong>Peringatan:</strong> jika model dilatih <em>hanya</em> pada adversarial example, akurasi pada contoh biasa turun drastis. Dua strategi yang mungkin: latih dari awal memakai contoh biasa + adversarial, atau latih pada contoh biasa lalu <em>fine-tune</em> dengan adversarial.</p></div>

  <div class="card flat"><h5 style="margin-top:0">Detecting adversarial examples</h5>
  <p>Membedakan contoh adversarial dari contoh bersih; bila terdeteksi adversarial, classifier menolak memprediksi.</p>
  <ul style="margin-bottom:0">
    <li>Kernel Density (KD) detector berbasis fitur ketidakpastian Bayesian — Feinman (2017)</li>
    <li>Local Intrinsic Dimensionality (LID) — Ma (2018)</li>
    <li>Adversary detection networks — Metzen (2017)</li>
  </ul></div>

  <div class="card flat"><h5 style="margin-top:0">Gradient masking</h5>
  <p>Sengaja menyembunyikan informasi gradien, karena mayoritas serangan bersandar padanya.</p>
  <ul style="margin-bottom:0">
    <li><strong>Distillation defense</strong> — mengubah skala hidden layer terakhir, Papernot (2016)</li>
    <li>Praproses input: diskretisasi nilai piksel, resize &amp; crop, smoothing — Buckman (2018), thermometer encoding</li>
    <li><strong>DefenseGAN</strong> — GAN mengubah citra terperturbasi kembali menjadi citra bersih, Samangouei (2017)</li>
  </ul></div>

  <div class="card flat"><h5 style="margin-top:0">Robust optimization</h5>
  <p>Mengevaluasi sekaligus memperbaiki ketangguhan model.</p>
  <ul style="margin-bottom:0">
    <li><strong>Regularization</strong> — menghukum nilai parameter atau gradien yang besar; Parseval networks, Cisse (2017)</li>
    <li><strong>Certified defenses</strong> — mencari batas bawah perturbasi minimal; model dijamin aman terhadap perturbasi yang lebih kecil dari batas itu. Raghunathan (2018)</li>
  </ul></div>
</div>

<p>Pertahanan lain yang disebut: <strong>random resizing and padding</strong> — melatih model dengan mengubah ukuran citra secara acak dan menambahkan padding acak di keempat sisi terbukti menaikkan ketangguhan (Xie, 2018).</p>

<div class="callout remember"><div class="ct">Kesimpulan</div>
<p>AML adalah permainan dua pemain: <strong>penyerang</strong> ingin adversarial example yang kuat, lolos dengan keyakinan tinggi, dan perturbasinya kecil; <strong>pembela</strong> ingin model yang tangguh — tidak punya adversarial example, atau penyerang sulit menemukannya. Yang penting: adversarial example bukan hanya ancaman, tetapi juga bisa dipakai untuk <strong>membuat model lebih akurat dan lebih tangguh</strong>.</p></div>

<div class="callout exam"><div class="ct">Coba sendiri</div>
<p>Cari <strong>satu paper AML yang memakai data non-citra</strong> — teks, audio, video, atau tipe lain — lalu ringkas ide utama, metodologi, dan temuannya. Sumber tambahan yang berguna: repositori <strong>CleverHans</strong> dari Google, daftar Robust ML Defenses, dan situs Nicholas Carlini.</p></div>
`,
  check: [
    { q: 'Serangan yang menyasar fase training dengan menyisipkan atau mengubah data latih disebut…',
      o: ['Evasion attack', 'Data poisoning (causative) attack', 'Exploratory attack', 'Transfer attack'], a: 1,
      e: 'Data poisoning = causative attack, menyerang fase training. Evasion = exploratory attack, menyerang fase testing dan merupakan serangan paling umum.' },
    { q: 'Apa perbedaan utama PGD dibanding BIM?',
      o: ['PGD hanya satu langkah, BIM iteratif',
          'PGD memproyeksikan hasil tiap langkah kembali ke ε-ball dan memakai inisialisasi acak',
          'PGD tidak membutuhkan gradien',
          'PGD hanya bekerja untuk serangan targeted'], a: 1,
      e: 'PGD = BIM + proyeksi Π ke ε-ball setiap langkah + inisialisasi acak seragam di [−ε, ε]. Karena itu disebut serangan first-order terkuat.' },
    { q: 'Mengapa model tidak boleh dilatih HANYA dengan adversarial example?',
      o: ['Karena pelatihannya terlalu lama',
          'Karena akurasi pada contoh biasa akan turun signifikan',
          'Karena gradiennya menjadi nol',
          'Karena adversarial example tidak punya label'], a: 1,
      e: 'Slide menyebut eksplisit: bila hanya dilatih pada adversarial example, kemampuan mengklasifikasikan contoh reguler berkurang drastis. Karena itu dipakai campuran atau fine-tuning.' }
  ]
});

PKA.modules.push({
  id: 'regresi',
  num: 6,
  group: 'Algoritma',
  title: 'Regresi Linear & Logistik',
  short: 'Membaca koefisien beta dan odds ratio pada penelitian klinis.',
  kicker: 'Algoritma klasik',
  lede: 'Regresi mengukur hubungan antara hasil (outcome) dan variabel prediktor. Jenis outcome menentukan modelnya: angka kontinu dibaca lewat koefisien beta, hasil ya/tidak dibaca lewat odds ratio.',
  html: `
<p class="pills">
  <span class="pill b">Making sense of regression models in clinical research: a guide to interpreting beta coefficients and odds ratios</span>
  <span class="pill">Achilonu, Echendu &amp; Chidumwa</span><span class="pill">Univ. of the Witwatersrand · SciELO South Africa</span>
</p>

<h3>1. Memilih model berdasarkan jenis outcome</h3>
<div class="grid c2">
  <div class="card flat"><h4 style="margin-top:0">Regresi linear</h4>
  <p>Untuk <strong>outcome kontinu</strong> — misalnya kadar kolesterol. Dibaca lewat <strong>koefisien beta (β)</strong>: angka yang menunjukkan seberapa besar outcome berubah.</p>
  <div class="formula" style="margin-bottom:0">Y = β₀ + β₁X + ε</div></div>
  <div class="card flat"><h4 style="margin-top:0">Regresi logistik</h4>
  <p>Untuk <strong>outcome biner</strong> ya/tidak — misalnya ada atau tidaknya penyakit jantung. Dibaca lewat <strong>odds ratio (OR)</strong>.</p>
  <div class="formula" style="margin-bottom:0">Odds = p / (1 − p)   ·   OR = exp(β)</div></div>
</div>
<figure class="fig"><div class="svgwrap"><svg viewBox="0 0 760 200" role="img" aria-label="Regresi linear dibanding regresi logistik"><g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif"><text x="190" y="20" font-size="12.5" fill="var(--accent)" text-anchor="middle" font-weight="750">Outcome kontinu → regresi linear</text><line x1="50" y1="170" x2="330" y2="170" stroke="var(--line-strong)"/><line x1="50" y1="40" x2="50" y2="170" stroke="var(--line-strong)"/><circle cx="65" cy="159" r="4.5" fill="var(--accent)"/><circle cx="84" cy="142" r="4.5" fill="var(--accent)"/><circle cx="103" cy="141" r="4.5" fill="var(--accent)"/><circle cx="122" cy="126" r="4.5" fill="var(--accent)"/><circle cx="141" cy="119" r="4.5" fill="var(--accent)"/><circle cx="160" cy="132" r="4.5" fill="var(--accent)"/><circle cx="179" cy="128" r="4.5" fill="var(--accent)"/><circle cx="198" cy="91" r="4.5" fill="var(--accent)"/><circle cx="217" cy="106" r="4.5" fill="var(--accent)"/><circle cx="236" cy="100" r="4.5" fill="var(--accent)"/><circle cx="255" cy="66" r="4.5" fill="var(--accent)"/><circle cx="274" cy="78" r="4.5" fill="var(--accent)"/><circle cx="293" cy="58" r="4.5" fill="var(--accent)"/><circle cx="312" cy="65" r="4.5" fill="var(--accent)"/><line x1="55" y1="155" x2="325" y2="61" stroke="var(--ink)" stroke-width="2"/><text x="190" y="188" font-size="11" fill="var(--muted)" text-anchor="middle">X (misalnya usia)</text><text x="40" y="105" font-size="11" fill="var(--muted)" text-anchor="end">Y</text><text x="324" y="52" font-size="12" fill="var(--ink)" text-anchor="end" font-weight="650">Y = β₀ + β₁X</text><text x="580" y="20" font-size="12.5" fill="var(--accent-2)" text-anchor="middle" font-weight="750">Outcome biner → regresi logistik</text><line x1="440" y1="170" x2="720" y2="170" stroke="var(--line-strong)"/><line x1="440" y1="40" x2="440" y2="170" stroke="var(--line-strong)"/><line x1="440" y1="40" x2="720" y2="40" stroke="var(--line)" stroke-dasharray="3 3"/><circle cx="450" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="467" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="484" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="501" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="518" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="535" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="552" cy="40" r="4.5" fill="var(--accent-2)"/><circle cx="569" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="586" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="603" cy="40" r="4.5" fill="var(--accent-2)"/><circle cx="620" cy="170" r="4.5" fill="var(--accent-2)"/><circle cx="637" cy="40" r="4.5" fill="var(--accent-2)"/><circle cx="654" cy="40" r="4.5" fill="var(--accent-2)"/><circle cx="671" cy="40" r="4.5" fill="var(--accent-2)"/><circle cx="688" cy="40" r="4.5" fill="var(--accent-2)"/><circle cx="705" cy="40" r="4.5" fill="var(--accent-2)"/><polyline points="440,169.1 446,168.9 452,168.7 458,168.4 464,168.0 470,167.5 476,166.9 482,166.2 488,165.3 494,164.2 500,162.9 506,161.4 512,159.5 518,157.2 524,154.5 530,151.3 536,147.6 542,143.4 548,138.6 554,133.2 560,127.3 566,120.9 572,114.2 578,107.3 584,100.4 590,93.5 596,86.9 602,80.7 608,75.0 614,69.8 620,65.1 626,61.1 632,57.6 638,54.5 644,52.0 650,49.9 656,48.1 662,46.6 668,45.4 674,44.4 680,43.6 686,42.9 692,42.3 698,41.9 704,41.5 710,41.2 716,41.0" fill="none" stroke="var(--ink)" stroke-width="2"/><text x="432" y="44" font-size="11" fill="var(--muted)" text-anchor="end">1</text><text x="432" y="174" font-size="11" fill="var(--muted)" text-anchor="end">0</text><text x="580" y="188" font-size="11" fill="var(--muted)" text-anchor="middle">X (misalnya kadar kolesterol)</text><text x="448" y="101" font-size="11.5" fill="var(--ink)" text-anchor="start" font-weight="650">p = peluang “ya”</text><text x="448" y="117" font-size="10.5" fill="var(--muted)" text-anchor="start">kurva S, selalu di 0–1</text></g></svg></div><figcaption>Kiri: outcome kontinu, garis lurus menaksir nilainya. Kanan: outcome biner (titik hanya di 0 atau 1); regresi logistik menaksir peluangnya dengan kurva S yang tidak pernah keluar dari rentang 0–1.</figcaption></figure>
<p><strong>Pemeriksaan model</strong> yang wajib: pilih variabel input dengan mengontrol faktor pengganggu (<em>confounding</em>), cek kecocokan model, dan cek tumpang tindih antar-input (<em>multikolinearitas</em>).</p>

<h3>2. Dataset studi kasus</h3>
<p>Artikel memakai dataset prediksi penyakit jantung dari Kaggle berisi <strong>1.012 peserta</strong>. Variabelnya: usia, jenis kelamin, tipe nyeri dada (cp), tekanan darah istirahat, kolesterol, gula darah (Fbs), hasil EKG, detak jantung (Thalach), respons terhadap olahraga (Exang), Oldpeak, Slope, Ca, Thal, serta status penyakit jantung. Nilai ditampilkan sebagai rata-rata ± standar deviasi atau jumlah peserta per kategori.</p>

<h3>3. Membaca koefisien beta</h3>
<div class="grid c3">
  <div class="mini"><h6>β positif</h6><p>Hubungan searah: X naik → Y naik.</p></div>
  <div class="mini"><h6>β negatif</h6><p>Hubungan berlawanan: X naik → Y turun.</p></div>
  <div class="mini"><h6>β = 0</h6><p>Tidak ada hubungan linear.</p></div>
</div>
<p><strong>Intersep β₀</strong> adalah nilai Y saat X = 0; makna klinisnya bergantung pada apakah X = 0 masuk akal atau tidak.</p>

<div class="callout remember"><div class="ct">Contoh bacaan hasil (regresi linear sederhana)</div>
<p>Setiap kenaikan usia 1 tahun dikaitkan dengan kenaikan kolesterol <strong>0,98 mg/dL</strong> (IK 95%: 0,67–1,29; p &lt; 0,001). Usia menjelaskan <strong>3,7%</strong> variasi kolesterol (R² = 0,037); model signifikan dengan F(1, 1010) = 38,96; p &lt; 0,001.</p>
<p style="margin-bottom:0">Cara membaca interval kepercayaan: <strong>IK 95% yang lebih sempit = estimasi lebih presisi</strong>; IK yang <strong>tidak mencakup nol</strong> menandakan hasil signifikan.</p></div>

<h4>Regresi linear multivariabel</h4>
<p>Menilai pengaruh beberapa variabel sekaligus sambil mengontrol <em>confounding</em>. Dalam studi kasus, setelah faktor lain diperhitungkan, setiap tambahan usia 1 tahun dikaitkan dengan kenaikan kolesterol <strong>0,72</strong> (IK 95%: 0,40–1,04; p &lt; 0,001) — lebih kecil daripada 0,98 pada model sederhana, karena sebagian pengaruhnya diserap variabel lain.</p>
<p><strong>VIF</strong> (variance inflation factor) dipakai untuk memeriksa multikolinearitas; nilai <strong>≥ 5–10</strong> dapat menandakan kolinearitas tinggi.</p>

<div class="tw"><table>
<thead><tr><th>Model linear</th><th>Variabel yang signifikan</th></tr></thead>
<tbody>
<tr><td>Univariabel</td><td>usia, cp kategori 2, Ca kategori 2, jenis kelamin kategori 1, Thal kategori 1 &amp; 2, Exang kategori 1</td></tr>
<tr><td>Multivariabel</td><td>usia, cp kategori 2 &amp; 3, jenis kelamin kategori 1, tekanan darah istirahat, EKG kategori 1</td></tr>
</tbody></table></div>

<h3>4. Membaca odds ratio</h3>
<p>Pada regresi logistik, koefisien beta menunjukkan perubahan <strong>log odds</strong>. Odds ratio adalah eksponensialnya. Geser β dan lihat OR-nya:</p>

<div data-widget="oddsRatio"></div>

<div class="tw"><table>
<thead><tr><th>Nilai OR</th><th>Arti</th></tr></thead>
<tbody>
<tr><td><strong>OR = 1</strong></td><td>Odds kedua kelompok sama — tidak ada hubungan</td></tr>
<tr><td><strong>OR &gt; 1</strong></td><td>Odds lebih tinggi pada kelompok yang dibandingkan</td></tr>
<tr><td><strong>OR &lt; 1</strong></td><td>Odds lebih rendah pada kelompok yang dibandingkan</td></tr>
</tbody></table></div>

<div class="callout"><div class="ct">Contoh bacaan hasil (regresi logistik)</div>
<ul style="margin-bottom:0">
<li><strong>Usia:</strong> tiap tambahan 1 tahun dikaitkan dengan penurunan odds penyakit jantung <strong>5,4%</strong> (OR = 0,946).</li>
<li><strong>Jenis kelamin:</strong> odds pada laki-laki sekitar <strong>73,4% lebih rendah</strong> daripada perempuan (model sederhana).</li>
<li><strong>Nyeri dada asimtomatik:</strong> odds penyakit jantung sekitar <strong>10,7 kali</strong> dibandingkan angina tipikal (OR = 10,66; IK 95%: 5,07–22,40).</li>
<li><strong>Nyeri dada atipikal:</strong> OR = 7,24.</li>
<li><strong>Laki-laki (model multivariabel):</strong> OR = 0,15 (IK 95%: 0,09–0,28).</li>
<li><strong>Slope:</strong> tidak signifikan (p &gt; 0,05) setelah variabel lain diperhitungkan.</li>
</ul></div>

<p>Hasil dinyatakan signifikan jika <strong>p &lt; 0,05 dan IK 95% tidak mencakup 1</strong> (untuk OR) atau tidak mencakup 0 (untuk β).</p>
<p>Kecocokan model logistik multivariabel: uji rasio likelihood <strong>χ²(16) = 773,88; p &lt; 0,001; pseudo-R² = 0,55</strong>.</p>

<div class="tw"><table>
<thead><tr><th>Model logistik</th><th>Hasil</th></tr></thead>
<tbody>
<tr><td>Univariabel</td><td>Hampir semua faktor signifikan; <strong>hanya Fbs yang tidak signifikan</strong></td></tr>
<tr><td>Multivariabel</td><td>Tetap signifikan: cp, Ca, jenis kelamin, Thal kategori 3, Oldpeak, Exang, Thalach, kolesterol, tekanan darah. <strong>Tidak signifikan</strong>: usia, Thal kategori 2, EKG, Fbs, Slope</td></tr>
</tbody></table></div>

<div class="callout trap"><div class="ct">Jebakan klasik</div>
<p>Variabel yang signifikan di model <strong>univariabel</strong> bisa menjadi tidak signifikan di model <strong>multivariabel</strong> — contohnya usia pada regresi logistik di studi kasus ini. Itu bukan kesalahan: artinya pengaruhnya dijelaskan oleh variabel lain yang berkorelasi, bukan pengaruh independen.</p></div>

<h4>Kesimpulan artikel</h4>
<p>Tiga penekanannya: <strong>pilih model yang sesuai jenis outcome</strong>, <strong>pastikan asumsi model terpenuhi</strong>, dan <strong>tafsirkan β serta OR dengan tepat</strong> sambil memperhitungkan confounding variables.</p>
`,
  check: [
    { q: 'Sebuah model logistik menghasilkan β = 0,693 untuk variabel merokok. Berapa odds ratio-nya?',
      o: ['0,693', '1,0', '≈ 2,0', '≈ 0,5'], a: 2,
      e: 'OR = exp(β) = exp(0,693) ≈ 2,0. Artinya odds pada kelompok perokok kira-kira dua kali lipat.' },
    { q: 'Hasil regresi logistik dinyatakan signifikan secara statistik bila…',
      o: ['p < 0,05 dan IK 95% tidak mencakup 1', 'p < 0,05 dan IK 95% tidak mencakup 0', 'OR > 1 saja', 'R² > 0,5'], a: 0,
      e: 'Untuk odds ratio nilai netralnya adalah 1 (bukan 0), jadi IK 95% tidak boleh mencakup 1. Untuk koefisien beta pada regresi linear, nilai netralnya 0.' },
    { q: 'Nilai VIF berapa yang mulai menandakan multikolinearitas tinggi menurut artikel?',
      o: ['≥ 1', '≥ 2–3', '≥ 5–10', '≥ 50'], a: 2,
      e: 'Artikel menyebut VIF ≥ 5–10 sebagai indikasi kolinearitas tinggi antar variabel input.' }
  ]
});

PKA.modules.push({
  id: 'svm',
  num: 7,
  group: 'Algoritma',
  title: 'Support Vector Machine',
  short: 'Margin maksimum, hard vs soft margin, kernel trick, strategi multikelas.',
  kicker: 'Algoritma klasik',
  lede: 'Inti SVM satu kalimat: mencari hyperplane terbaik yang memisahkan dua kelas dengan margin terbesar. Semua detail lain — slack variable, kernel, strategi multikelas — adalah konsekuensi dari kalimat itu.',
  html: `
<h3>1. Sejarah dan posisi SVM</h3>
<div class="grid c3">
  <div class="mini"><h6>Sejarah</h6><p>Dikembangkan oleh <strong>Boser, Guyon, dan Vapnik</strong>; pertama dipresentasikan pada <em>Annual Workshop on Computational Learning Theory</em> tahun <strong>1992</strong>.</p></div>
  <div class="mini"><h6>Gabungan teori lama</h6><p>Margin hyperplane (Vapnik 1964, Cover 1965, Duda &amp; Hart 1973) + kernel (Aronszajn 1950).</p></div>
  <div class="mini"><h6>State of the art</h6><p>Relatif muda sebagai metode pengenalan pola, tetapi kinerjanya menempatkan SVM di barisan terdepan.</p></div>
</div>

<h4>SVM vs jaringan saraf tiruan</h4>
<div class="tw"><table>
<thead><tr><th>Aspek</th><th>JST (umum)</th><th>SVM</th></tr></thead>
<tbody>
<tr><td>Tujuan</td><td>Mempelajari pola lewat penyesuaian bobot antar-neuron</td><td>Mencari hyperplane optimal dengan margin maksimum</td></tr>
<tr><td>Prinsip risiko</td><td><strong>ERM</strong> — Empirical Risk Minimization: meminimalkan kesalahan pada data latih</td><td><strong>SRM</strong> — Structural Risk Minimization: menyeimbangkan kesalahan latih dan kompleksitas model</td></tr>
<tr><td>Dasar</td><td>Lapisan neuron dan fungsi aktivasi</td><td>Klasifikasi linear/nonlinear lewat kernel trick</td></tr>
<tr><td>Keterbatasan</td><td>Overfitting, solusi optimal lokal atau saddle point</td><td>Sensitif pemilihan kernel &amp; parameter, komputasi berat pada data besar</td></tr>
</tbody></table></div>

<div class="callout remember"><div class="ct">ERM vs SRM — ini sering ditanya</div><p>JST meminimalkan error latih saja (ERM). SVM ikut memperhitungkan kompleksitas model lewat maksimasi margin (SRM), sehingga generalisasinya lebih baik.</p></div>

<h3>2. Margin, support vector, dan hyperplane optimal</h3>
<p>Masalahnya: ada <strong>tak hingga banyaknya</strong> garis yang bisa memisahkan dua kelas secara sempurna di data latih. Semuanya benar di data latih, tetapi tidak semuanya baik untuk data baru. Jawaban SVM: pilih garis yang <strong>jaraknya paling jauh</strong> dari data terdekat kedua kelas.</p>

<div class="grid c3">
  <div class="mini"><h6>Margin (d)</h6><p>Jarak minimum antara hyperplane dan data terdekat.</p></div>
  <div class="mini"><h6>Hyperplane terbaik</h6><p>Diperoleh dengan memaksimalkan margin; letaknya tepat di tengah kedua kelas.</p></div>
  <div class="mini"><h6>Support vector</h6><p>Titik-titik terdekat ke hyperplane — titik inilah yang menentukan batas optimal. Proses belajar SVM = mencari support vector.</p></div>
</div>

<h3>3. Hard margin vs soft margin</h3>
<p>Geser parameter C dan lihat sendiri bagaimana margin melebar atau menyempit. Ini SVM sungguhan: hinge loss diminimalkan dengan gradient descent di browser Anda.</p>

<div data-widget="svmMargin"></div>

<div class="grid c2">
  <div class="card flat"><h5 style="margin-top:0">Hard margin</h5>
  <div class="formula" style="margin-top:0">min(w,b) ½‖w‖²
s.t. yᵢ(wᵀxᵢ + b) ≥ 1,  i = 1 … n</div>
  <p>Keterbatasannya: <strong>seluruh data harus terpisah sempurna</strong>. Di dunia nyata sering ada data yang tumpang tindih, noise atau kesalahan pengukuran, outlier, dan data yang tidak dapat dipisahkan secara linear.</p></div>

  <div class="card flat"><h5 style="margin-top:0">Soft margin (dengan slack variable)</h5>
  <div class="formula" style="margin-top:0">min(w,b,ξ) ½‖w‖² + C · Σᵢ ξᵢ
s.t. yᵢ(wᵀxᵢ + b) ≥ 1 − ξᵢ,  ξᵢ ≥ 0</div>
  <p>Memperbolehkan beberapa data melanggar margin atau salah diklasifikasikan, tetapi memberi <strong>penalti</strong> terhadap pelanggaran itu.</p></div>
</div>

<h4>Makna slack variable ξᵢ</h4>
<div class="tw"><table>
<thead><tr><th>Nilai ξᵢ</th><th>Posisi titik</th></tr></thead>
<tbody>
<tr><td><strong>ξᵢ = 0</strong></td><td>Di luar margin, diklasifikasikan benar</td></tr>
<tr><td><strong>0 &lt; ξᵢ ≤ 1</strong></td><td>Di dalam margin, tetapi masih di sisi kelas yang benar</td></tr>
<tr><td><strong>ξᵢ &gt; 1</strong></td><td>Salah diklasifikasikan</td></tr>
</tbody></table></div>
<div class="formula">ξᵢ = max( 0, 1 − yᵢ · f(xᵢ) )     ← ini adalah hinge loss
<span class="note">C besar → margin sempit, minim kesalahan. C kecil → margin lebar, lebih toleran.</span></div>

<h3>4. Masalah non-linear dan kernel trick</h3>
<p>Data dunia nyata sering tidak terpisah secara linear. Solusinya: petakan data x dengan fungsi Φ(x) ke ruang berdimensi lebih tinggi, lalu bangun hyperplane linear <em>di sana</em>.</p>
<div class="formula">Φ : ℝᵈ → ℝᑫ,   d &lt; q</div>

<div class="callout"><div class="ct">Teorema Cover</div>
<p>Semakin tinggi dimensi ruang representasi data, semakin besar jumlah pola pembagian kelas yang berpotensi dipisahkan secara linear — dengan asumsi titik-titik data berada dalam posisi umum (<em>general position</em>).</p>
<p style="margin-bottom:0"><strong>Catatan penting:</strong> teorema ini <em>tidak menjamin</em> setiap transformasi nonlinear pasti menghasilkan pemisahan linear. Hasilnya bergantung pada karakteristik data dan transformasi yang dipakai.</p></div>

<p>Lihat sendiri pemetaan dimensi: data 1D yang tidak bisa dipisah satu titik potong menjadi mudah dipisah setelah dipetakan ke (x, x²).</p>

<div data-widget="kernelTrick"></div>

<h4>Inti kernel trick</h4>
<p>Pada bentuk dual, data hanya muncul sebagai <em>dot product</em>. Setelah pemetaan, dot product menjadi Φ(xᵢ)·Φ(xⱼ) yang dapat <strong>diganti langsung</strong> oleh fungsi kernel.</p>
<div class="formula">K(xᵢ, xⱼ) = Φ(xᵢ) · Φ(xⱼ)

f(t) = sign( Σᵢ∈SV αᵢ yᵢ (xᵢ · t) + b )          ← bentuk dual
f(t) = sign( Σᵢ∈SV αᵢ yᵢ (Φ(xᵢ) · Φ(t)) + b )     ← setelah pemetaan
f(t) = sign( Σᵢ∈SV αᵢ yᵢ K(xᵢ, t) + b )           ← kernel trick</div>

<div class="grid c3">
  <div class="mini"><h6>Tidak perlu tahu Φ(x)</h6><p>Cukup tentukan fungsi kernel K.</p></div>
  <div class="mini"><h6>Dua tahap, satu hitungan</h6><p>Pemetaan dan klasifikasi implisit lewat K.</p></div>
  <div class="mini"><h6>Murah dihitung</h6><p>Tanpa dot product eksplisit di dimensi tinggi.</p></div>
</div>

<div class="callout remember"><div class="ct">Teorema Mercer</div>
<p>Fungsi K(xᵢ, xⱼ) boleh dipakai sebagai kernel — ekuivalen dengan dot product di suatu ruang fitur — jika <strong>(1) simetris</strong>: K(xᵢ,xⱼ) = K(xⱼ,xᵢ), dan <strong>(2) positive semi-definite</strong>: cᵀKc ≥ 0 untuk setiap c ∈ ℝⁿ.</p></div>

<h4>Empat kernel yang umum</h4>
<div class="tw"><table>
<thead><tr><th>Kernel</th><th>Rumus</th><th>Kapan dipakai</th></tr></thead>
<tbody>
<tr><td><strong>Linear</strong></td><td>K(xᵢ,xⱼ) = xᵢ · xⱼ</td><td>Pola cenderung linear</td></tr>
<tr><td><strong>Gaussian RBF</strong></td><td>K = exp(−‖xᵢ−xⱼ‖² / 2σ²)</td><td>Batas keputusan fleksibel, terkait parameter γ. Data melingkar yang tak bisa dipisah garis lurus menghasilkan batas berbentuk lingkaran.</td></tr>
<tr><td><strong>Polynomial</strong></td><td>K = (xᵢ · xⱼ + 1)ᵖ</td><td>Hubungan melengkung dengan derajat p</td></tr>
<tr><td><strong>Sigmoid</strong></td><td>K = tanh(α xᵢ·xⱼ + β)</td><td>Bentuk fungsi menyerupai aktivasi sigmoid</td></tr>
</tbody></table></div>
<p>Kernel, C, dan parameter terkait dipilih dengan <strong>validasi</strong>.</p>

<h3>5. Metode sekuensial (Vijayakumar)</h3>
<p>Alternatif sederhana selain pustaka Quadratic Programming:</p>
<div class="formula">Dᵢⱼ = yᵢ yⱼ ( K(xᵢ, xⱼ) + λ² )

1. Inisialisasi αᵢ = 0
2. Untuk i = 1 … l:
     a. Eᵢ = Σⱼ αⱼ Dᵢⱼ
     b. δαᵢ = min{ max[ γ(1 − Eᵢ), −αᵢ ], C − αᵢ }
     c. αᵢ = αᵢ + δαᵢ
3. Ulangi langkah 2 sampai α konvergen
<span class="note">γ mengatur kecepatan belajar; konvergensi dilihat dari besarnya perubahan nilai α.</span></div>

<h3>6. SVM untuk multikelas</h3>
<p>Pada prinsipnya SVM adalah pengklasifikasi <strong>biner</strong>. Untuk kelas lebih dari dua ada tiga strategi:</p>
<div class="tw"><table>
<thead><tr><th>Strategi</th><th>Cara kerja</th><th>Jumlah classifier</th></tr></thead>
<tbody>
<tr><td><strong>One vs Others</strong> (One vs Rest)</td><td>Latih q SVM; SVM ke-k memisahkan kelas k dari semua kelas lain. Kelas dengan skor tertinggi dipilih.</td><td class="num">q</td></tr>
<tr><td><strong>One vs One — bottom-up tree</strong> (pairwise)</td><td>Satu SVM untuk setiap pasangan kelas, keputusan disusun dalam bentuk pohon.</td><td class="num">q(q−1)/2</td></tr>
<tr><td><strong>One vs One — top-down tree</strong> (DDAG)</td><td>Pasangan kelas yang sama, tetapi diuji sebagai graf berarah dari atas; tiap simpul menyingkirkan satu kelas.</td><td class="num">q(q−1)/2 dilatih, q−1 dievaluasi</td></tr>
</tbody></table></div>
<p>One vs Others butuh lebih sedikit classifier; One vs One melatih lebih banyak classifier tetapi masing-masing pada data yang lebih kecil. Masing-masing punya kelemahan, sehingga <strong>SVM multikelas masih menjadi topik riset terbuka</strong>.</p>

<h3>7. Karakteristik, kelebihan, kelemahan</h3>
<div class="grid c2">
  <div class="card flat"><h5 style="margin-top:0">Empat karakteristik</h5>
  <ul style="margin-bottom:0">
    <li>Selalu membentuk decision boundary berupa <strong>hyperplane linear</strong>, baik di ruang input maupun di ruang fitur hasil transformasi.</li>
    <li>Dapat mengoptimasi di ruang fitur berdimensi lebih tinggi lewat feature mapping.</li>
    <li>Menerapkan <strong>SRM</strong> lewat margin maksimum.</li>
    <li>Dasarnya <strong>dua kelas</strong>; multikelas butuh strategi tambahan.</li>
  </ul></div>
  <div class="card flat"><h5 style="margin-top:0">Empat kelebihan</h5>
  <ul style="margin-bottom:0">
    <li><strong>Generalisasi</strong> — error generalisasi dipengaruhi error latih dan dimensi Vapnik-Chervonenkis; SVM memperhitungkan kompleksitas model.</li>
    <li><strong>Curse of dimensionality</strong> — efektif pada data berfitur banyak walau sampelnya sedikit, misalnya bidang biomedis.</li>
    <li><strong>Landasan teori</strong> — berbasis Statistical Learning Theory, bukan black box.</li>
    <li><strong>Mudah diimplementasikan</strong> — dirumuskan sebagai masalah optimasi konveks (Quadratic Programming).</li>
  </ul></div>
</div>

<h4>Enam kelemahan</h4>
<div class="grid c3">
  <div class="mini"><h6>1 · Sensitif parameter</h6><p>Performa sangat dipengaruhi C, jenis kernel, dan γ. Salah pilih → underfitting atau overfitting.</p></div>
  <div class="mini"><h6>2 · Biaya komputasi tinggi</h6><p>Pada dataset besar, pelatihan mahal karena kompleksitas optimasi dan perhitungan kernel.</p></div>
  <div class="mini"><h6>3 · Multikelas tidak langsung</h6><p>Butuh One-vs-Rest atau One-vs-One yang menambah jumlah model.</p></div>
  <div class="mini"><h6>4 · Sensitif noise &amp; overlap</h6><p>Noise, outlier, dan tumpang tindih memengaruhi hyperplane dan support vector. Soft margin mengurangi, tidak menghilangkan.</p></div>
  <div class="mini"><h6>5 · Sulit ditafsirkan</h6><p>Dengan kernel nonlinear, batas keputusan terbentuk di ruang fitur yang tidak bisa diamati langsung.</p></div>
  <div class="mini"><h6>6 · Butuh normalisasi</h6><p>Karena memakai jarak dan dot product, perbedaan skala antarfitur harus dinormalisasi/distandardisasi.</p></div>
</div>

<h3>8. Implementasi: One-Class SVM untuk deteksi population drift</h3>
<p class="pills">
  <span class="pill b">One-Class Support Vector Machines for Detecting Population Drift in Deployed Machine Learning Medical Diagnostics</span>
  <span class="pill">Jones &amp; Farrow</span><span class="pill">Scientific Reports 15:12157 (2025)</span><span class="pill">DOI 10.1038/s41598-025-94427-x</span>
</p>

<div class="grid c3">
  <div class="mini"><h6>Masalah</h6><p>Pergeseran distribusi (<em>population drift</em>) pada data klinis menurunkan akurasi diagnostik model ML setelah diterapkan di dunia nyata.</p></div>
  <div class="mini"><h6>Tujuan</h6><p>Mendeteksi population drift secara <strong>unsupervised</strong> dengan One-Class SVM, tanpa memerlukan label klinis baru.</p></div>
  <div class="mini"><h6>Desain</h6><p>OCSVM kernel RBF, ν = 0,01, dilatih pada data referensi lalu diuji pada <strong>30.000 sampel drift sintetis</strong>.</p></div>
</div>

<h4>Data dan alur</h4>
<p>Wisconsin Breast Cancer (UCI/sklearn): 569 baris, 30 fitur numerik, tanpa missing value; label awal Benign 357, Malignant 212. Setelah <strong>SMOTE</strong> menjadi 714 baris seimbang (357 B · 357 M).</p>
<ol>
  <li>Load data — 569 sampel, 30 fitur.</li>
  <li>Hapus fitur dengan korelasi Pearson |r| &gt; 0,9 → <strong>9 fitur dibuang</strong>, tersisa 21 fitur.</li>
  <li>SMOTE + StandardScaler (mean 0, std 1) → 714 sampel.</li>
  <li>Latih OCSVM: kernel RBF, gamma = auto (1/21), ν = 0,01. Kolom <code>diagnosis</code> <strong>dihapus</strong> sebelum pelatihan karena OCSVM mempelajari batas distribusi fitur normal tanpa label.</li>
  <li>Simulasi drift: 2 kelompok (bawah = min(radius_mean) − 0,4σ, atas = max(radius_mean) + 0,4σ), 5.000 baris per level noise, Gaussian noise pada seluruh 21 fitur, 3 level noise (5%, 10%, 30% dari σ) → total 30.000 sampel.</li>
</ol>
<p>Hasil latih: inliers 677 sampel (94,82%), outliers 37 sampel (5,18%).</p>

<div class="tw"><table>
<thead><tr><th>Level noise</th><th class="num">Outliers / TP</th><th class="num">Inliers / FN</th><th class="num">Detection rate</th><th class="num">Ref. jurnal (inliers)</th><th class="num">Mean score</th></tr></thead>
<tbody>
<tr><td>5% σ</td><td class="num">9.991</td><td class="num">9 (0,09%)</td><td class="num">99,91%</td><td class="num">27 (0,27%)</td><td class="num">−0,0072</td></tr>
<tr><td>10% σ</td><td class="num">9.749</td><td class="num">251 (2,51%)</td><td class="num">97,49%</td><td class="num">486 (4,86%)</td><td class="num">−0,0090</td></tr>
<tr><td>30% σ</td><td class="num">9.630</td><td class="num">370 (3,70%)</td><td class="num">96,30%</td><td class="num">851 (8,51%)</td><td class="num">−0,0274</td></tr>
</tbody></table></div>

<p><strong>Interpretasi:</strong> makin besar sebaran noise, makin banyak titik drift yang menyebar masuk ke dalam batas keputusan inlier — jumlah false negative naik, konsisten dengan hipotesis jurnal. Data training berada di area skor positif (≥ 0), sedangkan simulasi drift terpusat di area negatif (&lt; 0).</p>

<div class="callout trap"><div class="ct">Catatan replikasi yang jujur</div>
<ul style="margin-bottom:0">
  <li>Random seed SMOTE dan Gaussian noise tidak dicantumkan dalam jurnal.</li>
  <li>Data sintetis — belum diuji pada kasus drift klinis nyata.</li>
  <li>Output biner; pemanfaatan skor kontinu perlu dikaji lebih lanjut.</li>
</ul></div>
`,
  check: [
    { q: 'Apa yang terjadi pada margin ketika parameter C diperbesar pada soft margin SVM?',
      o: ['Margin melebar dan model lebih toleran terhadap pelanggaran',
          'Margin menyempit dan model berusaha meminimalkan kesalahan klasifikasi',
          'Margin tidak berubah, hanya kernel yang berubah',
          'Semua titik menjadi support vector'], a: 1,
      e: 'C adalah penalti pelanggaran. C besar → pelanggaran mahal → margin sempit, minim kesalahan. C kecil → margin lebar, lebih toleran.' },
    { q: 'Syarat sebuah fungsi K boleh dipakai sebagai kernel menurut Teorema Mercer adalah…',
      o: ['K harus linear dan kontinu',
          'K harus simetris dan positive semi-definite',
          'K harus menghasilkan nilai antara 0 dan 1',
          'K harus dapat diturunkan dua kali'], a: 1,
      e: 'Dua syarat Mercer: K(xᵢ,xⱼ) = K(xⱼ,xᵢ) (simetris) dan cᵀKc ≥ 0 untuk setiap c (positive semi-definite).' },
    { q: 'Untuk 5 kelas, berapa classifier yang perlu dilatih dengan strategi One vs One?',
      o: ['5', '10', '20', '25'], a: 1,
      e: 'q(q−1)/2 = 5×4/2 = 10 classifier. Dengan One vs Others hanya butuh q = 5 classifier.' }
  ]
});
