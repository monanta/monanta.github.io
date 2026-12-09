/* ===== Latihan per topik x bentuk soal: 46 soal + jawaban model ===== */
window.DRILL = (() => {
const M=[{id:'knn',t:'k-NN'},{id:'tree',t:'Decision Tree'},{id:'svm',t:'SVM'},{id:'ens',t:'Ensemble'},
         {id:'nb',t:'Naive Bayes'},{id:'clu',t:'Clustering'},{id:'fra',t:'Fraud & IF'},{id:'alur',t:'Alur Kerja ML'}];
const B=[{id:'hitung',t:'Hitung'},{id:'jelaskan',t:'Jelaskan'},{id:'banding',t:'Bandingkan'},
         {id:'cocok',t:'Cocok untuk apa'},{id:'kode',t:'Baca kode'},{id:'lemah',t:'Kelemahan'}];

const D={
knn:{
hitung:{q:`Data latih (x1, x2, y): <b>(5,6) &minus;1</b> &middot; <b>(4,4) +1</b> &middot; <b>(3,5) +1</b> &middot; <b>(5,8) &minus;1</b> &middot; <b>(9,5) &minus;1</b> &middot; <b>(5,10) +1</b>.<br>Tentukan kelas data uji <b>(5,&nbsp;5)</b> dengan Euclidean distance, dan tentukan k terbaik.`,
a:`<b>1. Hitung jarak ke semua data latih</b>
<table class="tbl"><tr><th>Titik</th><th>Hitungan</th><th class="num">d</th><th>y</th></tr>
<tr><td>(5,6)</td><td>&radic;(0&sup2;+1&sup2;)</td><td class="num">1,000</td><td>&minus;1</td></tr>
<tr><td>(4,4)</td><td>&radic;(1&sup2;+1&sup2;)</td><td class="num">1,414</td><td>+1</td></tr>
<tr><td>(3,5)</td><td>&radic;(2&sup2;+0&sup2;)</td><td class="num">2,000</td><td>+1</td></tr>
<tr><td>(5,8)</td><td>&radic;(0&sup2;+3&sup2;)</td><td class="num">3,000</td><td>&minus;1</td></tr>
<tr><td>(9,5)</td><td>&radic;(4&sup2;+0&sup2;)</td><td class="num">4,000</td><td>&minus;1</td></tr>
<tr><td>(5,10)</td><td>&radic;(0&sup2;+5&sup2;)</td><td class="num">5,000</td><td>+1</td></tr></table>
<b>2. Voting</b> &mdash; tidak ada jarak yang seri, jadi urutannya pasti.<br>
k = 1 &rarr; {&minus;1} &rarr; <b>&minus;1</b><br>
k = 3 &rarr; {&minus;1, +1, +1} &rarr; <b>+1</b><br>
k = 5 &rarr; {&minus;1, +1, +1, &minus;1, &minus;1} &rarr; <b>&minus;1</b>
<p><b>3. k terbaik</b> &mdash; jawabannya berubah-ubah, jadi alasannya yang dinilai. k = 1 hanya bergantung pada satu tetangga sehingga sangat sensitif noise. k = 5 sudah menarik tetangga sejauh 4 dan 5 satuan, padahal N hanya 6 &mdash; artinya 83% data ikut memilih dan sifat lokal k-NN hilang. Aturan praktis k &asymp; &radic;N = &radic;6 &asymp; 2,45, dan k harus ganjil untuk dua kelas.</p>
<p class="small"><b>Jawaban: dengan k = 3, kelas data uji adalah +1.</b> Sebutkan juga bahwa hasilnya tidak stabil terhadap k &mdash; itu justru menunjukkan ketelitian.</p>`},
jelaskan:{q:`Jelaskan cara kerja algoritma k-Nearest Neighbor, termasuk apa yang membuatnya disebut <i>lazy learner</i>.`,
a:`<p>k-NN adalah metode <b>instance-based learning</b> yang mengklasifikasi sebuah data baru berdasarkan k data latih yang paling mirip dengannya.</p>
<b>Tiga syarat:</b> (1) himpunan record latih yang tersimpan; (2) sebuah <i>distance metric</i> untuk mengukur kemiripan; (3) nilai k.<br>
<b>Tiga langkah:</b> (1) hitung jarak data uji ke seluruh record latih; (2) ambil k record terdekat; (3) tetapkan kelas berdasarkan voting mayoritas kelas tetangga tersebut.
<p>Disebut <b>lazy learner</b> karena <b>tidak ada proses pelatihan sama sekali</b> &mdash; tidak ada parameter yang dioptimalkan, tidak ada model yang dibangun. Seluruh komputasi ditunda sampai ada data yang harus diklasifikasi, dan "model"-nya adalah data latih itu sendiri. Akibatnya k-NN bekerja <b>lokal</b>: ia tidak pernah membentuk fungsi keputusan global.</p>`},
banding:{q:`Jelaskan perbedaan Euclidean, Manhattan, Minkowski dan Hamming distance, serta pengaruh nilai k yang kecil dibanding yang besar.`,
a:`<b>Metrik jarak</b> &mdash; ketiganya satu keluarga, cukup hafal Minkowski:
<span class="formula" style="font-size:16px">d(x,y) = ( &Sigma;<sub>i</sub> |x<sub>i</sub> &minus; y<sub>i</sub>|<sup>p</sup> )<sup>1/p</sup></span>
<table class="tbl"><tr><th>Metrik</th><th>Nilai p</th><th>Dipakai untuk</th></tr>
<tr><td>Manhattan</td><td class="num">1</td><td>Data seperti grid, lebih tahan outlier</td></tr>
<tr><td>Euclidean</td><td class="num">2</td><td>Numerik, pilihan baku</td></tr>
<tr><td>Minkowski</td><td class="num">umum</td><td>Induk keduanya</td></tr>
<tr><td>Hamming</td><td>&mdash;</td><td>Kategorik: cacah posisi yang berbeda</td></tr></table>
<p><b>Nilai k.</b> k kecil &rarr; <b>varians tinggi</b>: batas keputusan berkelok mengikuti tiap titik, satu outlier bisa menentukan hasil. k besar &rarr; <b>bias tinggi</b>: batas melembek dan tetangga mulai berasal dari kelas lain, apalagi bila N kecil. Keduanya adalah tukar-ganti bias&ndash;varians yang sama.</p>`},
cocok:{q:`Untuk data seperti apa k-NN cocok dipakai? Sertakan alasan untuk tiap sifat.`,
a:`<ul>
<li><b>Fitur numerik dengan skala sebanding</b> &mdash; karena keputusannya murni berdasarkan jarak, fitur berentang besar akan mendominasi perhitungan bila tidak dinormalisasi.</li>
<li><b>Batas antar kelas tidak linear</b> &mdash; k-NN bersifat non-parametrik, tidak mengasumsikan bentuk fungsi apa pun, sehingga bisa mengikuti batas yang rumit.</li>
<li><b>Data latih kecil sampai menengah</b> &mdash; tiap prediksi menghitung jarak ke seluruh record, jadi biayanya tumbuh linear terhadap jumlah data.</li>
<li><b>Dimensi rendah</b> &mdash; pada dimensi tinggi semua jarak cenderung sama besar (<i>curse of dimensionality</i>) sehingga "tetangga terdekat" kehilangan arti.</li>
<li><b>Data relatif bersih</b> &mdash; tidak ada tahap pelatihan yang bisa meredam noise, sehingga satu label salah langsung berpengaruh saat k kecil.</li>
</ul>
<p class="small"><b>Tutup dengan batasnya:</b> tidak cocok bila prediksi harus sangat cepat atau bila model perlu bisa dibaca manusia.</p>`},
kode:{q:`Jelaskan arti tiap argumen dan apa yang terjadi saat <code>fit</code> dan <code>predict</code>:<br><code>KNeighborsClassifier(n_neighbors=5, metric='minkowski', p=2, weights='distance')</code>`,
a:`<ul>
<li><code>n_neighbors=5</code> &mdash; nilai <b>k</b>, berapa tetangga terdekat yang ikut memilih.</li>
<li><code>metric='minkowski'</code> dengan <code>p=2</code> &mdash; jarak Minkowski dengan p = 2, yang <b>sama dengan Euclidean</b>. Bila p = 1 menjadi Manhattan.</li>
<li><code>weights='distance'</code> &mdash; suara tiap tetangga <b>dibobot 1/d</b>, sehingga tetangga yang lebih dekat berpengaruh lebih besar. Berguna untuk memecah seri dan mengurangi pengaruh tetangga jauh. Nilai bakunya <code>'uniform'</code>, semua suara setara.</li>
</ul>
<p><b>Saat <code>fit</code>:</b> praktis tidak terjadi apa-apa &mdash; data latih hanya <b>disimpan</b> (paling jauh disusun ke dalam struktur pencarian seperti KD-tree). Tidak ada parameter yang dipelajari.</p>
<p><b>Saat <code>predict</code>:</b> untuk tiap baris uji dihitung jarak ke seluruh data latih, diambil 5 terdekat, lalu kelasnya ditentukan lewat voting berbobot. Di sinilah seluruh biaya komputasi berada &mdash; inilah konsekuensi sifat <i>lazy</i>.</p>`},
lemah:{q:`Sebutkan kelemahan k-NN beserta cara mengatasi masing-masing.`,
a:`<table class="tbl"><tr><th style="width:38%">Kelemahan</th><th>Cara mengatasi</th></tr>
<tr><td><b>Prediksi mahal</b> &mdash; tiap prediksi menghitung jarak ke seluruh data latih. Contoh dari slide: 240 data latih &times; 10.000 atribut untuk satu prediksi.</td><td>Struktur pencarian (KD-tree, ball tree), <i>condensing</i> untuk membuang record redundan, atau reduksi dimensi dengan PCA.</td></tr>
<tr><td><b>Sensitif skala fitur</b></td><td>Normalisasi atau standardisasi sebelum menghitung jarak.</td></tr>
<tr><td><b>Sensitif noise dan outlier</b></td><td>Perbesar k, atau pakai <code>weights='distance'</code>.</td></tr>
<tr><td><b>Curse of dimensionality</b></td><td>Seleksi fitur atau reduksi dimensi.</td></tr>
<tr><td><b>Tidak menghasilkan model yang bisa dibaca</b></td><td>Pakai decision tree bila interpretasi diperlukan.</td></tr>
<tr><td><b>Pemilihan k tidak otomatis</b></td><td>Cross validation atas beberapa nilai k.</td></tr></table>`}},

tree:{
hitung:{q:`Tabel "Beli Laptop" berisi 8 data latih:
<table class="tbl"><tr><th></th><th>Harga</th><th>RAM</th><th>Garansi</th><th>Beli</th></tr>
<tr><td>D1</td><td>Murah</td><td>Besar</td><td>Ya</td><td>YA</td></tr>
<tr><td>D2</td><td>Murah</td><td>Kecil</td><td>Tidak</td><td>YA</td></tr>
<tr><td>D3</td><td>Sedang</td><td>Besar</td><td>Ya</td><td>YA</td></tr>
<tr><td>D4</td><td>Sedang</td><td>Kecil</td><td>Tidak</td><td>YA</td></tr>
<tr><td>D5</td><td>Mahal</td><td>Besar</td><td>Ya</td><td>TIDAK</td></tr>
<tr><td>D6</td><td>Mahal</td><td>Besar</td><td>Tidak</td><td>TIDAK</td></tr>
<tr><td>D7</td><td>Mahal</td><td>Kecil</td><td>Ya</td><td>YA</td></tr>
<tr><td>D8</td><td>Murah</td><td>Besar</td><td>Tidak</td><td>TIDAK</td></tr></table>
Bangun decision tree dengan Gini index, lalu prediksi <b>D9: Harga = Sedang, RAM = Besar, Garansi = Tidak</b>.`,
a:`<b>1. Gini node induk</b> &mdash; 5 YA : 3 TIDAK<br>
<span class="formula" style="font-size:16px">Gini = 1 &minus; (5/8)&sup2; &minus; (3/8)&sup2; = 1 &minus; 0,3906 &minus; 0,1406 = <b>0,4688</b></span>
<b>2. Gini berbobot tiap atribut</b>
<table class="tbl"><tr><th>Atribut</th><th>Rincian tiap nilai</th><th class="num">GI</th></tr>
<tr><td>Harga</td><td>Murah (2:1)=0,4444 &middot; Sedang (2:0)=0 &middot; Mahal (1:2)=0,4444</td><td class="num">0,3333</td></tr>
<tr class="hi"><td><b>RAM</b></td><td>Besar (2:3)=0,4800 &middot; <b>Kecil (3:0)=0</b></td><td class="num"><b>0,3000</b></td></tr>
<tr><td>Garansi</td><td>Ya (3:1)=0,3750 &middot; Tidak (2:2)=0,5000</td><td class="num">0,4375</td></tr></table>
<p class="small">Contoh perhitungan RAM: (5/8)(0,4800) + (3/8)(0) = 0,3000. <b>Perhatikan pembobotannya</b> &mdash; bukan (0,48+0)/2.</p>
<b>3. Root = RAM</b> (GI terkecil 0,3000). Cabang <b>Kecil</b> murni YA &rarr; langsung menjadi daun.
<p><b>4. Pecah cabang RAM = Besar</b> (D1, D3, D5, D6, D8 &mdash; 2 YA : 3 TIDAK, Gini 0,4800):<br>
GI(Harga | Besar) = <b>0,2000</b> &nbsp;&middot;&nbsp; GI(Garansi | Besar) = 0,2667 &rarr; pilih <b>Harga</b>.</p>
<b>5. Telusuri D9</b><br>
RAM = <b>Besar</b> &rarr; turun ke node Harga. Harga = <b>Sedang</b> &rarr; di cabang itu hanya ada D3 yang berlabel YA.
<p class="small"><b>Jawaban: Beli = YA.</b> Dua catatan yang menambah nilai: (a) atribut <b>Garansi milik D9 tidak pernah diperiksa</b> karena tidak berada di jalur itu; (b) daun Sedang hanya didukung <b>satu</b> data latih, jadi keputusannya lemah &mdash; menyebut hal ini menunjukkan kesadaran akan overfitting.</p>`},
jelaskan:{q:`Jelaskan algoritma pembentukan decision tree dan kriteria berhentinya.`,
a:`<ol>
<li>Tempatkan <b>seluruh data latih</b> di root.</li>
<li>Untuk <b>tiap atribut</b>, hitung impurity berbobot seandainya data dipecah dengan atribut itu: <code>GI(A) = &Sigma;<sub>v</sub> (n<sub>v</sub>/n) &middot; Gini(v)</code>.</li>
<li>Pilih atribut dengan <b>impurity terkecil</b> (setara dengan <i>information gain</i> terbesar) dan jadikan node keputusan; data terbagi ke cabang-cabangnya.</li>
<li><b>Ulangi secara rekursif</b> pada tiap cabang, hanya dengan atribut yang belum terpakai di jalur itu.</li>
</ol>
<p><b>Kriteria berhenti:</b> node sudah <b>murni</b> (impurity 0) &rarr; jadi daun; atribut habis &rarr; ambil kelas mayoritas; data di node habis; atau syarat pruning terpenuhi (kedalaman maksimum, jumlah minimum data per daun).</p>
<p>Sifatnya <b>greedy, top-down, divide and conquer</b>: pada tiap langkah dipilih yang terbaik saat itu tanpa menengok ke belakang, sehingga pohon yang dihasilkan belum tentu optimal secara global. Satu jalur root&rarr;daun setara dengan satu aturan <code>IF &hellip; AND &hellip; THEN kelas</code>.</p>`},
banding:{q:`Jelaskan perbedaan Gini index dan Entropy, serta perbedaan pre-pruning dan post-pruning.`,
a:`<table class="tbl"><tr><th></th><th>Gini</th><th>Entropy</th></tr>
<tr><td>Rumus</td><td>1 &minus; &Sigma;p<sub>i</sub>&sup2;</td><td>&minus;&Sigma;p<sub>i</sub> log&#8322; p<sub>i</sub></td></tr>
<tr><td>Nilai maksimum (2 kelas)</td><td class="num">0,5</td><td class="num">1,0</td></tr>
<tr><td>Biaya hitung</td><td>Lebih murah, tanpa logaritma</td><td>Lebih mahal</td></tr>
<tr><td>Dipakai di</td><td>CART (default sklearn)</td><td>ID3, C4.5</td></tr>
<tr><td>Hasil pohon</td><td colspan="2">Hampir selalu sama; perbedaannya jarang berarti dalam praktik</td></tr></table>
<p><b>Pre-pruning</b> (<i>early stopping</i>): pertumbuhan dihentikan saat pohon dibangun, lewat <code>max_depth</code> atau <code>min_samples_leaf</code>. Murah, tetapi berisiko berhenti sebelum menemukan split yang sebenarnya berguna.</p>
<p><b>Post-pruning</b>: pohon ditumbuhkan penuh lebih dulu, lalu cabang yang tidak memperbaiki kinerja pada data validasi dipangkas. Lebih mahal, tetapi umumnya menghasilkan pohon yang lebih baik karena keputusan memangkas dibuat dengan melihat akibatnya.</p>`},
cocok:{q:`Untuk data seperti apa decision tree cocok dipakai, dan kapan ia bukan pilihan yang tepat?`,
a:`<b>Cocok untuk:</b>
<ul>
<li><b>Campuran fitur kategorik dan numerik</b> &mdash; tidak perlu encoding maupun normalisasi, karena pemisahannya berbasis kesamaan nilai atau ambang, bukan jarak.</li>
<li><b>Hubungan non-linear dan interaksi antar fitur</b> &mdash; tiap split bersyarat pada split di atasnya, sehingga interaksi terbentuk sendiri.</li>
<li><b>Keputusan yang harus bisa dijelaskan</b> &mdash; pohon terbaca sebagai aturan if-then. Inilah alasan tree masih dipakai di perbankan dan asuransi meski ada model yang lebih akurat.</li>
<li><b>Data dengan nilai hilang atau skala tidak seragam</b> &mdash; relatif tahan karena tidak menghitung jarak.</li>
</ul>
<b>Kurang tepat bila:</b> batas kelas sebenarnya <b>miring atau diagonal</b> &mdash; pohon hanya bisa memotong sejajar sumbu, sehingga butuh banyak split bertingkat untuk meniru satu garis miring; atau bila datanya sangat timpang, karena perbaikan impurity menjadi nyaris tak terbaca.`},
kode:{q:`Jelaskan arti tiap argumen:<br><code>DecisionTreeClassifier(criterion='gini', max_depth=4, min_samples_leaf=5, ccp_alpha=0.01)</code>`,
a:`<ul>
<li><code>criterion='gini'</code> &mdash; ukuran impurity yang dipakai untuk memilih split. Alternatifnya <code>'entropy'</code>.</li>
<li><code>max_depth=4</code> &mdash; kedalaman maksimum pohon; bentuk <b>pre-pruning</b> yang paling sering dipakai. Nilai bakunya <code>None</code>, yang berarti pohon tumbuh sampai semua daun murni dan karena itu rawan overfitting.</li>
<li><code>min_samples_leaf=5</code> &mdash; sebuah daun minimal harus memuat 5 data. Mencegah daun yang hanya berisi satu titik noise, sekaligus membuat prediksi lebih stabil.</li>
<li><code>ccp_alpha=0.01</code> &mdash; kekuatan <b>post-pruning</b> berbasis <i>cost-complexity</i>. Makin besar nilainya, makin banyak cabang dipangkas. Nilai 0 berarti tidak ada post-pruning.</li>
</ul>
<p><b>Saat <code>fit</code>:</b> pohon dibangun secara rekursif seperti pada soal hitung. <b>Saat <code>predict</code>:</b> tiap baris hanya menelusuri <b>satu jalur</b> dari root ke daun &mdash; itulah sebabnya prediksi decision tree sangat cepat meski pelatihannya tidak.</p>`},
lemah:{q:`Sebutkan kelemahan decision tree beserta cara mengatasinya, dan jelaskan kelemahan mana yang melahirkan metode ensemble.`,
a:`<table class="tbl"><tr><th style="width:38%">Kelemahan</th><th>Cara mengatasi</th></tr>
<tr><td><b>Overfitting</b> bila dibiarkan tumbuh penuh</td><td>Pre-pruning atau post-pruning</td></tr>
<tr class="hi"><td><b>Tidak stabil</b> &mdash; perubahan kecil pada data latih bisa mengubah seluruh struktur pohon</td><td><b>Bagging dan Random Forest</b></td></tr>
<tr><td>Bias ke atribut dengan <b>banyak nilai unik</b></td><td>Gain Ratio (C4.5), atau kurangi kardinalitas</td></tr>
<tr><td>Lemah pada <b>class imbalance</b>: saat p sangat kecil, Gini &asymp; 2p sehingga perbaikan impurity nyaris tak terbaca</td><td><code>class_weight='balanced'</code>, resampling, metrik berbasis recall</td></tr>
<tr><td>Batas keputusan hanya <b>sejajar sumbu</b></td><td>SVM dengan kernel, atau tambahkan fitur turunan</td></tr></table>
<p><b>Yang melahirkan ensemble adalah ketidakstabilannya.</b> Justru karena satu pohon berubah drastis akibat perubahan kecil data, melatih banyak pohon di atas bootstrap yang sedikit berbeda menghasilkan error yang <b>tidak saling berkorelasi</b> &mdash; dan rata-rata dari error yang tidak berkorelasi akan saling meniadakan. Model yang stabil seperti k-NN tidak memperoleh manfaat sebesar itu.</p>`}},

svm:{
hitung:{q:`Sebuah SVM linear memiliki dua support vector: <b>x<sub>+</sub> = (4, 4)</b> berkelas +1 dan <b>x<sub>&minus;</sub> = (2, 2)</b> berkelas &minus;1.<br>Tentukan w dan b, hitung lebar margin, lalu klasifikasikan titik <b>(5, 3)</b> dan <b>(1, 4)</b>.`,
a:`<b>1. Arah w</b> &mdash; w tegak lurus hyperplane, jadi searah selisih kedua support vector: w = c&middot;(4&minus;2, 4&minus;2) = c&middot;(2, 2).
<p><b>2. Tentukan c dan b</b> dari syarat support vector <code>y(w&middot;x + b) = 1</code>:<br>
(4,4): 4c&middot;2 + b = 1 &rarr; 8c + b = 1<br>
(2,2): &minus;(2c&middot;2 + b) = 1 &rarr; 4c + b = &minus;1<br>
Kurangkan: 4c = 2 &rarr; <b>c = 0,5</b> &rarr; <b>w = (0,5; 0,5)</b>, lalu b = 1 &minus; 4 = <b>&minus;3</b>.</p>
<p>Hyperplane: <code>0,5 x<sub>1</sub> + 0,5 x<sub>2</sub> &minus; 3 = 0</code>, yaitu garis x<sub>1</sub> + x<sub>2</sub> = 6.</p>
<b>3. Lebar margin</b>
<span class="formula" style="font-size:16px">&#8214;w&#8214; = &radic;(0,5&sup2; + 0,5&sup2;) = &radic;0,5 = 0,7071 &nbsp;&rarr;&nbsp; margin = 2 / 0,7071 = <b>2,83</b></span>
<p class="small">Cek: jarak kedua support vector = &radic;(2&sup2;+2&sup2;) = &radic;8 = 2,83. Cocok, karena keduanya tepat berada di tepi margin.</p>
<b>4. Klasifikasi</b><br>
(5,3): 0,5(5) + 0,5(3) &minus; 3 = 2,5 + 1,5 &minus; 3 = <b>+1,00</b> &rarr; kelas <b>+1</b> (tepat di tepi margin)<br>
(1,4): 0,5(1) + 0,5(4) &minus; 3 = 0,5 + 2,0 &minus; 3 = <b>&minus;0,50</b> &rarr; kelas <b>&minus;1</b>
<p class="small">Nilai |w&middot;x+b| &lt; 1 berarti titik itu <b>berada di dalam margin</b> &mdash; pada hard margin hal ini tidak boleh terjadi, pada soft margin ia dikenai slack &xi;.</p>`},
jelaskan:{q:`Jelaskan cara kerja Support Vector Machine, mulai dari apa yang dioptimalkan sampai mengapa hanya sebagian data yang menentukan hasilnya.`,
a:`<ol>
<li>SVM mencari <b>hyperplane</b> <code>w&middot;x + b = 0</code> yang memisahkan dua kelas.</li>
<li>Hyperplane pemisah ada tak hingga banyak; SVM memilih yang <b>marginnya paling lebar</b>. Prinsip ini disebut <b>Structural Risk Minimization</b> &mdash; yang diminimalkan bukan hanya error pada data latih, melainkan batas atas error pada data baru.</li>
<li>Memaksimalkan margin <code>2/&#8214;w&#8214;</code> setara dengan meminimalkan <code>&frac12;&#8214;w&#8214;&sup2;</code> dengan kendala <code>y<sub>i</sub>(w&middot;x<sub>i</sub>+b) &ge; 1</code> &mdash; sebuah masalah <b>quadratic programming</b>.</li>
<li>Masalah itu diubah ke bentuk <b>dual</b> lewat pengali Lagrange. Bentuk dualnya hanya bergantung pada <b>dot product antar data</b>, dan inilah yang kelak memungkinkan kernel trick.</li>
<li>Pada solusinya, sebagian besar &alpha;<sub>i</sub> bernilai nol. Titik dengan <b>&alpha;<sub>i</sub> &gt; 0</b> disebut <b>support vector</b>, dan hanya titik itulah yang menyusun w = &Sigma; &alpha;<sub>i</sub> y<sub>i</sub> x<sub>i</sub>.</li>
</ol>
<p>Konsekuensinya: <b>membuang data yang bukan support vector tidak mengubah hasil sama sekali</b>. Dua hal lain yang layak disebut &mdash; fungsi dualnya memiliki <b>satu global maximum</b> sehingga tidak ada masalah local optimum seperti pada neural network, dan solusinya dapat dihitung secara efisien.</p>`},
banding:{q:`Jelaskan perbedaan hard margin dan soft margin, serta pengaruh nilai C yang besar dibanding yang kecil.`,
a:`<table class="tbl"><tr><th></th><th>Hard margin</th><th>Soft margin</th></tr>
<tr><td>Syarat data</td><td>Harus terpisah sempurna</td><td>Boleh tumpang tindih</td></tr>
<tr><td>Kendala</td><td>y(w&middot;x+b) &ge; 1</td><td>y(w&middot;x+b) &ge; 1 &minus; &xi;<sub>i</sub>, &xi;<sub>i</sub> &ge; 0</td></tr>
<tr><td>Fungsi tujuan</td><td>&frac12;&#8214;w&#8214;&sup2;</td><td>&frac12;&#8214;w&#8214;&sup2; + C &Sigma;&xi;<sub>i</sub></td></tr>
<tr><td>Risiko</td><td>Gagal total bila ada satu outlier</td><td>Terkendali lewat C</td></tr></table>
<p><b>Peran C.</b> C adalah harga yang dibayar untuk tiap pelanggaran margin.</p>
<ul>
<li><b>C besar</b> &rarr; pelanggaran sangat mahal &rarr; model memaksakan hampir semua titik benar &rarr; <b>margin sempit</b>, mendekati hard margin, <b>rawan overfitting</b>.</li>
<li><b>C kecil</b> &rarr; pelanggaran murah &rarr; model rela beberapa titik salah demi margin lebar &rarr; <b>lebih umum</b>, tetapi bila terlalu kecil menjadi underfitting.</li>
</ul>
<p class="small">C karena itu di-tuning lewat cross validation, bukan ditetapkan dari teori.</p>`},
cocok:{q:`Untuk data seperti apa Support Vector Machine cocok dipakai? <span class="small">(Tipe soal ini muncul di contoh soal nomor 3.)</span>`,
a:`<table class="tbl"><tr><th style="width:38%">Sifat data</th><th>Alasannya</th></tr>
<tr><td><b>Klasifikasi dua kelas</b></td><td>Prinsip dasarnya mencari satu hyperplane pemisah. Multiclass harus dirakit dari banyak SVM biner (One-vs-Rest, One-vs-One).</td></tr>
<tr class="hi"><td><b>Dimensi tinggi dengan sampel terbatas</b></td><td>Vapnik membuktikan tingkat generalisasi SVM <b>tidak dipengaruhi dimensi vektor input</b>, melainkan oleh lebar margin. SVM karena itu tahan terhadap <i>curse of dimensionality</i>. Contoh klasik: <b>data biomedis</b> &mdash; ribuan fitur, hanya puluhan pasien, dan mahal diperoleh.</td></tr>
<tr><td><b>Ada margin pemisah yang jelas</b></td><td>Yang dioptimalkan adalah lebar margin; bila kelas bertumpuk berat, margin kehilangan maknanya.</td></tr>
<tr><td><b>Linear maupun non-linear</b></td><td>Data non-linear ditangani <b>kernel trick</b>: dipetakan ke ruang berdimensi lebih tinggi sesuai <b>teori Cover</b>, tempat data menjadi terpisah secara linear.</td></tr>
<tr><td><b>Numerik dan ternormalisasi</b></td><td>Seluruh perhitungan berbasis dot product dan jarak, sehingga skala antar fitur harus sebanding.</td></tr>
<tr><td><b>Tidak harus terpisah sempurna</b></td><td>Soft margin dengan slack &xi; dan parameter C mengizinkan sebagian titik melanggar margin.</td></tr></table>
<p class="small"><b>Tutup dengan batasnya:</b> mahal untuk jumlah sampel yang sangat besar karena menyelesaikan quadratic programming, dan penanganan multiclass masih menjadi tema riset terbuka.</p>`},
kode:{q:`Jelaskan arti tiap argumen dan apa yang dimaksud "trick" pada kernel trick:<br><code>SVC(C=1.0, kernel='rbf', gamma='scale')</code>`,
a:`<ul>
<li><code>C=1.0</code> &mdash; penalti untuk tiap pelanggaran margin; mengatur tukar-ganti antara margin lebar dan kesalahan pada data latih.</li>
<li><code>kernel='rbf'</code> &mdash; fungsi kernel yang menggantikan dot product. RBF cocok untuk batas keputusan yang melingkar atau rumit dan merupakan pilihan praktis bila bentuk batasnya tidak diketahui.</li>
<li><code>gamma='scale'</code> &mdash; jangkauan pengaruh satu titik pada kernel RBF. Gamma besar &rarr; pengaruh tiap titik sangat lokal &rarr; batas berkelok dan rawan overfitting. <code>'scale'</code> berarti nilainya dihitung dari varians data.</li>
</ul>
<p><b>Mengapa disebut "trick".</b> Secara konsep data dipetakan ke ruang berdimensi lebih tinggi lewat &Phi;(x) agar terpisah linear. Namun <b>&Phi; tidak pernah dihitung</b>: menurut <b>teori Mercer</b>, dot product &Phi;(x<sub>i</sub>)&middot;&Phi;(x<sub>j</sub>) dapat langsung digantikan oleh sebuah fungsi kernel K(x<sub>i</sub>, x<sub>j</sub>) yang dihitung di ruang asal. Karena bentuk dual SVM hanya memerlukan dot product, manfaat dimensi tinggi diperoleh <b>tanpa pernah membayar biayanya</b>.</p>`},
lemah:{q:`Sebutkan kelemahan SVM beserta cara mengatasinya.`,
a:`<table class="tbl"><tr><th style="width:38%">Kelemahan</th><th>Cara mengatasi</th></tr>
<tr><td><b>Mahal pada data berukuran besar</b> &mdash; menyelesaikan quadratic programming berskala kuadratik sampai kubik terhadap jumlah sampel</td><td>Linear SVM dengan solver SGD, atau subsampling</td></tr>
<tr><td><b>Multiclass tidak langsung didukung</b></td><td>One-vs-Rest atau One-vs-One; masih menjadi tema riset terbuka</td></tr>
<tr><td>Pemilihan kernel, C dan gamma sulit</td><td>Grid search dengan cross validation</td></tr>
<tr><td>Tidak memberi probabilitas secara langsung</td><td>Kalibrasi Platt (<code>probability=True</code>), dengan biaya pelatihan tambahan</td></tr>
<tr><td>Sensitif terhadap skala fitur</td><td>Standardisasi sebelum melatih</td></tr>
<tr><td>Sulit ditafsirkan pada kernel non-linear</td><td>Pakai model berbasis pohon bila interpretasi wajib</td></tr></table>`}},
ens:{
hitung:{q:`Sebuah AdaBoost dilatih atas <b>10 data</b>. Pada iterasi pertama semua bobot sama, dan model lemah pertama <b>salah pada 3 data</b>.<br>Hitung &epsilon;<sub>1</sub>, &alpha;<sub>1</sub>, dan bobot tiap data setelah diperbarui.`,
a:`<b>1. Bobot awal</b> &mdash; D<sup>(1)</sup>(i) = 1/m = 1/10 = <b>0,1</b> untuk semua data.
<p><b>2. Error berbobot</b> &mdash; &epsilon; adalah <b>jumlah bobot</b> data yang salah, bukan cacahnya:<br>
&epsilon;<sub>1</sub> = 3 &times; 0,1 = <b>0,30</b></p>
<b>3. Bobot suara model</b>
<span class="formula" style="font-size:16px">&alpha;<sub>1</sub> = &frac12; ln((1 &minus; 0,30)/0,30) = &frac12; ln(2,3333) = &frac12;(0,8473) = <b>0,4236</b></span>
<b>4. Perbarui bobot</b> &mdash; salah dikali e<sup>&alpha;</sup>, benar dikali e<sup>&minus;&alpha;</sup><br>
e<sup>0,4236</sup> = 1,5275 &nbsp;&middot;&nbsp; e<sup>&minus;0,4236</sup> = 0,6547<br>
salah: 0,1 &times; 1,5275 = 0,15275 (3 data) &nbsp;&middot;&nbsp; benar: 0,1 &times; 0,6547 = 0,06547 (7 data)<br>
Z = 3(0,15275) + 7(0,06547) = 0,45825 + 0,45829 = <b>0,9165</b>
<p><b>5. Normalisasi</b><br>
salah: 0,15275 / 0,9165 = <b>0,1667</b> per data &rarr; total <b>0,50</b><br>
benar: 0,06547 / 0,9165 = <b>0,0714</b> per data &rarr; total <b>0,50</b></p>
<p class="small"><b>Pola yang layak disebut:</b> setelah pembaruan, bobot total data yang salah selalu menjadi tepat <b>0,5</b>, berapa pun nilai &epsilon;. Artinya model berikutnya menghadapi masalah yang "setengahnya adalah kesalahan model sebelumnya" &mdash; itulah cara boosting memaksa perhatian pada data sulit. Perhatikan juga: &epsilon; = 0,5 memberi &alpha; = 0, yaitu model setara tebakan acak tidak mendapat hak suara sama sekali.</p>`},
jelaskan:{q:`Jelaskan algoritma bagging, boosting dan stacking.`,
a:`<p><b>Bagging (Bootstrap Aggregating).</b> Dari data sumber berukuran m, buat <b>T subset</b> lewat bootstrap &mdash; sampling <b>dengan pengembalian</b>, distribusi uniform, P = 1/N untuk tiap objek. Latih satu model pada tiap subset; semuanya <b>paralel dan saling independen</b>. Gabungkan dengan <code>F(x) = sign(&Sigma; f<sub>i</sub>(x))</code>, yaitu <b>voting tanpa bobot</b>. Menekan <b>variance</b>. Tiap bootstrap rata-rata memuat <b>63,21%</b> data unik, karena peluang sebuah objek tidak pernah terpilih adalah (1&minus;1/N)<sup>N</sup> &rarr; 1/e &asymp; 0,368.</p>
<p><b>Boosting.</b> Inisialisasi bobot D<sup>(1)</sup>(i) = 1/m. Untuk t = 1&hellip;T: latih model lemah pada distribusi D<sup>(t)</sup> &rarr; hitung error berbobot &epsilon;<sub>t</sub> &rarr; hitung <code>&alpha;<sub>t</sub> = &frac12; ln((1&minus;&epsilon;<sub>t</sub>)/&epsilon;<sub>t</sub>)</code> &rarr; <b>naikkan bobot data yang salah</b> dan turunkan yang benar &rarr; normalisasi. Hasil akhir <code>F(x) = sign(&Sigma; &alpha;<sub>t</sub> f<sub>t</sub>(x))</code>, yaitu <b>voting berbobot akurasi</b>. Sifatnya <b>sekuensial</b> dan menekan <b>bias</b>.</p>
<p><b>Stacking.</b> Latih <b>beberapa model berbeda jenis</b> pada seluruh data (bukan subset) dan tuning masing-masing. Prediksi mereka kemudian menjadi <b>fitur masukan</b> bagi sebuah model baru, <i>meta-classifier</i>, yang belajar cara menggabungkannya. Bisa disusun berlapis.</p>`},
banding:{q:`Jelaskan perbedaan bagging, boosting dan stacking. <span class="small">Jawab per sumbu pembeda, bukan tiga uraian terpisah.</span>`,
a:`<table class="tbl"><tr><th>Sumbu pembeda</th><th>Bagging</th><th>Boosting</th><th>Stacking</th></tr>
<tr><td>Data tiap model</td><td>Bootstrap acak</td><td>Seluruh data, <b>bobot berubah</b></td><td>Seluruh data, sama</td></tr>
<tr><td>Jenis model</td><td>Sejenis</td><td>Sejenis (lemah)</td><td><b>Berbeda jenis</b></td></tr>
<tr><td>Urutan pelatihan</td><td><b>Paralel</b></td><td><b>Sekuensial</b></td><td>Paralel lalu meta</td></tr>
<tr><td>Cara menggabung</td><td>Voting setara</td><td>Voting berbobot &alpha;</td><td><b>Model lain yang belajar</b></td></tr>
<tr><td>Yang ditekan</td><td>Variance</td><td>Bias</td><td>Keduanya</td></tr>
<tr><td>Risiko utama</td><td>Tidak menolong bila model dasarnya stabil</td><td>Sensitif noise &amp; outlier</td><td>Meta-model ikut overfit</td></tr></table>
<p><b>Kalimat penutup yang paling padat:</b> bagging mengubah <i>datanya</i> dan menggabung dengan suara setara; boosting mengubah <i>bobot datanya</i> secara berurutan dan menggabung dengan suara berbobot; stacking membiarkan <i>sebuah model lain</i> belajar cara menggabungkan.</p>
<p class="small"><b>Random Forest</b> adalah bagging ditambah satu hal: pada <b>tiap node</b> hanya sebagian fitur acak yang boleh dipertimbangkan (m = &radic;M). Tujuannya menurunkan <b>korelasi error</b> antar pohon, karena bagging saja masih menghasilkan pohon yang mirip bila ada satu fitur yang sangat dominan.</p>`},
cocok:{q:`Kapan ensemble benar-benar menolong, dan kapan ia tidak? Sebutkan syaratnya.`,
a:`<b>Dua syarat yang harus dipenuhi bersama:</b>
<ol>
<li>Tiap model dasar harus <b>lebih baik dari tebakan acak</b> &mdash; akurasi &gt; 0,5 pada masalah dua kelas. Bila akurasinya di bawah 50%, menambah model justru <b>memperburuk</b> hasil: kurva akurasi ensemble berbalik turun. Inilah alasan definisi <i>weak learner</i> mensyaratkan hal itu.</li>
<li>Error antar model harus <b>tidak berkorelasi</b>. Kalau semua model salah pada data yang sama, voting tidak memperbaiki apa pun.</li>
</ol>
<p><b>Paling menolong pada model yang tidak stabil</b> seperti decision tree, karena ketidakstabilan itulah yang menghasilkan error tidak berkorelasi. Pada model stabil seperti k-NN, manfaatnya tipis.</p>
<p><b>Yang perlu dipertimbangkan saat memilih:</b> jumlah objek data (ratusan, ribuan, jutaan), jumlah fitur, dan jumlah kelas &mdash; ketiganya menentukan apakah biaya komputasi ensemble sepadan.</p>
<p class="small"><b>Harga yang dibayar:</b> interpretabilitas hilang dan biaya komputasi naik berlipat. Pada data kecil dan sederhana, satu model yang di-tuning baik sering sudah cukup.</p>`},
kode:{q:`Jelaskan arti <code>base_classifier</code>, <code>n_estimators</code> dan <code>learning_rate</code>:<br><code>AdaBoostClassifier(base_classifier, n_estimators=50, learning_rate=1.0, random_state=42)</code> <span class="small">(Tipe soal ini muncul di contoh soal nomor 5b.)</span>`,
a:`<ul>
<li><b><code>base_classifier</code></b> &mdash; model lemah yang dipakai berulang sebagai batu bata ensemble, yaitu <b>f<sub>t</sub></b> pada algoritma AdaBoost. Nilai baku sklearn adalah <i>decision stump</i>, yaitu pohon dengan <code>max_depth=1</code>. Syaratnya hanya dua: akurasinya harus <b>&gt; 0,5</b>, dan ia harus bisa menerima <b>bobot sampel</b> karena boosting bekerja dengan mengubah bobot data.</li>
<li><b><code>n_estimators=50</code></b> &mdash; <b>jumlah maksimum model lemah</b> yang dilatih secara berurutan, yaitu <b>T</b>. Disebut maksimum karena proses bisa berhenti lebih awal bila error sudah nol. Sesuai slide: 50 model umumnya sudah cukup, menambah sampai 100 tidak lagi menaikkan akurasi secara berarti.</li>
<li><b><code>learning_rate=1.0</code></b> &mdash; faktor penyusut yang mengalikan <b>kontribusi &alpha;<sub>t</sub></b> tiap model terhadap keputusan akhir. Makin kecil nilainya, makin sedikit sumbangan tiap model, sehingga <b>dibutuhkan n_estimators lebih banyak</b> &mdash; tetapi hasilnya lebih tahan overfitting. Keduanya <b>saling tukar</b> dan biasanya di-tuning berpasangan.</li>
<li><code>random_state=42</code> &mdash; bukan parameter model, hanya untuk <b>reproduksibilitas</b> hasil.</li>
</ul>`},
lemah:{q:`Sebutkan kelemahan metode ensemble, dan jelaskan satu kasus nyata ketika ensemble justru lebih buruk daripada satu model tunggal.`,
a:`<table class="tbl"><tr><th style="width:38%">Kelemahan</th><th>Cara mengatasi</th></tr>
<tr><td><b>Interpretabilitas hilang</b> &mdash; ratusan pohon tidak bisa dibaca sebagai aturan</td><td><i>Feature importance</i>, SHAP, atau pakai satu pohon untuk penjelasan</td></tr>
<tr><td>Biaya pelatihan dan prediksi naik berlipat</td><td>Batasi jumlah model; boosting modern seperti LightGBM jauh lebih efisien</td></tr>
<tr><td><b>Boosting sensitif noise dan outlier</b> &mdash; karena bobot data yang salah justru dinaikkan, label yang keliru akan terus dikejar</td><td>Bersihkan data, batasi kedalaman model lemah, kecilkan learning rate</td></tr>
<tr><td>Meta-model stacking ikut overfit</td><td>Latih meta-model dengan prediksi <i>out-of-fold</i>, bukan prediksi pada data latih</td></tr></table>
<p><b>Kasus nyata dari notebook hackathon kelas ini.</b> Pada Spaceship Titanic, <i>soft voting</i> atas LightGBM + XGBoost + CatBoost menghasilkan CV <b>0,8101</b>, sedangkan <b>CatBoost sendirian 0,8140</b>. Merata-ratakan tiga model <b>menarik turun anggota terbaiknya</b>: dua model yang lebih lemah ikut menyumbang suara setara, dan karena error ketiganya cukup berkorelasi (sama-sama gradient boosting atas fitur yang sama), tidak ada error yang saling meniadakan untuk menutup kerugian itu.</p>
<p class="small">Pelajarannya: ensemble bukan jaminan. Selalu bandingkan skor CV ensemble dengan skor anggota terbaiknya sebelum memakainya.</p>`}},

nb:{
hitung:{q:`Dengan tabel "Beli Laptop" yang sama (8 data: D1 Murah/Besar/Ya=YA, D2 Murah/Kecil/Tidak=YA, D3 Sedang/Besar/Ya=YA, D4 Sedang/Kecil/Tidak=YA, D5 Mahal/Besar/Ya=TIDAK, D6 Mahal/Besar/Tidak=TIDAK, D7 Mahal/Kecil/Ya=YA, D8 Murah/Besar/Tidak=TIDAK),<br>prediksi <b>D9: Harga = Sedang, RAM = Besar, Garansi = Tidak</b> dengan Naive Bayes + Laplace smoothing.`,
a:`<b>1. Banyak kategori tiap atribut</b> &mdash; Harga: 3 (Murah/Sedang/Mahal), RAM: 2, Garansi: 2. Nilai inilah yang masuk ke penyebut.
<span class="formula" style="font-size:15px">P(x<sub>i</sub>|y) = (count + 1) / (n<sub>y</sub> + k<sub>i</sub>)</span>
<b>2. Hitung tiap suku</b> &mdash; kelas YA ada 5 data (D1,D2,D3,D4,D7), TIDAK ada 3 (D5,D6,D8)
<table class="tbl"><tr><th>Suku</th><th>YA (n = 5)</th><th>TIDAK (n = 3)</th></tr>
<tr><td>Prior</td><td>5/8 = 0,6250</td><td>3/8 = 0,3750</td></tr>
<tr><td>Harga = Sedang <span class="small">(k=3)</span></td><td>(2+1)/(5+3) = 0,3750</td><td><b>(0+1)/(3+3) = 0,1667</b></td></tr>
<tr><td>RAM = Besar <span class="small">(k=2)</span></td><td>(2+1)/(5+2) = 0,4286</td><td>(3+1)/(3+2) = 0,8000</td></tr>
<tr><td>Garansi = Tidak <span class="small">(k=2)</span></td><td>(2+1)/(5+2) = 0,4286</td><td>(2+1)/(3+2) = 0,6000</td></tr>
<tr class="hi"><td><b>Hasil kali</b></td><td><b>0,043048</b></td><td><b>0,030000</b></td></tr>
<tr><td>Setelah dinormalisasi</td><td><b>58,9%</b></td><td>41,1%</td></tr></table>
<p class="small"><b>Jawaban: Beli = YA</b>, dengan keyakinan 58,9%.</p>
<p><b>Dua hal yang menambah nilai.</b> (a) Tanpa Laplace smoothing, P(Harga=Sedang | TIDAK) = 0/3 = <b>0</b> &mdash; seluruh perkalian untuk kelas TIDAK menjadi nol dan kelas itu tersingkir hanya karena satu kombinasi tidak pernah muncul di data latih. Inilah <i>zero-frequency problem</i>. (b) Decision tree pada tabel yang sama juga menjawab <b>YA</b>, tetapi lewat jalan berbeda: pohon hanya memeriksa RAM lalu Harga dan mengabaikan Garansi, sedangkan Naive Bayes menimbang ketiga atribut sekaligus.</p>`},
jelaskan:{q:`Jelaskan cara kerja Naive Bayes dan mengapa ia disebut "naive".`,
a:`<p>Naive Bayes adalah pengklasifikasi <b>probabilistik</b> berdasarkan teorema Bayes:</p>
<span class="formula" style="font-size:16px">P(y | x) = P(y) &middot; P(x | y) / P(x) &nbsp;&prop;&nbsp; P(y) &middot; P(x<sub>1</sub>,&hellip;,x<sub>n</sub> | y)</span>
<p>Penyebut P(x) sama untuk semua kelas, jadi boleh diabaikan saat membandingkan.</p>
<p><b>Mengapa "naive".</b> Menghitung P(x<sub>1</sub>,&hellip;,x<sub>n</sub> | y) secara utuh memerlukan data yang sangat banyak karena jumlah kombinasi tumbuh eksponensial. Naive Bayes memotongnya dengan satu asumsi penyederhana: <b>semua fitur saling bebas bila kelasnya sudah diketahui</b>. Peluang gabungan pun menjadi perkalian:</p>
<span class="formula" style="font-size:16px">&#375; = argmax<sub>y</sub> P(y) &prod;<sub>i</sub> P(x<sub>i</sub> | y)</span>
<p>Asumsi itu hampir selalu salah di dunia nyata &mdash; karena itu disebut naif &mdash; tetapi hasilnya tetap sering baik, sebab yang dibutuhkan hanyalah <b>urutan</b> posterior antar kelas yang benar, bukan nilai probabilitasnya yang akurat.</p>
<p><b>Saat pelatihan</b> yang dihitung hanyalah frekuensi: prior tiap kelas dan probabilitas bersyarat tiap kategori. Tidak ada iterasi dan tidak ada optimasi.</p>`},
banding:{q:`Jelaskan perbedaan CategoricalNB, GaussianNB, MultinomialNB dan BernoulliNB, serta perbedaan Naive Bayes dengan decision tree.`,
a:`<table class="tbl"><tr><th>Varian</th><th>Untuk fitur</th><th>Contoh</th></tr>
<tr><td><code>CategoricalNB</code></td><td>Kategorik berkode integer</td><td>Cuaca, merek, golongan</td></tr>
<tr><td><code>GaussianNB</code></td><td>Numerik kontinu, diasumsikan berdistribusi normal</td><td>Tinggi badan, suhu</td></tr>
<tr><td><code>MultinomialNB</code></td><td>Cacah kemunculan</td><td>Frekuensi kata pada dokumen</td></tr>
<tr><td><code>BernoulliNB</code></td><td>Biner ada / tidak ada</td><td>Kata muncul atau tidak</td></tr></table>
<p class="small">Pemilihannya ditentukan oleh <b>tipe fitur</b>, bukan tipe target.</p>
<p><b>vs Decision Tree.</b> Naive Bayes memakai <b>semua atribut sekaligus</b> dan menghasilkan probabilitas; pohon memakai <b>sebagian atribut secara berurutan</b> dan menghasilkan aturan yang bisa dibaca. Pohon memodelkan interaksi antar fitur dengan sendirinya, Naive Bayes justru mengasumsikan tidak ada interaksi.</p>
<p><b>vs k-NN.</b> Naive Bayes adalah <i>eager learner</i> &mdash; model terbentuk saat pelatihan dan prediksinya murah. k-NN adalah <i>lazy learner</i> &mdash; tidak ada pelatihan tetapi prediksinya mahal.</p>`},
cocok:{q:`Untuk data seperti apa Naive Bayes cocok dipakai?`,
a:`<ul>
<li><b>Fitur kategorik atau berupa cacah</b> &mdash; karena yang diestimasi adalah frekuensi tiap kategori per kelas.</li>
<li><b>Data latih sedikit</b> &mdash; hanya memerlukan estimasi frekuensi, bukan optimasi parameter, sehingga tetap stabil pada data kecil tempat model lain sudah overfit.</li>
<li><b>Jumlah fitur sangat banyak</b> &mdash; asumsi kebebasan membuat biaya tumbuh linear terhadap jumlah fitur, bukan eksponensial. Inilah sebabnya ia menjadi pilihan klasik untuk klasifikasi teks dan filter spam, yang fiturnya puluhan ribu kata.</li>
<li><b>Butuh baseline cepat</b> &mdash; pelatihannya hampir seketika, jadi berguna sebagai pembanding sebelum mencoba model berat.</li>
<li><b>Fitur relatif tidak saling berkorelasi</b> &mdash; makin dekat kenyataan dengan asumsinya, makin baik hasilnya.</li>
</ul>
<p class="small">Satu syarat teknis: <code>CategoricalNB</code> menuntut fitur <b>sudah dikodekan sebagai integer</b> 0, 1, 2, &hellip; misalnya lewat <code>OrdinalEncoder</code>, bukan string mentah.</p>`},
kode:{q:`Jelaskan cara kerja metode pada potongan kode berikut: <span class="small">(Tipe soal ini muncul di contoh soal nomor 4.)</span><br><code>from sklearn import naive_bayes<br>nb = naive_bayes.CategoricalNB()<br>nb.fit(X_train, y_train)<br>y_pred = nb.predict(X_test)</code>`,
a:`<ol>
<li><b>Metodenya</b> adalah <b>Naive Bayes untuk fitur kategorik</b>. <code>CategoricalNB</code> mensyaratkan tiap fitur sudah dikodekan sebagai bilangan bulat 0, 1, 2, &hellip; (misalnya lewat <code>OrdinalEncoder</code>), bukan string mentah.</li>
<li><b>Dasar teorinya:</b> P(y|x) &prop; P(y) &middot; P(x<sub>1</sub>,&hellip;,x<sub>n</sub>|y). Penyebut Bayes sama untuk semua kelas sehingga dapat diabaikan.</li>
<li><b>Asumsi naive:</b> semua fitur dianggap saling bebas bila kelasnya diketahui, sehingga peluang gabungan menjadi perkalian &rarr; <code>&#375; = argmax<sub>y</sub> P(y) &prod; P(x<sub>i</sub>|y)</code>.</li>
<li><b><code>nb.fit()</code></b> menghitung <b>prior</b> P(y) dari proporsi kelas dan <b>probabilitas bersyarat</b> tiap kategori fitur pada tiap kelas. <b>Tidak ada iterasi dan tidak ada optimasi &mdash; hanya menghitung frekuensi.</b> Itulah yang membuat pelatihannya sangat cepat.</li>
<li><b><code>nb.predict()</code></b> menghitung posterior tiap kelas untuk tiap baris uji, lalu mengambil kelas dengan nilai terbesar.</li>
<li><b>Laplace smoothing</b> &mdash; parameter <code>alpha</code> yang nilai bakunya 1 ditambahkan pada tiap cacah, agar kategori yang tidak pernah muncul di data latih tidak membuat seluruh perkalian menjadi nol (<i>zero-frequency problem</i>).</li>
</ol>
<p class="small"><b>Tutup dengan satu kelebihan dan satu batas:</b> sangat cepat dan tetap bekerja pada data latih sedikit maupun fitur banyak; tetapi asumsi kebebasan antar fitur jarang benar dalam praktik.</p>`},
lemah:{q:`Sebutkan kelemahan Naive Bayes beserta cara mengatasinya.`,
a:`<table class="tbl"><tr><th style="width:38%">Kelemahan</th><th>Cara mengatasi</th></tr>
<tr><td><b>Asumsi kebebasan antar fitur jarang benar</b> &mdash; pada data Beli Laptop, Harga dan RAM jelas berkaitan</td><td>Buang fitur yang sangat berkorelasi, atau pindah ke model yang memang memodelkan interaksi seperti tree</td></tr>
<tr><td><b>Zero frequency</b> &mdash; satu kategori yang tak pernah muncul mematikan seluruh perkalian</td><td>Laplace smoothing lewat parameter <code>alpha</code></td></tr>
<tr><td>Probabilitasnya <b>terlalu yakin</b> &mdash; sering mendekati 0 atau 1 karena mengalikan banyak suku</td><td>Pakai keluarannya untuk <b>mengurutkan</b>, bukan sebagai nilai probabilitas apa adanya; atau kalibrasi</td></tr>
<tr><td>Kategori baru muncul saat prediksi</td><td>Tetapkan <code>min_categories</code>, atau kelompokkan kategori langka menjadi "lainnya"</td></tr>
<tr><td>Fitur kontinu harus didiskretkan atau diasumsikan normal</td><td>Pakai <code>GaussianNB</code>, atau binning yang dipilih lewat validasi</td></tr></table>`}},

clu:{
hitung:{q:`Titik data: <b>(2,2) (3,3) (2,4) (8,8) (9,7) (8,6)</b>. Jalankan K-Means dengan <b>k = 2</b> dan centroid awal <b>C1 = (2,2)</b>, <b>C2 = (8,8)</b>.<br>Tunjukkan satu iterasi penuh, hitung centroid baru dan WCSS, lalu periksa apakah sudah konvergen.`,
a:`<b>1. Tetapkan tiap titik ke centroid terdekat</b>
<table class="tbl"><tr><th>Titik</th><th class="num">d ke C1 (2,2)</th><th class="num">d ke C2 (8,8)</th><th>Masuk</th></tr>
<tr><td>(2,2)</td><td class="num">0,000</td><td class="num">8,485</td><td>C1</td></tr>
<tr><td>(3,3)</td><td class="num">1,414</td><td class="num">7,071</td><td>C1</td></tr>
<tr><td>(2,4)</td><td class="num">2,000</td><td class="num">7,211</td><td>C1</td></tr>
<tr><td>(8,8)</td><td class="num">8,485</td><td class="num">0,000</td><td>C2</td></tr>
<tr><td>(9,7)</td><td class="num">8,602</td><td class="num">1,414</td><td>C2</td></tr>
<tr><td>(8,6)</td><td class="num">7,211</td><td class="num">2,000</td><td>C2</td></tr></table>
<p><b>2. Hitung centroid baru</b> = rata-rata anggotanya<br>
C1 = ((2+3+2)/3, (2+3+4)/3) = <b>(2,333; 3,000)</b><br>
C2 = ((8+9+8)/3, (8+7+6)/3) = <b>(8,333; 7,000)</b></p>
<b>3. WCSS</b> &mdash; jumlah jarak <b>kuadrat</b> tiap titik ke centroid klusternya
<span class="formula" style="font-size:15px">WCSS = &Sigma;<sub>cluster</sub> &Sigma;<sub>anggota</sub> &#8214;x &minus; c&#8214;&sup2;</span>
C1: (2,2)&rarr;1,0 + (3,3)&rarr;0,4449 + (2,4)&rarr;1,1109 = 2,667<br>
C2: (8,8)&rarr;1,1109 + (9,7)&rarr;0,4449 + (8,6)&rarr;1,1109 = 2,667<br>
<b>WCSS total = 5,333</b>
<p><b>4. Periksa konvergensi.</b> Jalankan iterasi kedua dengan centroid baru: tiap titik tetap berada di kluster yang sama, sehingga centroid tidak berubah lagi &rarr; <b>konvergen setelah satu iterasi</b>.</p>
<p class="small"><b>Yang menambah nilai:</b> sebutkan bahwa hasil ini bergantung pada centroid awal. Seandainya C1 dan C2 dipilih berdekatan, misalnya (2,2) dan (3,3), seluruh kelompok kanan akan jatuh ke satu centroid dan hasilnya berbeda &mdash; itulah <b>sensitivitas terhadap inisialisasi</b>, yang diatasi dengan k-means++ atau <code>n_init</code> yang banyak.</p>`},
jelaskan:{q:`Jelaskan apa yang dimaksud clustering, tiga hal yang dibutuhkannya, dan kriteria berhenti K-Means.`,
a:`<p><b>Clustering</b> adalah tugas <b>unsupervised</b>: mengelompokkan data sehingga objek dalam satu kelompok lebih mirip satu sama lain dibanding dengan objek di kelompok lain, <b>tanpa label apa pun</b>.</p>
<p class="small">Analogi dari video kuliah: ada 50 mahasiswa, dosen hanya berkata "buat tiga kelompok" &mdash; tidak menentukan siapa masuk mana dan tidak menentukan jumlah anggotanya. Jumlah kelompok diberikan, isinya ditemukan sendiri.</p>
<b>Tiga hal yang dibutuhkan:</b>
<ol><li>Ukuran <b>kemiripan atau jarak</b> antar objek.</li>
<li><b>Kriteria</b> yang menyatakan pengelompokan seperti apa yang dianggap baik.</li>
<li><b>Algoritma</b> untuk mencapai kriteria itu.</li></ol>
<b>Algoritma K-Means:</b> tentukan k &rarr; pilih k centroid awal &rarr; tetapkan tiap titik ke centroid terdekat &rarr; hitung ulang centroid sebagai rata-rata anggota &rarr; ulangi.
<p><b>Tiga kriteria berhenti:</b> (1) tidak ada lagi (atau minimum) perpindahan anggota antar kluster; (2) centroid tidak berubah secara berarti; (3) penurunan SSE/WCSS sudah di bawah ambang tertentu.</p>
<p class="small">Catatan sejarah yang sering dikutip: ide clustering pertama dipakai <b>John Snow</b>, dokter di London, yang memplot lokasi kematian akibat kolera di peta dan menemukan pompa air yang menjadi sumbernya.</p>`},
banding:{q:`Jelaskan perbedaan K-Means, hierarchical clustering dan DBSCAN. Sertakan juga perbedaan linkage single, complete dan average.`,
a:`<table class="tbl"><tr><th></th><th>K-Means</th><th>Hierarchical</th><th>DBSCAN</th></tr>
<tr><td>Masukan</td><td><b>k</b></td><td>Linkage dan titik potong</td><td><b>&epsilon;, minPts</b></td></tr>
<tr><td>Bentuk kluster</td><td>Bulat, cenderung seukuran</td><td>Bebas, bertingkat</td><td><b>Sembarang</b></td></tr>
<tr><td>Penanganan noise</td><td>Dipaksa masuk</td><td>Dipaksa masuk</td><td><b>Ditandai sebagai noise</b></td></tr>
<tr><td>Hasil bila diulang</td><td>Berubah (centroid acak)</td><td>Tetap</td><td>Tetap</td></tr>
<tr><td>Biaya</td><td>Ringan, O(nkt)</td><td>Berat, O(n&sup2; log n)</td><td>Sedang</td></tr></table>
<p><b>Kalimat pembeda yang paling sering diminta:</b> K-Means memasukkan <b>semua</b> titik ke kluster yang jumlahnya sudah ditentukan di muka, meski ada titik yang sebenarnya tidak pantas masuk mana pun &mdash; ia "memaksa". DBSCAN membiarkan titik semacam itu menjadi <b>noise</b>.</p>
<p><b>Linkage</b> menentukan bagaimana jarak antar <i>kluster</i> diukur: <b>single</b> = jarak dua anggota <b>terdekat</b>, cenderung menghasilkan kluster memanjang seperti rantai; <b>complete</b> = jarak dua anggota <b>terjauh</b>, menghasilkan kluster kompak; <b>average</b> = rata-rata seluruh pasangan, kompromi keduanya. Mengganti linkage dapat mengubah urutan penggabungan dan bentuk dendrogram secara menyeluruh.</p>`},
cocok:{q:`Kapan memilih K-Means, hierarchical, atau DBSCAN? Jelaskan juga cara menentukan nilai k.`,
a:`<ul>
<li><b>K-Means</b> &mdash; kluster diperkirakan bulat dan berukuran mirip, data besar sehingga biaya komputasi penting, dan k sudah diketahui atau bisa diperkirakan. Fitur harus numerik dan ternormalisasi.</li>
<li><b>Hierarchical</b> &mdash; ingin melihat <b>struktur bertingkat</b> dan memutuskan jumlah kluster <i>setelah</i> melihat dendrogram. Cocok untuk data yang relatif kecil karena biayanya kuadratik.</li>
<li><b>DBSCAN</b> &mdash; bentuk kluster tidak beraturan (memanjang, melengkung, bersarang), <b>ada outlier yang justru ingin dipisahkan</b>, dan jumlah kluster tidak diketahui.</li>
</ul>
<p><b>Menentukan k dengan Elbow Method:</b> jalankan K-Means untuk beberapa nilai k, plot WCSS terhadap k, lalu cari titik "siku" tempat penurunan WCSS mulai melandai.</p>
<p class="small"><b>Jebakan yang wajib disebut:</b> yang dicari <b>bukan WCSS terkecil</b>. Setiap penambahan kluster selalu menurunkan WCSS, dan bila tiap titik menjadi klusternya sendiri maka WCSS = 0 &mdash; yang jelas tidak berguna. Yang dicari adalah titik tempat tambahan kluster berhenti memberi perbaikan berarti.</p>`},
kode:{q:`Jelaskan arti tiap argumen, dan apa arti label <code>-1</code> pada hasil DBSCAN:<br><code>KMeans(n_clusters=3, init='k-means++', n_init=10)</code><br><code>DBSCAN(eps=0.5, min_samples=5)</code>`,
a:`<b><code>KMeans</code></b>
<ul>
<li><code>n_clusters=3</code> &mdash; nilai <b>k</b>, jumlah kluster yang harus dibentuk. Harus ditentukan di muka.</li>
<li><code>init='k-means++'</code> &mdash; cara memilih centroid awal: titik pertama acak, berikutnya dipilih dengan peluang sebanding jarak kuadrat ke centroid terdekat, sehingga centroid awal cenderung tersebar. Mengurangi risiko hasil buruk akibat inisialisasi.</li>
<li><code>n_init=10</code> &mdash; seluruh algoritma diulang 10 kali dengan inisialisasi berbeda, lalu diambil hasil dengan <b>WCSS terkecil</b>. Parameter ini ada justru karena K-Means sensitif terhadap centroid awal.</li>
</ul>
<b><code>DBSCAN</code></b>
<ul>
<li><code>eps=0.5</code> &mdash; radius ketetanggaan &epsilon;. Terlalu kecil &rarr; semuanya menjadi noise; terlalu besar &rarr; semua kluster menyatu.</li>
<li><code>min_samples=5</code> &mdash; minPts, jumlah minimum titik dalam radius &epsilon; (<b>termasuk titik itu sendiri</b>) agar sebuah titik disebut <i>core</i>.</li>
<li><b><code>labels_ = -1</code></b> berarti titik itu <b>noise</b>, bukan kluster bernomor &minus;1. Kemampuan menandai noise inilah pembeda utama DBSCAN dari K-Means.</li>
</ul>`},
lemah:{q:`Sebutkan kelemahan K-Means beserta cara mengatasinya, lalu jelaskan mengapa K-Means tetap paling banyak dipakai.`,
a:`<table class="tbl"><tr><th style="width:38%">Kelemahan</th><th>Cara mengatasi</th></tr>
<tr><td><b>k harus ditentukan di muka</b></td><td>Elbow method, silhouette, atau pakai DBSCAN yang tidak memerlukannya</td></tr>
<tr class="hi"><td><b>Sensitif terhadap centroid awal</b> &mdash; dijalankan dua kali bisa memberi hasil berbeda</td><td><code>k-means++</code>, dan <code>n_init</code> besar lalu ambil WCSS terbaik</td></tr>
<tr><td>Sensitif outlier, karena centroid adalah <b>rata-rata</b></td><td>K-Medoids yang memakai titik nyata sebagai pusat, atau buang outlier lebih dulu</td></tr>
<tr><td>Hanya cocok untuk kluster <b>bulat dan seukuran</b></td><td>DBSCAN atau Gaussian Mixture Model</td></tr>
<tr><td>Semua titik <b>dipaksa</b> masuk kluster</td><td>DBSCAN, yang mengenal konsep noise</td></tr>
<tr><td>Hasilnya sulit dievaluasi tanpa label</td><td>Langkah setelah clustering <b>selalu interpretasi</b> oleh ahli bidangnya</td></tr></table>
<p><b>Mengapa tetap dipakai.</b> Walaupun kelemahannya banyak, K-Means tetap paling banyak dipakai karena <b>sederhana dan efisien</b>, dan karena pada clustering tidak ada kebenaran yang bisa dibandingkan &mdash; <i>no one knows the correct cluster</i> &mdash; sehingga tidak ada bukti jelas bahwa metode lain memberi hasil yang lebih benar.</p>`}},

fra:{
hitung:{q:`Dari <b>10.000 transaksi</b>, <b>100</b> di antaranya benar-benar fraud. Model menandai <b>400 transaksi</b> sebagai fraud, dan <b>80</b> di antaranya memang fraud.<br>Susun confusion matrix, hitung precision, recall, F1 dan akurasi. Bandingkan dengan model yang menjawab "bukan fraud" untuk semua transaksi.`,
a:`<b>1. Confusion matrix</b><br>
TP = 80 &nbsp;&middot;&nbsp; FP = 400 &minus; 80 = <b>320</b> &nbsp;&middot;&nbsp; FN = 100 &minus; 80 = <b>20</b> &nbsp;&middot;&nbsp; TN = 10.000 &minus; 100 &minus; 320 = <b>9.580</b>
<table class="tbl"><tr><th></th><th>Prediksi fraud</th><th>Prediksi normal</th></tr>
<tr><td><b>Fraud</b></td><td>TP = 80</td><td>FN = 20</td></tr>
<tr><td><b>Normal</b></td><td>FP = 320</td><td>TN = 9.580</td></tr></table>
<b>2. Metrik</b><br>
Precision = 80/400 = <b>20,0%</b> &mdash; dari yang ditandai fraud, hanya seperlima yang benar<br>
Recall = 80/100 = <b>80,0%</b> &mdash; empat per lima fraud berhasil tertangkap<br>
F1 = 2(0,20)(0,80)/(0,20+0,80) = 0,32/1,00 = <b>0,32</b><br>
Akurasi = (80 + 9.580)/10.000 = <b>96,6%</b>
<p><b>3. Bandingkan dengan model malas</b> yang menjawab "bukan fraud" untuk semua transaksi:<br>
Akurasi = 9.900/10.000 = <b>99,0%</b> &mdash; <b>lebih tinggi</b> daripada model yang sebenarnya bekerja.<br>
Recall = 0/100 = <b>0%</b> &mdash; tidak satu pun fraud tertangkap.</p>
<p class="small"><b>Kesimpulan yang harus ditulis:</b> pada data yang sangat timpang, <b>akurasi menyesatkan</b>. Metrik yang dipakai haruslah precision, recall, F1 atau AUC-PR. Dan karena precision hanya 20%, keluaran model yang berguna bukan keputusan ya/tidak, melainkan <b>daftar alert yang terurut menurut skor</b>, agar analis memeriksa yang paling mungkin fraud lebih dulu.</p>`},
jelaskan:{q:`Jelaskan cara kerja Isolation Forest dan bagaimana pipeline deteksi fraud dapat berjalan ketika belum ada label sama sekali.`,
a:`<p><b>Cara kerja Isolation Forest.</b> Dibangun banyak pohon dengan memilih <b>fitur dan titik potong secara acak</b>, bukan berdasarkan impurity. Sebuah titik terus dipisahkan sampai terisolasi sendirian. Gagasannya: <b>anomali lebih mudah diisolasi</b> &mdash; karena nilainya jauh dari kerumunan, ia terpisah pada kedalaman kecil, sedangkan titik normal memerlukan banyak potongan.</p>
<span class="formula" style="font-size:15px">s(x) = 2<sup>&minus;E[h(x)] / c(n)</sup></span>
<p>h(x) adalah kedalaman rata-rata untuk mengisolasi x, dan c(n) kedalaman rata-rata pada pohon pencarian biner berukuran n &mdash; pembagi ini membuat skor bisa dibandingkan antar ukuran data. <b>s mendekati 1</b> berarti anomali; <b>s sekitar 0,5</b> berarti normal.</p>
<b>Pipeline tanpa label:</b>
<ol>
<li>Jalankan Isolation Forest pada transaksi untuk memberi <b>skor anomali</b> &mdash; tidak memerlukan label sama sekali.</li>
<li><b>Urutkan</b> transaksi menurut skor, ambil yang teratas sebagai <i>alert</i>.</li>
<li><b>Analis me-review</b> alert tersebut. Keputusan analis itulah yang menjadi <b>label pertama</b>.</li>
<li>Setelah label terkumpul cukup, latih model <b>supervised</b> (tree atau ensemble) yang jauh lebih tajam.</li>
<li><b>Latih ulang berkala</b>, karena pola fraud berubah begitu pelakunya menyadari sudah terdeteksi (<i>concept drift</i>).</li>
</ol>
<p class="small">Yang perlu jujur disebut: model hanya memindahkan kandidat ke urutan atas. <b>Analislah yang mengerjakan bagian sulitnya</b>, dan kapasitas review mereka adalah batas nyata sistem ini.</p>`},
banding:{q:`Jelaskan perbedaan pendekatan berbasis aturan (rule-based) dan machine learning untuk deteksi fraud, serta perbedaan pendekatan supervised dan unsupervised.`,
a:`<table class="tbl"><tr><th></th><th>Rule-based</th><th>Machine learning</th></tr>
<tr><td>Dibuat oleh</td><td>Pakar, ditulis manual</td><td>Dipelajari dari data</td></tr>
<tr><td>Interaksi antar fitur</td><td>Sulit dituliskan di muka</td><td>Ditemukan sendiri</td></tr>
<tr><td>Pola baru</td><td>Harus ditambahkan manual</td><td>Ikut lewat pelatihan ulang</td></tr>
<tr><td>Transparansi</td><td>Penuh, mudah diaudit</td><td>Perlu penjelasan tambahan</td></tr>
<tr><td>Biaya menjalankan</td><td>Sangat murah</td><td>Lebih mahal</td></tr></table>
<p><b>Jawaban yang seimbang:</b> keduanya <b>berlapis, bukan saling menggantikan</b>. Aturan sederhana tetap dipakai sebagai lapis pertama yang murah dan bisa dipertanggungjawabkan ke regulator; machine learning menangani kombinasi fitur yang tidak mungkin dituliskan sebagai aturan.</p>
<p><b>Supervised vs unsupervised.</b> Supervised memerlukan label, yang pada fraud sangat langka dan baru tersedia setelah sengketa atau investigasi selesai &mdash; dan hanya fraud yang <b>tertangkap</b> yang pernah berlabel. Unsupervised seperti Isolation Forest tidak memerlukan label, tetapi keluarannya hanya menyatakan sebuah transaksi <b>"aneh"</b>, bukan "fraud" &mdash; dan tidak semua yang aneh adalah kejahatan.</p>`},
cocok:{q:`Kapan deteksi anomali tanpa label cocok dipakai? Jelaskan juga mengapa model berbasis pohon masih relevan untuk data fraud.`,
a:`<b>Deteksi anomali cocok bila:</b>
<ul>
<li><b>Label sangat langka atau belum ada sama sekali</b> &mdash; ini alasan utamanya.</li>
<li><b>Kelas positif sangat timpang</b>, jauh di bawah 1%, sehingga model supervised kekurangan contoh untuk belajar.</li>
<li><b>Pola "normal" jauh lebih mudah dipelajari</b> daripada pola serangan yang terus berubah.</li>
<li><b>Yang dibutuhkan adalah daftar prioritas</b>, bukan keputusan ya/tidak &mdash; keluarannya berupa skor yang bisa diurutkan.</li>
</ul>
<p><b>Mengapa tree masih relevan.</b> Data fraud memiliki ratusan fitur yang saling bergantung dengan cara yang <b>tidak bisa dituliskan di muka</b>, sehingga <i>joint probability</i>-nya sulit diestimasi. Metode parametrik harus mengasumsikan bentuk distribusi tertentu, dan asumsi itu umumnya salah. Model berbasis pohon tidak mengasumsikan apa pun: ia memotong ruang fitur berdasarkan data yang ada, menangani campuran fitur kategorik dan numerik tanpa praproses, dan hasilnya masih bisa dijelaskan &mdash; syarat penting di industri yang diawasi regulator.</p>
<p class="small"><b>Mengapa forest, bukan satu pohon:</b> satu pohon tidak stabil dan mudah overfit pada pola fraud yang jarang muncul; ratusan pohon di atas data dan fitur yang sedikit berbeda membuat error saling meniadakan.</p>`},
kode:{q:`Jelaskan arti tiap argumen dan keluaran mana yang sebaiknya dipakai:<br><code>IsolationForest(n_estimators=100, max_samples=256, contamination=0.01)</code>`,
a:`<ul>
<li><code>n_estimators=100</code> &mdash; jumlah pohon isolasi. Makin banyak, makin stabil estimasi kedalaman rata-rata E[h(x)].</li>
<li><code>max_samples=256</code> &mdash; jumlah titik yang dipakai untuk membangun <b>tiap</b> pohon. Nilainya sengaja kecil: subsample kecil justru <b>lebih baik</b> untuk deteksi anomali, karena pada sampel besar anomali ikut "tenggelam" di antara titik normal dan menjadi lebih sulit terisolasi.</li>
<li><code>contamination=0.01</code> &mdash; perkiraan <b>proporsi anomali</b> dalam data. Parameter ini tidak mengubah skor, hanya menentukan di mana ambang dipasang ketika <code>predict()</code> mengubah skor menjadi label &minus;1 / +1.</li>
</ul>
<p><b>Keluaran yang sebaiknya dipakai:</b> <code>decision_function()</code> atau <code>score_samples()</code>, yang memberi <b>skor kontinu</b>. Skor itu bisa diurutkan sehingga analis memeriksa kandidat terkuat lebih dulu, dan ambangnya bisa disesuaikan dengan kapasitas review tanpa melatih ulang model. <code>predict()</code> yang langsung memberi label memaksa kita memilih <code>contamination</code> yang biasanya hanya tebakan.</p>`},
lemah:{q:`Sebutkan lima alasan yang membuat fraud detection sulit, beserta cara menanganinya.`,
a:`<ol>
<li><b>Class imbalance ekstrem.</b> Contoh positif sangat sedikit. Pada decision tree, saat p sangat kecil berlaku Gini &asymp; 2p, sehingga perbaikan impurity dari memisahkan fraud nyaris tak terbaca oleh algoritma. <i>Penanganan:</i> metrik berbasis recall/AUC-PR, <code>class_weight</code>, resampling.</li>
<li><b>Label langka dan terlambat.</b> Label baru ada setelah sengketa atau investigasi selesai, dan hanya fraud yang <b>tertangkap</b> yang pernah berlabel &mdash; yang lolos tetap tercatat sebagai normal. <i>Penanganan:</i> pipeline semi-supervised lewat review analis.</li>
<li><b>Lawan yang beradaptasi.</b> Pola berubah begitu pelaku tahu sudah terdeteksi (<i>concept drift</i>). <i>Penanganan:</i> pelatihan ulang berkala dan pemantauan distribusi fitur.</li>
<li><b>Batas waktu nyata.</b> Jendela settlement BI-Fast hanya memberi sekitar <b>25 detik</b> end-to-end; setelah dikurangi <i>network round-trip</i> dan pemeriksaan compliance, sisa waktu untuk model sangat tipis. <i>Penanganan:</i> model ringan di jalur <i>real-time</i>, model berat untuk analisis belakangan.</li>
<li><b>Biaya kesalahan tidak simetris.</b> Memblokir transaksi sah merugikan nasabah dan reputasi; meloloskan fraud merugikan bank secara langsung. <i>Penanganan:</i> ambang ditentukan oleh pertimbangan bisnis dan kapasitas analis, bukan oleh angka statistik semata.</li>
</ol>`}},

alur:{
jelaskan:{q:`Jelaskan tahapan sebuah proyek machine learning dari awal sampai akhir, dan sebutkan tahap mana yang paling menentukan kejujuran hasilnya.`,
a:`<ol>
<li><b>Pemahaman masalah dan data.</b> Tentukan target, <b>satuan satu baris data mewakili apa</b>, dan <b>metrik evaluasi</b> &mdash; semuanya sebelum menyentuh model.</li>
<li><b>EDA.</b> Distribusi tiap fitur, nilai hilang, keseimbangan kelas, korelasi antar fitur.</li>
<li><b>Praproses dan rekayasa fitur.</b> Imputasi, encoding kategorik, penskalaan bila modelnya memerlukan (k-NN dan SVM perlu; model berbasis pohon tidak).</li>
<li><b>Tetapkan skema validasi.</b></li>
<li><b>Baseline lalu model lanjutan.</b> Mulai dari model sederhana sebagai pembanding, baru naik ke boosting.</li>
<li><b>Tuning dan ensemble.</b> Cari hyperparameter dengan cross validation; gabungkan model hanya bila terbukti memperbaiki skor CV.</li>
<li><b>Evaluasi akhir dan analisis.</b> Laporkan metrik dengan skema validasi yang sama, <b>disertai pembahasan</b> &mdash; bukan sekadar menampilkan grafik.</li>
</ol>
<p><b>Tahap yang paling menentukan adalah nomor 4, skema validasi</b>, dan ia harus ditetapkan <b>sebelum</b> model mana pun dilatih. Skema validasi yang keliru membuat seluruh angka setelahnya tidak berarti: model tampak baik di layar lalu anjlok di data sebenarnya, dan kesalahan itu tidak akan terlihat dari metrik mana pun karena metriknya sendiri yang sudah tercemar.</p>`},
banding:{q:`Jelaskan perbedaan holdout, K-Fold, StratifiedKFold dan GroupKFold. Kapan masing-masing dipakai?`,
a:`<table class="tbl"><tr><th>Skema</th><th>Cara kerja</th><th>Dipakai saat</th></tr>
<tr><td><b>Holdout</b></td><td>Satu kali pisah latih/uji</td><td>Data sangat besar, ingin hasil cepat</td></tr>
<tr><td><b>K-Fold</b></td><td>Data dibagi k lipatan; tiap lipatan sekali menjadi data uji</td><td>Pilihan baku, estimasi lebih stabil</td></tr>
<tr><td><b>StratifiedKFold</b></td><td>Proporsi kelas dijaga sama di tiap lipatan</td><td><b>Kelas timpang</b> &mdash; agar tiap lipatan memuat cukup contoh kelas minoritas</td></tr>
<tr><td><b>GroupKFold</b></td><td>Seluruh baris satu unit selalu berada di sisi yang sama</td><td><b>Satu unit nyata punya banyak baris</b></td></tr></table>
<p class="small"><code>StratifiedGroupKFold</code> dipakai bila kedua masalah terjadi bersamaan.</p>
<p><b>Cara melaporkan hasilnya.</b> <code>cross_val_score</code> memberi satu skor per lipatan &mdash; laporkan <b>rata-rata beserta simpangannya</b>, bukan rata-rata saja. Simpangan yang besar menandakan hasilnya tidak stabil dan perbandingan antar model menjadi tidak berarti.</p>
<p><b>Pola hasil dari notebook hackathon:</b> linear (0,790) &lt; bagging (0,798) &lt; boosting (0,806&ndash;0,814). Urutan ini persis mengikuti teori: boosting umumnya mengungguli bagging, dan keduanya mengungguli model linear tunggal pada data bertabel yang penuh interaksi fitur.</p>`},
kode:{q:`Jelaskan apa yang dicegah oleh kode berikut, dan mengapa praproses harus berada di dalam Pipeline:<br><code>cv = GroupKFold(n_splits=5)<br>cross_val_score(pipe, X, y, groups=g, cv=cv)</code>`,
a:`<ul>
<li><code>GroupKFold(n_splits=5)</code> &mdash; data dibagi 5 lipatan dengan syarat <b>seluruh baris yang memiliki group sama tidak pernah terpisah</b> antara latih dan validasi.</li>
<li><code>groups=g</code> &mdash; pengenal unit nyata, misalnya id pasien, id pengguna, atau id kelompok perjalanan. <b>Inilah yang mencegah kebocoran</b>; tanpa argumen ini GroupKFold tidak tahu apa yang harus dijaga.</li>
<li><code>cross_val_score</code> mengembalikan satu skor per lipatan.</li>
</ul>
<p><b>Yang dicegah:</b> <i>data leakage</i> antar baris dari unit yang sama. Bila baris-baris satu unit tersebar ke latih dan validasi sekaligus, model dapat <b>mengenali unitnya</b> alih-alih mempelajari polanya, dan skor validasi menjadi terlalu bagus.</p>
<p><b>Mengapa praproses harus di dalam <code>Pipeline</code>.</b> Jika scaler atau imputer dihitung dari <b>seluruh</b> data sebelum cross validation, statistik data validasi (rata-rata, simpangan baku, nilai modus) sudah ikut masuk ke dalam transformasi yang dipakai saat melatih. Itu juga kebocoran, meski lebih halus. Dengan praproses di dalam Pipeline, scikit-learn memasangnya ulang <b>hanya dari data latih tiap lipatan</b>.</p>`},
lemah:{q:`Apa itu data leakage, bagaimana mengenalinya, dan apa akibatnya? Berikan contoh konkret.`,
a:`<p><b>Data leakage</b> terjadi ketika informasi yang seharusnya tidak tersedia saat prediksi ikut masuk ke proses pelatihan, sehingga kinerja model pada validasi menjadi terlalu baik dan tidak mencerminkan kinerja sebenarnya.</p>
<p><b>Bentuk yang paling sering dan paling mahal:</b> satu unit nyata memiliki <b>lebih dari satu baris</b> &mdash; pasien dengan banyak kunjungan, pengguna dengan banyak transaksi, kalimat dari satu dokumen, atau penumpang dari satu kelompok perjalanan. Pemisahan acak biasa menempatkan baris dari unit yang sama di data latih <i>dan</i> data validasi sekaligus. Model "mengenali" unitnya, bukan polanya.</p>
<p><b>Contoh konkret dari notebook hackathon:</b> pada Spaceship Titanic, anggota satu <i>travel group</i> berbagi kabin, keluarga dan perilaku. Dengan fold acak, skor CV mencapai 0,814 sementara skor leaderboard hanya 0,807 &mdash; selisih yang seluruhnya berasal dari kebocoran itu.</p>
<p><b>Cara mengenalinya.</b> Ajukan dua pertanyaan: <i>"satu baris di sini mewakili apa?"</i> dan <i>"apakah ada sesuatu yang muncul di banyak baris?"</i> Bila jawaban kedua adalah ya, pemisahan acak hampir pasti bocor. Gejala lain: skor validasi jauh lebih tinggi daripada skor pada data baru, atau sebuah fitur tampak terlalu kuat secara mencurigakan.</p>
<p><b>Perbaikannya:</b> <code>GroupKFold</code> dengan pengenal unit sebagai group, dan seluruh praproses dibungkus dalam <code>Pipeline</code>.</p>`}}
};
return {M,B,D};
})();
