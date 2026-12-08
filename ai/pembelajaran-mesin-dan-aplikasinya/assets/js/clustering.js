/* ===== Clustering labs ===== */
(function(){
const COL=['#7a3a94','#2f6fae','#c9643c','#3c7a34','#b8902a','#0d7a74','#b24a3a'];
const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const dd=(a,b)=>Math.sqrt(d2(a,b));

function genBlobs(k,n,spread){const P=[],cs=[];
  for(let i=0;i<k;i++)cs.push({x:2+Math.random()*6,y:2+Math.random()*6});
  for(let i=0;i<n;i++){const c=cs[i%k];
    P.push({x:Math.max(.3,Math.min(9.7,c.x+(Math.random()+Math.random()+Math.random()-1.5)*spread)),
            y:Math.max(.3,Math.min(9.7,c.y+(Math.random()+Math.random()+Math.random()-1.5)*spread))});}
  return P;}
function genRings(n){const P=[];
  for(let i=0;i<n*0.62;i++){const a=Math.random()*6.283,r=3.5+Math.random()*0.55;
    P.push({x:5+r*Math.cos(a),y:5+r*Math.sin(a)});}
  for(let i=0;i<n*0.38;i++){const a=Math.random()*6.283,r=Math.random()*1.0;
    P.push({x:5+r*Math.cos(a),y:5+r*Math.sin(a)});}
  return P;}
function genMoons(n){const P=[];
  for(let i=0;i<n/2;i++){const a=Math.PI*Math.random();
    P.push({x:5+3*Math.cos(a)+(Math.random()-.5)*.6,y:4+3*Math.sin(a)+(Math.random()-.5)*.6});}
  for(let i=0;i<n/2;i++){const a=Math.PI*Math.random();
    P.push({x:6.5-3*Math.cos(a)+(Math.random()-.5)*.6,y:6-3*Math.sin(a)+(Math.random()-.5)*.6});}
  return P;}

/* =============== K-MEANS =============== */
function kmeans(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <div class="btnrow">
      <button class="btn" id="${hostId}-step">Langkah berikutnya</button>
      <button class="btn ghost" id="${hostId}-run">Jalankan sampai konvergen</button>
      <button class="btn grey" id="${hostId}-seed">Ulangi dengan centroid acak lain</button>
      <button class="btn grey" id="${hostId}-new">Data baru</button></div>
    <div class="legend"><span><i style="background:#16212c"></i>centroid (kotak)</span><span><i style="background:#c8ced6"></i>jejak perpindahan centroid</span></div>
    <p class="small">Satu &ldquo;langkah&rdquo; bergantian antara <strong>assign</strong> (warnai tiap titik ke centroid terdekat) dan <strong>update</strong> (geser centroid ke rata-rata anggotanya).</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Jumlah cluster K <b id="${hostId}-kv">3</b></label><input type="range" id="${hostId}-k" min="2" max="7" value="3"></div>
      <div class="ctrl"><label>Bentuk data</label><select id="${hostId}-d">
        <option value="blobs">Gumpalan bulat (cocok untuk K-Means)</option>
        <option value="rings">Lingkaran bersarang (tidak cocok)</option>
        <option value="moons">Dua bulan sabit (tidak cocok)</option></select></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,400);
  const pad=16;
  let P=[],K=3,cent=[],asg=[],phase='assign',iter=0,trail=[],conv=false,timer=null,shape='blobs';
  const px=v=>pad+v/10*(w-2*pad),py=v=>h-pad-v/10*(h-2*pad);
  function init(newData){
    if(newData)P=shape==='blobs'?genBlobs(3,140,1.0):shape==='rings'?genRings(150):genMoons(150);
    cent=[];const idx=new Set();
    while(cent.length<K){const i=Math.floor(Math.random()*P.length);
      if(!idx.has(i)){idx.add(i);cent.push({x:P[i].x,y:P[i].y});}}
    asg=P.map(()=>-1);phase='assign';iter=0;conv=false;trail=cent.map(c0=>[{...c0}]);draw();
  }
  function wcss(){let s=0;P.forEach((p,i)=>{if(asg[i]>=0)s+=d2(p,cent[asg[i]])});return s;}
  function step(){
    if(conv)return;
    if(phase==='assign'){
      const old=[...asg];
      asg=P.map(p=>{let b=0,bd=Infinity;cent.forEach((c0,j)=>{const t=d2(p,c0);if(t<bd){bd=t;b=j}});return b;});
      if(iter>0&&old.every((v,i)=>v===asg[i])){conv=true;}
      phase='update';
    } else {
      const moved=cent.map((c0,j)=>{
        const mem=P.filter((p,i)=>asg[i]===j);
        if(!mem.length)return c0;
        return {x:mem.reduce((a,p)=>a+p.x,0)/mem.length,y:mem.reduce((a,p)=>a+p.y,0)/mem.length};});
      const delta=moved.reduce((a,m,j)=>a+dd(m,cent[j]),0);
      cent=moved;cent.forEach((c0,j)=>trail[j].push({...c0}));
      if(delta<1e-6)conv=true;
      phase='assign';iter++;
    }
    draw();
  }
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    x.strokeStyle=PMA.c().grid;for(let i=1;i<10;i++){x.beginPath();x.moveTo(px(i),py(0));x.lineTo(px(i),py(10));x.stroke();
      x.beginPath();x.moveTo(px(0),py(i));x.lineTo(px(10),py(i));x.stroke();}
    P.forEach((p,i)=>{
      const col=asg[i]<0?PMA.c().axis:COL[asg[i]%COL.length];
      if(asg[i]>=0){x.strokeStyle=col;x.globalAlpha=.16;x.lineWidth=1;
        x.beginPath();x.moveTo(px(p.x),py(p.y));x.lineTo(px(cent[asg[i]].x),py(cent[asg[i]].y));x.stroke();x.globalAlpha=1;}
      PMA.dot(x,px(p.x),py(p.y),4.2,col);});
    trail.forEach((tr,j)=>{if(tr.length<2)return;x.strokeStyle='#9aa3ad';x.lineWidth=1.4;x.setLineDash([3,3]);
      x.beginPath();tr.forEach((t,i)=>i?x.lineTo(px(t.x),py(t.y)):x.moveTo(px(t.x),py(t.y)));x.stroke();x.setLineDash([]);});
    cent.forEach((c0,j)=>{x.fillStyle=COL[j%COL.length];x.strokeStyle=PMA.c().ink;x.lineWidth=2.5;
      x.fillRect(px(c0.x)-8,py(c0.y)-8,16,16);x.strokeRect(px(c0.x)-8,py(c0.y)-8,16,16);});
    const sizes=cent.map((c0,j)=>asg.filter(a=>a===j).length);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Iterasi</span><b>${iter}</b></div>
       <div class="stat"><span>Tahap berikutnya</span><b>${conv?'selesai':(phase==='assign'?'assign':'update centroid')}</b></div>
       <div class="stat"><span>WCSS (SSE)</span><b>${asg[0]<0?'-':wcss().toFixed(2)}</b></div>
       <div class="stat"><span>Anggota tiap cluster</span><b>${sizes.join(' / ')}</b></div>
       ${conv?`<p class="small" style="margin:10px 0 0;color:#3c7a34"><b>Konvergen.</b> Tidak ada data yang berpindah cluster dan centroid tidak bergeser lagi &mdash; dua dari tiga kriteria berhenti terpenuhi.</p>`:''}
       ${shape!=='blobs'&&conv?`<p class="small" style="margin:8px 0 0;color:#b24a3a"><b>Perhatikan hasilnya.</b> K-Means memotong data dengan garis lurus karena hanya mengenal jarak ke centroid. Bentuk seperti ini butuh DBSCAN.</p>`:''}`;
  }
  document.getElementById(hostId+'-k').oninput=e=>{K=+e.target.value;document.getElementById(hostId+'-kv').textContent=K;init(false);};
  document.getElementById(hostId+'-d').onchange=e=>{shape=e.target.value;init(true);};
  document.getElementById(hostId+'-step').onclick=step;
  document.getElementById(hostId+'-seed').onclick=()=>init(false);
  document.getElementById(hostId+'-new').onclick=()=>init(true);
  document.getElementById(hostId+'-run').onclick=()=>{clearInterval(timer);
    timer=setInterval(()=>{step();if(conv)clearInterval(timer);},320);};
  init(true);
}

/* =============== ELBOW =============== */
function elbow(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <p class="small">Tiap nilai K dijalankan beberapa kali dan diambil WCSS terbaik, supaya tidak tertipu inisialisasi yang buruk.</p></div>
    <div><div class="panel"><h5>Data</h5>
      <div class="ctrl"><label>Jumlah gumpalan sebenarnya <b id="${hostId}-gv">4</b></label><input type="range" id="${hostId}-g" min="2" max="6" value="4"></div>
      <div class="ctrl"><label>Sebaran tiap gumpalan <b id="${hostId}-sv">0,8</b></label><input type="range" id="${hostId}-s" min="3" max="20" value="8"></div>
      <div class="btnrow"><button class="btn" id="${hostId}-go">Hitung ulang</button></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,320);
  const pad=52;let g=4,sp=0.8,res=[];
  function runK(P,K){
    let best=Infinity;
    for(let r=0;r<6;r++){
      let cent=[];const used=new Set();
      while(cent.length<K){const i=Math.floor(Math.random()*P.length);if(!used.has(i)){used.add(i);cent.push({...P[i]});}}
      let asg=[];
      for(let it=0;it<30;it++){
        asg=P.map(p=>{let b=0,bd=Infinity;cent.forEach((c0,j)=>{const t=d2(p,c0);if(t<bd){bd=t;b=j}});return b;});
        cent=cent.map((c0,j)=>{const m=P.filter((p,i)=>asg[i]===j);
          return m.length?{x:m.reduce((a,p)=>a+p.x,0)/m.length,y:m.reduce((a,p)=>a+p.y,0)/m.length}:c0;});
      }
      let s=0;P.forEach((p,i)=>s+=d2(p,cent[asg[i]]));
      if(s<best)best=s;
    }
    return best;
  }
  function compute(){
    const P=genBlobs(g,160,sp);
    res=[];for(let K=1;K<=10;K++)res.push({K,w:runK(P,K)});
    // elbow by max distance to the line between first and last
    const x1=1,y1=res[0].w,x2=10,y2=res[9].w;
    let bestK=2,bestD=-1;
    res.forEach(r=>{const dist=Math.abs((y2-y1)*r.K-(x2-x1)*r.w+x2*y1-y2*x1)/Math.hypot(y2-y1,x2-x1);
      if(dist>bestD){bestD=dist;bestK=r.K;}});
    draw(bestK);
  }
  function draw(bestK){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    PMA.axes(x,w,h,pad,'jumlah cluster (K)','WCSS');
    const mx=res[0].w;
    const X=k=>pad+(k-1)/9*(w-pad-20),Y=v=>h-pad-v/mx*(h-pad-20);
    x.strokeStyle=PMA.c().grid;for(let i=0;i<=4;i++){const v=mx*i/4;x.beginPath();x.moveTo(pad,Y(v));x.lineTo(w-20,Y(v));x.stroke();
      x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='right';x.fillText(v.toFixed(0),pad-6,Y(v)+3);}
    x.setLineDash([4,4]);x.strokeStyle=PMA.c().axis;x.beginPath();x.moveTo(X(1),Y(res[0].w));x.lineTo(X(10),Y(res[9].w));x.stroke();x.setLineDash([]);
    x.beginPath();res.forEach((r,i)=>i?x.lineTo(X(r.K),Y(r.w)):x.moveTo(X(r.K),Y(r.w)));
    x.strokeStyle='#7a3a94';x.lineWidth=3;x.stroke();
    res.forEach(r=>{const is=r.K===bestK;PMA.dot(x,X(r.K),Y(r.w),is?8:4.5,is?'#c9643c':'#7a3a94',is?'#fff':null);
      x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='center';x.fillText(r.K,X(r.K),h-pad+14);});
    x.fillStyle='#c9643c';x.font='700 12px system-ui';x.textAlign='center';
    x.fillText('siku di K = '+bestK,X(bestK),Y(res[bestK-1].w)-14);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Gumpalan sebenarnya</span><b>${g}</b></div>
       <div class="stat"><span>Siku terdeteksi di</span><b style="font-size:15px;color:${bestK===g?'#3c7a34':'#a4571f'}">K = ${bestK}</b></div>
       <div class="stat"><span>WCSS di K = 1</span><b>${res[0].w.toFixed(0)}</b></div>
       <div class="stat"><span>WCSS di siku</span><b>${res[bestK-1].w.toFixed(0)}</b></div>
       <div class="stat"><span>WCSS di K = 10</span><b>${res[9].w.toFixed(0)}</b></div>
       <p class="small" style="margin:10px 0 0">${bestK===g?'<b style="color:#3c7a34">Tepat.</b> Siku menemukan jumlah gumpalan yang sebenarnya.':'<b style="color:#a4571f">Meleset.</b> Perbesar sebaran dan lihat: makin tumpang tindih gumpalannya, makin kabur sikunya. Elbow method bukan jawaban pasti, hanya petunjuk.'}</p>
       <p class="small" style="margin:8px 0 0">WCSS <strong>selalu turun</strong> saat K bertambah &mdash; kalau tiap titik jadi satu cluster, WCSS = 0. Karena itu yang dicari bukan nilai terkecil, melainkan titik tempat penurunannya <strong>berhenti tajam</strong>.</p>`;
  }
  document.getElementById(hostId+'-g').oninput=e=>{g=+e.target.value;document.getElementById(hostId+'-gv').textContent=g;compute();};
  document.getElementById(hostId+'-s').oninput=e=>{sp=+e.target.value/10;document.getElementById(hostId+'-sv').textContent=sp.toFixed(1).replace('.',',');compute();};
  document.getElementById(hostId+'-go').onclick=compute;
  compute();
}

/* =============== HIERARCHICAL =============== */
function hier(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div>
      <div id="${hostId}-cv"></div><div id="${hostId}-cv2"></div>
      <div class="btnrow"><button class="btn" id="${hostId}-step">Gabungkan dua cluster terdekat</button>
        <button class="btn ghost" id="${hostId}-all">Sampai selesai</button>
        <button class="btn grey" id="${hostId}-rs">Ulang</button></div></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Metode linkage</label><select id="${hostId}-l">
        <option value="single">Single (jarak terdekat)</option>
        <option value="complete">Complete (jarak terjauh)</option>
        <option value="average" selected>Average (rata-rata)</option></select></div>
      <div class="ctrl"><label>Potong dendrogram di <b id="${hostId}-tv">0,0</b></label><input type="range" id="${hostId}-t" min="0" max="100" value="0"></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,230);
  const r2=PMA.mkCanvas(document.getElementById(hostId+'-cv2'),520,210);
  const names='ABCDEFGH'.split('');
  let P=[],cl=[],merges=[],link='average',thr=0;
  function init(){
    P=[{x:4.0,y:3.6},{x:4.3,y:3.9},{x:3.1,y:3.3},{x:2.7,y:2.5},{x:1.8,y:3.0},{x:2.2,y:2.2},{x:7.6,y:7.2},{x:8.1,y:6.6}];
    cl=P.map((p,i)=>({ids:[i],node:{leaf:i,h:0}}));
    merges=[];thr=0;document.getElementById(hostId+'-t').value=0;draw();
  }
  function lk(a,b){
    const ds=[];a.ids.forEach(i=>b.ids.forEach(j=>ds.push(dd(P[i],P[j]))));
    if(link==='single')return Math.min(...ds);
    if(link==='complete')return Math.max(...ds);
    return ds.reduce((s,v)=>s+v,0)/ds.length;
  }
  function step(){
    if(cl.length<2)return;
    let bi=0,bj=1,bd=Infinity;
    for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++){const d=lk(cl[i],cl[j]);if(d<bd){bd=d;bi=i;bj=j;}}
    const A=cl[bi],B=cl[bj];
    const node={children:[A.node,B.node],h:bd};
    merges.push({a:A.ids.slice(),b:B.ids.slice(),d:bd});
    cl=cl.filter((_,k)=>k!==bi&&k!==bj);cl.push({ids:A.ids.concat(B.ids),node});
    draw();
  }
  function leafOrder(n,out){if(n.leaf!==undefined){out.push(n.leaf);return out;}
    leafOrder(n.children[0],out);leafOrder(n.children[1],out);return out;}
  function draw(){
    const pad=20;
    const px=v=>pad+v/10*(w-2*pad),py=v=>h-pad-v/10*(h-2*pad);
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    let view=cl;
    if(thr>0&&merges.length){
      const par=P.map((_,i)=>i);
      const find=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a;};
      const maxh0=Math.max(...merges.map(m=>m.d))*1.12;
      merges.filter(m=>m.d<=thr*maxh0).forEach(m=>{par[find(m.a[0])]=find(m.b[0]);});
      const bag={};P.forEach((_,i)=>{const r=find(i);(bag[r]=bag[r]||[]).push(i);});
      view=Object.values(bag).map(ids=>({ids}));
    }
    view.forEach((g,gi)=>{
      if(g.ids.length>1){
        const xs=g.ids.map(i=>px(P[i].x)),ys=g.ids.map(i=>py(P[i].y));
        const x0=Math.min(...xs)-14,x1=Math.max(...xs)+14,y0=Math.min(...ys)-14,y1=Math.max(...ys)+14;
        x.fillStyle=COL[gi%COL.length];x.globalAlpha=.11;
        x.beginPath();x.roundRect?x.roundRect(x0,y0,x1-x0,y1-y0,12):x.rect(x0,y0,x1-x0,y1-y0);x.fill();x.globalAlpha=1;
        x.strokeStyle=COL[gi%COL.length];x.lineWidth=1.5;x.setLineDash([4,3]);x.stroke();x.setLineDash([]);}
      g.ids.forEach(i=>{PMA.dot(x,px(P[i].x),py(P[i].y),8,COL[gi%COL.length]);
        x.fillStyle='#fff';x.font='700 10px system-ui';x.textAlign='center';x.fillText(names[i],px(P[i].x),py(P[i].y)+3.5);});
    });
    x.fillStyle=PMA.c().label;x.font='11px system-ui';x.textAlign='left';
    x.fillText(thr>0?`${view.length} cluster (hasil potongan threshold)`:`${cl.length} cluster`,12,16);
    // dendrogram
    const X2=r2.x,W2=r2.w,H2=r2.h,p2=26;
    X2.clearRect(0,0,W2,H2);X2.fillStyle=PMA.c().bg;X2.fillRect(0,0,W2,H2);
    const maxh=Math.max(0.001,...merges.map(m=>m.d))*1.12;
    const root=cl.length===1?cl[0].node:null;
    const order=root?leafOrder(root,[]):(()=>{let o=[];cl.forEach(g=>o=o.concat(leafOrder(g.node,[])));return o;})();
    const slot={};order.forEach((id,i)=>slot[id]=p2+28+i*((W2-p2-50)/(order.length-1||1)));
    const YD=v=>H2-34-v/maxh*(H2-60);
    X2.strokeStyle=PMA.c().axis;X2.beginPath();X2.moveTo(p2,10);X2.lineTo(p2,H2-34);X2.stroke();
    X2.fillStyle=PMA.c().label;X2.font='10px system-ui';X2.textAlign='right';
    for(let i=0;i<=3;i++){const v=maxh*i/3;X2.fillText(v.toFixed(1),p2-4,YD(v)+3);}
    X2.save();X2.translate(10,H2/2);X2.rotate(-Math.PI/2);X2.textAlign='center';X2.fillText('jarak',0,0);X2.restore();
    const posOf={};order.forEach(id=>posOf[id]={x:slot[id],y:YD(0)});
    const groups=order.map(id=>({ids:[id]}));
    merges.forEach(m=>{
      const ax=m.a.reduce((s,i)=>s+slot[i],0)/m.a.length;
      const bx=m.b.reduce((s,i)=>s+slot[i],0)/m.b.length;
      const ay=Math.max(...m.a.map(i=>posOf[i].y*0+0),0);
      const ha=heightOf(m.a),hb=heightOf(m.b);
      X2.strokeStyle=m.d<=thr*maxh?PMA.c().axis:'#7a3a94';X2.lineWidth=2;
      X2.beginPath();X2.moveTo(ax,YD(ha));X2.lineTo(ax,YD(m.d));X2.lineTo(bx,YD(m.d));X2.lineTo(bx,YD(hb));X2.stroke();
      m.a.concat(m.b).forEach(i=>posOf[i].h=m.d);
    });
    function heightOf(ids){let best=0;merges.forEach(m=>{const all=m.a.concat(m.b);
      if(ids.every(i=>all.includes(i))&&all.length<=ids.length)best=Math.max(best,m.d);});return best;}
    order.forEach(id=>{X2.fillStyle=PMA.c().ink;X2.font='700 11px system-ui';X2.textAlign='center';
      X2.fillText(names[id],slot[id],H2-18);});
    if(thr>0){X2.strokeStyle='#c9643c';X2.lineWidth=2;X2.setLineDash([6,4]);
      X2.beginPath();X2.moveTo(p2,YD(thr*maxh));X2.lineTo(W2-10,YD(thr*maxh));X2.stroke();X2.setLineDash([]);
      X2.fillStyle='#c9643c';X2.font='700 10.5px system-ui';X2.textAlign='right';
      X2.fillText('threshold',W2-12,YD(thr*maxh)-5);}
    const nCut=merges.filter(m=>m.d<=thr*maxh).length;
    const kCut=thr>0?P.length-nCut:cl.length;
    document.getElementById(hostId+'-tv').textContent=(thr*maxh).toFixed(2).replace('.',',');
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Langkah penggabungan</span><b>${merges.length} dari ${P.length-1}</b></div>
       <div class="stat"><span>Cluster saat ini</span><b>${cl.length}</b></div>
       ${merges.length?`<div class="stat"><span>Jarak gabungan terakhir</span><b>${merges[merges.length-1].d.toFixed(3)}</b></div>`:''}
       ${thr>0?`<div class="stat"><span>Jika dipotong di sini</span><b style="color:#c9643c">${kCut} cluster</b></div>`:''}
       <p class="small" style="margin:10px 0 0">Agglomerative = <strong>bottom-up</strong>: mulai dari N cluster berisi satu titik, gabungkan dua yang terdekat, ulangi sampai tersisa satu cluster besar.</p>
       <p class="small">Jumlah cluster ditentukan <strong>setelah</strong> dendrogram jadi, dengan mencari <strong>garis vertikal terpanjang yang tidak terpotong</strong> atau dengan menetapkan threshold.</p>`;
  }
  document.getElementById(hostId+'-l').onchange=e=>{link=e.target.value;init();};
  document.getElementById(hostId+'-t').oninput=e=>{thr=+e.target.value/100;draw();};
  document.getElementById(hostId+'-step').onclick=step;
  document.getElementById(hostId+'-all').onclick=()=>{let id=setInterval(()=>{step();if(cl.length<2)clearInterval(id);},420);};
  document.getElementById(hostId+'-rs').onclick=init;
  init();
}

/* =============== DBSCAN =============== */
function dbscan(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div>
      <div class="grid g2" style="gap:10px">
        <div><div class="small" style="font-weight:700;margin-bottom:4px">DBSCAN</div><div id="${hostId}-cv"></div></div>
        <div><div class="small" style="font-weight:700;margin-bottom:4px">K-Means dengan K yang sama</div><div id="${hostId}-cv2"></div></div>
      </div>
      <p class="small" style="margin-top:8px">Warna = nomor cluster. <strong>Titik besar</strong> = core point, <strong>titik kecil bergaris putih</strong> = border point, <strong style="color:#b24a3a">titik merah</strong> = noise / outlier. Kotak di panel kanan = centroid K-Means.</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>eps (radius R) <b id="${hostId}-ev">1,15</b></label><input type="range" id="${hostId}-e" min="20" max="200" value="115"></div>
      <div class="ctrl"><label>minPts (M) <b id="${hostId}-mv">5</b></label><input type="range" id="${hostId}-m" min="2" max="14" value="5"></div>
      <div class="ctrl"><label>Bentuk data</label><select id="${hostId}-d">
        <option value="rings">Lingkaran bersarang</option>
        <option value="moons">Dua bulan sabit</option>
        <option value="blobs">Gumpalan bulat</option></select></div>
      <div class="btnrow"><button class="btn grey" id="${hostId}-new">Data baru</button></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),300,300);
  const r2=PMA.mkCanvas(document.getElementById(hostId+'-cv2'),300,300);
  let P=[],eps=1.15,mp=5,shape='rings';
  const pad=10;
  const px=v=>pad+v/10*(300-2*pad),py=v=>300-pad-v/10*(300-2*pad);
  function gen(){P=shape==='rings'?genRings(170):shape==='moons'?genMoons(170):genBlobs(3,170,0.75);run();}
  function run(){
    const n=P.length,nb=[];
    for(let i=0;i<n;i++){nb[i]=[];for(let j=0;j<n;j++)if(i!==j&&dd(P[i],P[j])<=eps)nb[i].push(j);}
    const core=P.map((_,i)=>nb[i].length+1>=mp);
    const lab=Array(n).fill(-1);let k=0;
    for(let i=0;i<n;i++){
      if(!core[i]||lab[i]>=0)continue;
      const q=[i];lab[i]=k;
      while(q.length){const u=q.pop();
        nb[u].forEach(v=>{if(lab[v]<0){lab[v]=k;if(core[v])q.push(v);}});}
      k++;
    }
    const noise=lab.filter(l=>l<0).length;
    const border=P.map((_,i)=>!core[i]&&lab[i]>=0).filter(Boolean).length;
    // draw dbscan
    x.clearRect(0,0,300,300);x.fillStyle=PMA.c().bg;x.fillRect(0,0,300,300);
    P.forEach((p,i)=>{
      const col=lab[i]<0?'#b24a3a':COL[lab[i]%COL.length];
      PMA.dot(x,px(p.x),py(p.y),core[i]?4.6:3.4,col,core[i]?null:'#fff');});
    x.strokeStyle=PMA.c().line;x.strokeRect(.5,.5,299,299);
    // kmeans comparison
    const K=Math.max(1,k);
    let cent=[];const used=new Set();
    while(cent.length<K&&cent.length<P.length){const i=Math.floor(Math.random()*P.length);if(!used.has(i)){used.add(i);cent.push({...P[i]});}}
    let asg=[];
    for(let it=0;it<40;it++){
      asg=P.map(p=>{let b=0,bd=Infinity;cent.forEach((c0,j)=>{const t=d2(p,c0);if(t<bd){bd=t;b=j}});return b;});
      cent=cent.map((c0,j)=>{const m=P.filter((p,i)=>asg[i]===j);
        return m.length?{x:m.reduce((a,p)=>a+p.x,0)/m.length,y:m.reduce((a,p)=>a+p.y,0)/m.length}:c0;});}
    const X2=r2.x;X2.clearRect(0,0,300,300);X2.fillStyle=PMA.c().bg;X2.fillRect(0,0,300,300);
    P.forEach((p,i)=>PMA.dot(X2,px(p.x),py(p.y),4.2,COL[asg[i]%COL.length]));
    cent.forEach((c0,j)=>{X2.fillStyle=COL[j%COL.length];X2.strokeStyle=PMA.c().ink;X2.lineWidth=2;
      X2.fillRect(px(c0.x)-6,py(c0.y)-6,12,12);X2.strokeRect(px(c0.x)-6,py(c0.y)-6,12,12);});
    X2.strokeStyle=PMA.c().line;X2.strokeRect(.5,.5,299,299);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Cluster ditemukan</span><b style="font-size:15px">${k}</b></div>
       <div class="stat"><span>Core point</span><b>${core.filter(Boolean).length}</b></div>
       <div class="stat"><span>Border point</span><b>${border}</b></div>
       <div class="stat"><span>Noise / outlier</span><b style="color:#b24a3a">${noise}</b></div>
       <p class="small" style="margin:10px 0 0">${k===0?'<b style="color:#b24a3a">Tidak ada cluster.</b> eps terlalu kecil atau minPts terlalu besar &mdash; tidak ada titik yang memenuhi syarat core.':
         k===1?'<b style="color:#a4571f">Semua menyatu jadi satu cluster.</b> eps terlalu besar: semua titik saling terjangkau.':
         '<b style="color:#3c7a34">Terbentuk '+k+' cluster.</b> Bandingkan dengan panel K-Means di sebelah kanan.'}</p>
       <p class="small">Jumlah cluster <strong>tidak ditentukan di awal</strong> &mdash; ia muncul sendiri dari struktur densitas data.</p>`;
  }
  document.getElementById(hostId+'-e').oninput=e=>{eps=+e.target.value/100;document.getElementById(hostId+'-ev').textContent=eps.toFixed(2).replace('.',',');run();};
  document.getElementById(hostId+'-m').oninput=e=>{mp=+e.target.value;document.getElementById(hostId+'-mv').textContent=mp;run();};
  document.getElementById(hostId+'-d').onchange=e=>{shape=e.target.value;gen();};
  document.getElementById(hostId+'-new').onclick=gen;
  gen();
}

window.CLU={kmeans,elbow,hier,dbscan};
})();
