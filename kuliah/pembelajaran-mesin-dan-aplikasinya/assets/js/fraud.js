/* ===== Fraud detection labs ===== */
(function(){
const R='#a63a31',G='#3c7a34',B='#2f6fae',Y='#b8902a';

/* ---------- Lab 1: Galton board ---------- */
function galton(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <div class="btnrow"><button class="btn" id="${hostId}-go">Jatuhkan 300 bola</button>
      <button class="btn ghost" id="${hostId}-one">Jatuhkan 1 bola</button>
      <button class="btn grey" id="${hostId}-rs">Kosongkan</button></div></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Jumlah baris pasak (n) <b id="${hostId}-nv">12</b></label><input type="range" id="${hostId}-n" min="4" max="18" value="12"></div>
      <div class="ctrl"><label>Korelasi antar pantulan <b id="${hostId}-cv2">0,0</b></label><input type="range" id="${hostId}-c" min="0" max="90" value="0">
        <div class="small" style="margin-top:3px">0 = tiap pantulan independen</div></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,330);
  let n=12,rho=0,bins=[],total=0,sum=0,sum2=0;
  function reset(){bins=Array(n+1).fill(0);total=0;sum=0;sum2=0;draw();}
  function drop(){
    let pos=0,last=Math.random()<0.5?1:-1;
    for(let i=0;i<n;i++){
      let s;
      if(Math.random()<rho)s=last; else s=Math.random()<0.5?1:-1;
      last=s;pos+=s;}
    const bin=Math.round((pos+n)/2);
    bins[Math.max(0,Math.min(n,bin))]++;total++;sum+=pos;sum2+=pos*pos;
  }
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const top=18,pegH=130,bw=(w-60)/(n+1);
    for(let r=0;r<Math.min(n,10);r++)for(let k=0;k<=r;k++){
      const cx=w/2+(k-r/2)*bw*0.92, cy=top+r*(pegH/10);
      x.fillStyle=PMA.c().line;x.beginPath();x.arc(cx,cy,2.6,0,7);x.fill();}
    const max=Math.max(1,...bins);
    bins.forEach((v,i)=>{
      const bh=(h-pegH-50)*v/max, bx=30+i*bw, by=h-30-bh;
      x.fillStyle=B;x.globalAlpha=.85;x.fillRect(bx+1,by,bw-2,bh);x.globalAlpha=1;});
    if(total>30){
      const mean=sum/total, sd=Math.sqrt(sum2/total-mean*mean)||1;
      x.beginPath();
      for(let i=0;i<=n;i+=0.1){const pos=i*2-n;
        const y=Math.exp(-((pos-mean)**2)/(2*sd*sd))/(sd*Math.sqrt(6.283));
        const peak=1/(sd*Math.sqrt(6.283));
        const py0=h-30-(h-pegH-50)*(y/peak)*(Math.max(...bins)/max);
        const px0=30+i*bw+bw/2;
        i===0?x.moveTo(px0,py0):x.lineTo(px0,py0);}
      x.strokeStyle=R;x.lineWidth=2.5;x.stroke();
      x.fillStyle=R;x.font='600 11px system-ui';x.textAlign='right';x.fillText('kurva normal',w-16,h-pegH-40);}
    x.strokeStyle=PMA.c().axis;x.beginPath();x.moveTo(24,h-30);x.lineTo(w-16,h-30);x.stroke();
    const mean=total?sum/total:0, varr=total?sum2/total-mean*mean:0;
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Bola dijatuhkan</span><b>${total}</b></div>
       <div class="stat"><span>Rata-rata posisi</span><b>${mean.toFixed(2)}</b></div>
       <div class="stat"><span>Varians terukur</span><b>${varr.toFixed(2)}</b></div>
       <div class="stat"><span>Varians teori (= n)</span><b>${rho>0.01?'&gt; '+n:n}</b></div>
       <p class="small" style="margin:10px 0 0">E[X<sub>n</sub>] = 0 karena tiap pantulan punya rata-rata nol. Var(X<sub>n</sub>) = n karena varians pantulan independen <strong>dijumlahkan</strong>. Tumpukan melebar sebanding <strong>&radic;n</strong>.</p>
       ${rho>0.01?`<p class="small" style="margin:8px 0 0;color:${R}"><b>Korelasi dinaikkan.</b> Pantulan tidak lagi independen, variansnya melonjak di atas n. Inilah jawaban soal MCQ di slide: menambah baris, memperlebar jarak pasak, <em>dan</em> membuat pantulan berkorelasi positif &mdash; ketiganya menaikkan Var(X<sub>n</sub>).</p>`:''}`;
  }
  document.getElementById(hostId+'-n').oninput=e=>{n=+e.target.value;document.getElementById(hostId+'-nv').textContent=n;reset();};
  document.getElementById(hostId+'-c').oninput=e=>{rho=+e.target.value/100;document.getElementById(hostId+'-cv2').textContent=rho.toFixed(1).replace('.',',');reset();};
  document.getElementById(hostId+'-go').onclick=()=>{let i=0;const id=setInterval(()=>{
    for(let k=0;k<15;k++)drop();draw();if((i+=15)>=300)clearInterval(id);},40);};
  document.getElementById(hostId+'-one').onclick=()=>{drop();draw();};
  document.getElementById(hostId+'-rs').onclick=reset;
  reset();
}

/* ---------- Lab 2: precision / recall threshold ---------- */
function threshold(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <div class="ctrl" style="margin-top:8px"><label>Ambang skor untuk menandai fraud <b id="${hostId}-tv">0,50</b></label>
      <input type="range" id="${hostId}-t" min="2" max="98" value="50"></div>
    <div id="${hostId}-cm"></div></div>
    <div><div class="panel"><h5>Data simulasi</h5>
      <div class="ctrl"><label>Fraud rate <b id="${hostId}-fv">0,5%</b></label><input type="range" id="${hostId}-f" min="1" max="50" value="5"></div>
      <div class="ctrl"><label>Kualitas model <b id="${hostId}-qv">sedang</b></label><input type="range" id="${hostId}-q" min="10" max="90" value="50"></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,250);
  const N=20000;let rate=0.005,sep=0.5,thr=0.5,S=[];
  const rnd=()=>{let s=0;for(let i=0;i<6;i++)s+=Math.random();return (s-3)/1.6;};
  function gen(){
    S=[];const nf=Math.round(N*rate);
    for(let i=0;i<N-nf;i++)S.push({s:Math.max(0,Math.min(1,0.30+rnd()*0.14)),f:0});
    for(let i=0;i<nf;i++)S.push({s:Math.max(0,Math.min(1,0.30+sep*0.55+rnd()*0.16)),f:1});
    draw();
  }
  function draw(){
    const bins=50,hn=Array(bins).fill(0),hf=Array(bins).fill(0);
    S.forEach(v=>{const b=Math.min(bins-1,Math.floor(v.s*bins));v.f?hf[b]++:hn[b]++;});
    const mn=Math.max(...hn),mf=Math.max(...hf,1);
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const pad=40,bw=(w-pad-20)/bins;
    hn.forEach((v,i)=>{const bh=(h-70)*v/mn;x.fillStyle='rgba(47,111,174,.55)';x.fillRect(pad+i*bw,h-40-bh,bw-1,bh);});
    hf.forEach((v,i)=>{const bh=(h-70)*v/mf*0.75;x.fillStyle='rgba(166,58,49,.8)';x.fillRect(pad+i*bw,h-40-bh,bw-1,bh);});
    const tx=pad+thr*(w-pad-20);
    x.strokeStyle=PMA.c().ink;x.lineWidth=2.5;x.setLineDash([5,4]);
    x.beginPath();x.moveTo(tx,12);x.lineTo(tx,h-40);x.stroke();x.setLineDash([]);
    x.fillStyle=PMA.c().ink;x.font='600 11px system-ui';x.textAlign='center';x.fillText('ambang',tx,10);
    x.fillStyle=PMA.c().label;x.font='11px system-ui';x.textAlign='left';x.fillText('skor risiko dari model →',pad,h-20);
    x.fillStyle=B;x.font='600 11px system-ui';x.fillText('■ transaksi normal',pad,h-6);
    x.fillStyle=R;x.fillText('■ fraud (diperbesar)',180,h-6);
    let TP=0,FP=0,FN=0,TN=0;
    S.forEach(v=>{const p=v.s>=thr;if(v.f){p?TP++:FN++}else{p?FP++:TN++}});
    const prec=TP+FP?TP/(TP+FP):0, rec=TP+FN?TP/(TP+FN):0;
    const f1=prec+rec?2*prec*rec/(prec+rec):0;
    document.getElementById(hostId+'-cm').innerHTML=`
      <div class="grid g4" style="gap:8px;margin-top:10px">
        <div class="panel" style="padding:9px;text-align:center;background:#eaf6ee"><div class="small">True Positive</div><div style="font-size:20px;font-weight:800;color:${G}">${TP}</div><div class="small">fraud tertangkap</div></div>
        <div class="panel" style="padding:9px;text-align:center;background:#fdf3e8"><div class="small">False Positive</div><div style="font-size:20px;font-weight:800;color:#a4571f">${FP}</div><div class="small">pelanggan baik diblokir</div></div>
        <div class="panel" style="padding:9px;text-align:center;background:#fcecea"><div class="small">False Negative</div><div style="font-size:20px;font-weight:800;color:${R}">${FN}</div><div class="small">fraud lolos</div></div>
        <div class="panel" style="padding:9px;text-align:center"><div class="small">True Negative</div><div style="font-size:20px;font-weight:800">${TN}</div><div class="small">normal, lolos benar</div></div>
      </div>`;
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span><b>Recall</b> (fraud terdeteksi)</span><b style="color:${rec>0.6?G:R}">${(rec*100).toFixed(1)}%</b></div>
       <div class="stat"><span><b>Precision</b> (alert yang benar)</span><b style="color:${prec>0.3?G:R}">${(prec*100).toFixed(1)}%</b></div>
       <div class="stat"><span>F1</span><b>${(f1*100).toFixed(1)}%</b></div>
       <div class="stat"><span>Alert per 20.000 transaksi</span><b>${TP+FP}</b></div>
       <p class="small" style="margin:10px 0 0">Geser ambang ke <strong>kiri</strong>: recall naik, tetapi analis tenggelam dalam false positive. Geser ke <strong>kanan</strong>: precision naik, tetapi fraud lolos. <strong>Tidak ada ambang yang menang di kedua sisi</strong> &mdash; yang ada hanya keputusan bisnis.</p>`;
  }
  document.getElementById(hostId+'-t').oninput=e=>{thr=+e.target.value/100;document.getElementById(hostId+'-tv').textContent=thr.toFixed(2).replace('.',',');draw();};
  document.getElementById(hostId+'-f').oninput=e=>{rate=+e.target.value/1000;document.getElementById(hostId+'-fv').textContent=(rate*100).toFixed(1).replace('.',',')+'%';gen();};
  document.getElementById(hostId+'-q').oninput=e=>{sep=+e.target.value/100;
    document.getElementById(hostId+'-qv').textContent=sep<0.3?'lemah':sep<0.65?'sedang':'kuat';gen();};
  gen();
}

/* ---------- Lab 3: isolation forest ---------- */
function isolation(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <div class="btnrow"><button class="btn" id="${hostId}-cut">Satu split acak</button>
      <button class="btn ghost" id="${hostId}-iso">Isolasi titik terpilih</button>
      <button class="btn grey" id="${hostId}-rs">Ulang</button></div>
    <p class="small">Klik sebuah titik untuk memilihnya, lalu tekan <strong>Isolasi</strong>. Hitung berapa potongan acak yang dibutuhkan sampai titik itu sendirian di kotaknya.</p></div>
    <div><div class="panel"><h5>Hasil</h5><div id="${hostId}-out"></div>
      <div class="btnrow" style="margin-top:10px"><button class="btn" id="${hostId}-exp">Uji 200 pohon</button></div>
      <div id="${hostId}-exp2"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),460,330);
  const pad=14;let P=[],cuts=[],sel=0;
  const px=v=>pad+v/10*(460-2*pad),py=v=>330-pad-v/10*(330-2*pad);
  function gen(){
    P=[];for(let i=0;i<70;i++)P.push({x:3.5+(Math.random()+Math.random()+Math.random()-1.5)*1.3,
                                     y:4.5+(Math.random()+Math.random()+Math.random()-1.5)*1.3});
    P.push({x:8.8,y:8.6});P.push({x:1.0,y:8.9});
    sel=P.length-2;cuts=[];draw();
  }
  function box(i){let x0=0,x1=10,y0=0,y1=10;
    cuts.forEach(ct=>{
      if(ct.ax===0){if(P[i].x<ct.v){if(ct.v<x1)x1=ct.v}else{if(ct.v>x0)x0=ct.v}}
      else{if(P[i].y<ct.v){if(ct.v<y1)y1=ct.v}else{if(ct.v>y0)y0=ct.v}}});
    return {x0,x1,y0,y1};}
  const inBox=(j,b)=>P[j].x>=b.x0&&P[j].x<=b.x1&&P[j].y>=b.y0&&P[j].y<=b.y1;
  function cut(){
    const b=box(sel);
    const ax=Math.random()<0.5?0:1;
    const lo=ax===0?b.x0:b.y0, hi=ax===0?b.x1:b.y1;
    cuts.push({ax,v:lo+Math.random()*(hi-lo)});draw();}
  function pathLen(idx){
    let x0=0,x1=10,y0=0,y1=10,steps=0,ids=P.map((_,i)=>i);
    while(ids.length>1&&steps<40){
      const ax=Math.random()<0.5?0:1;
      const lo=ax===0?x0:y0,hi=ax===0?x1:y1;const v=lo+Math.random()*(hi-lo);
      const left=ax===0?P[idx].x<v:P[idx].y<v;
      if(ax===0){left?x1=v:x0=v}else{left?y1=v:y0=v}
      ids=ids.filter(j=>P[j].x>=x0&&P[j].x<=x1&&P[j].y>=y0&&P[j].y<=y1);
      steps++;}
    return steps;}
  function draw(){
    x.clearRect(0,0,460,330);x.fillStyle=PMA.c().bg;x.fillRect(0,0,460,330);
    const b=box(sel);
    x.fillStyle='rgba(166,58,49,.08)';
    x.fillRect(px(b.x0),py(b.y1),px(b.x1)-px(b.x0),py(b.y0)-py(b.y1));
    cuts.forEach(ct=>{x.strokeStyle=PMA.c().axis;x.lineWidth=1.3;x.beginPath();
      if(ct.ax===0){x.moveTo(px(ct.v),py(0));x.lineTo(px(ct.v),py(10));}
      else{x.moveTo(px(0),py(ct.v));x.lineTo(px(10),py(ct.v));}x.stroke();});
    x.strokeStyle=R;x.lineWidth=2;x.strokeRect(px(b.x0),py(b.y1),px(b.x1)-px(b.x0),py(b.y0)-py(b.y1));
    P.forEach((p,i)=>PMA.dot(x,px(p.x),py(p.y),i===sel?8:4.5,i===sel?R:'#8fa3b5',i===sel?'#fff':null));
    x.strokeStyle=PMA.c().line;x.strokeRect(.5,.5,459,329);
    const left=P.filter((_,j)=>inBox(j,b)).length;
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Split dilakukan</span><b>${cuts.length}</b></div>
       <div class="stat"><span>Titik tersisa di kotak</span><b style="color:${left===1?G:PMA.c().ink}">${left}</b></div>
       ${left===1?`<p class="small" style="margin:8px 0 0;color:${G}"><b>Terisolasi!</b> Butuh ${cuts.length} split.</p>`:''}
       <p class="small" style="margin:10px 0 0">Karena splitnya <strong>acak</strong>, titik yang jauh dari kerumunan terpisah dengan <strong>lebih sedikit split</strong> daripada titik normal.</p>`;
  }
  document.getElementById(hostId+'-cut').onclick=cut;
  document.getElementById(hostId+'-rs').onclick=gen;
  document.getElementById(hostId+'-iso').onclick=()=>{
    const id=setInterval(()=>{const b=box(sel);
      if(P.filter((_,j)=>inBox(j,b)).length<=1||cuts.length>30){clearInterval(id);return;}cut();},260);};
  document.getElementById(hostId+'-exp').onclick=()=>{
    const out=P.map((_,i)=>{let s=0;for(let t=0;t<200;t++)s+=pathLen(i);return s/200;});
    const normal=out.slice(0,70).reduce((a,b)=>a+b,0)/70;
    const o1=out[70],o2=out[71];
    const cn=2*(Math.log(71)+0.5772)-2*71/72;
    const sc=v=>Math.pow(2,-v/cn);
    document.getElementById(hostId+'-exp2').innerHTML=
      `<div class="stat"><span>Path rata-rata titik normal</span><b>${normal.toFixed(2)}</b></div>
       <div class="stat"><span>Path outlier kanan atas</span><b style="color:${R}">${o1.toFixed(2)}</b></div>
       <div class="stat"><span>Path outlier kiri atas</span><b style="color:${R}">${o2.toFixed(2)}</b></div>
       <div class="stat"><span>Skor s(x) titik normal</span><b>${sc(normal).toFixed(3)}</b></div>
       <div class="stat"><span>Skor s(x) outlier</span><b style="color:${R}">${sc(o1).toFixed(3)}</b></div>
       <p class="small" style="margin:10px 0 0">Skor mendekati <b>1</b> berarti anomali, sekitar <b>0,5</b> berarti normal. Persis seperti rumus di slide.</p>`;
  };
  c.addEventListener('click',e=>{const q=c.pt(e);let b=0,bd=1e9;
    P.forEach((p,i)=>{const d=Math.hypot(q.x-px(p.x),q.y-py(p.y));if(d<bd){bd=d;b=i}});
    if(bd<22){sel=b;cuts=[];draw();}});
  gen();
}

/* ---------- Lab 4: imbalance & class weight ---------- */
function imbalance(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <p class="small">Simulasi: 1.000 transaksi. Sebuah split memindahkan <strong>80% fraud</strong> ke anak kiri, yang hanya memuat sedikit baris. Lihat seberapa besar reduction yang dihasilkannya.</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Fraud rate <b id="${hostId}-pv">1,0%</b></label><input type="range" id="${hostId}-p" min="1" max="300" value="100"></div>
      <div class="ctrl"><label>Bobot kelas minoritas <b id="${hostId}-wv">1&times;</b></label><input type="range" id="${hostId}-w" min="1" max="100" value="1"></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,240);
  let p=0.01,cw=1;
  const gini=(a,b)=>{const t=a+b;return t?1-(a/t)**2-(b/t)**2:0;};
  function calc(){
    const N=1000, F=Math.max(1,Math.round(N*p)), Nn=N-F;
    const lf=Math.round(F*0.8), ln=Math.round(Nn*0.04);
    const rf=F-lf, rn=Nn-ln;
    const W=(f,n)=>({f:f*cw,n:n});
    const P0=W(F,Nn),L=W(lf,ln),Rr=W(rf,rn);
    const tot=P0.f+P0.n, lt=L.f+L.n, rt=Rr.f+Rr.n;
    const gp=gini(P0.f,P0.n), gl=gini(L.f,L.n), gr=gini(Rr.f,Rr.n);
    const red=gp-(lt/tot*gl+rt/tot*gr);
    return {F,Nn,lf,ln,rf,rn,gp,gl,gr,red,lw:lt/tot};
  }
  function draw(){
    const r=calc();
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const bar=(bx,by,bw2,f,n,lbl)=>{
      const t=f+n;
      x.fillStyle=R;x.fillRect(bx,by,bw2*f/t,26);
      x.fillStyle='#8fa3b5';x.fillRect(bx+bw2*f/t,by,bw2*(1-f/t),26);
      x.strokeStyle=PMA.c().line;x.strokeRect(bx,by,bw2,26);
      x.fillStyle=PMA.c().ink;x.font='600 11px system-ui';x.textAlign='left';x.fillText(lbl,bx,by-6);};
    bar(30,34,w-60,r.F,r.Nn,`Node induk — ${r.F} fraud : ${r.Nn} normal   (Gini = ${r.gp.toFixed(4)})`);
    bar(30,110,(w-80)*0.34,r.lf,r.ln,`Anak kiri — ${r.lf} fraud : ${r.ln} normal   (Gini = ${r.gl.toFixed(4)})`);
    bar(30+(w-80)*0.34+20,110,(w-80)*0.62,r.rf,r.rn,`Anak kanan — ${r.rf} : ${r.rn}   (Gini = ${r.gr.toFixed(4)})`);
    x.strokeStyle=PMA.c().axis;x.beginPath();x.moveTo(w/2,60);x.lineTo(w/2,82);
    x.moveTo(140,82);x.lineTo(w-140,82);x.moveTo(140,82);x.lineTo(140,104);x.moveTo(w-140,82);x.lineTo(w-140,104);x.stroke();
    x.fillStyle=PMA.c().ink;x.font='700 13px system-ui';x.textAlign='center';
    x.fillText('Gini reduction = '+r.red.toFixed(5),w/2,h-34);
    const bw3=(w-120)*Math.min(1,r.red/0.08);
    x.fillStyle=r.red>0.02?G:'#d6a06a';x.fillRect(60,h-26,bw3,10);
    x.strokeStyle=PMA.c().line;x.strokeRect(60,h-26,w-120,10);
    x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='left';x.fillText('0',60,h-4);
    x.textAlign='right';x.fillText('0,08',w-60,h-4);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Gini node induk</span><b>${r.gp.toFixed(5)}</b></div>
       <div class="stat"><span>Perkiraan 2p</span><b>${(2*p*cw/(1-p+p*cw)).toFixed(5)}</b></div>
       <div class="stat"><span>Bobot anak kiri</span><b>${(r.lw*100).toFixed(1)}%</b></div>
       <div class="stat"><span><b>Reduction</b></span><b style="font-size:15px;color:${r.red>0.02?G:'#a4571f'}">${r.red.toFixed(5)}</b></div>
       <p class="small" style="margin:10px 0 0">${cw===1?`<b>Tanpa class weight.</b> Gini induk saja sudah sangat kecil (&asymp; 2p), jadi reduction maksimum yang mungkin pun kecil. Anak kiri memuat hampir semua fraud, tetapi bobotnya hanya ${(r.lw*100).toFixed(1)}% sehingga suku berbobotnya hampir tak bergerak. <b>Pohon pun lebih memilih kelas mayoritas.</b>`:`<b>Class weight ${cw}&times;.</b> Tiap baris fraud kini dihitung sebagai ${cw} baris. Gini induk naik, bobot anak kiri naik, dan reduction menjadi jauh lebih besar &mdash; split yang menguntungkan kelas minoritas akhirnya terlihat berharga oleh pohon.`}</p>`;
  }
  document.getElementById(hostId+'-p').oninput=e=>{p=+e.target.value/10000;
    document.getElementById(hostId+'-pv').textContent=(p*100).toFixed(1).replace('.',',')+'%';draw();};
  document.getElementById(hostId+'-w').oninput=e=>{cw=+e.target.value;
    document.getElementById(hostId+'-wv').textContent=cw+'×';draw();};
  draw();
}

window.FRAUD={galton,threshold,isolation,imbalance};
})();
