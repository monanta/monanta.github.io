/* ========= Metodologi Riset AI - core ========= */
const MR = (() => {
const PAGES = [
  {id:'index',     file:'index.html',            t:'Beranda',        pt:'',          c:'#8a3222'},
  {id:'riset',     file:'riset-ai.html',         t:'Riset AI',       pt:'Fondasi',   c:'#2f5fd0'},
  {id:'bab1',      file:'pendahuluan.html',      t:'Pendahuluan',    pt:'Proposal · Bab 1', c:'#0d7a74'},
  {id:'bab2',      file:'tinjauan-pustaka.html', t:'Tinjauan Pustaka',pt:'Proposal · Bab 2', c:'#3c7a34'},
  {id:'bab3',      file:'dasar-teori.html',      t:'Dasar Teori',    pt:'Proposal · Bab 3', c:'#4a4bb5'},
  {id:'bab4',      file:'metode.html',           t:'Metode',         pt:'Proposal · Bab 4', c:'#9a6212'},
  {id:'alat',      file:'sitasi-dan-styles.html',t:'Sitasi & Styles',pt:'Perkakas',  c:'#2c5f7a'},
  {id:'publikasi', file:'publikasi.html',        t:'Publikasi',      pt:'Publikasi', c:'#7a3a94'},
  {id:'paper',     file:'menulis-paper.html',    t:'Menulis Paper',  pt:'Publikasi', c:'#a63a31'},
  {id:'review',    file:'peer-review.html',      t:'Peer-Review',    pt:'Publikasi', c:'#0f6d8c'},
  {id:'latihan',   file:'latihan.html',          t:'Latihan',        pt:'Latihan',   c:'#b0432e'},
  {id:'uas',       file:'trik-uas.html',         t:'Trik UAS',       pt:'Strategi ujian', c:'#5b4a9e'},
];
const KEY='mrka-progress-v1';
const TH={light:{bg:'#ffffff',grid:'#eef0f3',axis:'#c8ced6',label:'#8a93a0',ink:'#16212c',ink2:'#5b6572',line:'#dfe3e8',panel:'#fbfcfd'},
          dark: {bg:'#1a1d25',grid:'#252a34',axis:'#3b4150',label:'#79808f',ink:'#eceef3',ink2:'#a6acba',line:'#2b303b',panel:'#20242d'}};
const isDark=()=>document.documentElement.getAttribute('data-theme')==='dark';
const c=()=>TH[isDark()?'dark':'light'];
const themeFns=[];
function onTheme(fn){themeFns.push(fn);}
function setTheme(t){document.documentElement.setAttribute('data-theme',t);
  try{localStorage.setItem('kuliah.theme',t)}catch(e){}
  themeFns.forEach(f=>{try{f()}catch(e){}});}
function initTheme(){let sv=null;try{sv=localStorage.getItem('kuliah.theme')}catch(e){}
  if(sv)document.documentElement.setAttribute('data-theme',sv);
  else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.setAttribute('data-theme','dark');}
initTheme();
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const save=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};

/* ---------- chrome ---------- */
function chrome(active){
  const p=load();
  const top=document.createElement('div');
  top.className='topbar';
  top.innerHTML=`<div class="topbar-in">
    <a class="backlink" href="../index.html" title="Semua materi">&larr; Semua materi</a>
    <a class="brand" href="index.html"><span class="dot">MR</span><span>Metodologi Riset AI</span></a>
    <nav class="topnav">${PAGES.map(x=>`<a href="${x.file}" class="${x.id===active?'on':''}">${x.t}</a>`).join('')}</nav>
    <button class="icon-btn burger" aria-label="Menu">&#9776;</button>
    <button class="icon-btn" id="mr-theme" title="Ganti tema terang/gelap">&#9681;</button>
  </div>`;
  document.body.prepend(top);
  top.querySelector('#mr-theme').onclick=()=>setTheme(isDark()?'light':'dark');
  const side=document.querySelector('.side');
  if(side){
    const hs=[...document.querySelectorAll('main h2[id]')];
    side.innerHTML=`<h4>Di halaman ini</h4>`+hs.map(h=>`<a href="#${h.id}">${h.dataset.nav||h.textContent.replace(/^\s*\d+\s*/,'').trim()}</a>`).join('')
      +`<h4 style="margin-top:20px">Materi lain</h4>`+PAGES.filter(x=>x.id!=='index'&&x.id!==active).map(x=>`<a href="${x.file}">${x.t}</a>`).join('');
    const links=[...side.querySelectorAll('a[href^="#"]')];
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id));}})},{rootMargin:'-80px 0px -70% 0px'});
    hs.forEach(h=>io.observe(h));
    top.querySelector('.burger').onclick=()=>side.classList.toggle('open');
  }
  const md=document.querySelector('.markdone');
  if(md&&active!=='index'){
    const b=md.querySelector('.btn');
    const sync=()=>{const d=load()[active];b.textContent=d?'✓ Sudah dipelajari':'Tandai sudah dipelajari';b.className=d?'btn grey':'btn';};
    b.onclick=()=>{const o=load();o[active]=!o[active];save(o);sync();};
    sync();
  }
}

/* ---------- quiz engine ---------- */
function quiz(elId,qs,opt={}){
  const el=document.getElementById(elId); if(!el) return;
  let i=0,score=0,answered=false;
  const title=opt.title||'Cek Pemahaman';
  function render(){
    if(i>=qs.length) return done();
    const q=qs[i];
    el.innerHTML=`<div class="quiz-top"><span class="q-of">SOAL ${i+1}/${qs.length}</span><div class="qbar"><i style="width:${i/qs.length*100}%"></i></div><span class="q-of">${score} benar</span></div>
      <div class="q-text">${q.q}</div>${q.sub?`<div class="q-sub">${q.sub}</div>`:''}
      ${q.type==='num'
        ? `<div class="numrow"><input type="number" step="any" id="${elId}-in" placeholder="jawaban angka"><button class="btn" id="${elId}-ck">Periksa</button></div>`
        : `<div class="opts">${q.opts.map((o,k)=>`<button class="opt" data-k="${k}"><span class="k">${'ABCDE'[k]}</span><span>${o}</span></button>`).join('')}</div>`}
      <div class="fb" id="${elId}-fb"></div>
      <div class="btnrow" id="${elId}-nav" style="display:none"><button class="btn" id="${elId}-nx">${i===qs.length-1?'Lihat hasil':'Soal berikutnya'} &rarr;</button></div>`;
    answered=false;
    if(q.type==='num'){
      const go=()=>{if(answered)return;const v=parseFloat(document.getElementById(elId+'-in').value);
        const ok=isFinite(v)&&Math.abs(v-q.ans)<=(q.tol??0.005);grade(ok,q);};
      document.getElementById(elId+'-ck').onclick=go;
      document.getElementById(elId+'-in').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
    } else {
      el.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
        if(answered)return; const k=+b.dataset.k, ok=k===q.a;
        el.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(j===q.a)x.classList.add('right');});
        if(!ok)b.classList.add('wrong');
        grade(ok,q);
      });
    }
  }
  function grade(ok,q){
    answered=true; if(ok)score++;
    const fb=document.getElementById(elId+'-fb');
    fb.className='fb show '+(ok?'good':'poor');
    fb.innerHTML=`<b class="verdict">${ok?(q.yes||'Tepat.'):(q.no||'Belum tepat.')}</b>${q.exp}`;
    document.getElementById(elId+'-nav').style.display='flex';
    document.getElementById(elId+'-nx').onclick=()=>{i++;render();};
  }
  function done(){
    const pct=Math.round(score/qs.length*100);
    const msg=pct>=80?'Kuat. Lanjut ke materi berikutnya.':pct>=60?'Cukup. Ulangi bagian yang salah.':'Baca ulang materinya, lalu coba lagi.';
    el.innerHTML=`<div class="score"><div class="big">${score}/${qs.length}</div><div class="lbl">${pct}% &middot; ${msg}</div>
      <div class="btnrow" style="justify-content:center;margin-top:16px"><button class="btn" id="${elId}-rt">Ulangi</button></div></div>`;
    document.getElementById(elId+'-rt').onclick=()=>{i=0;score=0;render();};
    const o=load();o[elId]=Math.max(o[elId]||0,pct);save(o);
  }
  el.classList.add('quiz');
  el.innerHTML=`<div class="quiz-top"><span class="q-of">${title.toUpperCase()}</span></div>
    <p class="small">${qs.length} soal. Setiap jawaban langsung diberi penjelasan.</p>
    <div class="btnrow"><button class="btn" id="${elId}-st">Mulai</button></div>`;
  document.getElementById(elId+'-st').onclick=render;
}

/* ---------- flashcards ---------- */
function cards(elId,list){
  const el=document.getElementById(elId); if(!el) return;
  let i=0;
  const draw=()=>{
    el.innerHTML=`<div class="fc-wrap"><div class="fc" id="${elId}-c">
      <div class="fc-face"><div><div class="small" style="margin-bottom:8px">Kartu ${i+1}/${list.length} &middot; klik untuk membalik</div><div class="q">${list[i].q}</div></div></div>
      <div class="fc-face back"><div class="a">${list[i].a}</div></div></div></div>
      <div class="btnrow" style="justify-content:center">
        <button class="btn ghost" id="${elId}-p">&larr; Sebelumnya</button>
        <button class="btn ghost" id="${elId}-s">Acak</button>
        <button class="btn" id="${elId}-n">Berikutnya &rarr;</button></div>`;
    const c=document.getElementById(elId+'-c');
    c.onclick=()=>c.classList.toggle('flip');
    document.getElementById(elId+'-n').onclick=()=>{i=(i+1)%list.length;draw()};
    document.getElementById(elId+'-p').onclick=()=>{i=(i-1+list.length)%list.length;draw()};
    document.getElementById(elId+'-s').onclick=()=>{i=Math.floor(Math.random()*list.length);draw()};
  };
  draw();
}

/* ---------- canvas helper ---------- */
function mkCanvas(host,w,h){
  const c=document.createElement('canvas');
  const dpr=Math.min(window.devicePixelRatio||1,2);
  c.width=w*dpr;c.height=h*dpr;c.style.width='100%';c.style.aspectRatio=w+'/'+h;
  const x=c.getContext('2d');x.scale(dpr,dpr);
  host.appendChild(c);
  c._w=w;c._h=h;
  c.pt=ev=>{const r=c.getBoundingClientRect();const e=ev.touches?ev.touches[0]:ev;
    return{x:(e.clientX-r.left)/r.width*w,y:(e.clientY-r.top)/r.height*h}};
  return{c,x,w,h};
}
function axes(x,w,h,pad,xl,yl){
  x.strokeStyle=c().axis;x.lineWidth=1;x.beginPath();
  x.moveTo(pad,8);x.lineTo(pad,h-pad);x.lineTo(w-8,h-pad);x.stroke();
  x.fillStyle=c().label;x.font='11px system-ui';
  if(xl){x.textAlign='center';x.fillText(xl,(w+pad)/2,h-6);}
  if(yl){x.save();x.translate(12,(h-pad)/2);x.rotate(-Math.PI/2);x.textAlign='center';x.fillText(yl,0,0);x.restore();}
}
function grid(x,w,h,pad,n=8){
  x.strokeStyle=c().grid;x.lineWidth=1;
  for(let i=1;i<=n;i++){const gx=pad+(w-pad-8)*i/n,gy=h-pad-(h-pad-8)*i/n;
    x.beginPath();x.moveTo(gx,8);x.lineTo(gx,h-pad);x.stroke();
    x.beginPath();x.moveTo(pad,gy);x.lineTo(w-8,gy);x.stroke();}
}
function dot(x,px,py,r,fill,stroke){
  x.beginPath();x.arc(px,py,r,0,7);x.fillStyle=fill;x.fill();
  if(stroke){x.lineWidth=2;x.strokeStyle=stroke;x.stroke();}
}
const fmt=(v,d=3)=>Number(v).toFixed(d);
const PAL={a:'#2f6fae',b:'#c9643c',c:'#3f8f55',d:'#8a5fc0',e:'#c9a227',grey:'#9aa3ad'};

function init(active){document.addEventListener('DOMContentLoaded',()=>chrome(active));}
return {init,quiz,cards,mkCanvas,axes,grid,dot,fmt,PAL,PAGES,load,save,c,onTheme,setTheme,isDark};
})();
