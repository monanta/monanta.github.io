/* ===== SVM labs ===== */
(function(){
const A='#4a4bb5', B='#c9643c';

/* ---------- Lab 1: margin & soft margin (real training) ---------- */
function margin(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <div class="legend"><span><i style="background:${A}"></i>Kelas &minus;1</span><span><i style="background:${B}"></i>Kelas +1</span>
      <span><i style="background:#16212c;border-radius:50%"></i>support vector (cincin hitam)</span><span><i style="background:#c8ced6"></i>garis margin</span></div>
    <div class="btnrow">
      <button class="btn" data-p="sep">Data terpisah rapi</button>
      <button class="btn ghost" data-p="overlap">Data bertumpang tindih</button>
      <button class="btn ghost" data-p="outlier">Satu outlier nakal</button>
      <button class="btn grey" id="${hostId}-undo">Hapus titik terakhir</button></div>
    <p class="small">Klik area grafik untuk menambah titik. Perhatikan: <strong>hanya titik dengan cincin hitam</strong> yang menentukan posisi garis. Geser atau hapus titik yang jauh &mdash; garisnya tidak bergerak sama sekali.</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Parameter C <b id="${hostId}-cv2">1</b></label>
        <input type="range" id="${hostId}-c" min="-2" max="2.6" step="0.1" value="0">
        <div class="small" style="margin-top:3px">kecil = margin lebar, toleran salah &nbsp;&middot;&nbsp; besar = margin sempit, galak</div></div>
      <div class="ctrl"><label>Kelas titik baru</label>
        <div class="chips"><button class="chip on" data-k="-1">&minus;1</button><button class="chip" data-k="1">+1</button></div></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,400);
  const pad=42;let pts=[],C=1,newK=-1;
  const px=v=>pad+v/10*(w-pad-14),py=v=>h-pad-v/10*(h-pad-14);
  const ux=v=>(v-pad)/(w-pad-14)*10,uy=v=>(h-pad-v)/(h-pad-14)*10;
  const sx=v=>(v-5)/5, sy=v=>(v-5)/5;
  let W=[0,0],bb=0;
  function train(){
    const n=pts.length;if(n<2){W=[0,0];bb=0;return;}
    const lam=1/(C*n);W=[0,0];bb=0;
    const T=5000, cap=1/Math.sqrt(lam);
    for(let t=1;t<=T;t++){
      const p=pts[Math.floor(Math.random()*n)];
      const eta=1/(lam*t), X0=sx(p.x), X1=sy(p.y), y=p.c;
      const m=y*(W[0]*X0+W[1]*X1+bb);
      const sc=1-eta*lam;
      W[0]*=sc;W[1]*=sc;bb*=sc;
      if(m<1){W[0]+=eta*y*X0;W[1]+=eta*y*X1;bb+=eta*y;}
      const nr=Math.hypot(W[0],W[1],bb);
      if(nr>cap){const s=cap/nr;W[0]*=s;W[1]*=s;bb*=s;}
    }
  }
  const f=(X,Y)=>W[0]*sx(X)+W[1]*sy(Y)+bb;
  function lineAt(level){
    const out=[];
    for(const X of [0,10]){
      if(Math.abs(W[1])<1e-6)continue;
      const SY=(level-bb-W[0]*sx(X))/W[1];out.push({x:X,y:SY*5+5});
    }
    if(Math.abs(W[1])<1e-6&&Math.abs(W[0])>1e-6){
      const SX=(level-bb)/W[0];const X=SX*5+5;return [{x:X,y:0},{x:X,y:10}];
    }
    return out;
  }
  function presets(k){
    pts=[];
    const R=(a,b)=>a+Math.random()*(b-a);
    if(k==='sep'){for(let i=0;i<8;i++){pts.push({x:R(1,4),y:R(5,9),c:-1});pts.push({x:R(6,9),y:R(1,5),c:1});}}
    else if(k==='overlap'){for(let i=0;i<10;i++){pts.push({x:R(2,6.5),y:R(4,9),c:-1});pts.push({x:R(3.5,8),y:R(1,6),c:1});}}
    else {for(let i=0;i<8;i++){pts.push({x:R(1,4),y:R(5,9),c:-1});pts.push({x:R(6,9),y:R(1,5),c:1});}
      pts.push({x:7.6,y:7.6,c:-1});}
    run();
  }
  function run(){train();draw();}
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    PMA.grid(x,w,h,pad,10);PMA.axes(x,w,h,pad,'X1','X2');
    if(pts.length>1&&(Math.abs(W[0])>1e-6||Math.abs(W[1])>1e-6)){
      // margin band
      const l1=lineAt(1),lm=lineAt(-1);
      if(l1.length===2&&lm.length===2){
        x.beginPath();x.moveTo(px(l1[0].x),py(l1[0].y));x.lineTo(px(l1[1].x),py(l1[1].y));
        x.lineTo(px(lm[1].x),py(lm[1].y));x.lineTo(px(lm[0].x),py(lm[0].y));x.closePath();
        x.fillStyle='rgba(74,75,181,.07)';x.fill();
      }
      [[1,PMA.c().axis,1.6,[6,4]],[-1,PMA.c().axis,1.6,[6,4]],[0,PMA.c().ink,3,[]]].forEach(([lv,col,lw,dash])=>{
        const L=lineAt(lv);if(L.length<2)return;
        x.setLineDash(dash);x.strokeStyle=col;x.lineWidth=lw;
        x.beginPath();x.moveTo(px(L[0].x),py(L[0].y));x.lineTo(px(L[1].x),py(L[1].y));x.stroke();x.setLineDash([]);
      });
    }
    let nsv=0,nviol=0;
    pts.forEach(p=>{
      const m=p.c*f(p.x,p.y);
      const isSV=pts.length>1&&m<=1.02;
      if(isSV)nsv++; if(m<0)nviol++;
      PMA.dot(x,px(p.x),py(p.y),isSV?8:6,p.c===-1?A:B,isSV?PMA.c().ink:null);
    });
    const nr=Math.hypot(W[0],W[1]);
    const mw=nr>1e-6?(2/nr)*5:0;  // in data units
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Jumlah titik</span><b>${pts.length}</b></div>
       <div class="stat"><span>Support vector</span><b>${nsv}</b></div>
       <div class="stat"><span>Salah klasifikasi</span><b style="color:${nviol?'#b24a3a':'#3c7a34'}">${nviol}</b></div>
       <div class="stat"><span>Lebar margin (d)</span><b>${mw.toFixed(2)}</b></div>
       <div class="stat"><span>&#8214;w&#8214;</span><b>${nr.toFixed(3)}</b></div>
       <p class="small" style="margin:10px 0 0">Margin = <b>2 / &#8214;w&#8214;</b>. Memaksimalkan margin sama saja dengan <strong>meminimalkan &#8214;w&#8214;</strong> &mdash; itulah fungsi objektif SVM.</p>`;
  }
  host.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>presets(b.dataset.p));
  host.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{
    host.querySelectorAll('[data-k]').forEach(z=>z.classList.remove('on'));b.classList.add('on');newK=+b.dataset.k;});
  document.getElementById(hostId+'-c').oninput=e=>{C=Math.pow(10,+e.target.value);
    document.getElementById(hostId+'-cv2').textContent=C<1?C.toFixed(2):C.toFixed(C<10?1:0);run();};
  document.getElementById(hostId+'-undo').onclick=()=>{pts.pop();run();};
  c.addEventListener('click',e=>{const q=c.pt(e);if(q.x<pad||q.y>h-pad)return;
    pts.push({x:+ux(q.x).toFixed(2),y:+uy(q.y).toFixed(2),c:newK});run();});
  presets('sep');
}

/* ---------- Lab 2: kernel trick ---------- */
function kernel(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <div class="ctrl" style="margin-top:10px"><label>Pemetaan &Phi; ke dimensi lebih tinggi <b id="${hostId}-tv">0%</b></label>
      <input type="range" id="${hostId}-t" min="0" max="100" value="0"></div>
    <div class="btnrow"><button class="btn" id="${hostId}-anim">Jalankan animasi</button></div></div>
    <div><div class="panel"><h5>Apa yang terjadi</h5><div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,330);
  const pts=[];for(let i=0;i<=20;i++){const v=-3+i*0.3;pts.push({v,c:Math.abs(v)>1.55?1:-1});}
  let t=0;
  const px=v=>w/2+v*68, py=v=>h-70-v*26;
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    x.strokeStyle=PMA.c().axis;x.lineWidth=1.5;
    x.beginPath();x.moveTo(30,h-70);x.lineTo(w-20,h-70);x.stroke();
    x.fillStyle=PMA.c().label;x.font='11px system-ui';x.textAlign='center';
    x.fillText('x (input space)',w/2,h-48);
    if(t>0.02){x.save();x.globalAlpha=Math.min(1,t*2);
      x.beginPath();x.moveTo(30,h-70);x.lineTo(30,30);x.stroke();
      x.save();x.translate(16,(h-100)/2);x.rotate(-Math.PI/2);x.fillText('x² (feature space)',0,0);x.restore();x.restore();}
    const thr=1.55*1.55;
    if(t>0.25){x.save();x.globalAlpha=Math.min(1,(t-0.25)*2.2);
      x.setLineDash([6,4]);x.strokeStyle=PMA.c().ink;x.lineWidth=2.5;
      x.beginPath();x.moveTo(30,py(thr*t));x.lineTo(w-20,py(thr*t));x.stroke();x.setLineDash([]);
      x.fillStyle=PMA.c().ink;x.font='600 11px system-ui';x.textAlign='left';
      x.fillText('hyperplane linear di ruang baru',40,py(thr*t)-8);x.restore();}
    pts.forEach(p=>{PMA.dot(x,px(p.v),py(p.v*p.v*t),7,p.c===-1?A:B);});
    if(t<0.08){x.fillStyle='#b24a3a';x.font='600 12px system-ui';x.textAlign='center';
      x.fillText('Tidak ada satu titik potong pun yang bisa memisahkan dua kelas ini',w/2,h-20);}
    else if(t>0.9){x.fillStyle='#3c7a34';x.font='600 12px system-ui';x.textAlign='center';
      x.fillText('Sekarang satu garis lurus sudah cukup',w/2,h-20);}
    document.getElementById(hostId+'-tv').textContent=Math.round(t*100)+'%';
    document.getElementById(hostId+'-out').innerHTML=
      `<p class="small" style="margin:0 0 8px">${t<0.3?'<b>Di input space:</b> kelas oranye berada di <em>kedua</em> ujung, kelas ungu di tengah. Tidak ada hyperplane linear yang bisa memisahkannya.':
        t<0.8?'<b>Sedang dipetakan:</b> fungsi &Phi;(x) = (x, x&sup2;) mengangkat tiap titik ke dimensi kedua. Titik yang jauh dari nol terangkat lebih tinggi.':
        '<b>Di feature space:</b> satu garis horizontal memisahkan sempurna. Garis itu, bila diturunkan kembali ke input space, menjadi <em>dua</em> titik potong &mdash; batas non-linear.'}</p>
      <div class="formula" style="font-size:15px;margin:8px 0">K(x<sub>i</sub>, x<sub>j</sub>) = &Phi;(x<sub>i</sub>) &middot; &Phi;(x<sub>j</sub>)</div>
      <p class="small" style="margin:0"><b>Inti kernel trick:</b> kita tidak pernah benar-benar menghitung &Phi;(x). Proses belajar SVM hanya butuh <strong>dot product</strong> antar data, dan dot product itu bisa dihitung langsung oleh fungsi kernel. Jadi kita cukup tahu kernelnya, tanpa perlu tahu bentuk &Phi;.</p>`;
  }
  document.getElementById(hostId+'-t').oninput=e=>{t=+e.target.value/100;draw();};
  document.getElementById(hostId+'-anim').onclick=()=>{
    let s=0;const id=setInterval(()=>{s+=0.02;t=Math.min(1,s);
      document.getElementById(hostId+'-t').value=t*100;draw();if(t>=1)clearInterval(id);},22);};
  draw();
}

/* ---------- Lab 3: multiclass cost ---------- */
function multiclass(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div></div>
    <div><div class="panel"><h5>Jumlah kelas</h5>
    <div class="ctrl"><label>q <b id="${hostId}-qv">4</b> kelas</label><input type="range" id="${hostId}-q" min="2" max="10" value="4"></div>
    <div id="${hostId}-out"></div>
    <p class="small" style="margin-top:10px">Slide menyatakan: dari sisi <strong>usaha pelatihan</strong>, One-vs-Others lebih baik. Dari sisi <strong>runtime</strong>, keduanya tetap memerlukan evaluasi q SVM.</p></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,240);
  let q=4;
  function draw(){
    const ovr=q,ovo=q*(q-1)/2;
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const maxv=Math.max(ovr,ovo,2);
    const bar=(i,label,val,col,sub)=>{
      const by=40+i*78, bw=(w-220)*val/maxv;
      x.fillStyle=PMA.c().ink2;x.font='600 12.5px system-ui';x.textAlign='left';x.fillText(label,24,by-8);
      x.fillStyle=col;x.fillRect(24,by,Math.max(bw,3),30);
      x.fillStyle=PMA.c().ink;x.font='700 15px system-ui';x.fillText(val+' model biner',34+Math.max(bw,3),by+21);
      x.fillStyle=PMA.c().label;x.font='11px system-ui';x.fillText(sub,24,by+46);
    };
    bar(0,'One vs Others (one-versus-rest)',ovr,A,'tiap model: satu kelas melawan semua kelas lain');
    bar(1,'One vs One (pairwise / DDAG)',ovo,B,'tiap model: satu pasang kelas; disusun bottom-up tree atau top-down DDAG');
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>One vs Others</span><b>${ovr} model</b></div>
       <div class="stat"><span>One vs One</span><b>${ovo} model</b></div>
       <div class="stat"><span>Selisih</span><b>${ovo-ovr} model</b></div>
       <p class="small" style="margin:10px 0 0">Pada q = 10, One-vs-One menuntut <strong>45</strong> SVM &mdash; tapi tiap model hanya dilatih pada dua kelas, jadi datanya jauh lebih sedikit. Trade-off inilah yang membuat multiclass SVM masih menjadi <strong>tema riset terbuka</strong>.</p>`;
  }
  document.getElementById(hostId+'-q').oninput=e=>{q=+e.target.value;document.getElementById(hostId+'-qv').textContent=q;draw();};
  draw();
}

window.SVM={margin,kernel,multiclass};
})();
