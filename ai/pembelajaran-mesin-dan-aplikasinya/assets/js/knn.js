/* ===== k-NN labs ===== */
(function(){
const C1='#0d7a74', C2='#c9643c';

/* ---------- Lab 1: playground ---------- */
function playground(hostId){
  const host=document.getElementById(hostId); if(!host) return;
  host.innerHTML=`<div class="lab-grid">
    <div><div id="${hostId}-cv"></div>
      <div class="legend"><span><i style="background:${C1}"></i>Kelas &minus;1</span>
      <span><i style="background:${C2}"></i>Kelas +1</span>
      <span><i style="background:#16212c"></i>Data uji (bisa digeser)</span>
      <span><i style="background:#c8ced6"></i>lingkaran = jangkauan k tetangga</span></div>
      <div class="btnrow">
        <button class="btn" data-p="ujian">Dataset soal latihan</button>
        <button class="btn ghost" data-p="acak">Dataset acak</button>
        <button class="btn ghost" data-p="noise">Dataset dengan outlier</button>
        <button class="btn grey" id="${hostId}-undo">Hapus titik terakhir</button>
      </div>
      <p class="small">Klik area grafik untuk <strong>menambah titik latih</strong> (kelas sesuai pilihan di kanan). Seret tanda <strong>&times;</strong> untuk memindahkan data uji.</p>
    </div>
    <div>
      <div class="panel">
        <h5>Kontrol</h5>
        <div class="ctrl"><label>Nilai k <b id="${hostId}-kv">3</b></label>
          <input type="range" id="${hostId}-k" min="1" max="9" step="1" value="3"></div>
        <div class="ctrl"><label>Ukuran jarak</label>
          <select id="${hostId}-m">
            <option value="2">Euclidean (p = 2)</option>
            <option value="1">Manhattan (p = 1)</option>
            <option value="3">Minkowski p = 3</option>
            <option value="99">Chebyshev (p &rarr; &infin;)</option>
          </select></div>
        <div class="ctrl"><label>Kelas untuk titik baru</label>
          <div class="chips"><button class="chip on" data-c="-1">&minus;1</button><button class="chip" data-c="1">+1</button></div></div>
        <div class="ctrl"><label><span>Tampilkan batas keputusan</span></label>
          <div class="chips"><button class="chip" id="${hostId}-bd">Batas keputusan</button></div></div>
      </div>
      <div class="panel" style="margin-top:12px"><h5>Hasil</h5><div id="${hostId}-out"></div></div>
    </div></div>
    <div class="readout" id="${hostId}-tbl"></div>`;

  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,400);
  const pad=44;
  let dom={x0:0,x1:10,y0:0,y1:10}, pts=[], test={x:5,y:5}, k=3, p=2, newC=-1, showBD=false, drag=false;

  const px=v=>pad+(v-dom.x0)/(dom.x1-dom.x0)*(w-pad-14);
  const py=v=>h-pad-(v-dom.y0)/(dom.y1-dom.y0)*(h-pad-14);
  const ux=v=>(v-pad)/(w-pad-14)*(dom.x1-dom.x0)+dom.x0;
  const uy=v=>(h-pad-v)/(h-pad-14)*(dom.y1-dom.y0)+dom.y0;

  function dist(a,b){
    const dx=Math.abs(a.x-b.x), dy=Math.abs(a.y-b.y);
    if(p===1) return dx+dy;
    if(p===99) return Math.max(dx,dy);
    if(p===2) return Math.hypot(dx,dy);
    return Math.pow(Math.pow(dx,p)+Math.pow(dy,p),1/p);
  }
  function classify(q,kk){
    const d=pts.map(s=>({s,d:dist(q,s)})).sort((a,b)=>a.d-b.d);
    const top=d.slice(0,Math.min(kk,d.length));
    let n1=0,n2=0; top.forEach(t=>t.s.c===-1?n1++:n2++);
    return {sorted:d,top,n1,n2,pred:n1===n2?0:(n1>n2?-1:1)};
  }
  function presets(name){
    if(name==='ujian'){
      dom={x0:-0.4,x1:4,y0:-0.6,y1:4};
      pts=[{x:2,y:2,c:-1},{x:1,y:2,c:1},{x:2,y:3,c:-1},{x:3,y:3,c:1},{x:1,y:0,c:1},{x:3,y:2,c:-1}];
      test={x:2,y:1};
    } else if(name==='noise'){
      dom={x0:0,x1:10,y0:0,y1:10}; pts=[];
      for(let i=0;i<9;i++)pts.push({x:1.5+Math.random()*3,y:5+Math.random()*3.5,c:-1});
      for(let i=0;i<9;i++)pts.push({x:5.5+Math.random()*3,y:2+Math.random()*3.5,c:1});
      pts.push({x:2.6,y:3.0,c:1});pts.push({x:7.6,y:7.4,c:-1});
      test={x:5,y:5};
    } else {
      dom={x0:0,x1:10,y0:0,y1:10}; pts=[];
      for(let i=0;i<10;i++)pts.push({x:1+Math.random()*4,y:1+Math.random()*7,c:-1});
      for(let i=0;i<10;i++)pts.push({x:5+Math.random()*4,y:2+Math.random()*7,c:1});
      test={x:5,y:5};
    }
    draw();
  }
  function boundary(){
    const n=46, cw=(w-pad-14)/n, ch=(h-pad-14)/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const qx=ux(pad+cw*(i+.5)), qy=uy(h-pad-ch*(j+.5));
      const r=classify({x:qx,y:qy},k);
      if(r.pred===0)continue;
      x.fillStyle=r.pred===-1?'rgba(13,122,116,.13)':'rgba(201,100,60,.13)';
      x.fillRect(pad+cw*i,h-pad-ch*(j+1),cw+.6,ch+.6);
    }
  }
  function draw(){
    x.clearRect(0,0,w,h);
    x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    if(showBD&&pts.length)boundary();
    PMA.grid(x,w,h,pad,10); PMA.axes(x,w,h,pad,'X1','X2');
    x.fillStyle=PMA.c().label;x.font='10px system-ui';
    const span=dom.x1-dom.x0, dec=span<=5?1:0;
    const lab=v=>{const t=v.toFixed(dec);return t==='-0'||t==='-0.0'?(dec?'0.0':'0'):t;};
    for(let i=0;i<=5;i++){
      const vx=dom.x0+(dom.x1-dom.x0)*i/5, vy=dom.y0+(dom.y1-dom.y0)*i/5;
      x.textAlign='center';x.fillText(lab(vx),px(vx),h-pad+14);
      x.textAlign='right';x.fillText(lab(vy),pad-7,py(vy)+3);
    }
    const r=classify(test,k);
    // circle to kth neighbour (only meaningful for euclidean)
    if(r.top.length&&p===2){
      x.beginPath();x.arc(px(test.x),py(test.y),Math.abs(px(test.x+r.top[r.top.length-1].d)-px(test.x)),0,7);
      x.strokeStyle=PMA.c().axis;x.setLineDash([5,4]);x.lineWidth=1.4;x.stroke();x.setLineDash([]);
    }
    r.top.forEach(t=>{
      x.beginPath();x.moveTo(px(test.x),py(test.y));x.lineTo(px(t.s.x),py(t.s.y));
      x.strokeStyle=t.s.c===-1?C1:C2;x.lineWidth=2;x.globalAlpha=.55;x.stroke();x.globalAlpha=1;
      const mx=(px(test.x)+px(t.s.x))/2, my=(py(test.y)+py(t.s.y))/2;
      x.fillStyle='#fff';x.fillRect(mx-15,my-8,30,13);
      x.fillStyle='#44525f';x.font='10px system-ui';x.fillText(t.d.toFixed(2),mx,my+2);
    });
    pts.forEach(s=>{
      const inTop=r.top.some(t=>t.s===s);
      PMA.dot(x,px(s.x),py(s.y),inTop?8:6,s.c===-1?C1:C2,inTop?PMA.c().ink:null);
    });
    const tx=px(test.x),ty=py(test.y);
    x.strokeStyle=PMA.c().ink;x.lineWidth=3.2;x.beginPath();
    x.moveTo(tx-8,ty-8);x.lineTo(tx+8,ty+8);x.moveTo(tx+8,ty-8);x.lineTo(tx-8,ty+8);x.stroke();
    report(r);
  }
  function tieAt(r){
    if(r.sorted.length<=k) return false;
    return Math.abs(r.sorted[k-1].d-r.sorted[k].d)<1e-9;
  }
  function report(r){
    const pred=r.pred===0?'SERI':(r.pred===-1?'&minus;1':'+1');
    const col=r.pred===0?'#a4571f':(r.pred===-1?C1:C2);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Titik uji</span><b>(${r.top.length?test.x.toFixed(2):'-'}, ${test.y.toFixed(2)})</b></div>
       <div class="stat"><span>Suara kelas &minus;1</span><b>${r.n1}</b></div>
       <div class="stat"><span>Suara kelas +1</span><b>${r.n2}</b></div>
       <div class="stat"><span>Prediksi</span><b style="color:${col};font-size:16px">${pred}</b></div>
       ${r.pred===0?'<p class="small" style="margin:8px 0 0;color:#a4571f"><b>Suara imbang.</b> Inilah alasan k ganjil dipilih untuk masalah 2 kelas.</p>':''}
       ${tieAt(r)?'<p class="small" style="margin:8px 0 0;color:#a4571f"><b>Ada seri jarak tepat di batas k.</b> Tetangga ke-'+k+' dan ke-'+(k+1)+' berjarak sama, jadi <em>tetangga mana yang ikut memilih bersifat sembarang</em> dan prediksinya bisa berubah tergantung urutan data. Saat menjawab, tulis fakta ini lalu pakai pemecah seri (misalnya tetangga paling dekat).</p>':''}`;
    const rows=r.sorted.slice(0,8).map((t,i)=>{
      const inK=i<Math.min(k,r.sorted.length);
      return `${inK?'<span class="g">&#9656;</span>':' '} ${String(i+1).padStart(2)}. (${t.s.x.toFixed(2)}, ${t.s.y.toFixed(2)})  kelas ${t.s.c===-1?'<span class="b">-1</span>':'<span class="y">+1</span>'}   d = ${t.d.toFixed(4)}${inK?'  <span class="g">[ikut memilih]</span>':''}`;
    }).join('\n');
    const names={1:'Manhattan',2:'Euclidean',3:'Minkowski p=3',99:'Chebyshev'};
    document.getElementById(hostId+'-tbl').innerHTML=
      `<span class="m">// jarak ${names[p]} dari titik uji, diurutkan</span>\n`+rows+
      `\n\n<span class="m">// k = ${k} &rarr; ${r.n1} suara untuk -1, ${r.n2} suara untuk +1</span>`;
  }
  host.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>presets(b.dataset.p));
  host.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{
    host.querySelectorAll('[data-c]').forEach(z=>z.classList.remove('on'));
    b.classList.add('on'); newC=+b.dataset.c;});
  document.getElementById(hostId+'-k').oninput=e=>{k=+e.target.value;document.getElementById(hostId+'-kv').textContent=k;draw();};
  document.getElementById(hostId+'-m').onchange=e=>{p=+e.target.value;draw();};
  document.getElementById(hostId+'-bd').onclick=e=>{showBD=!showBD;e.target.classList.toggle('on',showBD);draw();};
  document.getElementById(hostId+'-undo').onclick=()=>{pts.pop();draw();};

  const near=e=>{const q=c.pt(e);return Math.hypot(q.x-px(test.x),q.y-py(test.y))<16;};
  const move=e=>{if(!drag)return;e.preventDefault();const q=c.pt(e);
    test={x:Math.max(dom.x0,Math.min(dom.x1,ux(q.x))),y:Math.max(dom.y0,Math.min(dom.y1,uy(q.y)))};draw();};
  c.addEventListener('mousedown',e=>{if(near(e))drag=true;});
  c.addEventListener('touchstart',e=>{if(near(e))drag=true;},{passive:false});
  window.addEventListener('mousemove',move);
  c.addEventListener('touchmove',move,{passive:false});
  window.addEventListener('mouseup',()=>drag=false);
  window.addEventListener('touchend',()=>drag=false);
  c.addEventListener('click',e=>{
    if(near(e))return; const q=c.pt(e);
    if(q.x<pad||q.y>h-pad)return;
    pts.push({x:+ux(q.x).toFixed(2),y:+uy(q.y).toFixed(2),c:newC});draw();});

  presets('ujian');
}

/* ---------- Lab 2: distance metrics ---------- */
function metrics(hostId){
  const host=document.getElementById(hostId); if(!host) return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
      <p class="small">Seret kedua titik. Garis <strong>lurus</strong> = Euclidean, tangga <strong>oranye</strong> = Manhattan, kotak <strong>ungu</strong> = Chebyshev.</p></div>
    <div><div class="panel"><h5>Perbandingan</h5><div id="${hostId}-out"></div>
      <p class="small" style="margin-top:10px">Minkowski menyatukan semuanya lewat satu parameter p.</p>
      <div class="ctrl"><label>Minkowski p <b id="${hostId}-pv">2</b></label>
        <input type="range" id="${hostId}-p" min="1" max="8" step="0.1" value="2"></div>
      <div class="stat"><span>Jarak Minkowski</span><b id="${hostId}-mk">-</b></div>
    </div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,330);
  const pad=40; let A={x:2,y:2},B={x:7,y:6},drag=null,pp=2;
  const px=v=>pad+v/10*(w-pad-14), py=v=>h-pad-v/10*(h-pad-14);
  const ux=v=>(v-pad)/(w-pad-14)*10, uy=v=>(h-pad-v)/(h-pad-14)*10;
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    PMA.grid(x,w,h,pad,10);PMA.axes(x,w,h,pad,'X1','X2');
    const dx=Math.abs(A.x-B.x),dy=Math.abs(A.y-B.y);
    const ch=Math.max(dx,dy);
    x.strokeStyle='#8a5fc0';x.lineWidth=1.5;x.setLineDash([4,3]);
    x.strokeRect(px(Math.min(A.x,B.x)),py(Math.max(A.y,B.y)),Math.abs(px(B.x)-px(A.x)),Math.abs(py(B.y)-py(A.y)));
    x.setLineDash([]);
    x.strokeStyle='#c9643c';x.lineWidth=4;x.beginPath();
    x.moveTo(px(A.x),py(A.y));x.lineTo(px(B.x),py(A.y));x.lineTo(px(B.x),py(B.y));x.stroke();
    x.strokeStyle='#0d7a74';x.lineWidth=3;x.beginPath();
    x.moveTo(px(A.x),py(A.y));x.lineTo(px(B.x),py(B.y));x.stroke();
    PMA.dot(x,px(A.x),py(A.y),8,PMA.c().ink);PMA.dot(x,px(B.x),py(B.y),8,PMA.c().ink);
    x.fillStyle=PMA.c().ink;x.font='600 12px system-ui';x.textAlign='center';
    x.fillText('A',px(A.x),py(A.y)-13);x.fillText('B',px(B.x),py(B.y)-13);
    const eu=Math.hypot(dx,dy), mh=dx+dy, mk=Math.pow(Math.pow(dx,pp)+Math.pow(dy,pp),1/pp);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>&Delta;X1 &middot; &Delta;X2</span><b>${dx.toFixed(2)} &middot; ${dy.toFixed(2)}</b></div>
       <div class="stat"><span style="color:#0d7a74">Euclidean (p=2)</span><b>${eu.toFixed(3)}</b></div>
       <div class="stat"><span style="color:#c9643c">Manhattan (p=1)</span><b>${mh.toFixed(3)}</b></div>
       <div class="stat"><span style="color:#8a5fc0">Chebyshev (p&rarr;&infin;)</span><b>${ch.toFixed(3)}</b></div>`;
    document.getElementById(hostId+'-mk').textContent=mk.toFixed(3);
  }
  const hit=(q,P)=>Math.hypot(q.x-px(P.x),q.y-py(P.y))<16;
  const down=e=>{const q=c.pt(e);drag=hit(q,A)?'A':hit(q,B)?'B':null;};
  const move=e=>{if(!drag)return;e.preventDefault();const q=c.pt(e);
    const t={x:Math.max(0,Math.min(10,ux(q.x))),y:Math.max(0,Math.min(10,uy(q.y)))};
    if(drag==='A')A=t;else B=t;draw();};
  c.addEventListener('mousedown',down);c.addEventListener('touchstart',down,{passive:false});
  window.addEventListener('mousemove',move);c.addEventListener('touchmove',move,{passive:false});
  window.addEventListener('mouseup',()=>drag=null);window.addEventListener('touchend',()=>drag=null);
  document.getElementById(hostId+'-p').oninput=e=>{pp=+e.target.value;document.getElementById(hostId+'-pv').textContent=pp.toFixed(1);draw();};
  draw();
}

/* ---------- Lab 3: choosing k (LOOCV) ---------- */
function choosek(hostId){
  const host=document.getElementById(hostId); if(!host) return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <p class="small">Grafik akurasi <strong>leave-one-out</strong>: tiap titik latih diprediksi oleh titik-titik lainnya. Puncaknya adalah k yang paling masuk akal untuk data ini.</p></div>
    <div><div class="panel"><h5>Atur data</h5>
      <div class="ctrl"><label>Jumlah titik per kelas <b id="${hostId}-nv">12</b></label><input type="range" id="${hostId}-n" min="5" max="30" value="12"></div>
      <div class="ctrl"><label>Tumpang tindih kelas <b id="${hostId}-ov">0,8</b></label><input type="range" id="${hostId}-o" min="0" max="25" value="8"></div>
      <div class="btnrow"><button class="btn" id="${hostId}-go">Acak ulang</button></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,310);
  const pad=46; let n=12,ov=0.8,data=[];
  function gen(){data=[];
    for(let i=0;i<n;i++){data.push({x:3+ov*4*(Math.random()-.5)+Math.random()*1.4,y:Math.random()*10,c:-1});
                         data.push({x:7-ov*4*(Math.random()-.5)-Math.random()*1.4,y:Math.random()*10,c:1});}
    draw();}
  function loo(k){let ok=0;
    data.forEach((q,i)=>{
      const d=data.map((s,j)=>({s,d:Math.hypot(q.x-s.x,q.y-s.y),j})).filter(t=>t.j!==i).sort((a,b)=>a.d-b.d).slice(0,k);
      let a=0,b=0;d.forEach(t=>t.s.c===-1?a++:b++);
      const pr=a===b?0:(a>b?-1:1); if(pr===q.c)ok++;});
    return ok/data.length;}
  function draw(){
    const ks=[];for(let k=1;k<=Math.min(15,data.length-1);k++)ks.push({k,a:loo(k)});
    const best=ks.reduce((m,v)=>v.a>m.a?v:m,ks[0]);
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    PMA.axes(x,w,h,pad,'nilai k','akurasi LOOCV');
    const X=k=>pad+(k-1)/(ks.length-1)*(w-pad-20), Y=a=>h-pad-(a-0.4)/0.62*(h-pad-16);
    x.strokeStyle=PMA.c().grid;for(let a=0.4;a<=1.001;a+=0.1){x.beginPath();x.moveTo(pad,Y(a));x.lineTo(w-20,Y(a));x.stroke();
      x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='right';x.fillText(a.toFixed(1),pad-6,Y(a)+3);}
    x.beginPath();ks.forEach((v,i)=>{i?x.lineTo(X(v.k),Y(v.a)):x.moveTo(X(v.k),Y(v.a))});
    x.strokeStyle='#0d7a74';x.lineWidth=2.5;x.stroke();
    ks.forEach(v=>{PMA.dot(x,X(v.k),Y(v.a),v.k===best.k?7:4.5,v.k===best.k?'#c9643c':'#0d7a74');
      x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='center';x.fillText(v.k,X(v.k),h-pad+14);});
    x.fillStyle='#c9643c';x.font='600 11px system-ui';x.fillText('k terbaik = '+best.k,X(best.k),Y(best.a)-13);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>k terbaik (LOOCV)</span><b>${best.k}</b></div>
       <div class="stat"><span>Akurasi di k itu</span><b>${(best.a*100).toFixed(1)}%</b></div>
       <div class="stat"><span>Akurasi di k = 1</span><b>${(ks[0].a*100).toFixed(1)}%</b></div>
       <div class="stat"><span>Akurasi di k terbesar</span><b>${(ks[ks.length-1].a*100).toFixed(1)}%</b></div>
       <p class="small" style="margin:10px 0 0">Geser <strong>tumpang tindih</strong> ke kanan: kelas makin bercampur, dan k terbaik biasanya <strong>bergeser naik</strong> karena perlu lebih banyak tetangga untuk meredam noise.</p>`;
  }
  document.getElementById(hostId+'-n').oninput=e=>{n=+e.target.value;document.getElementById(hostId+'-nv').textContent=n;gen();};
  document.getElementById(hostId+'-o').oninput=e=>{ov=+e.target.value/10;document.getElementById(hostId+'-ov').textContent=ov.toFixed(1).replace('.',',');gen();};
  document.getElementById(hostId+'-go').onclick=gen;
  gen();
}

window.KNN={playground,metrics,choosek};
})();
