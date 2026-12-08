/* ===== Lab video pengayaan ===== */
(function(){
const T='#0f6d8c',G='#3c7a34',R='#b24a3a',Y='#b8902a';

/* ---------- Lab 1: time step size + state transition checking ---------- */
function robot(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <div class="btnrow"><button class="btn" id="${hostId}-go">Jalankan satu episode</button>
      <button class="btn grey" id="${hostId}-rs">Ulang</button></div>
    <p class="small">Robot biru bergerak menuju target hijau sambil menghindari rintangan abu-abu. Tiap <strong>keputusan</strong> dieksekusi selama <strong>&Delta;t</strong>; makin besar &Delta;t, makin jauh jarak yang ditempuh sebelum sensor diperiksa lagi.</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Time step size &Delta;t <b id="${hostId}-dv">0,30</b></label><input type="range" id="${hostId}-d" min="5" max="120" value="30"></div>
      <div class="ctrl"><label>State Transition Checking</label>
        <div class="chips"><button class="chip on" data-s="1">Aktif</button><button class="chip" data-s="0">Nonaktif</button></div>
        <div class="small" style="margin-top:4px">Aktif = sensor laser diperiksa <em>selama</em> aksi berjalan</div></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,300);
  const W=10,H=6;
  const px=v=>14+v/W*(520-28),py=v=>300-14-v/H*(300-28);
  const OB=[{x0:4.4,x1:5.4,y0:0,y1:3.8},{x0:7.0,x1:7.8,y0:2.6,y1:6}];
  const GOAL={x:9.4,y:1.2};
  let dt=0.30,stc=true,path=[],state=null,timer=null;
  const hitOb=(p)=>OB.some(o=>p.x>=o.x0-0.18&&p.x<=o.x1+0.18&&p.y>=o.y0-0.18&&p.y<=o.y1+0.18);
  function reset(){state={x:0.7,y:4.6,done:null,steps:0,checks:0,missed:0};path=[{...state}];draw();}
  function policy(p){
    let ang=Math.atan2(GOAL.y-p.y,GOAL.x-p.x);
    for(let probe=0.3;probe<=1.1;probe+=0.25){
      const t={x:p.x+Math.cos(ang)*probe,y:p.y+Math.sin(ang)*probe};
      if(hitOb(t)){ang+= (p.y>3?0.9:-0.9); break;}
    }
    return ang;
  }
  function step(){
    if(state.done)return;
    const ang=policy(state);
    const v=1.5;
    const dist=v*dt;
    const target={x:state.x+Math.cos(ang)*dist,y:state.y+Math.sin(ang)*dist};
    if(stc){
      const n=Math.max(2,Math.ceil(dist/0.06));
      for(let i=1;i<=n;i++){
        const p={x:state.x+(target.x-state.x)*i/n,y:state.y+(target.y-state.y)*i/n};
        state.checks++;
        if(hitOb(p)){state.x=p.x;state.y=p.y;state.done='crash';path.push({...state});draw();return;}
      }
      state.x=target.x;state.y=target.y;
    } else {
      const n=Math.max(2,Math.ceil(dist/0.06));
      for(let i=1;i<n;i++){
        const p={x:state.x+(target.x-state.x)*i/n,y:state.y+(target.y-state.y)*i/n};
        if(hitOb(p))state.missed++;
      }
      state.checks++;
      state.x=target.x;state.y=target.y;
      if(hitOb(state)){state.done='crash';path.push({...state});draw();return;}
    }
    state.x=Math.max(0.2,Math.min(W-0.2,state.x));state.y=Math.max(0.2,Math.min(H-0.2,state.y));
    state.steps++;path.push({...state});
    if(Math.hypot(state.x-GOAL.x,state.y-GOAL.y)<0.5)state.done='goal';
    if(state.steps>160)state.done='timeout';
    draw();
  }
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    x.strokeStyle=PMA.c().grid;for(let i=1;i<W;i++){x.beginPath();x.moveTo(px(i),py(0));x.lineTo(px(i),py(H));x.stroke();}
    OB.forEach(o=>{x.fillStyle='#cdd4da';x.fillRect(px(o.x0),py(o.y1),px(o.x1)-px(o.x0),py(o.y0)-py(o.y1));});
    x.fillStyle=G;x.beginPath();x.arc(px(GOAL.x),py(GOAL.y),11,0,7);x.fill();
    x.fillStyle='#fff';x.font='700 10px system-ui';x.textAlign='center';x.fillText('GOAL',px(GOAL.x),py(GOAL.y)+3);
    if(path.length>1){x.strokeStyle=T;x.lineWidth=2;x.beginPath();
      path.forEach((p,i)=>i?x.lineTo(px(p.x),py(p.y)):x.moveTo(px(p.x),py(p.y)));x.stroke();
      path.forEach(p=>PMA.dot(x,px(p.x),py(p.y),2.6,'rgba(15,109,140,.45)'));}
    const col=state.done==='crash'?R:(state.done==='goal'?G:T);
    PMA.dot(x,px(state.x),py(state.y),9,col,PMA.c().bg);
    if(state.done==='crash'){x.strokeStyle=R;x.lineWidth=3;
      x.beginPath();x.arc(px(state.x),py(state.y),17,0,7);x.stroke();
      x.fillStyle=R;x.font='700 12px system-ui';x.textAlign='center';x.fillText('TABRAKAN',px(state.x),py(state.y)-24);}
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Keputusan diambil</span><b>${state.steps}</b></div>
       <div class="stat"><span>Jarak per keputusan</span><b>${(1.5*dt).toFixed(2)} unit</b></div>
       <div class="stat"><span>Pemeriksaan sensor</span><b>${state.checks}</b></div>
       <div class="stat"><span>Status</span><b style="color:${col}">${state.done==='goal'?'SAMPAI TUJUAN':state.done==='crash'?'MENABRAK':state.done==='timeout'?'KEHABISAN LANGKAH':'berjalan'}</b></div>
       ${state.missed>0?`<p class="small" style="margin:10px 0 0;color:${R}"><b>${state.missed} tabrakan tidak terdeteksi.</b> Tanpa State Transition Checking, robot melompati rintangan di tengah eksekusi aksi tanpa environment menyadarinya. Transisi state yang dicatat menjadi <strong>salah</strong>, dan proses training ikut rusak.</p>`:''}
       ${dt>0.6?`<p class="small" style="margin:10px 0 0;color:${Y}"><b>&Delta;t besar.</b> Robot melompat jauh tiap keputusan: kasar, boros, dan rawan menembus rintangan.</p>`:dt<0.12?`<p class="small" style="margin:10px 0 0;color:${Y}"><b>&Delta;t sangat kecil.</b> Aksi nyaris tak mengubah apa pun. Di sinilah <b>Q function praktis berubah menjadi V function</b> &mdash; jaringan tidak punya cukup informasi tentang aksinya.</p>`:''}`;
  }
  host.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{
    host.querySelectorAll('[data-s]').forEach(z=>z.classList.remove('on'));b.classList.add('on');
    stc=b.dataset.s==='1';reset();});
  document.getElementById(hostId+'-d').oninput=e=>{dt=+e.target.value/100;
    document.getElementById(hostId+'-dv').textContent=dt.toFixed(2).replace('.',',');reset();};
  document.getElementById(hostId+'-go').onclick=()=>{clearInterval(timer);reset();
    timer=setInterval(()=>{step();if(state.done)clearInterval(timer);},70);};
  document.getElementById(hostId+'-rs').onclick=()=>{clearInterval(timer);reset();};
  reset();
}

/* ---------- Lab 2: curriculum learning ---------- */
function curriculum(hostId){
  const host=document.getElementById(hostId);if(!host)return;
  host.innerHTML=`<div class="lab-grid"><div><div id="${hostId}-cv"></div>
    <p class="small"><em>Simulasi ilustratif</em> mekanisme curriculum learning &mdash; bukan reproduksi angka paper. Garis <strong>hijau</strong>: kecepatan dinaikkan bertahap. Garis <strong>merah</strong>: langsung dilatih pada kecepatan tinggi.</p></div>
    <div><div class="panel"><h5>Kontrol</h5>
      <div class="ctrl"><label>Kecepatan akhir yang dituju <b id="${hostId}-vv">1,0</b></label><input type="range" id="${hostId}-v" min="4" max="16" value="10"></div>
      <div class="ctrl"><label>Kecepatan kenaikan bertahap <b id="${hostId}-rv">sedang</b></label><input type="range" id="${hostId}-r" min="1" max="10" value="5"></div>
      <div class="btnrow"><button class="btn" id="${hostId}-go">Jalankan ulang</button></div>
      <div id="${hostId}-out"></div></div></div></div>`;
  const {c,x,w,h}=PMA.mkCanvas(document.getElementById(hostId+'-cv'),520,300);
  const pad=48;let vmax=1.0,rate=5,A=[],B=[];
  function sim(sched){
    const EP=400;let comp=0.05,out=[];
    for(let e=0;e<EP;e++){
      const v=sched?Math.min(vmax,0.3+(vmax-0.3)*Math.min(1,e/(EP*(11-rate)/10))):vmax;
      const risk=Math.min(0.97,Math.max(0.02,(v-0.25)*0.85-comp*0.9));
      const ok=Math.random()>risk;
      comp+=ok?0.0075*(1-comp):0.0009*(1-comp);
      out.push({e,sr:1-risk,v});
    }
    // smooth success rate over window
    const sm=[];for(let i=0;i<out.length;i++){
      const s=out.slice(Math.max(0,i-25),i+1);
      sm.push({e:i,sr:s.reduce((a,b)=>a+b.sr,0)/s.length,v:out[i].v});}
    return sm;
  }
  function run(){A=sim(true);B=sim(false);draw();}
  function draw(){
    x.clearRect(0,0,w,h);x.fillStyle=PMA.c().bg;x.fillRect(0,0,w,h);
    PMA.axes(x,w,h,pad,'episode training','success rate');
    const X=e=>pad+e/399*(w-pad-20),Y=v=>h-pad-v*(h-pad-20);
    x.strokeStyle=PMA.c().grid;for(let v=0;v<=1.001;v+=0.25){x.beginPath();x.moveTo(pad,Y(v));x.lineTo(w-20,Y(v));x.stroke();
      x.fillStyle=PMA.c().label;x.font='10px system-ui';x.textAlign='right';x.fillText((v*100).toFixed(0)+'%',pad-6,Y(v)+3);}
    const line=(D,col,dash)=>{x.beginPath();D.forEach((d,i)=>i?x.lineTo(X(d.e),Y(d.sr)):x.moveTo(X(d.e),Y(d.sr)));
      x.strokeStyle=col;x.lineWidth=2.6;x.setLineDash(dash||[]);x.stroke();x.setLineDash([]);};
    line(B,R);line(A,G);
    x.beginPath();A.forEach((d,i)=>i?x.lineTo(X(d.e),Y(d.v/2)):x.moveTo(X(d.e),Y(d.v/2)));
    x.strokeStyle=PMA.c().axis;x.lineWidth=1.6;x.setLineDash([4,3]);x.stroke();x.setLineDash([]);
    x.font='600 11px system-ui';x.textAlign='left';
    x.fillStyle=G;x.fillText('dengan velocity increment scheduling',pad+10,22);
    x.fillStyle=R;x.fillText('langsung di kecepatan tinggi',pad+10,38);
    x.fillStyle=PMA.c().label;x.fillText('kecepatan yang dipakai (garis putus-putus)',pad+10,54);
    const fa=A[A.length-1].sr,fb=B[B.length-1].sr;
    document.getElementById(hostId+'-out').innerHTML=
      `<div class="stat"><span>Success rate akhir &mdash; bertahap</span><b style="color:${G}">${(fa*100).toFixed(1)}%</b></div>
       <div class="stat"><span>Success rate akhir &mdash; langsung</span><b style="color:${R}">${(fb*100).toFixed(1)}%</b></div>
       <div class="stat"><span>Selisih</span><b>${((fa-fb)*100).toFixed(1)} poin</b></div>
       <p class="small" style="margin:10px 0 0">Mekanismenya: di kecepatan tinggi, agen yang belum kompeten hampir selalu menabrak, sehingga episodenya putus lebih awal dan <strong>pengalaman yang berguna sedikit sekali</strong>. Dengan dimulai dari kecepatan rendah, ia sempat mengumpulkan kompetensi dulu, baru tantangannya dinaikkan.</p>`;
  }
  document.getElementById(hostId+'-v').oninput=e=>{vmax=+e.target.value/10;document.getElementById(hostId+'-vv').textContent=vmax.toFixed(1).replace('.',',');run();};
  document.getElementById(hostId+'-r').oninput=e=>{rate=+e.target.value;
    document.getElementById(hostId+'-rv').textContent=rate<4?'lambat':rate<8?'sedang':'cepat';run();};
  document.getElementById(hostId+'-go').onclick=run;
  run();
}

window.ASY={robot,curriculum};
})();
