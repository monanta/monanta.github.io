/* ===== Hackathon labs ===== */
(function(){
const T='#2c5f7a',G='#3c7a34',R='#b24a3a',Y='#b8902a';

/* ---------- Lab 1: pipeline stepper ---------- */
function pipeline(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  const S=[
    {k:'Data Loading',t:'Memuat dan menggabungkan',b:`<p><strong>train 8.693 &times; 14</strong>, <strong>test 4.277</strong>. Keduanya digabung menjadi <strong>12.970 baris</strong> supaya informasi kelompok perjalanan konsisten.</p>
      <p>Target <strong>nyaris seimbang</strong>: True 4.378 vs False 4.315. Karena itu <strong>accuracy adalah metrik yang adil</strong> di sini &mdash; tidak seperti kasus fraud detection.</p>
      <p class="small"><b>Pertanyaan wajar:</b> &ldquo;Kenapa menggabung train dan test?&rdquo; &rarr; agar fitur kelompok dan Label Encoder konsisten. Ini <strong>bukan kebocoran label</strong>, karena tidak satu pun fitur itu menyentuh kolom <code>Transported</code>.</p>`},
    {k:'EDA',t:'Menemukan aturan di dalam data',b:`<table class="tbl"><tr><th>Temuan</th><th>Angka</th></tr>
      <tr><td>Missing value tersebar acak</td><td>&plusmn;2% per kolom &mdash; CryoSleep 217, ShoppingMall 208, VIP 203, HomePlanet 201, Cabin 199, Age 179</td></tr>
      <tr class="hi"><td>CryoSleep sangat prediktif</td><td>Transported: <b>True &rarr; 0,818</b> vs <b>False &rarr; 0,329</b></td></tr>
      <tr class="hi"><td>CryoSleep tidak pernah belanja</td><td>pengeluaran maksimum penumpang cryosleep = <b>0,0</b></td></tr>
      <tr><td>Deck menunjukkan planet</td><td>A, B, C, T hanya Europa; G hanya Earth; F campuran Earth 1.614 &amp; Mars 1.110</td></tr>
      <tr><td>Pengeluaran skew kanan</td><td>mayoritas nol, sedikit sangat besar &rarr; perlu log transform</td></tr></table>
      <p class="small"><b>Pelajaran:</b> korelasi hanya menangkap hubungan <strong>linear antar fitur numerik</strong>, sehingga tidak bisa menunjukkan sinyal terkuat (CryoSleep, HomePlanet, Deck). Itu diperiksa langsung lewat <code>groupby</code> dan <code>crosstab</code>.</p>`},
    {k:'Cleaning',t:'Imputasi berbasis aturan, bukan median',b:`<ol><li><b>Parse ID</b> &mdash; <code>PassengerId</code> gggg_pp &rarr; <b>Group</b>; <code>Cabin</code> &rarr; <b>Deck / CabinNum / Side</b>; <code>Name</code> &rarr; <b>Surname</b>.</li>
      <li><b>Isi dari anggota kelompok</b> &mdash; <code>groupby("Group").transform("first")</code> mengambil nilai non-missing pertama. Lalu HomePlanet diisi lewat peta Deck&rarr;Planet.</li>
      <li><b>Aturan CryoSleep</b> &mdash; R1: cryo = 1 &rarr; pengeluaran hilang diisi 0. R2: ada pengeluaran &gt; 0 &rarr; cryo pasti 0. R3: kelima pengeluaran diketahui dan semuanya nol &rarr; kemungkinan besar cryo = 1.</li>
      <li><b>Age</b> &mdash; median per HomePlanet, baru median keseluruhan.</li></ol>
      <p>Hasil: <code>Remaining missing values: 0</code>.</p>
      <div class="note" style="margin-bottom:0"><span class="tag">Prinsipnya</span>Mengisi semuanya dengan median atau modus <strong>membuang informasi</strong>. Imputasi cerdas adalah salah satu sumber kenaikan akurasi terbesar di kompetisi ini.</div>`},
    {k:'Feature Eng.',t:'Dari 14 kolom mentah ke 36 fitur',b:`<div class="grid g3" style="gap:10px">
      <div class="panel"><h5>Pengeluaran</h5><p class="small" style="margin:0"><code>TotalSpent</code>, <code>ServiceSpent</code> (RoomService+Spa+VRDeck), <code>ShopSpent</code> (FoodCourt+ShoppingMall), <code>NumServicesUsed</code>, <code>HasSpent</code>, dan <strong>log transform</strong> <code>np.log1p</code>.</p></div>
      <div class="panel"><h5>Kelompok &amp; kabin</h5><p class="small" style="margin:0"><code>GroupSize</code>, <code>IsAlone</code>, <code>GroupSpentMean</code>, <code>GroupAgeMean</code>, <code>GroupCryoMean</code>, <code>FamilySize</code>, <code>CabinRegion</code>, <code>CabinOccupancy</code>.</p></div>
      <div class="panel"><h5>Umur &amp; kombinasi</h5><p class="small" style="margin:0"><code>AgeBin</code> (12/17/25/32/50), <code>IsChild</code>, <code>Planet_Dest</code>, <code>Deck_Side</code>.</p></div></div>
      <p class="small" style="margin-top:10px"><b>Pertanyaan wajar:</b> &ldquo;Apakah AgeBin tidak membuang informasi?&rdquo; &rarr; ya, tetapi kolom <code>Age</code> asli tetap dipertahankan, jadi model punya keduanya.</p>`},
    {k:'Preprocessing',t:'Encoding dan pemilihan kolom',b:`<p><strong>Label Encoding</strong> untuk 7 kolom: HomePlanet, Destination, Deck, Side, AgeBin, Planet_Dest, Deck_Side. Encoder di-fit pada train + test sekaligus agar tidak ada kategori tak dikenal.</p>
      <p><strong>Kolom yang dibuang dan alasannya</strong> &mdash; bagian ini sering ditanyakan:</p>
      <table class="tbl"><tr><th style="width:30%">Kolom</th><th>Alasan</th></tr>
      <tr><td><code>PassengerId</code></td><td>sekadar identitas</td></tr>
      <tr><td><code>Cabin</code>, <code>Name</code></td><td>sudah dipecah menjadi fitur sendiri</td></tr>
      <tr><td><code>Surname</code></td><td>hanya diperlukan untuk membentuk FamilySize</td></tr>
      <tr class="hi"><td><code>Group</code></td><td>ukuran dan rata-ratanya sudah ditangkap; ID mentahnya <strong>mengundang overfitting</strong> &mdash; tetapi tetap dipakai sebagai <strong>kunci pembagian fold</strong></td></tr></table>
      <p>Bentuk akhir: <code>features (8693, 36)</code>, <code>test_features (4277, 36)</code>.</p>`},
    {k:'Baseline',t:'Random Forest, split 80/20',b:`<pre class="readout" style="margin-top:0">train_test_split(features, target, test_size=0.2,
                 random_state=42, stratify=target)
RandomForestClassifier(n_estimators=200, max_depth=12,
                       random_state=42)</pre>
      <table class="tbl"><tr><th>Metrik</th><th>Nilai</th></tr>
      <tr><td><b>Accuracy</b></td><td><b>0,8005</b></td></tr>
      <tr><td>Precision / Recall / F1</td><td>0,80 untuk kedua kelas &mdash; seimbang</td></tr>
      <tr><td>Support</td><td>863 + 876 = 1.739</td></tr></table>
      <p><strong>Feature importance</strong> didominasi perilaku belanja (Spa, VRDeck, RoomService, TotalSpent), lalu CryoSleep, lokasi kabin, dan informasi kelompok &mdash; konsisten dengan temuan EDA.</p>
      <div class="note warn" style="margin-bottom:0"><span class="tag">Kenapa baseline ini tidak cukup</span>Satu split 80/20 pada &plusmn;8.700 baris punya <strong>derau sekitar &plusmn;1%</strong> &mdash; sebesar perbaikan yang sedang dikejar. Angka 0,8005 <strong>tidak bisa dipakai membandingkan model</strong>.</div>`},
    {k:'Group CV',t:'Jebakan validasi yang paling mahal',b:`<ul><li>Setiap model dievaluasi dengan <strong>5-fold CV</strong>, dan tiap penumpang diprediksi oleh model yang <strong>belum pernah melihatnya</strong> &mdash; prediksi <strong>out-of-fold (OOF)</strong>.</li>
      <li><strong>Fold dipecah berdasarkan travel group.</strong> Anggota satu kelompok berbagi kabin, keluarga dan perilaku. Kalau satu kelompok terbelah antara train dan validasi, model praktis <strong>&ldquo;melihat jawabannya&rdquo;</strong>.</li>
      <li>Bukti nyata di notebook: run sebelumnya mencetak <strong>CV 0,814 tetapi leaderboard hanya 0,807</strong>.</li>
      <li><code>StratifiedGroupKFold</code> menjaga tiap kelompok <strong>utuh dalam satu fold</strong>.</li>
      <li>Diverifikasi langsung: <code>Groups in both train and test: 0</code>.</li>
      <li><strong>Fold yang sama dipakai untuk semua model</strong> &rarr; perbandingan jadi adil.</li></ul>
      <p class="small" style="margin-bottom:0">Coba simulasinya di Lab 2 di bawah.</p>`},
    {k:'Submission',t:'Seleksi model dan pengiriman',b:`<ul><li>Model dengan CV tertinggi dipilih: <strong>CatBoost</strong>.</li>
      <li>Probabilitas test berasal dari <strong>model-model fold</strong> (masing-masing dilatih pada &plusmn;80% data) yang dirata-rata antar fold dan antar seed &mdash; biasanya <strong>lebih stabil</strong> daripada melatih ulang satu model pada seluruh data.</li>
      <li><code>Predicted Transported rate on test: 0,516</code> &mdash; dekat dengan proporsi kelas di data latih, tanda prediksi tidak berat sebelah.</li>
      <li>Submission: <code>PassengerId</code> + <code>Transported</code> boolean &rarr; <code>submission.csv</code>.</li></ul>
      <div class="note warn" style="margin-bottom:0"><span class="tag">Kehati-hatian statistik dari notebook itu sendiri</span>Memilih yang terbaik dari beberapa model membuat skor CV-nya <strong>sedikit optimistis</strong>; public leaderboard punya derau sekitar <strong>&plusmn;0,6%</strong>. Maka <strong>selisih di bawah &plusmn;0,5% antar model tidak bermakna</strong>.</div>`},
  ];
  host.innerHTML=`<div class="chips" id="${hostId}-tabs" style="margin-bottom:12px"></div>
    <div id="${hostId}-body"></div>
    <div class="btnrow"><button class="btn ghost" id="${hostId}-prev">&larr; Tahap sebelumnya</button><button class="btn" id="${hostId}-next">Tahap berikutnya &rarr;</button></div>`;
  let i=0;
  function draw(){
    document.getElementById(hostId+'-tabs').innerHTML=S.map((s,j)=>
      `<button class="chip ${j===i?'on':''}" data-i="${j}">${j+1}. ${s.k}</button>`).join('');
    document.getElementById(hostId+'-body').innerHTML=
      `<div class="panel"><h5>Tahap ${i+1} dari ${S.length}</h5><h3 style="margin-top:0">${S[i].t}</h3>${S[i].b}</div>`;
    host.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{i=+b.dataset.i;draw();});
    document.getElementById(hostId+'-prev').disabled=i===0;
    document.getElementById(hostId+'-next').disabled=i===S.length-1;
    document.getElementById(hostId+'-prev').onclick=()=>{if(i>0){i--;draw();}};
    document.getElementById(hostId+'-next').onclick=()=>{if(i<S.length-1){i++;draw();}};
  }
  draw();
}

/* ---------- Lab 2: group leakage simulator ---------- */
function leak(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <p class="small">Simulasi 1.200 penumpang yang bepergian dalam kelompok. Model &ldquo;curang&rdquo; ini boleh mengintip: bila ada anggota kelompok yang sama di data latih, ia menyalin jawabannya. Kalau tidak ada, ia menebak dari fitur biasa.</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Rata-rata ukuran kelompok <b id="${hostId}-gv">2,4</b></label><input type="range" id="${hostId}-g" min="10" max="50" value="24"></div>
      <div class="ctrl"><label>Kekuatan sinyal dalam kelompok <b id="${hostId}-sv">85%</b></label><input type="range" id="${hostId}-s" min="50" max="99" value="85"></div>
      <div class="btnrow"><button class="btn" id="${hostId}-go">Jalankan ulang</button></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,250);
  let gs=2.4,sig=0.85,res=null;
  function run(){
    const N=1200,groups=[];let id=0;
    while(groups.reduce((a,g)=>a+g.length,0)<N){
      const sz=Math.max(1,Math.round(gs+(Math.random()*2-1)*gs*0.7));
      const lab=Math.random()<0.5?1:0;
      const g=[];for(let i=0;i<sz;i++)g.push({gid:id,y:Math.random()<sig?lab:1-lab,base:Math.random()<0.62});
      groups.push(g);id++;}
    const all=groups.flat().slice(0,N);
    const acc=(trainIdx,testIdx)=>{
      const seen={};trainIdx.forEach(i=>{const a=all[i];(seen[a.gid]=seen[a.gid]||[]).push(a.y);});
      let ok=0;testIdx.forEach(i=>{const a=all[i];
        const s=seen[a.gid];
        const pred=s&&s.length? (s.reduce((p,q)=>p+q,0)/s.length>=0.5?1:0) : (a.base?a.y:1-a.y);
        if(pred===a.y)ok++;});
      return ok/testIdx.length;};
    // random 5-fold
    const idx=all.map((_,i)=>i).sort(()=>Math.random()-0.5);
    let r1=0;for(let f=0;f<5;f++){const te=idx.filter((_,i)=>i%5===f),tr=idx.filter((_,i)=>i%5!==f);r1+=acc(tr,te);}
    r1/=5;
    // group 5-fold
    const gids=[...new Set(all.map(a=>a.gid))].sort(()=>Math.random()-0.5);
    let r2=0;for(let f=0;f<5;f++){
      const teG=new Set(gids.filter((_,i)=>i%5===f));
      const te=all.map((a,i)=>teG.has(a.gid)?i:-1).filter(i=>i>=0);
      const tr=all.map((a,i)=>teG.has(a.gid)?-1:i).filter(i=>i>=0);
      r2+=acc(tr,te);}
    r2/=5;
    res={r1,r2,lb:r2};
    draw();
  }
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const bars=[{l:'CV acak (fold diaduk)',v:res.r1,c:R,s:'kelompok terbelah — model mengintip'},
                {l:'Group-aware CV',v:res.r2,c:G,s:'kelompok utuh dalam satu fold'},
                {l:'Leaderboard (kelompok baru)',v:res.lb,c:T,s:'kondisi sebenarnya'}];
    const mx=Math.max(...bars.map(b=>b.v))*1.08;
    bars.forEach((b,i)=>{
      const by=26+i*68, bw=(w-230)*b.v/mx;
      x.fillStyle=PMA.c().ink2;x.font='600 12.5px system-ui';x.textAlign='left';x.fillText(b.l,20,by-7);
      x.fillStyle=b.c;x.fillRect(20,by,bw,28);
      x.fillStyle=PMA.c().ink;x.font='800 15px system-ui';x.fillText((b.v*100).toFixed(1)+'%',28+bw,by+20);
      x.fillStyle=PMA.c().label;x.font='11px system-ui';x.fillText(b.s,20,by+44);});
    const gap=(res.r1-res.r2)*100;
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>CV acak</span><b style="color:${R}">${(res.r1*100).toFixed(2)}%</b></div>
       <div class="stat"><span>Group CV</span><b style="color:${G}">${(res.r2*100).toFixed(2)}%</b></div>
       <div class="stat"><span><b>Selisih palsu</b></span><b style="font-size:15px;color:${R}">+${gap.toFixed(2)} poin</b></div>
       <p class="small" style="margin:10px 0 0">${gap>1?`<b style="color:${R}">Inilah ilusinya.</b> CV acak melaporkan akurasi <b>${gap.toFixed(1)} poin lebih tinggi</b> dari kenyataan, semata karena anggota kelompok yang sama muncul di kedua sisi. Kamu akan menghabiskan berhari-hari menyetel model berdasarkan angka yang tidak pernah ada.`:'Perbesar ukuran kelompok dan kekuatan sinyalnya &mdash; makin kuat keterikatan dalam kelompok, makin besar ilusinya.'}</p>
       <p class="small">Di notebook aslinya, selisih ini muncul sebagai <b>CV 0,814 vs leaderboard 0,807</b>.</p>`;
  }
  document.getElementById(hostId+'-g').oninput=e=>{gs=+e.target.value/10;document.getElementById(hostId+'-gv').textContent=gs.toFixed(1).replace('.',',');run();};
  document.getElementById(hostId+'-s').oninput=e=>{sig=+e.target.value/100;document.getElementById(hostId+'-sv').textContent=(sig*100).toFixed(0)+'%';run();};
  document.getElementById(hostId+'-go').onclick=run;
  run();
}

/* ---------- Lab 3: model comparison with significance band ---------- */
function models(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  const M=[{n:'CatBoost',v:0.813988,s:'multi-seed',note:'Terpilih untuk submission. Menangani fitur kategorik secara bawaan lewat <code>cat_features</code>, dan memakai <em>ordered boosting</em>.'},
    {n:'Ensemble',v:0.810077,s:'soft voting 3 boosting',note:'Rata-rata probabilitas LightGBM + XGBoost + CatBoost. <b>Justru lebih rendah dari CatBoost sendirian</b> &mdash; merata-ratakan tiga model menarik turun anggota terbaiknya.'},
    {n:'LightGBM',v:0.808812,s:'multi-seed',note:'learning_rate 0,02 dengan 500 estimator, num_leaves 15, reg_lambda 5 &mdash; resep standar melawan overfitting.'},
    {n:'XGBoost',v:0.808352,s:'multi-seed',note:'max_depth 4, min_child_weight 3, subsample 0,8, colsample 0,7.'},
    {n:'Gradient Boosting',v:0.805706,s:'seed tunggal',note:'Implementasi sklearn, lebih lambat dan tanpa penanganan kategorik khusus.'},
    {n:'Random Forest',v:0.798459,s:'seed tunggal',note:'Bagging murni: n_estimators 500, max_depth 10, min_samples_leaf 3.'},
    {n:'Logistic Regression',v:0.790176,s:'+ StandardScaler',note:'Model linear sebagai batas bawah. Selisihnya dengan boosting &plusmn;2,4 poin.'}];
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
      <div class="chips" style="margin-top:10px"><button class="chip on" id="${hostId}-band">Tampilkan pita &plusmn;0,5%</button></div>
      <p class="small">Klik salah satu batang untuk melihat konfigurasinya.</p></div>
    <div><div class="panel"><h5>Detail</h5><div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,330);
  let sel=0,band=true;
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const lo=0.785,hi=0.818,L=190;
    const X=v=>L+(v-lo)/(hi-lo)*(w-L-30);
    if(band){
      const top=M[0].v, b0=X(top-0.005), b1=X(top);
      x.fillStyle='rgba(44,95,122,.12)';x.fillRect(b0,10,b1-b0,h-40);
      x.strokeStyle='rgba(44,95,122,.5)';x.setLineDash([4,3]);
      x.beginPath();x.moveTo(b0,10);x.lineTo(b0,h-30);x.stroke();x.setLineDash([]);
      x.fillStyle='#2c5f7a';x.font='600 10.5px system-ui';x.textAlign='center';
      x.fillText('selisih < 0,5% tidak bermakna',(b0+b1)/2,h-14);}
    M.forEach((m,i)=>{
      const by=16+i*42, bw=X(m.v)-L;
      x.fillStyle=i===sel?PMA.c().ink:PMA.c().ink2;x.font=(i===sel?'700 ':'600 ')+'12px system-ui';x.textAlign='right';
      x.fillText(m.n,L-10,by+19);
      x.fillStyle=i===0?G:(i===sel?T:'#9fb6c4');
      x.fillRect(L,by,Math.max(bw,2),26);
      x.fillStyle=PMA.c().ink;x.font='700 12.5px system-ui';x.textAlign='left';
      x.fillText(m.v.toFixed(4).replace('.',','),X(m.v)+7,by+19);});
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Model</span><b>${M[sel].n}</b></div>
       <div class="stat"><span>CV accuracy</span><b>${M[sel].v.toFixed(6).replace('.',',')}</b></div>
       <div class="stat"><span>Seed</span><b>${M[sel].s}</b></div>
       <div class="stat"><span>Selisih dari juara</span><b>${((M[sel].v-M[0].v)*100).toFixed(2)} poin</b></div>
       <p class="small" style="margin:10px 0 0">${M[sel].note}</p>
       ${Math.abs(M[sel].v-M[0].v)<0.005&&sel>0?`<p class="small" style="margin:8px 0 0;color:${T}"><b>Masuk pita tak bermakna.</b> Secara statistik model ini belum tentu berbeda dari CatBoost. Di sinilah <b>McNemar test</b> seharusnya dipakai.</p>`:''}`;
  }
  c.addEventListener('click',e=>{const q=c.pt(e);const i=Math.floor((q.y-16)/42);
    if(i>=0&&i<M.length){sel=i;draw();}});
  document.getElementById(hostId+'-band').onclick=e=>{band=!band;e.target.classList.toggle('on',band);draw();};
  draw();
}

window.HACK={pipeline,leak,models};
})();
