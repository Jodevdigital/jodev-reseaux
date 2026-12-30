(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Horaires ---------- */
const H={0:[],1:[[8,0,12,30],[15,0,19,0]],2:[[8,0,12,30],[15,0,19,0]],3:[[8,0,12,30]],4:[[8,0,12,30],[15,0,19,0]],5:[[8,0,12,30],[15,0,19,0]],6:[[8,0,12,30],[15,0,18,0]]};
const SPECIAL={'12-24':[[7,0,13,30]],'12-25':[],'01-01':[]};
const key=d=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const daySlots=d=>SPECIAL[key(d)]??H[d.getDay()];
const hm=(h,m)=>h+' h'+(m?' '+String(m).padStart(2,'0'):'');
function status(){
  const now=new Date(),t=now.getHours()*60+now.getMinutes(),s=daySlots(now);
  const el=$('#status'),tx=$('#status-t');
  for(const [a,b,c,d] of s){ if(t>=a*60+b&&t<c*60+d){el.classList.add('open');tx.textContent='Ouvert, jusqu\'à '+hm(c,d);return} }
  el.classList.remove('open');
  for(const [a,b] of s){ if(t<a*60+b){tx.textContent='Fermé, ouvre à '+hm(a,b);return} }
  for(let i=1;i<8;i++){const n=new Date(now);n.setDate(n.getDate()+i);const ns=daySlots(n);if(ns.length){
    const jr=i===1?'demain':n.toLocaleDateString('fr-FR',{weekday:'long'});tx.textContent='Fermé, ouvre '+jr+' à '+hm(ns[0][0],ns[0][1]);return}}
}
status();setInterval(status,60000);
const tr=$('#hours tr[data-d="'+new Date().getDay()+'"]');tr&&tr.classList.add('today');

/* ---------- Le comptoir ---------- */
const PANELS=[
 {img:'c-charcuterie',tag:'Charcuterie',alt:'Vitrine charcuterie : pâtés, terrines, saucisses',pins:[
   [.21,.30,'Pâtés et terrines maison'],[.74,.51,'Saucisses de Strasbourg'],[.55,.50,'Saucisses et cervelas'],[.90,.55,'Rôtis préparés']]},
 {img:'c-traiteur',tag:'Traiteur',alt:'Vitrine traiteur : galettes, croquettes, bouchées',pins:[
   [.28,.47,'Croquettes de pomme de terre'],[.40,.53,'Pommes de terre duchesse'],[.52,.66,'Galette normande'],[.66,.55,'Pizza maison'],[.71,.24,'Mousse de canard au porto'],[.875,.48,'Bouchées au saumon']]},
 {img:'c-boeuf',tag:'Bœuf & porc',alt:'Vitrine bœuf et porc Label Rouge',pins:[
   [.475,.15,'Entrecôte Label Rouge'],[.58,.18,'Faux-filet Label Rouge'],[.69,.18,'Rôti Label Rouge'],[.32,.51,'Côtes de porc'],[.47,.43,'Filet'],[.215,.57,'Escalope milanaise'],[.10,.42,'Boulettes à la provençale'],[.80,.66,'Rôti de veau']]},
 {img:'c-veau',tag:'Veau, agneau, volaille',alt:'Vitrine veau Blason Prestige, agneau et volailles fermières',pins:[
   [.24,.35,'Veau Blason Prestige'],[.375,.41,'Paupiettes'],[.285,.73,'Rognon de veau'],[.72,.51,'Blancs de poulet fermier'],[.745,.37,'Cuisses de poulet fermier'],[.55,.88,'Agneau : côtes, collier, épaule']]},
 {img:'c-salaisons',tag:'Salaisons',alt:'Vitrine des salaisons : saucissons secs, chorizo, jambons',pins:[
   [.15,.66,'Saucissons secs maison'],[.29,.62,'Chorizo'],[.50,.68,'Saucisses sèches'],[.86,.70,'Jambons'],[.60,.17,'Plaques Mouton, Veau, Bœuf qualité']]}
];
const track=$('#track'),wrap=$('#trackWrap'),info=$('#pinInfo'),fill=$('#barFill'),tabs=$$('.rayons button');
PANELS.forEach((p,i)=>{
  const d=document.createElement('div');d.className='panel';d.dataset.i=i;
  d.innerHTML='<img src="img/'+p.img+'.webp" alt="'+p.alt+'" width="1600" height="906" draggable="false"'+(i>1?' loading="lazy"':'')+'><span class="tag">'+p.tag+'</span>';
  p.pins.forEach(([x,y,l])=>{const b=document.createElement('button');b.type='button';b.className='pin'+(x<.25?' l':x>.72?' r':'');b.style.left=x*100+'%';b.style.top=y*100+'%';
    b.setAttribute('aria-label',l);b.innerHTML='<span class="lbl">'+l+'</span>';
    b.addEventListener('click',e=>{if(moved>6)return;$$('.pin.on').forEach(o=>o!==b&&o.classList.remove('on'));b.classList.toggle('on');document.querySelectorAll('#shelf button').forEach(s=>s.classList.toggle('on',b.classList.contains('on')&&s.textContent===l));
      info.innerHTML=b.classList.contains('on')?'<b>'+l+'</b> · rayon '+p.tag.toLowerCase():'Touchez un point pour lire l\'étiquette.'});
    d.appendChild(b)});
  d.addEventListener('click',e=>{if(moved>6||e.target.closest('.pin'))return;if(!d.classList.contains('act'))target=off(i)});
  track.appendChild(d);
});
let x=0,v=0,target=null,maxX=0,dragging=false,sx=0,lx=0,lt=0,moved=0;
const panels=$$('.panel');
function measure(){maxX=Math.max(0,track.scrollWidth-wrap.clientWidth+parseFloat(getComputedStyle(track).paddingLeft));x=Math.min(x,maxX)}
addEventListener('resize',measure);addEventListener('load',measure);measure();
const off=i=>Math.min(maxX,panels[i].offsetLeft-parseFloat(getComputedStyle(track).paddingLeft));
function active(){let best=0,bd=1e9;panels.forEach((p,i)=>{const d=Math.abs(off(i)-x);if(d<bd){bd=d;best=i}});return best}
let lastA=-1;const shelf=$('#shelf');
function fillShelf(a){shelf.innerHTML='';const pins=panels[a].querySelectorAll('.pin');PANELS[a].pins.forEach(([,, l],k)=>{const b=document.createElement('button');b.type='button';b.textContent=l;if(/Label Rouge|Blason/.test(l))b.className='lr';
  b.onmouseenter=()=>pins[k].classList.add('on');b.onmouseleave=()=>{if(!b.classList.contains('on'))pins[k].classList.remove('on')};
  b.onclick=()=>{const on=!b.classList.contains('on');shelf.querySelectorAll('button').forEach(x=>x.classList.remove('on'));$$('.pin.on').forEach(o=>o.classList.remove('on'));if(on){b.classList.add('on');pins[k].classList.add('on');info.innerHTML='<b>'+l+'</b> · rayon '+PANELS[a].tag.toLowerCase()}};shelf.appendChild(b)})}
function render(){
  track.style.transform='translate3d('+(-x)+'px,0,0)';
  const a=active();if(a!==lastA){lastA=a;tabs.forEach((t,i)=>t.setAttribute('aria-selected',i===a));panels.forEach((p,i)=>p.classList.toggle('act',i===a));$$('.pin.on').forEach(o=>o.classList.remove('on'));fillShelf(a)}
  const pr=maxX?x/maxX:0;fill.style.transform='translateX('+(pr*400)+'%)';
}
function loop(){
  if(!dragging){
    if(target!==null){const d=target-x;x+=d*(RM?1:.12);if(Math.abs(d)<.5){x=target;target=null}}
    else if(Math.abs(v)>.1){x+=v;v*=.94}
    if(x<0){x+=(0-x)*.2;v=0} if(x>maxX){x+=(maxX-x)*.2;v=0}
  }
  render();requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
wrap.addEventListener('pointerdown',e=>{dragging=true;moved=0;sx=lx=e.clientX;lt=performance.now();v=0;target=null;wrap.classList.add('drag')});
addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lx;moved+=Math.abs(dx);
  if(moved>6&&!wrap.hasPointerCapture?.(e.pointerId)){try{wrap.setPointerCapture(e.pointerId)}catch(_){}}
  let nx=x-dx;if(nx<0||nx>maxX)nx=x-dx*.35;x=nx;const now=performance.now();v=-dx/Math.max(1,now-lt)*16;lx=e.clientX;lt=now});
const end=()=>{if(!dragging)return;dragging=false;wrap.classList.remove('drag');
  /* aimante au rayon le plus proche dans la direction du lancer */
  const proj=x+v*14;let best=0,bd=1e9;panels.forEach((p,i)=>{const d=Math.abs(off(i)-proj);if(d<bd){bd=d;best=i}});
  if(moved>6){target=off(best);v=0}};
addEventListener('pointerup',end);addEventListener('pointercancel',end);
wrap.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();target=null;x=Math.max(0,Math.min(maxX,x+e.deltaX))}},{passive:false});
tabs.forEach((t,i)=>t.addEventListener('click',()=>{target=off(i);v=0}));
wrap.tabIndex=0;wrap.setAttribute('aria-label','Vitrine, flèches gauche et droite pour changer de rayon');
wrap.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const a=active()+(e.key==='ArrowRight'?1:-1);if(a>=0&&a<panels.length)target=off(a)}});

/* ---------- Commande des fêtes (démo) ---------- */
const PROD=[
 {id:'cote',n:'Côte de bœuf',d:'À la pièce, environ 1 kg',img:'cote-3',u:'pièce',s:1},
 {id:'roti',n:'Rôti de bœuf Label Rouge',d:'Par tranche de 500 g',img:'c-boeuf',u:'g',s:500},
 {id:'volaille',n:'Volaille fermière',d:'Entière, prête à cuire',img:'c-veau',u:'pièce',s:1},
 {id:'boudin',n:'Boudin blanc',d:'À la pièce',img:'boudin',u:'pièce',s:1},
 {id:'galette',n:'Galette normande',d:'Rayon traiteur, à la pièce',img:'c-traiteur',u:'pièce',s:1},
 {id:'saucisson',n:'Saucisson sec maison',d:'À la pièce',img:'saucisson',u:'pièce',s:1}
];
const q={};
const fmt=p=>{const n=q[p.id]||0;if(p.u==='g')return n>=1000?(n/1000).toLocaleString('fr-FR')+' kg':n+' g';return n+(n>1?' pièces':' pièce')};
const list=$('#prodList');
PROD.forEach(p=>{q[p.id]=0;const r=document.createElement('div');r.className='prod';
  r.innerHTML='<img src="img/'+p.img+'.webp" alt="" loading="lazy" width="64" height="64"><div><b>'+p.n+'</b><small>'+p.d+'</small></div><div class="qty"><button type="button" aria-label="Retirer '+p.n+'">−</button><output>0</output><button type="button" aria-label="Ajouter '+p.n+'">+</button></div>';
  const [mi,pl]=r.querySelectorAll('button'),o=r.querySelector('output');
  const up=()=>{o.textContent=q[p.id]?fmt(p):'0';recap()};
  mi.onclick=()=>{q[p.id]=Math.max(0,q[p.id]-p.s);up()};pl.onclick=()=>{q[p.id]+=p.s;up()};
  list.appendChild(r)});
const days=$('#days'),slots=$('#slots');let selDay=null,selSlot=null;
const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()+1);
let shown=0;
for(let i=0;shown<8&&i<20;i++){const d=new Date(start);d.setDate(d.getDate()+i);const s=daySlots(d);if(!s.length)continue;shown++;
  const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');
  b.textContent=d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
  b.onclick=()=>{selDay=d;selSlot=null;$$('#days button').forEach(x=>x.setAttribute('aria-checked',x===b));drawSlots();recap()};
  days.appendChild(b)}
function drawSlots(){slots.innerHTML='';daySlots(selDay).forEach(([a,b,c,d])=>{for(let m=a*60+b;m+30<=c*60+d;m+=60){
  const h=Math.floor(m/60),mm=m%60,bt=document.createElement('button');bt.type='button';bt.setAttribute('role','radio');bt.setAttribute('aria-checked','false');
  bt.textContent=hm(h,mm);bt.onclick=()=>{selSlot=bt.textContent;$$('#slots button').forEach(x=>x.setAttribute('aria-checked',x===bt));recap()};slots.appendChild(bt)}})}
function recap(){const items=PROD.filter(p=>q[p.id]).map(p=>fmt(p)+' '+p.n.toLowerCase());
  $('#recap').innerHTML=items.length?'<b>'+items.join(', ')+'</b>'+(selDay?' · retrait '+selDay.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+(selSlot?' vers '+selSlot:''):''):''}
$('#order').addEventListener('submit',e=>{e.preventDefault();const f=e.target,done=$('#done');
  if(f.site.value)return;
  const items=PROD.filter(p=>q[p.id]);
  let err=!items.length?'Ajoutez au moins un produit.':!selDay||!selSlot?'Choisissez un jour et un créneau de retrait.':!f.nom.value.trim()||f.tel.value.replace(/\D/g,'').length<10?'Indiquez votre nom et un numéro de téléphone.':'';
  done.hidden=false;done.className=err?'done err':'done';
  done.textContent=err||'Démonstration : sur le vrai site, la boucherie recevrait votre commande. Rien n\'a été envoyé.'});

/* barre mobile masquée sur la section commande */
const mbar=$('#mbar');if(mbar&&'IntersectionObserver' in window){new IntersectionObserver(es=>es.forEach(en=>mbar.classList.toggle('hide',en.isIntersecting)),{threshold:.15}).observe($('#fetes'))}
})();
