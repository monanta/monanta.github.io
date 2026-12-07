/* ===== Ensemble labs ===== */
(function(){
const P='#9a6212', G='#3c7a34', R='#b24a3a', BL='#2f6fae';
const comb=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;};
const voteAcc=(n,p)=>{let s=0;for(let k=Math.floor(n/2)+1;k<=n;k++)s+=comb(n,k)*Math.pow(p,k)*Math.pow(1-p,n-k);return s;};

/* ---------- Lab 1: why voting works ---------- */
function vote(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <p class="small">Sumbu datar: jumlah model dalam ensemble (ganjil). Sumbu tegak: akurasi hasil <strong>majority vote</strong>. Garis putus-putus adalah akurasi satu model.</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Akurasi tiap model <b id="${hostId}-pv">70%</b></label><input type="range" id="${hostId}-p" min="30" max="95" value="70"></div>
      <div class="ctrl"><label>Jumlah model <b id="${hostId}-nv">5</b></label><input type="range" id="${hostId}-n" min="1" max="101" step="2" value="5"></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,310);
  const pad=48;let p=0.7,n=5;
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    PMA.axes(x,w,h,pad,'jumlah model','akurasi ensemble');
    const X=k=>pad+(k-1)/100*(w-pad-18), Y=a=>h-pad-(a-0.2)/0.82*(h-pad-16);
    x.strokeStyle=PMA.c().grid;for(let a=0.2;a<=1.001;a+=0.2){x.beginPath();x.moveTo(pad,Y(a));x.lineTo(w-18,Y(a));x.stroke();
      x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='right';x.fillText((a*100).toFixed(0)+'%',pad-6,Y(a)+3);}
    x.textAlign='center';[1,21,41,61,81,101].forEach(k=>x.fillText(k,X(k),h-pad+14));
    x.setLineDash([5,4]);x.strokeStyle=PMA.c().label;x.lineWidth=1.4;
    x.beginPath();x.moveTo(pad,Y(p));x.lineTo(w-18,Y(p));x.stroke();x.setLineDash([]);
    x.beginPath();let first=true;
    for(let k=1;k<=101;k+=2){const a=voteAcc(k,p);first?(x.moveTo(X(k),Y(a)),first=false):x.lineTo(X(k),Y(a));}
    x.strokeStyle=p>0.5?G:R;x.lineWidth=3;x.stroke();
    const a=voteAcc(n,p);
    PMA.dot(x,X(n),Y(a),7,P,PMA.c().bg);
    x.fillStyle=P;x.font='700 12px system-ui';x.textAlign='center';
    x.fillText((a*100).toFixed(1)+'%',X(n),Y(a)-13);
    x.fillStyle=PMA.c().label;x.font='11px system-ui';x.textAlign='left';
    x.fillText('akurasi satu model: '+(p*100).toFixed(0)+'%',pad+6,Y(p)-7);
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Satu model</span><b>${(p*100).toFixed(1)}%</b></div>
       <div class="stat"><span>Ensemble ${n} model</span><b style="font-size:15px;color:${a>=p?G:R}">${(a*100).toFixed(1)}%</b></div>
       <div class="stat"><span>Perubahan</span><b style="color:${a>=p?G:R}">${a>=p?'+':''}${((a-p)*100).toFixed(1)} poin</b></div>
       <div class="stat"><span>5 model @ 70%</span><b>${(voteAcc(5,0.7)*100).toFixed(1)}%</b></div>
       <div class="stat"><span>101 model @ 70%</span><b>${(voteAcc(101,0.7)*100).toFixed(1)}%</b></div>
       <p class="small" style="margin:10px 0 0;color:${p>0.5?G:R}"><b>${p>0.5?'Di atas 50%, ensemble selalu menolong.':'Di bawah 50%, ensemble justru memperburuk!'}</b> ${p>0.5?'Error acak saling meniadakan dan keputusan benar saling menguatkan.':'Kalau tiap model lebih buruk dari menebak acak, menggabungkannya hanya memperbesar kesalahan. Inilah syarat weak learner: akurasi harus &gt; 0,5.'}</p>`;
  }
  document.getElementById(hostId+'-p').oninput=e=>{p=+e.target.value/100;document.getElementById(hostId+'-pv').textContent=(p*100).toFixed(0)+'%';draw();};
  document.getElementById(hostId+'-n').oninput=e=>{n=+e.target.value;document.getElementById(hostId+'-nv').textContent=n;draw();};
  draw();
}

/* ---------- Lab 2: bagging simulator (exam data) ---------- */
function bagging(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  const D=[[2.4,1],[3.1,1],[3.7,1],[4.4,-1],[5.2,-1],[5.8,-1]];
  host.innerHTML=`<div class="btnrow"><button class="btn" id="${hostId}-run">Jalankan 3 bootstrap</button>
    <button class="btn ghost" id="${hostId}-run5">Jalankan 5 bootstrap</button></div>
    <div id="${hostId}-boots"></div><div id="${hostId}-vote"></div>`;
  function stump(sample){
    const xs=[...new Set(sample.map(s=>s[0]))].sort((a,b)=>a-b);
    let best=null;
    for(let i=0;i<xs.length-1;i++){const t=(xs[i]+xs[i+1])/2;
      for(const sg of [1,-1]){
        const err=sample.filter(s=>(s[0]<t?sg:-sg)!==s[1]).length;
        if(!best||err<best.err)best={t,sg,err};}}
    if(!best)best={t:xs[0],sg:1,err:0};
    return best;
  }
  function run(k){
    const lab=Object.fromEntries(D.map(d=>[d[0],d[1]]));
    const boots=[];
    for(let b=0;b<k;b++){
      const s=[];for(let i=0;i<6;i++){const d=D[Math.floor(Math.random()*6)];s.push([d[0],d[1]]);}
      const m=stump(s);
      const pred=D.map(d=>(d[0]<m.t?m.sg:-m.sg));
      const acc=pred.filter((p,i)=>p===D[i][1]).length;
      const uniq=new Set(s.map(z=>z[0])).size;
      boots.push({s,m,pred,acc,uniq});
    }
    document.getElementById(hostId+'-boots').innerHTML=boots.map((b,i)=>`
      <div class="panel" style="margin-bottom:10px">
        <h5>Bootstrap ${i+1} &mdash; ${b.uniq} dari 6 data unik terambil (${(b.uniq/6*100).toFixed(0)}%)</h5>
        <div class="small" style="font-family:var(--mono);margin-bottom:6px">x = [ ${b.s.map(z=>z[0].toFixed(1)).join(', ')} ]</div>
        <div class="small">Model: <b>if x &lt; ${b.m.t.toFixed(2)} then y = ${b.m.sg>0?'+1':'&minus;1'} else ${b.m.sg>0?'&minus;1':'+1'}</b>
        &nbsp;&middot;&nbsp; akurasi di 6 data asli: <b style="color:${b.acc===6?'#3c7a34':'#b24a3a'}">${b.acc}/6 = ${(b.acc/6*100).toFixed(1)}%</b></div>
      </div>`).join('');
    const sums=D.map((d,i)=>boots.reduce((a,b)=>a+b.pred[i],0));
    const sign=sums.map(s=>s>0?1:-1);
    const acc=sign.filter((s,i)=>s===D[i][1]).length;
    const single=(boots.reduce((a,b)=>a+b.acc,0)/boots.length/6*100);
    document.getElementById(hostId+'-vote').innerHTML=`
      <div class="tbl-wrap"><table class="tbl">
        <tr><th>x</th>${D.map(d=>`<th class="num">${d[0].toFixed(1)}</th>`).join('')}<th>Akurasi</th></tr>
        ${boots.map((b,i)=>`<tr><td>Model ${i+1}</td>${b.pred.map((p,j)=>`<td class="num" style="color:${p===D[j][1]?PMA.c().ink:'#b24a3a'};font-weight:${p===D[j][1]?400:700}">${p>0?'+1':'&minus;1'}</td>`).join('')}<td class="num">${b.acc}/6</td></tr>`).join('')}
        <tr style="background:#f1f3f5"><td><b>Sum</b></td>${sums.map(s=>`<td class="num"><b>${s>0?'+':''}${s}</b></td>`).join('')}<td></td></tr>
        <tr class="hi"><td><b>Sign = prediksi akhir</b></td>${sign.map((s,j)=>`<td class="num"><b>${s>0?'+1':'&minus;1'}</b></td>`).join('')}<td class="num"><b>${acc}/6</b></td></tr>
        <tr><td>Label asli y</td>${D.map(d=>`<td class="num">${d[1]>0?'+1':'&minus;1'}</td>`).join('')}<td></td></tr>
      </table></div>
      <div class="note ${acc===6?'ok':'warn'}" style="margin-top:10px"><span class="tag">Hasil</span>
        Rata-rata akurasi <strong>satu model</strong>: ${single.toFixed(1)}%. Akurasi <strong>bagging</strong>: <strong>${acc}/6 = ${(acc/6*100).toFixed(1)}%</strong>.
        ${acc===6&&single<100?'Suara mayoritas memperbaiki kesalahan model yang lemah &mdash; inilah bukti bahwa bagging menurunkan <strong>variance</strong>.':
          acc===6?'Semua model kebetulan sudah benar. Jalankan lagi sampai ada model yang meleset, supaya efek voting terlihat.':
          'Kali ini mayoritas pun ikut salah. Itu bisa terjadi bila lebih dari separuh model melakukan kesalahan yang sama &mdash; bagging bukan sihir.'}</div>
      <p class="small">Data ini terpisah sempurna antara x = 3,7 dan x = 4,4. Karena itu satu-satunya kesalahan yang mungkin ada di <strong>x = 4,4</strong>, yaitu ketika nilai itu tidak ikut terambil dalam bootstrap. Jalankan beberapa kali untuk melihatnya muncul.</p>`;
  }
  document.getElementById(hostId+'-run').onclick=()=>run(3);
  document.getElementById(hostId+'-run5').onclick=()=>run(5);
  run(3);
}

/* ---------- Lab 3: AdaBoost step by step ---------- */
function adaboost(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  const X=[2.4,3.1,3.7,4.4,5.2,5.8,6.4,7.5,8.6,9.4];
  const Y=[1,1,1,-1,-1,-1,-1,-1,1,1];
  const m=X.length;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
      <div class="btnrow"><button class="btn" id="${hostId}-step">Iterasi berikutnya &rarr;</button>
      <button class="btn ghost" id="${hostId}-all">Jalankan 6 iterasi</button>
      <button class="btn grey" id="${hostId}-rs">Ulang dari awal</button></div>
      <p class="small">Ukuran lingkaran = <strong>bobot</strong> data. Lingkaran merah muda = data yang <strong>salah</strong> diklasifikasi model iterasi ini; bobotnya akan dinaikkan.</p></div>
    <div><div class="panel"><h5>Iterasi saat ini</h5><div id="${hostId}-out"></div></div></div></div>
    <div class="readout" id="${hostId}-log"></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,260);
  let D=[],rounds=[],F=[];
  function reset(){D=Array(m).fill(1/m);rounds=[];F=Array(m).fill(0);draw();}
  function bestStump(){
    const xs=[...X].sort((a,b)=>a-b);let best=null;
    const cands=[xs[0]-0.5];for(let i=0;i<xs.length-1;i++)cands.push((xs[i]+xs[i+1])/2);cands.push(xs[xs.length-1]+0.5);
    for(const t of cands)for(const sg of [1,-1]){
      let e=0;for(let i=0;i<m;i++){const p=X[i]<t?sg:-sg;if(p!==Y[i])e+=D[i];}
      if(!best||e<best.e)best={t,sg,e};}
    return best;
  }
  function step(){
    if(rounds.length>=8)return;
    const s=bestStump();
    const eps=Math.max(1e-10,Math.min(1-1e-10,s.e));
    const al=0.5*Math.log((1-eps)/eps);
    const pred=X.map(v=>v<s.t?s.sg:-s.sg);
    const nd=D.map((d,i)=>d*Math.exp(-al*Y[i]*pred[i]));
    const Z=nd.reduce((a,b)=>a+b,0);
    F=F.map((f,i)=>f+al*pred[i]);
    const eacc=F.filter((f,i)=>(f>0?1:-1)===Y[i]).length;
    rounds.push({t:s.t,sg:s.sg,eps,al,pred,eacc,wrong:pred.map((p,i)=>p!==Y[i])});
    D=nd.map(v=>v/Z);
    draw();
  }
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const px=v=>46+(v-2)/8.2*(w-80);
    x.strokeStyle=PMA.c().axis;x.lineWidth=1.5;x.beginPath();x.moveTo(34,150);x.lineTo(w-18,150);x.stroke();
    const last=rounds[rounds.length-1];
    if(last){
      x.setLineDash([5,4]);x.strokeStyle=PMA.c().ink;x.lineWidth=2.5;
      x.beginPath();x.moveTo(px(last.t),58);x.lineTo(px(last.t),178);x.stroke();x.setLineDash([]);
      x.fillStyle=PMA.c().ink;x.font='600 11px system-ui';x.textAlign='center';
      x.fillText('x < '+last.t.toFixed(2),px(last.t),50);
      x.fillStyle=PMA.c().label;x.font='10px system-ui';
      x.fillText(last.sg>0?'+1 di kiri':'−1 di kiri',px(last.t),h-16);
    }
    X.forEach((v,i)=>{
      const r=8+D[i]*78;
      if(last&&last.wrong[i]){x.beginPath();x.arc(px(v),150,r+6,0,7);x.fillStyle='rgba(178,74,58,.18)';x.fill();}
      PMA.dot(x,px(v),150,r,Y[i]>0?BL:P,PMA.c().bg);
      x.fillStyle=PMA.c().ink2;x.font='10px system-ui';x.textAlign='center';
      x.fillText(v.toFixed(1),px(v),196);
      x.fillStyle=PMA.c().label;x.font='9px system-ui';x.fillText(D[i].toFixed(3),px(v),208);
    });
    x.fillStyle=PMA.c().label;x.font='10.5px system-ui';x.textAlign='left';
    x.fillText('bobot D(i) ↓',34,208);
    x.font='600 11px system-ui';x.fillStyle=BL;x.fillText('● kelas +1',34,28);
    x.fillStyle=P;x.fillText('● kelas −1',112,28);
    const st=rounds.length?`<div class="stat"><span>Iterasi t</span><b>${rounds.length}</b></div>
       <div class="stat"><span>Threshold</span><b>x &lt; ${last.t.toFixed(2)}</b></div>
       <div class="stat"><span>Error &epsilon;<sub>t</sub></span><b>${last.eps.toFixed(4)}</b></div>
       <div class="stat"><span>Bobot model &alpha;<sub>t</sub></span><b>${last.al.toFixed(4)}</b></div>
       <div class="stat"><span>Salah di iterasi ini</span><b style="color:${R}">${last.wrong.filter(Boolean).length} data</b></div>
       <div class="stat"><span>Akurasi ensemble</span><b style="color:${last.eacc===m?G:PMA.c().ink};font-size:15px">${last.eacc}/${m} = ${(last.eacc/m*100).toFixed(0)}%</b></div>`
      :`<p class="small" style="margin:0">Semua data dimulai dengan bobot sama, D<sup>(1)</sup>(i) = 1/${m} = ${(1/m).toFixed(3)}. Klik <b>Iterasi berikutnya</b>.</p>`;
    document.getElementById(hostId+'-out').innerHTML=st+
      (rounds.length>=8?'<p class="small" style="margin:8px 0 0">Batas 8 iterasi tercapai.</p>':'');
    document.getElementById(hostId+'-log').innerHTML=rounds.length?
      `<span class="m">// t  threshold   &epsilon;_t      &alpha;_t = &frac12;ln((1-&epsilon;)/&epsilon;)   akurasi ensemble kumulatif</span>\n`+
      rounds.map((r,i)=>`   ${i+1}  x<${r.t.toFixed(2).padStart(5)}   ${r.eps.toFixed(4)}   ${r.al>0?' ':''}${r.al.toFixed(4)}                 ${r.eacc===m?'<span class="g">':''}${r.eacc}/${m}${r.eacc===m?' ✓</span>':''}`).join('\n')
      :'<span class="m">// belum ada iterasi</span>';
  }
  document.getElementById(hostId+'-step').onclick=step;
  document.getElementById(hostId+'-all').onclick=()=>{let i=0;const id=setInterval(()=>{step();if(++i>=6)clearInterval(id);},550);};
  document.getElementById(hostId+'-rs').onclick=reset;
  reset();
}

window.ENS={vote,bagging,adaboost};
})();
