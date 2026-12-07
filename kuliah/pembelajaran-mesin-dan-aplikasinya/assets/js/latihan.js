/* ===== Bank soal & simulasi ujian ===== */
(function(){
const BANK={
knn:[
 {q:'Jarak Euclidean antara (1,3) dan (4,7) adalah...',type:'num',ans:5,tol:0.02,
  exp:'&radic;((4&minus;1)&sup2; + (7&minus;3)&sup2;) = &radic;(9+16) = &radic;25 = <strong>5</strong>. Segitiga 3-4-5 yang klasik.'},
 {q:'Jarak Manhattan antara (1,3) dan (4,7) adalah...',type:'num',ans:7,tol:0.02,
  exp:'|4&minus;1| + |7&minus;3| = 3 + 4 = <strong>7</strong>. Selalu lebih besar atau sama dengan Euclidean, karena tidak boleh memotong diagonal.'},
 {q:'k-NN disebut lazy learner karena...',opts:['Lambat saat prediksi','Tidak membangun model eksplisit saat training','Hanya bisa data numerik','Memakai sedikit memori'],a:1,
  exp:'Ia tidak melakukan proses pelatihan dari data latih; seluruh perhitungan baru terjadi saat ada data uji. Prediksinya memang lambat, tetapi itu <em>akibat</em> dari sifat lazy, bukan definisinya.'},
 {q:'Minkowski dengan p = 1 setara dengan jarak...',opts:['Euclidean','Manhattan','Hamming','Chebyshev'],a:1,
  exp:'p = 1 memberi &Sigma;|x<sub>i</sub>&minus;y<sub>i</sub>| yaitu <strong>Manhattan</strong>; p = 2 memberi Euclidean; p &rarr; &infin; memberi Chebyshev.'},
 {q:'Metrik jarak apa yang paling tepat untuk data hasil one-hot encoding?',opts:['Euclidean','Hamming','Minkowski p=3','Pearson'],a:1,
  exp:'Hamming menghitung berapa posisi yang berbeda antara dua <em>binary string</em> &mdash; persis bentuk data setelah one-hot encoding.'},
 {q:'Mana yang BUKAN cara memperbaiki performa k-NN menurut slide?',opts:['Perbaikan distance measure','Perbaikan neighboring size','Menambah kedalaman pohon','Perbaikan struktur data'],a:2,
  exp:'Kedalaman pohon milik decision tree. Empat perbaikan k-NN: distance measure, neighboring size, class probability estimation, dan struktur data.'},
],
tree:[
 {q:'Node berisi 8 data: 2 YES dan 6 NO. Berapa Gini-nya?',type:'num',ans:0.375,tol:0.005,
  exp:'1 &minus; (2/8)&sup2; &minus; (6/8)&sup2; = 1 &minus; 0,0625 &minus; 0,5625 = <strong>0,375</strong>.'},
 {q:'Split menghasilkan dua anak: 4 data Gini 0,5 dan 6 data Gini 0,444. Berapa Gini berbobotnya?',type:'num',ans:0.4664,tol:0.01,
  exp:'(4/10)&times;0,5 + (6/10)&times;0,444 = 0,2 + 0,2664 = <strong>0,4664</strong>. Jangan pakai rata-rata biasa &mdash; bobotnya harus proporsi jumlah data.'},
 {q:'Entropy maksimum untuk masalah dua kelas adalah...',type:'num',ans:1,tol:0.02,
  exp:'Terjadi saat terbagi rata: &minus;(0,5 log&#8322;0,5 + 0,5 log&#8322;0,5) = <strong>1</strong>. Bandingkan dengan Gini yang maksimumnya 0,5.'},
 {q:'Untuk atribut numerik, kandidat threshold diambil dari...',opts:['Nilai rata-rata seluruh kolom','Titik tengah tiap pasangan nilai berurutan setelah diurutkan','Median saja','Nilai minimum dan maksimum'],a:1,
  exp:'Urutkan nilainya, lalu ambil titik tengah tiap pasangan bertetangga sebagai kandidat; hitung Gini berbobot untuk masing-masing dan pilih yang terkecil.'},
 {q:'Apa yang terjadi bila max_depth dinaikkan terus?',opts:['Training error naik','Training error turun tetapi akurasi data uji bisa memburuk','Keduanya turun','Tidak berpengaruh'],a:1,
  exp:'Pohon yang lebih dalam makin hafal data latih. Itulah overfitting: training error turun, akurasi data uji jatuh. Carilah nilainya lewat GridSearchCV.'},
 {q:'Beda pre-pruning dan post-pruning?',opts:['Pre-pruning memangkas setelah pohon selesai','Pre-pruning menghentikan pertumbuhan lebih awal; post-pruning memangkas setelah pohon penuh','Keduanya sama','Post-pruning hanya untuk regresi'],a:1,
  exp:'Pre-pruning menghentikan pohon saat tumbuh, lebih murah tetapi berisiko berhenti terlalu dini. Post-pruning membangun penuh dulu, lalu memangkas berdasarkan signifikansi &mdash; keputusannya lebih berinformasi.'},
],
svm:[
 {q:'Jika &#8214;w&#8214; = 2, berapa lebar margin?',type:'num',ans:1,tol:0.02,
  exp:'margin = 2/&#8214;w&#8214; = 2/2 = <strong>1</strong>. Memaksimalkan margin berarti meminimalkan &#8214;w&#8214;.'},
 {q:'Data dengan &xi; = 0,6 berada di mana?',opts:['Di luar margin, sisi benar','Di dalam margin, sisi benar','Di sisi yang salah','Tepat di hyperplane'],a:1,
  exp:'0 &lt; &xi; &le; 1 berarti masuk ke dalam margin tetapi masih di sisi yang benar. &xi; &gt; 1 baru berarti menyeberang ke sisi salah.'},
 {q:'Strategi SVM yang membedakannya dari neural network disebut...',opts:['Empirical Risk Minimization','Structural Risk Minimization','Gradient Descent','Maximum Likelihood'],a:1,
  exp:'<strong>SRM</strong>: selain menekan error data latih, SVM juga menekan faktor kedua yang dipengaruhi dimensi VC &mdash; diwujudkan dengan memilih hyperplane bermargin terbesar. Neural network umumnya hanya ERM.'},
 {q:'Berapa model biner yang dibutuhkan One-vs-Others untuk 7 kelas?',type:'num',ans:7,tol:0.1,
  exp:'One-vs-Others butuh <strong>q = 7</strong> model, masing-masing satu kelas melawan semua kelas lain. One-vs-One butuh q(q&minus;1)/2 = 21.'},
 {q:'Teori siapa yang mendasari pemetaan ke dimensi lebih tinggi?',opts:['Teori Mercer','Teori Cover','Teorema Bayes','Teorema No Free Lunch'],a:1,
  exp:'<strong>Teori Cover</strong>: jika transformasinya non-linear dan dimensi feature space cukup tinggi, data dapat dipetakan ke ruang baru tempat polanya berpeluang besar terpisah linear. Teori <strong>Mercer</strong> yang membolehkan dot product diganti fungsi kernel.'},
 {q:'Keterbatasan utama SVM menurut slide adalah...',opts:['Tidak bisa menangani data non-linear','Sulit untuk jumlah sampel yang sangat besar','Tidak punya dasar teori','Selalu overfitting'],a:1,
  exp:'Skala besar di sini berarti <strong>jumlah sampel</strong>, bukan jumlah fitur &mdash; justru pada dimensi tinggi SVM unggul. Keterbatasan kedua: multiclass masih tema riset terbuka.'},
],
ensemble:[
 {q:'Berapa persen data unik rata-rata dalam satu bootstrap?',type:'num',ans:63.21,tol:0.6,
  exp:'Peluang tidak terpilih (1&minus;1/N)<sup>N</sup> &rarr; 1/e &asymp; 0,368, jadi yang terpilih &asymp; <strong>63,21%</strong>. Sisanya duplikat.'},
 {q:'AdaBoost: &epsilon; = 0,2. Berapa &alpha;?',type:'num',ans:0.693,tol:0.02,
  exp:'&alpha; = &frac12; ln(0,8/0,2) = &frac12; ln(4) = &frac12; &times; 1,386 = <strong>0,693</strong>.'},
 {q:'Bagging menurunkan apa?',opts:['Bias','Variance','Keduanya sama besar','Jumlah fitur'],a:1,
  exp:'Bagging menekan <strong>variance</strong> pada unstable learner seperti decision tree. Boosting-lah yang menekan <strong>bias</strong> dengan memfokuskan model berikutnya pada contoh yang masih salah.'},
 {q:'Random Forest berbeda dari bagging karena...',opts:['Memakai boosting','Memakai subset fitur acak di tiap node','Tidak memakai bootstrap','Hanya memakai satu pohon'],a:1,
  exp:'Bagging memakai <strong>semua</strong> atribut; RF hanya subset acak (biasanya &plusmn;20% fitur atau m = &radic;M) di setiap node, untuk <strong>menurunkan korelasi error</strong> antar pohon.'},
 {q:'Dalam stacking, model terakhir yang menggabungkan prediksi disebut...',opts:['Base learner','Meta-classifier','Weak learner','Centroid'],a:1,
  exp:'<strong>Meta-classifier</strong>. Ia dilatih di atas prediksi model base level, sehingga <em>belajar</em> cara menggabungkan &mdash; berbeda dengan voting yang aturannya ditetapkan di muka.'},
 {q:'Syarat minimum akurasi sebuah weak learner adalah...',type:'num',ans:0.5,tol:0.02,
  exp:'Harus <strong>lebih baik dari 0,5</strong> (tebakan acak untuk dua kelas). Di bawah itu, menggabungkan model justru memperburuk hasil &mdash; buktikan di Lab 1 halaman Ensemble.'},
 {q:'Cascading biasanya dipakai untuk kasus apa?',opts:['Data berukuran kecil','Kasus yang tidak boleh salah seperti deteksi fraud dan kanker','Data tanpa label','Klasifikasi teks'],a:1,
  exp:'Cascading menyusun deret model secara berurutan untuk benar-benar yakin. Contoh dari slide: transaksi kartu kredit fraud, dan memastikan seseorang tidak mengidap kanker.'},
],
clustering:[
 {q:'Cluster berisi (1,4), (3,6), (5,8). Berapa koordinat y centroidnya?',type:'num',ans:6,tol:0.02,
  exp:'(4+6+8)/3 = 18/3 = <strong>6</strong>. Centroid adalah rata-rata tiap dimensi.'},
 {q:'WCSS saat K dinaikkan akan...',opts:['Selalu naik','Selalu turun atau tetap','Tidak menentu','Tetap konstan'],a:1,
  exp:'Menambah cluster hanya bisa memperpendek jarak ke centroid terdekat. Karena itu WCSS tidak bisa dipakai langsung memilih K &mdash; dibutuhkan elbow method.'},
 {q:'Metode apa yang dipakai menentukan jumlah cluster pada hierarchical clustering?',opts:['Elbow method','Dendrogram','Silhouette saja','WCSS'],a:1,
  exp:'Dendrogram: cari garis vertikal terpanjang yang tidak terpotong, atau tetapkan threshold. Elbow method dipakai untuk k-means.'},
 {q:'Titik DBSCAN yang bukan core tetapi punya core point dalam radiusnya disebut...',opts:['Noise','Border','Centroid','Outlier'],a:1,
  exp:'<strong>Border point</strong> &mdash; ia tetap masuk ke cluster core tersebut meski sendirinya tidak cukup padat.'},
 {q:'Pengganti k-means untuk data kategorikal adalah...',opts:['k-medoids','k-modes','DBSCAN','Ward'],a:1,
  exp:'<strong>k-modes</strong>, karena mean tidak bisa dihitung untuk kategori. Pusat cluster diwakili nilai dengan <strong>frekuensi terbesar</strong>.'},
 {q:'Agglomerative clustering bergerak dari...',opts:['Satu cluster menjadi banyak','Banyak cluster kecil menjadi satu','Dua cluster tetap','Acak'],a:1,
  exp:'Agglomerative = <strong>bottom-up</strong> (induksi): mulai dari N cluster berisi satu titik, gabungkan terus sampai tersisa satu. Divisive yang top-down.'},
 {q:'Intra-cluster cohesion diukur dengan...',opts:['Jarak antar centroid','SSE','Silhouette saja','Jumlah cluster'],a:1,
  exp:'SSE (Sum of Squared Error) &mdash; jumlah kuadrat jarak anggota ke centroid clusternya. Inter-cluster separation yang diukur lewat perbedaan antar pusat cluster.'},
],
fraud:[
 {q:'Kerugian fraud $100.000 dari revenue $400 juta. Berapa bps?',type:'num',ans:2.5,tol:0.05,
  exp:'(100.000/400.000.000) &times; 10.000 = <strong>2,5 bps</strong>.'},
 {q:'Precision rendah paling langsung menyebabkan...',opts:['Fraud lolos','Biaya investigasi naik dan pelanggan baik diblokir','Model jadi lambat','Label datang terlambat'],a:1,
  exp:'Precision rendah berarti banyak alert ternyata bukan fraud &mdash; false positive. Fraud yang lolos adalah akibat <strong>recall</strong> yang rendah.'},
 {q:'Pada isolation forest, path length pendek berarti...',opts:['Titik normal','Titik anomali','Pohon terlalu dalam','Data kurang'],a:1,
  exp:'Anomali terpisah dengan lebih sedikit split acak, sehingga path-nya pendek dan skornya s(x) mendekati <strong>1</strong>.'},
 {q:'Berapa baris sampel yang dipakai tiap isolation tree menurut slide?',type:'num',ans:256,tol:1,
  exp:'<strong>256 baris</strong> acak per pohon, dan dibangun <strong>100&ndash;300 pohon</strong>.'},
 {q:'Dengan fraud rate p, Gini node induk kira-kira...',opts:['p','2p','p&sup2;','1&minus;p'],a:1,
  exp:'Gini = 1 &minus; (1&minus;p)&sup2; &minus; p&sup2; = 2p &minus; 2p&sup2; &asymp; <strong>2p</strong> untuk p kecil. Karena reduction tidak bisa melebihi Gini induk, seluruh perbaikan yang mungkin terbatas pada angka sekecil ini.'},
 {q:'Apa peran Apache Spark dalam pipeline fraud?',opts:['Mengatur jadwal task','Memecah data menjadi partisi dan memprosesnya paralel','Menyimpan label analis','Membuat dashboard'],a:1,
  exp:'Spark adalah <strong>compute engine</strong>; Airflow yang menjadi <strong>orchestrator</strong> pengatur jadwal dan dependensi.'},
],
hack:[
 {q:'Kenapa StratifiedGroupKFold dipakai di Spaceship Titanic?',opts:['Karena kelasnya tidak seimbang','Karena anggota satu travel group berbagi informasi','Karena datanya besar','Karena fitur kategorik banyak'],a:1,
  exp:'Fold acak membuat anggota kelompok yang sama muncul di train dan validasi, sehingga model &ldquo;melihat jawabannya&rdquo;. Bukti: CV 0,814 tetapi leaderboard hanya 0,807.'},
 {q:'Model mana yang CV-nya tertinggi di notebook hackathon?',opts:['Ensemble soft voting','CatBoost','LightGBM','Random Forest'],a:1,
  exp:'<strong>CatBoost 0,8140</strong>. Ensemble justru lebih rendah di 0,8101 &mdash; merata-ratakan tiga model menarik turun anggota terbaiknya.'},
 {q:'Dengan 3 seed dan 5 fold, berapa kali satu model boosting dilatih?',type:'num',ans:15,tol:0.1,
  exp:'3 &times; 5 = <strong>15</strong> pelatihan penuh. Itulah arti multiseed yang diminta dosen.'},
 {q:'Aturan imputasi CryoSleep berasal dari bukti apa?',opts:['Dokumentasi Kaggle','Pengeluaran maksimum penumpang cryosleep = 0,0','Hasil tuning','Asumsi umum'],a:1,
  exp:'Notebook memeriksanya langsung. Imputasi berbasis bukti jauh lebih kuat daripada mengisi semuanya dengan median.'},
],
async_:[
 {q:'Apa yang terjadi bila time step size terlalu kecil pada DRL?',opts:['Robot menabrak','Q function merosot menjadi V function','Reward jadi nol','Policy network meledak'],a:1,
  exp:'Aksi nyaris tidak mengubah apa pun, sehingga jaringan tidak punya informasi tentang aksinya &mdash; Q(s,a) praktis menjadi V(s).'},
 {q:'Velocity Increment Scheduling adalah implementasi dari...',opts:['Transfer learning','Curriculum learning','Active learning','Federated learning'],a:1,
  exp:'Agen dilatih dari yang mudah (kecepatan rendah) ke yang sulit (kecepatan tinggi), dinaikkan bertahap.'},
 {q:'Apa yang kurang pada OpenAI ROS menurut paper?',opts:['Time step size tetap','Pengecekan terminal condition','Dukungan Gazebo','Reward function'],a:1,
  exp:'Time step size-nya sudah dinamis lewat odometri; yang kurang adalah pengecekan <strong>terminal condition</strong> selama aksi berjalan.'},
]};

function mix(hostId,keys,n){
  let pool=[];keys.forEach(k=>pool=pool.concat(BANK[k]||[]));
  pool=pool.sort(()=>Math.random()-0.5).slice(0,n);
  PMA.quiz(hostId,pool,{title:'Latihan campuran'});
}

/* ---------- selector ---------- */
function selector(hostId,quizId){
  const host=document.getElementById(hostId);if(!host)return;
  const topics=[['knn','k-NN'],['tree','Decision Tree'],['svm','SVM'],['ensemble','Ensemble'],
                ['clustering','Clustering'],['fraud','Fraud Detection'],['hack','Hackathon'],['async_','Video Async']];
  let sel=new Set(topics.map(t=>t[0]));
  host.innerHTML=`<div class="panel"><h5>Pilih materi</h5>
    <div class="chips" id="${hostId}-c" style="margin-bottom:12px">
      ${topics.map(t=>`<button class="chip on" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>
    <div class="ctrl"><label>Jumlah soal <b id="${hostId}-nv">10</b></label><input type="range" id="${hostId}-n" min="5" max="25" value="10"></div>
    <div class="btnrow"><button class="btn" id="${hostId}-go">Susun latihan baru</button>
      <button class="btn ghost" id="${hostId}-all">Semua materi</button></div>
    <p class="small" style="margin:0">Total ${topics.reduce((a,t)=>a+(BANK[t[0]]||[]).length,0)} soal tersedia; tiap sesi diacak ulang.</p></div>`;
  let n=10;
  host.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{
    const t=b.dataset.t;
    if(sel.has(t)&&sel.size>1){sel.delete(t);b.classList.remove('on');}
    else{sel.add(t);b.classList.add('on');}});
  document.getElementById(hostId+'-n').oninput=e=>{n=+e.target.value;document.getElementById(hostId+'-nv').textContent=n;};
  document.getElementById(hostId+'-go').onclick=()=>{mix(quizId,[...sel],n);
    document.getElementById(quizId).scrollIntoView({behavior:'smooth',block:'center'});};
  document.getElementById(hostId+'-all').onclick=()=>{sel=new Set(topics.map(t=>t[0]));
    host.querySelectorAll('[data-t]').forEach(b=>b.classList.add('on'));mix(quizId,[...sel],n);};
  mix(quizId,[...sel],n);
}

/* ---------- step-by-step exam solutions ---------- */
function steps(hostId,items){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=items.map((it,i)=>`
    <details class="acc"><summary>${it.t}</summary><div class="acc-body">
      ${it.q}
      <div class="btnrow"><button class="btn ghost" data-r="${i}">Tampilkan langkah berikutnya</button>
        <button class="btn grey" data-f="${i}">Tampilkan seluruh pembahasan</button></div>
      <div id="${hostId}-s${i}"></div></div></details>`).join('');
  const shown=items.map(()=>0);
  function render(i){
    const el=document.getElementById(hostId+'-s'+i);
    el.innerHTML='<ol class="steps">'+items[i].s.slice(0,shown[i]).map(s=>`<li><b>${s[0]}</b>${s[1]}</li>`).join('')+'</ol>';
  }
  host.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.r;if(shown[i]<items[i].s.length)shown[i]++;render(i);
    if(shown[i]>=items[i].s.length)b.disabled=true;});
  host.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.f;shown[i]=items[i].s.length;render(i);
    host.querySelector(`[data-r="${i}"]`).disabled=true;});
}

window.LAT={selector,steps,BANK};
})();
