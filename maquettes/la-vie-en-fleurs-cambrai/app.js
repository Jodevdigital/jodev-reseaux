(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- live opening status (Paris time) ---------- */
const H={1:[[540,720],[840,1140]],2:[[540,720],[840,1140]],3:[[540,720],[840,1080]],4:[],5:[[540,720],[840,1140]],6:[[540,720],[840,1140]],0:[[570,780]]};
const DN=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const fmt=m=>{const h=Math.floor(m/60),mm=m%60;return h+' h'+(mm?(' '+String(mm).padStart(2,'0')):'')};
function paris(){const p=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;const wd=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(g('weekday'));return{d:wd<0?new Date().getDay():wd,m:(+g('hour'))%24*60+(+g('minute'))}}
function status(){
  const {d,m}=paris();const today=H[d];let open=false,txt;
  const cur=today.find(([a,b])=>m>=a&&m<b);
  if(cur){open=true;txt='Ouvert jusqu’à '+fmt(cur[1]);}
  else{const later=today.find(([a])=>m<a);
    if(later)txt='Fermé · ouvre à '+fmt(later[0]);
    else{for(let i=1;i<8;i++){const dd=(d+i)%7;if(H[dd].length){txt='Fermé · ouvre '+(i===1?'demain':DN[dd])+' à '+fmt(H[dd][0][0]);break;}}}}
  $$('[data-status]').forEach(e=>{e.classList.toggle('open',open);$('b',e).textContent=open?'Ouvert':'Fermé';});
  $$('[data-status-text]').forEach(e=>e.textContent=txt);
  $$('.hours tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d));
}
status();setInterval(status,60000);

/* ---------- façade: the real flowers move in the breeze ---------- */
const hero=$('.hero'),cv=$('#facade');
const IW=1600,IH=1200,FOC=[0.6,0.14];
const gl=cv.getContext('webgl',{premultipliedAlpha:false,antialias:false});
if(gl){
  const vs=`attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
  const fs=`precision mediump float;varying vec2 v;uniform sampler2D img,wm,fld;uniform vec2 off,sz;uniform float t,amp;
  void main(){
    vec2 u=off+v*sz;
    vec4 w=texture2D(wm,u);
    vec2 f=(texture2D(fld,u).rg-.5)*2.;
    float ph=sin(u.x*23.+u.y*17.)*3.;
    vec2 breeze=vec2(sin(t*1.3+u.x*18.+ph)*.0016+sin(t*2.7+u.y*41.)*.0006, sin(t*1.9+u.x*29.+ph)*.0007);
    vec2 d=w.r*(breeze*amp+f*.0075);
    d+=w.g*(vec2(sin(t*2.6+u.x*70.)*.0009, sin(t*3.1+u.x*52.)*.0022)*amp+f*vec2(.004,.006));
    d+=w.b*vec2(sin(t*2.2+u.y*18.)*.0035*amp+f.x*.003,0.);
    gl_FragColor=texture2D(img,u-d);
  }`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(gl.getProgramParameter(pr,gl.LINK_STATUS)){
    gl.useProgram(pr);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const U=n=>gl.getUniformLocation(pr,n);
    const mkTex=(unit,src)=>{const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);return tx};
    /* spring field driven by the pointer (each cell bends, then springs back) */
    const GX=96,GY=72,N=GX*GY,ox=new Float32Array(N),oy=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),buf=new Uint8Array(N*4);
    const load=s=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=s});
    Promise.all([load('img/facade.jpg'),load('img/vent.png')]).then(([a,w])=>{
      mkTex(0,a);mkTex(1,w);const ft=mkTex(2,null);
      gl.uniform1i(U('img'),0);gl.uniform1i(U('wm'),1);gl.uniform1i(U('fld'),2);
      let off=[0,0],sz=[1,1],dpr=1,vis=true,active=0;
      function size(){dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);gl.viewport(0,0,cv.width,cv.height);
        const s=Math.max(r.width/IW,r.height/IH);sz=[r.width/s/IW,r.height/s/IH];off=[(1-sz[0])*FOC[0],(1-sz[1])*FOC[1]];gl.uniform2f(U('off'),off[0],off[1]);gl.uniform2f(U('sz'),sz[0],sz[1]);}
      size();addEventListener('resize',size);
      new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
      let last=null;const hint=$('.hint');
      function move(e){const r=cv.getBoundingClientRect();const u=off[0]+(e.clientX-r.left)/r.width*sz[0],v=off[1]+(e.clientY-r.top)/r.height*sz[1];
        if(last){const dx=u-last[0],dy=v-last[1],sp=Math.hypot(dx,dy);if(sp>0&&sp<.2){
          const cx=u*GX,cy=v*GY,R=7;for(let j=Math.max(0,cy-R|0);j<Math.min(GY,cy+R+1);j++)for(let i=Math.max(0,cx-R|0);i<Math.min(GX,cx+R+1);i++){
            const d2=((i-cx)**2+(j-cy)**2)/(R*R);if(d2<1){const k=(1-d2)**2*9;const n=j*GX+i;vx[n]+=dx*k*GX*.06;vy[n]+=dy*k*GY*.04;}}
          active=90;if(hint&&!hint.classList.contains('gone')){hint.classList.add('gone');}}}
        last=[u,v];}
      cv.addEventListener('pointermove',move);cv.addEventListener('pointerleave',()=>last=null);cv.addEventListener('pointerdown',e=>{last=null;move(e)});
      const t0=performance.now();hero.classList.add('gl');
      function frame(now){requestAnimationFrame(frame);if(!vis||document.hidden)return;
        if(active>0){active--;for(let n=0;n<N;n++){vx[n]+=-ox[n]*.07-vx[n]*.11;vy[n]+=-oy[n]*.07-vy[n]*.11;ox[n]+=vx[n];oy[n]+=vy[n];
            const a=Math.max(-1,Math.min(1,ox[n])),c=Math.max(-1,Math.min(1,oy[n]));buf[n*4]=128+a*127;buf[n*4+1]=128+c*127;}
          gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,GX,GY,0,gl.RGBA,gl.UNSIGNED_BYTE,buf);}
        else if(!frame.init){for(let n=0;n<N;n++){buf[n*4]=128;buf[n*4+1]=128;}gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,GX,GY,0,gl.RGBA,gl.UNSIGNED_BYTE,buf);frame.init=1;}
        gl.uniform1f(U('t'),reduce?0:(now-t0)/1000);gl.uniform1f(U('amp'),reduce?0:1);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
      requestAnimationFrame(frame);
    }).catch(()=>{});
  }
}

/* ---------- bouquet order ---------- */
const MOOD={rose:['f016','Un bouquet de la boutique, dans les tons roses tendres.'],rouge:['f037','Des roses rouges, montées à la boutique.'],vif:['f044','Un bouquet coloré, emballé dans son papier kraft.'],blanc:['f047','Une composition toute blanche, roses et lys.'],soleil:['f041','Tournesols et roses, pour un bouquet soleil.']};
$$('[data-group]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',g).forEach(x=>x.classList.toggle('on',x===b));
  if(g.dataset.group==='tone')setMood(b.dataset.tone);
  if(g.dataset.group==='mode')$('.addr').hidden=b.dataset.mode!=='livraison';}));
const mi=$('#moodImg');let mt;
function setMood(k){const [f,c]=MOOD[k];mi.classList.add('out');clearTimeout(mt);
  const n=new Image();n.src='img/'+f+'.webp';
  mt=setTimeout(()=>{(n.decode?n.decode():Promise.resolve()).catch(()=>{}).then(()=>{mi.src=n.src;mi.alt='Bouquet de La Vie en Fleurs : '+c;$('#moodCap').textContent=c;requestAnimationFrame(()=>mi.classList.remove('out'));});},260);}
Object.values(MOOD).forEach(([f])=>{const i=new Image();i.src='img/'+f+'.webp'});
const dIn=$('#oDate');{const t=new Date();const iso=d=>d.toISOString().slice(0,10);dIn.min=iso(t);dIn.value=iso(t);}
$('#orderForm').addEventListener('submit',e=>{e.preventDefault();const m=$('#oMsg');
  const name=$('#oName').value.trim(),tel=$('#oTel').value.trim();const liv=!$('.addr').hidden;
  if(!name||!/^[0-9 +.]{10,}$/.test(tel)||(liv&&!$('#oAddr').value.trim())){m.className='msg err';m.textContent='Merci d’indiquer votre nom, un téléphone'+(liv?' et l’adresse de livraison.':'.');return;}
  const d=new Date(dIn.value+'T12:00');const occ=$('[data-group=occ] .on').textContent,bud=$('[data-group=bud] .on').textContent;
  m.className='msg';m.textContent='Démo : votre demande ('+occ.toLowerCase()+', '+bud+', '+(liv?'livraison':'retrait')+' le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+') serait transmise à la boutique, qui vous rappelle pour confirmer.';});

/* ---------- creations ---------- */
const G=[['f015','bouquets','Bouquet gerberas et dahlias'],['f001','noel','Couronne de l’Avent, agrumes séchés'],['f027','deuil','Dessus de cercueil, roses rouges et blanches'],['f016','bouquets','Bouquet roses et lys'],['f004','plantes','Chrysanthèmes de saison'],['f003','noel','Centre de table de Noël'],['f020','evenements','Cœurs en toile de jute pour un mariage'],['f042','bouquets','Bouquet champêtre'],['f029','deuil','Coussin de deuil'],['f071','plantes','Coffrets cadeaux de la boutique'],['f045','bouquets','Bouquet vitaminé'],['f002','noel','Composition amaryllis'],['f018','evenements','Décor suspendu en fleurs séchées'],['f074','plantes','Roses et fleurs séchées'],['f022','bouquets','Bouquet rond, roses et calla'],['f047','deuil','Composition blanche'],['f062','plantes','L’étal du trottoir'],['f017','evenements','Table de cérémonie'],['f041','bouquets','Tournesols et roses'],['f073','plantes','Plantes fleuries'],['f037','bouquets','Brassée de roses rouges'],['f069','plantes','Déco et bougies']];
const grid=$('#grid');
G.forEach(([f,c,t])=>{const fg=document.createElement('figure');fg.dataset.c=c;fg.innerHTML=`<img src="img/${f}.webp" alt="${t}" loading="lazy"><figcaption>${t}</figcaption>`;grid.appendChild(fg);});
$('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
  $$('#grid figure').forEach(f=>f.hidden=!(b.dataset.f==='tout'||f.dataset.c===b.dataset.f));});

/* ---------- atelier booking ---------- */
let q=1;const bQ=$('#bQ'),bT=$('#bTot');
$$('[data-q]').forEach(b=>b.addEventListener('click',()=>{q=Math.max(1,Math.min(8,q+ +b.dataset.q));bQ.textContent=q;bT.textContent=(q*40)+' €';}));
$('#bookForm').addEventListener('submit',e=>{e.preventDefault();const m=$('#bMsg');const n=$('#bName').value.trim();
  if(!n){m.className='msg err';m.textContent='Merci d’indiquer votre nom.';return;}
  m.className='msg';m.textContent='Démo : '+q+(q>1?' places réservées':' place réservée')+' au nom de '+n+' pour le lundi 21 décembre, 14 h. Règlement de '+(q*40)+' € à la boutique.';});

/* ---------- mobile bar ---------- */
const mb=$('.mbar'),ord=$('#bouquet');
addEventListener('scroll',()=>{const r=hero.getBoundingClientRect(),o=ord.getBoundingClientRect();mb.classList.toggle('show',r.bottom<0&&!(o.top<innerHeight*.6&&o.bottom>innerHeight*.4));},{passive:true});
})();
