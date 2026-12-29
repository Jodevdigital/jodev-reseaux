(()=>{
"use strict";
const $=s=>document.querySelector(s);
const reduit=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const el=(n,a={},p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};

/* =========================================================
   1. Accueil : la lampe et l'ombre de l'agent
   ========================================================= */
const hero=$('.hero'),mur=$('#mur'),scene=$('#scene'),ombreG=$('#ombreG'),flouV=$('#flouV'),astuce=$('#astuce');
const F={x:247,y:696};
let cible={x:0,y:0},cur={x:0,y:0},dernier=-1e9,init=false;
function versScene(cx,cy){const m=scene.getScreenCTM();if(!m)return{x:0,y:0};const p=new DOMPoint(cx,cy).matrixTransform(m.inverse());return{x:p.x,y:p.y};}
function lumierePage(cx,cy){const r=mur.getBoundingClientRect();mur.style.setProperty('--lx',(cx-r.left)+'px');mur.style.setProperty('--ly',(cy-r.top)+'px');}
hero.addEventListener('pointermove',e=>{cible=versScene(e.clientX,e.clientY);lumierePage(e.clientX,e.clientY);dernier=performance.now();astuce.classList.add('cache');});
hero.addEventListener('touchmove',e=>{const t=e.touches[0];cible=versScene(t.clientX,t.clientY);lumierePage(t.clientX,t.clientY);dernier=performance.now();},{passive:true});
function boucle(t){
  if(performance.now()-dernier>3500){ // ronde automatique : la lampe balaie la scène
    const r=scene.getBoundingClientRect(),m=mur.getBoundingClientRect();
    const a=t/2600;
    const cx=r.left+r.width*(.5+.62*Math.sin(a)),cy=r.top+r.height*(.28+.12*Math.cos(a*1.7));
    cible=versScene(cx,cy);
    if(!reduit)lumierePage(cx,cy);
  }
  if(!init){cur={...cible};init=true;}
  cur.x+=(cible.x-cur.x)*.08;cur.y+=(cible.y-cur.y)*.08;
  const dx=F.x-cur.x,dy=Math.max(80,F.y-cur.y);
  const lim=innerWidth<700?22:48;const skew=Math.max(-lim,Math.min(lim,Math.atan2(dx,dy)*180/Math.PI*.9));
  const d=Math.hypot(dx,F.y-cur.y);
  const sy=Math.max(.82,Math.min(1.32,.78+d/1500+(cur.y>380?(cur.y-380)/900:0)));
  const sx=Math.max(.9,Math.min(1.25,.92+d/2600));
  ombreG.style.transform=`skewX(${(-skew).toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
  flouV.setAttribute('stdDeviation',(1+d/260).toFixed(2));
  if(!reduit||t<100)requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
if(!matchMedia('(hover:hover)').matches)astuce.textContent="Glissez le doigt sur l'image : c'est vous qui tenez la lampe.";

/* =========================================================
   2. Le plan de Caudry et le tracé du parcours
   ========================================================= */
const plan=$('#plan'),carte=$('#carte'),bulle=$('#bulle');
let D=null,adj=[],B,vb,base;
const gC=el('g',{},plan),gR=el('g',{},plan),gL=el('g',{},plan),gT=el('g',{},plan),gW=el('g',{},plan),gP=el('g',{},plan);
let pts=[],chemin=[],postesN=[];

fetch('caudry.json').then(r=>r.json()).then(d=>{D=d;dessine();
  // à la première arrivée sur le plan, le circuit exemple se pose tout seul
  new IntersectionObserver((en,o)=>{if(en[0].isIntersecting){o.disconnect();if(!pts.length)setTimeout(()=>$('#exemple').click(),350);}},{threshold:.45}).observe(carte);}).catch(()=>{carte.insertAdjacentHTML('beforeend','<p style="position:absolute;inset:auto 0 45%;text-align:center;color:#555">Le plan n\'a pas pu se charger.</p>');});

function geom(e,depuisA){ // liste de points d'une rue entre deux carrefours
  const a=D.g[e[0]],b=D.g[e[1]],m=e[5],p=[[a[0],a[1]]];
  for(let i=0;i<m.length;i+=2)p.push([m[i],m[i+1]]);
  p.push([b[0],b[1]]);
  return depuisA?p:p.reverse();
}
const dChemin=p=>'M'+p.map(q=>q[0]+' '+q[1]).join('L');
function dessine(){
  B=D.b;base={x:B[0],y:B[1],w:B[2]-B[0],h:B[3]-B[1]};
  // cadrage initial : centre-ville, adapté au format du cadre
  const r=carte.getBoundingClientRect(),ratio=r.width/r.height;
  let h=base.h,w=h*ratio;if(w>base.w){w=base.w;h=w/ratio;}
  vb={x:base.x+(base.w-w)/2,y:base.y+(base.h-h)/2,w,h};base={...vb};
  const z=r.width<700?.5:.62;vb={x:-90-w*z/2,y:180-h*z/2,w:w*z,h:h*z};
  majVB();
  // fonds : parcs, sports, bâtiments publics, voies ferrées
  for(const o of D.o){
    const p=[];for(let i=0;i<o.p.length;i+=2)p.push([o.p[i],o.p[i+1]]);
    if(o.k==='rail')el('path',{d:dChemin(p),class:'rail'},gC);
    else el('path',{d:dChemin(p)+'Z',class:o.k==='green'?'vert':o.k==='sport'?'sport':'poi'},gC);
  }
  // rues : bordure puis chaussée, des petites aux grandes
  const larg=[22,17,13,9,6];
  adj=D.g.map(()=>[]);
  const par=[[],[],[],[],[]];
  D.e.forEach((e,i)=>{par[e[2]].push(dChemin(geom(e,true)));adj[e[0]].push([e[1],e[4],i]);adj[e[1]].push([e[0],e[4],i]);});
  for(let k=4;k>=0;k--){el('path',{d:par[k].join(''),class:'r-cas','stroke-width':larg[k]+5},gR);}
  for(let k=4;k>=0;k--){el('path',{d:par[k].join(''),class:'r r'+k,'stroke-width':larg[k]},gR);}
  // noms des grandes rues
  const lg={};D.e.forEach((e,i)=>{if(e[2]<=2&&D.nm[e[3]]){const n=D.nm[e[3]];(lg[n]=lg[n]||{t:0,best:null}).t+=e[4];if(!lg[n].best||e[4]>D.e[lg[n].best][4])lg[n].best=i;}});
  Object.entries(lg).sort((a,b)=>b[1].t-a[1].t).slice(0,16).forEach(([n,v],k)=>{
    const e=D.e[v.best];if(e[4]<260)return;
    let p=geom(e,true);if(p[0][0]>p[p.length-1][0])p=p.reverse();
    const id='rue'+k;el('path',{id,d:dChemin(p),fill:'none'},gL);
    const t=el('text',{class:'nom-rue',dy:'9'},gL),tp=el('textPath',{href:'#'+id,startOffset:'50%','text-anchor':'middle'},t);tp.textContent=n;
  });
  // repères
  for(const o of D.o){
    if(!/Hôtel de Ville de Caudry|Basilique Sainte-Maxellende|Palais des Sports|Stade/i.test(o.n))continue;
    let sx=0,sy=0,n=o.p.length/2;for(let i=0;i<o.p.length;i+=2){sx+=o.p[i];sy+=o.p[i+1];}
    const t=el('text',{class:'nom-poi',x:sx/n,y:sy/n-30,'text-anchor':'middle'},gL);t.textContent=o.n.replace(' de Caudry','');
  }
  $('#numFiche').textContent=new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+String(Math.floor(Math.random()*900)+100);
}
function majVB(){plan.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);carte.classList.toggle('zoome',vb.w<base.w*.98);echelleMarques();}
function echelleMarques(){const s=Math.max(.5,vb.w/base.w*1.9);gP.querySelectorAll('.poste-g').forEach(g=>g.setAttribute('transform',`translate(${g.dataset.x} ${g.dataset.y}) scale(${s})`));gW.querySelectorAll('circle').forEach(c=>{c.setAttribute('r',16*s*1.6);c.setAttribute('stroke-width',6*s);});
  const tr=gT.querySelectorAll('path');if(tr[0]){tr[0].setAttribute('stroke-width',38*s);tr[1].setAttribute('stroke-width',13*s);tr[2].setAttribute('stroke-width',5*s);}}
function versPlan(cx,cy){const m=plan.getScreenCTM();const p=new DOMPoint(cx,cy).matrixTransform(m.inverse());return[p.x,p.y];}
function proche(x,y){let b=-1,bd=1e18;D.g.forEach((g,i)=>{if(!adj[i].length)return;const d=(g[0]-x)**2+(g[1]-y)**2;if(d<bd){bd=d;b=i;}});return Math.sqrt(bd)<260?b:-1;}
function dijkstra(s,t){
  const n=D.g.length,dist=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),pe=new Int32Array(n).fill(-1),vu=new Uint8Array(n);
  dist[s]=0;const tas=[[0,s]];
  while(tas.length){let bi=0;for(let i=1;i<tas.length;i++)if(tas[i][0]<tas[bi][0])bi=i;const[d,u]=tas.splice(bi,1)[0];if(vu[u])continue;vu[u]=1;if(u===t)break;
    for(const[v,w,ei]of adj[u]){const nd=d+w;if(nd<dist[v]){dist[v]=nd;prev[v]=u;pe[v]=ei;tas.push([nd,v]);}}}
  if(!isFinite(dist[t]))return null;
  const seq=[];let u=t;while(u!==s){seq.push([u,pe[u]]);u=prev[u];}seq.reverse();return{seq,len:dist[t]};
}
function nomsAu(i){const s=new Set();for(const[,,ei]of adj[i]){const n=D.nm[D.e[ei][3]];if(n)s.add(n);}return[...s];}
function recalcule(anime){
  gT.innerHTML='';gW.innerHTML='';gP.innerHTML='';chemin=[];postesN=[];
  let tot=0,geo=[];
  if(pts.length){geo.push([D.g[pts[0]][0],D.g[pts[0]][1]]);chemin.push(pts[0]);}
  for(let k=1;k<pts.length;k++){
    const r=dijkstra(pts[k-1],pts[k]);if(!r)continue;tot+=r.len;
    let u=pts[k-1];
    for(const[v,ei]of r.seq){const e=D.e[ei];const p=geom(e,e[0]===u);geo.push(...p.slice(1));chemin.push(v);u=v;}
  }
  if(geo.length>1){
    const d=dChemin(geo);
    el('path',{d,class:'trace-cas'},gT);el('path',{d,class:'trace'},gT);el('path',{d,class:'trace-sens'},gT);
  }
  // un signaleur par carrefour traversé (une seule fois par carrefour)
  const vus=new Set();
  chemin.forEach((n,i)=>{if(i===0||vus.has(n))return;vus.add(n);if(D.g[n][2]<3)return;
    const g=D.g[n];if(postesN.some(m=>Math.hypot(D.g[m][0]-g[0],D.g[m][1]-g[1])<55))return; // un seul signaleur par place ou rond-point
    postesN.push(n);});
  pts.forEach((p,i)=>el('circle',{cx:D.g[p][0],cy:D.g[p][1],class:'wpt'+(i===0?' dep':'')},gW));
  const liste=$('#listePostes');liste.innerHTML='';
  postesN.forEach((n,i)=>{
    const g=el('g',{class:'poste-g','data-x':D.g[n][0],'data-y':D.g[n][1]},gP);
    const inner=el('g',{class:'poste','data-i':i,style:anime?`animation-delay:${Math.min(i*70,2400)}ms`:'animation:none'},g);
    el('ellipse',{cx:0,cy:0,rx:22,ry:9,class:'socle','stroke-width':3},inner);
    el('use',{href:'#agent-pin',x:-13,y:-58,width:26,height:58,class:'fig'},inner);
    const noms=nomsAu(n);
    const li=document.createElement('li');li.dataset.i=i;li.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span>`;li.appendChild(document.createTextNode(noms.length?noms.slice(0,2).join(' × '):'Carrefour'));liste.appendChild(li);
    inner.addEventListener('pointerenter',()=>montre(i));inner.addEventListener('pointerleave',cache);
  });
  echelleMarques();
  $('#nPostes').textContent=postesN.length;
  $('#nKm').textContent=(tot/1000).toFixed(1).replace('.',',')+' km';
  $('#nPts').textContent=pts.length;
  $('#depart').textContent=pts.length?(nomsAu(pts[0])[0]||'Caudry'):'à choisir';
}
function montre(i){
  const n=postesN[i];if(n==null)return;
  const m=plan.getScreenCTM(),r=carte.getBoundingClientRect();
  const p=new DOMPoint(D.g[n][0],D.g[n][1]).matrixTransform(m);
  const noms=nomsAu(n);
  bulle.innerHTML='';const b=document.createElement('b');b.textContent='Poste '+(i+1);bulle.appendChild(b);bulle.appendChild(document.createElement('br'));bulle.appendChild(document.createTextNode(noms.length?noms.join(' × '):'Carrefour'));
  bulle.style.left=(p.x-r.left)+'px';bulle.style.top=(p.y-r.top-40)+'px';bulle.hidden=false;
  gP.querySelectorAll('.poste').forEach(g=>g.classList.toggle('actif',+g.dataset.i===i));
  document.querySelectorAll('#listePostes li').forEach(l=>l.classList.toggle('actif',+l.dataset.i===i));
}
function cache(){bulle.hidden=true;gP.querySelectorAll('.poste.actif').forEach(g=>g.classList.remove('actif'));document.querySelectorAll('#listePostes li.actif').forEach(l=>l.classList.remove('actif'));}
$('#listePostes').addEventListener('pointerover',e=>{const li=e.target.closest('li');if(li)montre(+li.dataset.i);});
$('#listePostes').addEventListener('pointerleave',cache);

// clic = point de passage ; glisser = déplacer le plan (quand il est zoomé)
let down=null;
carte.addEventListener('pointerdown',e=>{if(e.target.closest('.zoom'))return;down={x:e.clientX,y:e.clientY,vb:{...vb},id:e.pointerId,moved:false};});
carte.addEventListener('pointermove',e=>{if(!down||!D)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(!down.moved&&Math.hypot(dx,dy)>6&&vb.w<base.w*.98){down.moved=true;carte.setPointerCapture(down.id);carte.classList.add('drag');}
  if(down.moved){const r=carte.getBoundingClientRect();vb.x=down.vb.x-dx*vb.w/r.width;vb.y=down.vb.y-dy*vb.h/r.height;borne();majVB();}});
carte.addEventListener('pointerup',e=>{if(!down||!D){down=null;return;}const bouge=down.moved||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6;carte.classList.remove('drag');down=null;
  if(bouge||e.target.closest('.zoom,.poste'))return;
  const[x,y]=versPlan(e.clientX,e.clientY);const n=proche(x,y);if(n<0)return;
  if(pts[pts.length-1]===n)return;pts.push(n);recalcule(false);animDernier();});
carte.addEventListener('pointercancel',()=>{down=null;carte.classList.remove('drag');});
function animDernier(){const gs=gP.querySelectorAll('.poste');gs.forEach(g=>g.style.animation='none');}
function borne(){vb.w=Math.min(vb.w,base.w);vb.h=Math.min(vb.h,base.h);vb.x=Math.max(B[0]-200,Math.min(B[2]+200-vb.w,vb.x));vb.y=Math.max(B[1]-200,Math.min(B[3]+200-vb.h,vb.y));}
function zoom(f,cx,cy){if(!D)return;const r=carte.getBoundingClientRect();cx??=r.left+r.width/2;cy??=r.top+r.height/2;
  const[px,py]=versPlan(cx,cy);const nw=Math.max(base.w/6,Math.min(base.w,vb.w*f)),k=nw/vb.w;
  vb.x=px-(px-vb.x)*k;vb.y=py-(py-vb.y)*k;vb.w=nw;vb.h=vb.h*k;if(vb.w>=base.w*.999)vb={...base};borne();majVB();cache();}
carte.addEventListener('wheel',e=>{if(!e.ctrlKey&&!carte.matches(':hover'))return;e.preventDefault();zoom(e.deltaY>0?1.15:1/1.15,e.clientX,e.clientY);},{passive:false});
$('#zPlus').addEventListener('click',()=>zoom(1/1.5));$('#zMoins').addEventListener('click',()=>zoom(1.5));
// pincer pour zoomer (mobile)
let pinc=null;
carte.addEventListener('touchstart',e=>{if(e.touches.length===2){const[a,b]=e.touches;pinc={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};down=null;}},{passive:true});
carte.addEventListener('touchmove',e=>{if(pinc&&e.touches.length===2){e.preventDefault();const[a,b]=e.touches;const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);zoom(pinc.d/d,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);pinc.d=d;}},{passive:false});
carte.addEventListener('touchend',()=>{pinc=null;});

$('#annuler').addEventListener('click',()=>{pts.pop();recalcule(false);});
$('#effacer').addEventListener('click',()=>{pts=[];recalcule(false);cache();});
$('#exemple').addEventListener('click',()=>{if(!D)return;
  // boucle de démonstration autour de l'hôtel de ville
  const W=[[-123,40],[420,-330],[760,180],[420,760],[-380,640],[-640,120],[-123,40]];
  pts=W.map(([x,y])=>proche(x,y)).filter((n,i,a)=>n>=0&&n!==a[i-1]);
  recalcule(true);
  // cadrer le plan sur le circuit
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;chemin.forEach(n=>{const g=D.g[n];x0=Math.min(x0,g[0]);y0=Math.min(y0,g[1]);x1=Math.max(x1,g[0]);y1=Math.max(y1,g[1]);});
  const r=carte.getBoundingClientRect(),ratio=r.width/r.height,pad=160;let w=x1-x0+pad*2,h=y1-y0+pad*2;if(w/h<ratio)w=h*ratio;else h=w/ratio;
  vb={x:(x0+x1)/2-w/2,y:(y0+y1)/2-h/2,w,h};majVB();});

/* =========================================================
   3. La fiche de demande
   ========================================================= */
const fiche=$('#fiche');
$('#auj').textContent=new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
$('#versDemande').addEventListener('click',()=>{
  const fP=$('#fPostes'),fK=$('#fKm'),fL=$('#fLieu');
  if(postesN.length||pts.length){
    fP.value=postesN.length;fK.value=$('#nKm').textContent;
    if(!fL.value)fL.value=$('#depart').textContent;
    [fP,fK,fL].forEach(i=>{i.classList.add('auto');i.classList.remove('flash');void i.offsetWidth;i.classList.add('flash');});
  }
});
fiche.addEventListener('submit',e=>{
  e.preventDefault();
  if(fiche.site.value)return; // robot
  const manque=[...fiche.querySelectorAll('[required]')].filter(i=>!i.value.trim());
  fiche.querySelectorAll('[required]').forEach(i=>i.style.borderBottomColor=manque.includes(i)?'#d8261c':'');
  if(manque.length){manque[0].focus();return;}
  const r=$('#recu');r.classList.remove('on');void r.offsetWidth;r.classList.add('on');
  $('#ok').hidden=false;
});

/* =========================================================
   4. La carte de visite qui bascule
   ========================================================= */
const cv=$('#cv'),reflet=$('#reflet');
function incline(px,py){cv.style.transform=`perspective(900px) rotateX(${(.5-py)*14}deg) rotateY(${(px-.5)*18}deg)`;reflet.style.setProperty('--rx',px*100+'%');reflet.style.setProperty('--ry',py*100+'%');}
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();incline((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);});
cv.addEventListener('pointerleave',()=>{cv.style.transform='';});
addEventListener('deviceorientation',e=>{if(e.gamma==null||matchMedia('(hover:hover)').matches)return;const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;incline(.5+Math.max(-1,Math.min(1,e.gamma/30))/2,.5+Math.max(-1,Math.min(1,(e.beta-40)/30))/2);});
})();
