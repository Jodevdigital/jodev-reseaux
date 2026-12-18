(()=>{
const $=s=>document.querySelector(s);

/* ---------- Menu du moment (retapé depuis leur carte) ---------- */
const carte=[
 {t:'Entrées',d:[
  {n:'Œufs mayonnaise',p:'4 €',img:'oeufs'},
  {n:'Quiche du moment',p:'5 €',e:'Poulet aux herbes, courgettes'},
  {n:'Saumon gravlax',p:'8 €',e:'Laqué sauce soja & Jack Daniel’s',img:'gravlax'}]},
 {t:'Plats',d:[
  {n:'Onglet de bœuf ~280 g',p:'22,50 €',e:'Pommes de terre, beurre à l’ail & aux herbes, sauce au choix',v:'Le Faîte Saint Mont AOP',img:'onglet'},
  {n:'Tartare de bœuf préparé maison ~180 g / ~360 g',p:'17 € · 25 €',e:'Frites, salade, mayonnaise au choix',v:'André Ducal (Bourgogne Pinot Noir, frais)',img:'tartare',cap:'Simple 17 € · Double 25 €'},
  {n:'Poulet à la Mc Chouffe & Maroilles',p:'17 €',e:'Pommes de terre, beurre à l’ail & aux herbes',v:'Grabas Graves (Bordeaux)',img:'poulet'},
  {n:'Linguines crevettes / scampis (selon arrivage)',p:'17 €',e:'Chorizo, petits légumes, sauce safranée. Courgettes, aubergines, poivrons. Option végétarienne possible',v:'Maestria (rouge ou blanc)'}]},
 {t:'Desserts',d:[
  {n:'Panna cotta aux fruits rouges',p:'6 €'},
  {n:'Moelleux au chocolat',p:'5 €'}]}
];
const lists=$('#lists'),pImg=$('#plateImg'),pCap=$('#plateCap');
carte.forEach(sec=>{
  const h=document.createElement('h3');h.textContent=sec.t;lists.appendChild(h);
  sec.d.forEach(d=>{
    const el=document.createElement('div');el.className='dish';
    if(d.img){el.dataset.img=d.img;el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','Voir la photo : '+d.n)}
    el.innerHTML=`<b>${d.n}</b><span class="p">${d.p}</span>${d.e?`<em>${d.e}</em>`:''}${d.v?`<span class="vin">${d.v}</span>`:''}`;
    el._d=d;lists.appendChild(el);
  });
});
let cur='onglet';
function show(el){
  const d=el._d;if(!d.img||d.img===cur)return;cur=d.img;
  document.querySelectorAll('.dish.on').forEach(x=>x.classList.remove('on'));el.classList.add('on');
  pImg.classList.add('fade');
  const nx=new Image();nx.src='img/'+d.img+'.webp';
  nx.decode().catch(()=>{}).then(()=>{setTimeout(()=>{pImg.src=nx.src;pImg.alt=d.n;pCap.textContent=d.cap?d.n.replace(/ ~.*/,'')+' · '+d.cap:d.n;pImg.classList.remove('fade')},180)});
}
lists.querySelectorAll('.dish[data-img]').forEach(el=>{
  el.addEventListener('mouseenter',()=>matchMedia('(hover:hover)').matches&&show(el));
  el.addEventListener('click',()=>show(el));
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(el)}});
});
lists.querySelector('[data-img=onglet]').classList.add('on');
['oeufs','gravlax','tartare','poulet'].forEach(n=>{const i=new Image();i.src='img/'+n+'.webp'});

/* ---------- Les pressions : zoom sur les vrais médaillons ---------- */
const taps=[
 {n:'Eau',x:120,y:610,deg:'Fontaine',t:'Le bec d’eau fraîche, servi au comptoir.'},
 {n:'Maes Pils',x:364,y:610,deg:'Pils belge',t:'La pils belge brassée depuis 1880, en pression.'},
 {n:'Pélican Blonde de caractère',x:598,y:610,deg:'7,5°',t:'La blonde Pélican, annoncée à 7,5° sur son médaillon.'},
 {n:'Pélican Rouge',x:826,y:610,deg:'7,5°',t:'La version rouge de Pélican, 7,5° elle aussi.'},
 {n:'Ciney Blonde',x:1054,y:610,deg:'Blonde belge',t:'La blonde de Ciney, avec sa poignée en forme de clocher.'},
 {n:'La Belle Époque',x:1274,y:616,deg:'Aux couleurs de la maison',t:'Le médaillon de la maison, au milieu des belges.'},
 {n:'Neck Oil',x:1496,y:616,deg:'IPA · 4,3 %',t:'La session IPA de Beavertown, légère et houblonnée.'}
];
const tower=$('#tower'),inner=$('#twInner'),hits=$('#hits'),veil=$('#veil'),card=$('#tapCard'),chips=$('#chips');
const R=92;
function geo(){const mob=matchMedia('(max-width:820px)').matches;return{visH:mob?900:700,off:mob?160:260,s:mob?2.5:1.8}}
function placeHits(){
  const g=geo();
  hits.querySelectorAll('button').forEach((b,i)=>{const t=taps[i];
    b.style.left=(t.x/1600*100)+'%';b.style.top=((t.y-g.off)/g.visH*100)+'%';
    b.style.width=b.style.height=(R*2/1600*100)+'%';b.style.height='auto';b.style.aspectRatio='1'});
}
taps.forEach((t,i)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',t.n);b.onclick=()=>pick(i,true);hits.appendChild(b);
  const c=document.createElement('button');c.type='button';c.textContent=t.n;c.onclick=()=>pick(i,true);chips.appendChild(c);
});
let sel=-1,user=false,timer=null;
function pick(i,byUser){
  if(byUser){user=true;clearInterval(timer)}
  if(i===sel&&byUser){reset();return}
  sel=i;const t=taps[i],g=geo();
  const W=tower.clientWidth,H=tower.clientHeight,k=W/1600,s=g.s;
  const top=-g.off*k,innerH=1202*k;
  let tx=W/2-s*t.x*k,ty=H/2-top-s*t.y*k;
  tx=Math.min(0,Math.max(W-s*W,tx));
  ty=Math.min(-top,Math.max(H-top-s*innerH,ty));
  inner.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;
  const cx=tx+s*t.x*k,cy=top+ty+s*t.y*k;
  veil.style.setProperty('--vx',cx+'px');veil.style.setProperty('--vy',cy+'px');veil.style.setProperty('--vr',(s*R*k*1.05)+'px');
  tower.classList.add('zoom');
  card.innerHTML=`<span class="deg">${t.deg}</span><h3>${t.n}</h3><p>${t.t}</p>`;
  chips.querySelectorAll('button').forEach((c,j)=>c.classList.toggle('on',j===i));
}
function reset(){sel=-1;inner.style.transform='';tower.classList.remove('zoom');chips.querySelectorAll('button').forEach(c=>c.classList.remove('on'));card.innerHTML='<span class="deg">Au comptoir</span><h3>Sept becs</h3><p>Pils, blondes et rouge belges, une IPA anglaise et la pression maison.</p>'}
reset();placeHits();
addEventListener('resize',()=>{placeHits();if(sel>=0){const i=sel;sel=-1;pick(i,false)}});
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
new IntersectionObserver(es=>{es.forEach(e=>{
  if(e.isIntersecting&&!user&&!timer&&!reduce){let i=1;setTimeout(()=>!user&&pick(i,false),700);timer=setInterval(()=>{if(user)return;i=(i+1)%taps.length;pick(i,false)},3600)}
  else if(!e.isIntersecting&&timer){clearInterval(timer);timer=null;if(!user)reset()}
})},{threshold:.45}).observe(tower);

/* ---------- Horaires (Google) + statut en direct ---------- */
const H={1:[[12,17]],2:[[12,15],[17,21]],3:[[12,15],[17,21]],4:[[12,15],[17,24]],5:[[12,15],[17,26]],6:[[17,26]],0:[]};
const names=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const fmt=h=>{h=h%24;return h===0?'minuit':h+'h'};
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}));
const tb=$('#hours');
[1,2,3,4,5,6,0].forEach(d=>{const tr=document.createElement('tr');if(d===now.getDay())tr.className='today';
  const r=H[d];tr.innerHTML=`<td>${names[d]}${d===4?' <small>(réveillon 24/12)</small>':''}</td><td>${r.length?r.map(x=>fmt(x[0])+'–'+fmt(x[1])).join(' · '):'Fermé'}</td>`;tb.appendChild(tr)});
function status(){
  const d=now.getDay(),h=now.getHours()+now.getMinutes()/60,prev=(d+6)%7;
  let open=H[d].some(([a,b])=>h>=a&&h<b)||H[prev].some(([a,b])=>b>24&&h<b-24);
  let next='';
  if(!open){for(let k=0;k<7&&!next;k++){const dd=(d+k)%7;const sl=H[dd].find(([a])=>k>0||a>h);if(sl)next=(k===0?'aujourd’hui':k===1?'demain':names[dd].toLowerCase())+' à '+fmt(sl[0])}}
  const el=$('#status');el.className='status'+(open?' on':'');el.innerHTML='<i></i>'+(open?'Ouvert en ce moment':'Fermé · ouvre '+next);
}
status();

/* ---------- Réservation (démo) ---------- */
const rD=$('#rDate'),rS=$('#rSlot'),rN=$('#rN');
for(let i=1;i<=12;i++)rN.add(new Option(i+(i>1?' personnes':' personne'),i));rN.value=2;
const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
rD.min=iso(now);rD.value=iso(now);
function slots(){
  rS.innerHTML='';const d=new Date(rD.value+'T12:00').getDay();const r=H[d];
  if(!r.length){rS.add(new Option('Fermé le dimanche',''));rS.disabled=true;return}
  rS.disabled=false;
  r.forEach(([a,b])=>{const end=Math.min(b,a===12?14:22);for(let t=a;t<end;t+=.5){const lab=Math.floor(t)+'h'+(t%1?'30':'00');rS.add(new Option((a===12?'Midi · ':'Soir · ')+lab,lab))}});
}
rD.addEventListener('change',slots);slots();
$('#reserver').addEventListener('submit',e=>{e.preventDefault();
  if($('#rHp').value)return;
  const ok=$('#rOk');
  if(!$('#rName').value.trim()||!rS.value){ok.hidden=false;ok.style.background='#fbeeee';ok.style.color='#8a2a2a';ok.textContent='Indiquez votre nom et un service ouvert.';return}
  ok.hidden=false;ok.style.background='';ok.style.color='';
  ok.textContent=`Démonstration : la demande pour ${rN.value} le ${new Date(rD.value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})} (${rS.value}) arriverait directement dans la boîte mail du restaurant.`;
});

/* barre mobile masquée quand le formulaire est visible */
const mbar=document.querySelector('.mbar');
new IntersectionObserver(es=>es.forEach(e=>mbar.classList.toggle('hide',e.isIntersecting)),{threshold:.1}).observe($('#reserver'));
})();
