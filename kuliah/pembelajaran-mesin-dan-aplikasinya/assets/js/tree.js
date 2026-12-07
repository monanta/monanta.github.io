/* ===== Decision Tree labs ===== */
(function(){
const ROWS=[
 ['D1','Sunny','Hot','High','Weak','NO'],
 ['D2','Overcast','Hot','High','Weak','YES'],
 ['D3','Rain','Cool','Normal','Weak','YES'],
 ['D4','Overcast','Cool','Normal','Strong','YES'],
 ['D5','Sunny','Cool','Normal','Weak','YES'],
 ['D6','Sunny','Mild','Normal','Strong','YES'],
 ['D7','Overcast','Hot','Normal','Weak','YES'],
 ['D8','Sunny','Hot','High','Strong','NO'],
 ['D9','Rain','Mild','High','Weak','YES'],
 ['D10','Rain','Cool','Normal','Strong','NO'],
];
const ATTR={Outlook:1,Temperature:2,Humidity:3,Wind:4};
const GREEN='#3c7a34', RED='#b24a3a';
const gini=rs=>{if(!rs.length)return 0;const y=rs.filter(r=>r[5]==='YES').length,n=rs.length;
  return 1-Math.pow(y/n,2)-Math.pow((n-y)/n,2);};
const ent=rs=>{if(!rs.length)return 0;const y=rs.filter(r=>r[5]==='YES').length/rs.length;
  if(y===0||y===1)return 0;return -(y*Math.log2(y)+(1-y)*Math.log2(1-y));};
function split(rs,a){const i=ATTR[a],m={};rs.forEach(r=>{(m[r[i]]=m[r[i]]||[]).push(r)});return m;}
function GI(rs,a,useEnt){const m=split(rs,a);let t=0;
  for(const k in m)t+=m[k].length/rs.length*(useEnt?ent(m[k]):gini(m[k]));return t;}

/* ---------- Lab A: impurity curve ---------- */
function impurity(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <p class="small">Sumbu datar: proporsi kelas YES dalam satu node. Puncaknya ada di 50/50 &mdash; node paling tercampur. Di kedua ujung, node sudah murni dan impurity-nya nol.</p></div>
    <div><div class="panel"><h5>Geser komposisi node</h5>
      <div class="ctrl"><label>Jumlah YES <b id="${hostId}-yv">5</b> dari 10</label><input type="range" id="${hostId}-y" min="0" max="10" value="5"></div>
      <div id="${hostId}-bar" style="display:flex;height:34px;border-radius:8px;overflow:hidden;border:1px solid #dfe3e8;margin-bottom:12px"></div>
      <div class="stat"><span>Gini = 1 &minus; &Sigma;p&sup2;</span><b id="${hostId}-g">0,500</b></div>
      <div class="stat"><span>Entropy = &minus;&Sigma;p log&#8322;p</span><b id="${hostId}-e">1,000</b></div>
      <div class="stat"><span>Status node</span><b id="${hostId}-s">tercampur</b></div>
      <p class="small" style="margin-top:10px">Keduanya mengukur hal yang sama dan hampir selalu memilih split yang sama. Bedanya hanya skala: <strong>Gini maksimum 0,5</strong> untuk dua kelas, <strong>Entropy maksimum 1</strong>.</p>
    </div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),500,300);
  const pad=44;let yy=5;
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    PMA.axes(x,w,h,pad,'proporsi kelas YES','impurity');
    const X=p=>pad+p*(w-pad-16),Y=v=>h-pad-v/1.05*(h-pad-16);
    x.strokeStyle=PMA.c().grid;for(let v=0;v<=1;v+=0.25){x.beginPath();x.moveTo(pad,Y(v));x.lineTo(w-16,Y(v));x.stroke();
      x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='right';x.fillText(v.toFixed(2),pad-6,Y(v)+3);}
    x.textAlign='center';for(let p=0;p<=1.001;p+=0.25)x.fillText(p.toFixed(2),X(p),h-pad+14);
    const curve=(f,col)=>{x.beginPath();for(let i=0;i<=200;i++){const p=i/200,v=f(p);i?x.lineTo(X(p),Y(v)):x.moveTo(X(p),Y(v));}
      x.strokeStyle=col;x.lineWidth=2.5;x.stroke();};
    curve(p=>1-p*p-(1-p)*(1-p),GREEN);
    curve(p=>(p===0||p===1)?0:-(p*Math.log2(p)+(1-p)*Math.log2(1-p)),'#4a4bb5');
    x.font='600 11px system-ui';x.textAlign='left';
    x.fillStyle=GREEN;x.fillText('Gini (maks 0,5)',X(0.52),Y(0.56));
    x.fillStyle='#4a4bb5';x.fillText('Entropy (maks 1)',X(0.52),Y(1.0)-6);
    const p=yy/10,g=1-p*p-(1-p)*(1-p),e=(p===0||p===1)?0:-(p*Math.log2(p)+(1-p)*Math.log2(1-p));
    x.setLineDash([4,3]);x.strokeStyle=PMA.c().ink;x.lineWidth=1.2;
    x.beginPath();x.moveTo(X(p),8);x.lineTo(X(p),h-pad);x.stroke();x.setLineDash([]);
    PMA.dot(x,X(p),Y(g),6,GREEN,PMA.c().bg);PMA.dot(x,X(p),Y(e),6,'#4a4bb5',PMA.c().bg);
    document.getElementById(hostId+'-g').textContent=g.toFixed(3).replace('.',',');
    document.getElementById(hostId+'-e').textContent=e.toFixed(3).replace('.',',');
    document.getElementById(hostId+'-s').textContent=(yy===0||yy===10)?'MURNI':(yy===5?'paling tercampur':'tercampur');
    document.getElementById(hostId+'-s').style.color=(yy===0||yy===10)?GREEN:'#a4571f';
    document.getElementById(hostId+'-bar').innerHTML=
      `<div style="flex:${yy||0.001};background:${GREEN};color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700">${yy?yy+' YES':''}</div>
       <div style="flex:${10-yy||0.001};background:${RED};color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700">${10-yy?(10-yy)+' NO':''}</div>`;
  }
  document.getElementById(hostId+'-y').oninput=e=>{yy=+e.target.value;document.getElementById(hostId+'-yv').textContent=yy;draw();};
  draw();
}

/* ---------- Lab B: Gini calculator on Play Tennis ---------- */
function giniLab(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div>
      <div class="chips" id="${hostId}-node" style="margin-bottom:10px"></div>
      <div id="${hostId}-split"></div>
      <div id="${hostId}-cv"></div></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Ukuran impurity</label>
        <div class="chips"><button class="chip on" data-m="gini">Gini</button><button class="chip" data-m="ent">Entropy</button></div></div>
      <div class="ctrl"><label>Atribut yang disorot</label><select id="${hostId}-a"></select></div>
      <div id="${hostId}-out"></div></div></div></div>
    <div class="readout" id="${hostId}-calc"></div>`;
  const nodes={
    root:{t:'Seluruh data (root)',f:()=>ROWS,at:['Outlook','Temperature','Humidity','Wind']},
    sunny:{t:'Cabang Outlook = Sunny',f:()=>ROWS.filter(r=>r[1]==='Sunny'),at:['Temperature','Humidity','Wind']},
    rain:{t:'Cabang Outlook = Rain',f:()=>ROWS.filter(r=>r[1]==='Rain'),at:['Temperature','Humidity','Wind']},
    over:{t:'Cabang Outlook = Overcast',f:()=>ROWS.filter(r=>r[1]==='Overcast'),at:['Temperature','Humidity','Wind']},
  };
  let cur='root',useEnt=false,hi=null;
  document.getElementById(hostId+'-node').innerHTML=Object.keys(nodes).map(k=>
    `<button class="chip ${k==='root'?'on':''}" data-n="${k}">${nodes[k].t}</button>`).join('');
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,210);

  function draw(){
    const node=nodes[cur],rs=node.f(),list=node.at;
    const sel=document.getElementById(hostId+'-a');
    if(sel.dataset.for!==cur){sel.innerHTML=list.map(a=>`<option>${a}</option>`).join('');sel.dataset.for=cur;hi=list[0];}
    hi=sel.value||list[0];
    const vals=list.map(a=>({a,v:GI(rs,a,useEnt)}));
    const best=vals.reduce((m,v)=>v.v<m.v?v:m,vals[0]);
    const par=useEnt?ent(rs):gini(rs);
    // bar chart
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const bw=(w-70)/vals.length, maxv=Math.max(0.9,...vals.map(v=>v.v));
    vals.forEach((v,i)=>{
      const bh=(h-56)*v.v/maxv, bx=56+i*bw+bw*0.16, by=h-34-bh;
      x.fillStyle=v.a===best.a?GREEN:(v.a===hi?'#8ab07f':'#cdd4da');
      x.fillRect(bx,by,bw*0.68,bh);
      x.fillStyle=PMA.c().ink;x.font='600 12px system-ui';x.textAlign='center';
      x.fillText(v.v.toFixed(4).replace('.',','),bx+bw*0.34,by-6);
      x.fillStyle=v.a===best.a?GREEN:PMA.c().ink2;x.font=(v.a===best.a?'700 ':'')+'11px system-ui';
      x.fillText(v.a,bx+bw*0.34,h-18);
      if(v.a===best.a){x.fillStyle=GREEN;x.font='700 10px system-ui';x.fillText('TERENDAH ✓',bx+bw*0.34,h-6);}
    });
    x.strokeStyle=PMA.c().axis;x.beginPath();x.moveTo(48,h-34);x.lineTo(w-8,h-34);x.stroke();
    x.save();x.translate(16,(h-34)/2);x.rotate(-Math.PI/2);x.textAlign='center';
    x.fillStyle=PMA.c().label;x.font='11px system-ui';x.fillText(useEnt?'Entropy berbobot':'Gini Index berbobot',0,0);x.restore();
    // split view
    const m=split(rs,hi);
    document.getElementById(hostId+'-split').innerHTML=
      `<div class="grid g3" style="gap:10px;margin-bottom:12px">`+Object.keys(m).map(k=>{
        const g=m[k],y=g.filter(r=>r[5]==='YES').length,n=g.length-y,gg=useEnt?ent(g):gini(g);
        return `<div class="panel" style="padding:10px"><h5 style="margin-bottom:6px">${hi} = ${k}</h5>
          <div style="display:flex;height:24px;border-radius:6px;overflow:hidden;border:1px solid #dfe3e8;margin-bottom:6px">
            <div style="flex:${y||0.001};background:${GREEN}"></div><div style="flex:${n||0.001};background:${RED}"></div></div>
          <div class="small">${y} YES &middot; ${n} NO &middot; ${g.length} data</div>
          <div class="small"><b style="color:${gg===0?GREEN:PMA.c().ink}">${useEnt?'H':'G'} = ${gg.toFixed(4).replace('.',',')}${gg===0?' (murni)':''}</b></div></div>`;
      }).join('')+`</div>`;
    // readout
    const steps=Object.keys(m).map(k=>{
      const g=m[k],y=g.filter(r=>r[5]==='YES').length,n=g.length-y;
      return `  ${hi}=${k.padEnd(9)} (${y}Y:${n}N)  ${useEnt?'H':'G'} = ${(useEnt?ent(g):gini(g)).toFixed(4)}   bobot ${g.length}/${rs.length}`;
    }).join('\n');
    const wsum=Object.keys(m).map(k=>`${m[k].length}/${rs.length}·${(useEnt?ent(m[k]):gini(m[k])).toFixed(3)}`).join(' + ');
    document.getElementById(hostId+'-calc').innerHTML=
`<span class="m">// node: ${nodes[cur].t} &mdash; ${rs.length} data, ${rs.filter(r=>r[5]==='YES').length} YES : ${rs.filter(r=>r[5]==='NO').length} NO</span>
<span class="m">// impurity node induk</span>  ${useEnt?'H':'G'}(parent) = <span class="y">${par.toFixed(4)}</span>

<span class="m">// pecah berdasarkan ${hi}</span>
${steps}

<span class="m">// rata-rata BERBOBOT (bukan rata-rata biasa!)</span>
  ${useEnt?'H':'GI'}(${hi}) = ${wsum} = <span class="g">${GI(rs,hi,useEnt).toFixed(4)}</span>
  reduction = ${par.toFixed(4)} - ${GI(rs,hi,useEnt).toFixed(4)} = <span class="b">${(par-GI(rs,hi,useEnt)).toFixed(4)}</span>`;
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Data di node</span><b>${rs.length}</b></div>
       <div class="stat"><span>${useEnt?'Entropy':'Gini'} induk</span><b>${par.toFixed(4).replace('.',',')}</b></div>
       <div class="stat"><span>${hi}</span><b>${GI(rs,hi,useEnt).toFixed(4).replace('.',',')}</b></div>
       <div class="stat"><span>Terbaik di node ini</span><b style="color:${GREEN}">${best.a}</b></div>
       ${best.v===0?`<p class="small" style="margin:8px 0 0;color:${GREEN}"><b>Nilai 0 berarti kedua anaknya murni.</b> Pemecahan berhenti di sini.</p>`:''}`;
  }
  document.getElementById(hostId+'-node').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;
    host.querySelectorAll('[data-n]').forEach(z=>z.classList.remove('on'));b.classList.add('on');cur=b.dataset.n;
    document.getElementById(hostId+'-a').dataset.for='';draw();};
  host.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
    host.querySelectorAll('[data-m]').forEach(z=>z.classList.remove('on'));b.classList.add('on');
    useEnt=b.dataset.m==='ent';draw();});
  document.getElementById(hostId+'-a').onchange=draw;
  draw();
}

/* ---------- Lab C: build the tree yourself ---------- */
function builder(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  const S={root:null,sunny:null,rain:null};
  host.innerHTML=`<div id="${hostId}-q"></div><div id="${hostId}-tree" style="margin-top:14px"></div>
    <div id="${hostId}-trace"></div>`;
  function ask(stage){
    const cfg={
      root:{rs:ROWS,at:['Outlook','Temperature','Humidity','Wind'],
            t:'Langkah 1 &mdash; pilih atribut untuk <strong>root</strong>',
            s:'Hitung Gini berbobot tiap atribut pada seluruh 10 data, lalu pilih yang terendah.'},
      sunny:{rs:ROWS.filter(r=>r[1]==='Sunny'),at:['Temperature','Humidity','Wind'],
            t:'Langkah 2 &mdash; cabang <strong>Outlook = Sunny</strong> (4 data, 2 YES : 2 NO)',
            s:'Node ini belum murni, jadi harus dipecah lagi.'},
      rain:{rs:ROWS.filter(r=>r[1]==='Rain'),at:['Temperature','Humidity','Wind'],
            t:'Langkah 3 &mdash; cabang <strong>Outlook = Rain</strong> (3 data, 2 YES : 1 NO)',
            s:'Inilah cabang yang dilewati data uji D11.'},
    }[stage];
    const vals=cfg.at.map(a=>({a,v:GI(cfg.rs,a)}));
    const best=vals.reduce((m,v)=>v.v<m.v?v:m,vals[0]);
    const ties=vals.filter(v=>Math.abs(v.v-best.v)<1e-9).map(v=>v.a);
    document.getElementById(hostId+'-q').innerHTML=
      `<div class="q-text">${cfg.t}</div><div class="q-sub">${cfg.s}</div>
       <div class="opts">${vals.map(v=>`<button class="opt" data-a="${v.a}"><span class="k">${v.a[0]}</span><span>${v.a}</span></button>`).join('')}</div>
       <div class="fb" id="${hostId}-fb"></div>`;
    host.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
      const a=b.dataset.a, ok=ties.includes(a);
      host.querySelectorAll('[data-a]').forEach(z=>{z.disabled=true;if(ties.includes(z.dataset.a))z.classList.add('right')});
      if(!ok)b.classList.add('wrong');
      const fb=document.getElementById(hostId+'-fb');
      fb.className='fb show '+(ok?'good':'poor');
      fb.innerHTML=`<b class="verdict">${ok?'Benar.':'Bukan itu.'}</b>`+
        vals.sort((p,q)=>p.v-q.v).map(v=>`${v.a}: <b>${v.v.toFixed(4).replace('.',',')}</b>`).join(' &nbsp;&middot;&nbsp; ')+
        (ties.length>1?`<br><br><b>Perhatikan:</b> ${ties.join(' dan ')} sama-sama ${best.v.toFixed(2).replace('.',',')} &mdash; <strong>seri</strong>. Pilih <strong>${ties[ties.length-1]==='Humidity'?'Humidity':ties[0]}</strong> karena menghasilkan lebih sedikit cabang sehingga pohonnya lebih sederhana, dan tulis alasan itu di lembar jawab.`:'')+
        (best.v===0?`<br><br>Gini = 0 berarti semua anaknya <strong>murni</strong>, jadi pemecahan berhenti di sini.`:'');
      S[stage]=stage==='sunny'?'Humidity':(stage==='rain'?'Wind':best.a);
      drawTree();
      setTimeout(()=>{
        if(stage==='root')ask('sunny'); else if(stage==='sunny')ask('rain'); else finish();
      },1400);
    });
  }
  function drawTree(){
    const n=(t,c)=>`<rect x="0" y="0" width="0" height="0"/>`;
    document.getElementById(hostId+'-tree').innerHTML=`
    <svg viewBox="0 0 560 240" style="width:100%;height:auto;background:#fbfcfd;border:1px solid #dfe3e8;border-radius:11px">
      <style>.n{font:600 12px system-ui;fill:#fff;text-anchor:middle}.e{font:11px system-ui;fill:#5b6572;text-anchor:middle}</style>
      <rect x="230" y="12" width="100" height="30" rx="7" fill="${S.root?'#132033':'#cdd4da'}"/>
      <text class="n" x="280" y="32">${S.root||'?'}</text>
      ${S.root?`
      <path d="M260,42 V60 H110 V78" stroke="#b9c1ca" fill="none"/>
      <path d="M280,42 V78" stroke="#b9c1ca" fill="none"/>
      <path d="M300,42 V60 H450 V78" stroke="#b9c1ca" fill="none"/>
      <text class="e" x="170" y="56">Sunny</text><text class="e" x="302" y="56">Overcast</text><text class="e" x="392" y="56">Rain</text>
      <rect x="60" y="78" width="100" height="28" rx="7" fill="${S.sunny?'#2f6fae':'#cdd4da'}"/><text class="n" x="110" y="97">${S.sunny||'?'}</text>
      <rect x="230" y="78" width="100" height="28" rx="7" fill="#3c7a34"/><text class="n" x="280" y="97">YES</text>
      <rect x="400" y="78" width="100" height="28" rx="7" fill="${S.rain?'#a4502b':'#cdd4da'}"/><text class="n" x="450" y="97">${S.rain||'?'}</text>
      <text class="e" x="280" y="120">murni 3:0</text>`:''}
      ${S.sunny?`<path d="M90,106 V124 H60 V142" stroke="#b9c1ca" fill="none"/><path d="M130,106 V124 H160 V142" stroke="#b9c1ca" fill="none"/>
      <text class="e" x="34" y="138">Normal</text><text class="e" x="188" y="138">High</text>
      <rect x="18" y="142" width="84" height="26" rx="7" fill="#3c7a34"/><text class="n" x="60" y="160">YES</text>
      <rect x="118" y="142" width="84" height="26" rx="7" fill="#b24a3a"/><text class="n" x="160" y="160">NO</text>`:''}
      ${S.rain?`<path d="M430,106 V124 H400 V142" stroke="#b9c1ca" fill="none"/><path d="M470,106 V124 H500 V142" stroke="#b9c1ca" fill="none"/>
      <text class="e" x="376" y="138">Weak</text><text class="e" x="528" y="138">Strong</text>
      <rect x="358" y="142" width="84" height="26" rx="7" fill="#3c7a34"/><text class="n" x="400" y="160">YES</text>
      <rect x="458" y="142" width="84" height="26" rx="7" fill="#b24a3a" stroke="#16212c" stroke-width="2"/><text class="n" x="500" y="160">NO</text>
      <text class="e" x="500" y="182" style="fill:#b24a3a;font-weight:700">D11 berakhir di sini</text>`:''}
    </svg>`;
  }
  function finish(){
    document.getElementById(hostId+'-q').innerHTML=
      `<div class="note ok" style="margin:0"><span class="tag">Pohon selesai</span>
      Kamu membangun pohon yang sama dengan kunci jawaban. Sekarang telusuri data uji.</div>`;
    document.getElementById(hostId+'-trace').innerHTML=
      `<div class="panel" style="margin-top:12px"><h5>Telusuri D11</h5>
      <p style="margin:0 0 8px"><strong>D11:</strong> Outlook = Rain, Temperature = Mild, Humidity = Normal, Wind = Strong</p>
      <div class="btnrow"><button class="btn" id="${hostId}-go">Jalankan penelusuran</button></div>
      <div id="${hostId}-tr"></div></div>`;
    document.getElementById(hostId+'-go').onclick=()=>{
      const steps=[
        ['Mulai di root: <strong>Outlook</strong>','D11 punya Outlook = <strong>Rain</strong> &rarr; ambil cabang kanan'],
        ['Sampai di node <strong>Wind</strong>','D11 punya Wind = <strong>Strong</strong> &rarr; ambil cabang kanan'],
        ['Sampai di daun','Keputusan: <strong style="font-size:17px;color:#b24a3a">PlayTennis = NO</strong>'],
        ['Yang tidak terpakai','Temperature dan Humidity milik D11 <strong>tidak pernah diperiksa</strong>, karena tidak muncul di jalur itu. Tulis ini di lembar jawab.']
      ];
      const el=document.getElementById(hostId+'-tr');el.innerHTML='<ol class="steps"></ol>';
      const ol=el.querySelector('ol');
      steps.forEach((s,i)=>setTimeout(()=>{
        const li=document.createElement('li');li.innerHTML=`<b>${s[0]}</b>${s[1]}`;ol.appendChild(li);},i*700));
    };
  }
  ask('root');drawTree();
}

/* ---------- Lab D: numeric threshold ---------- */
function numeric(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  const D=[[7000,'No'],[12000,'No'],[18000,'Yes'],[35000,'Yes'],[38000,'Yes'],[50000,'No'],[83000,'No']];
  const TH=[];for(let i=0;i<D.length-1;i++)TH.push((D[i][0]+D[i+1][0])/2);
  const gi=t=>{const L=D.filter(d=>d[0]<t),R=D.filter(d=>d[0]>=t);
    const g=a=>{if(!a.length)return 0;const y=a.filter(d=>d[1]==='Yes').length,n=a.length;return 1-(y/n)**2-((n-y)/n)**2;};
    return {v:L.length/D.length*g(L)+R.length/D.length*g(R),L,R,gL:g(L),gR:g(R)};};
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
      <div class="ctrl" style="margin-top:10px"><label>Threshold yang dicoba <b id="${hostId}-tv"></b></label>
      <input type="range" id="${hostId}-t" min="0" max="${TH.length-1}" value="1"></div>
      <p class="small">Untuk atribut numerik, kandidat threshold adalah <strong>titik tengah tiap pasangan nilai berurutan</strong>. Geser slider untuk mencoba semuanya.</p></div>
    <div><div class="panel"><h5>Perhitungan</h5><div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,250);
  let ti=1;
  function draw(){
    const t=TH[ti],r=gi(t);
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    const X=v=>50+(v-0)/90000*(w-70);
    // number line
    x.strokeStyle=PMA.c().axis;x.lineWidth=1.5;x.beginPath();x.moveTo(40,70);x.lineTo(w-14,70);x.stroke();
    D.forEach(d=>{PMA.dot(x,X(d[0]),70,8,d[1]==='Yes'?GREEN:RED);
      x.fillStyle=PMA.c().ink2;x.font='9.5px system-ui';x.textAlign='center';x.fillText((d[0]/1000)+'k',X(d[0]),90);});
    x.strokeStyle=PMA.c().ink;x.lineWidth=2.5;x.setLineDash([5,4]);
    x.beginPath();x.moveTo(X(t),40);x.lineTo(X(t),100);x.stroke();x.setLineDash([]);
    x.fillStyle=PMA.c().ink;x.font='600 11px system-ui';x.textAlign='center';x.fillText('< '+t,X(t),34);
    // gini bars for all thresholds
    const bw=(w-80)/TH.length, minv=Math.min(...TH.map(z=>gi(z).v));
    TH.forEach((z,i)=>{const v=gi(z).v,bh=(h-170)*v/0.55,bx=56+i*bw+bw*.18,by=h-40-bh;
      const isMin=Math.abs(v-minv)<1e-9;
      x.fillStyle=i===ti?PMA.c().ink:(isMin?GREEN:'#cdd4da');
      x.fillRect(bx,by,bw*.64,bh);
      x.fillStyle=PMA.c().ink;x.font='600 10.5px system-ui';x.textAlign='center';
      x.fillText(v.toFixed(2).replace('.',','),bx+bw*.32,by-5);
      x.fillStyle=PMA.c().label;x.font='9.5px system-ui';x.fillText((z/1000)+'k',bx+bw*.32,h-26);});
    x.fillStyle=PMA.c().label;x.font='10.5px system-ui';x.textAlign='left';x.fillText('Gini berbobot tiap threshold',52,h-150);
    document.getElementById(hostId+'-tv').textContent='< '+t;
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Kiri (&lt; ${t})</span><b>${r.L.filter(d=>d[1]==='Yes').length}Y : ${r.L.filter(d=>d[1]==='No').length}N</b></div>
       <div class="stat"><span>Gini kiri</span><b>${r.gL.toFixed(3).replace('.',',')}</b></div>
       <div class="stat"><span>Kanan (&ge; ${t})</span><b>${r.R.filter(d=>d[1]==='Yes').length}Y : ${r.R.filter(d=>d[1]==='No').length}N</b></div>
       <div class="stat"><span>Gini kanan</span><b>${r.gR.toFixed(3).replace('.',',')}</b></div>
       <div class="stat"><span><strong>Gini berbobot</strong></span><b style="font-size:15px">${r.v.toFixed(3).replace('.',',')}</b></div>
       <p class="small" style="margin-top:10px">${Math.abs(r.v-minv)<1e-9?`<b style="color:${GREEN}">Ini salah satu threshold terbaik.</b> Ada dua yang seri di 0,34: &lt;15000 dan &lt;44000.`:'Masih ada threshold yang lebih rendah. Terus geser.'}</p>`;
  }
  document.getElementById(hostId+'-t').oninput=e=>{ti=+e.target.value;draw();};
  draw();
}

window.TREE={impurity,giniLab,builder,numeric};
})();
