(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PLANITY='https://www.planity.com/latelier-jj-60210-grandvilliers';

/* ---------- Horaires et statut ---------- */
const H={0:[],1:[],2:[[9,0,19,0]],3:[[9,0,19,0]],4:[[9,0,19,0]],5:[[9,0,19,0]],6:[[8,30,17,30]]};
const SPECIAL={'12-25':[],'01-01':[]};
const key=d=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const slots=d=>SPECIAL[key(d)]??H[d.getDay()];
const hm=(h,m)=>h+' h'+(m?' '+String(m).padStart(2,'0'):'');
function status(){
  const now=new Date(),t=now.getHours()*60+now.getMinutes(),s=slots(now),el=$('#status'),tx=$('#status-t');
  for(const [a,b,c,d] of s){if(t>=a*60+b&&t<c*60+d){el.classList.add('open');tx.textContent='Ouvert, jusqu\'à '+hm(c,d);return}}
  el.classList.remove('open');
  for(const [a,b] of s){if(t<a*60+b){tx.textContent='Fermé, ouvre à '+hm(a,b);return}}
  for(let i=1;i<9;i++){const n=new Date(now);n.setDate(n.getDate()+i);const ns=slots(n);if(ns.length){
    tx.textContent='Fermé, ouvre '+(i===1?'demain':n.toLocaleDateString('fr-FR',{weekday:'long'}))+' à '+hm(ns[0][0],ns[0][1]);return}}
}
status();setInterval(status,60000);
const tr=$('#hours tr[data-d="'+new Date().getDay()+'"]');tr&&tr.classList.add('today');

/* ---------- Effet lumière ---------- */
const LUM=[
 ['j18','Balayage lumineux, carré','dès 85 €','Carré au balayage lumineux, reflets blonds et miel'],
 ['j35','Cuivré lumineux','dès 68 €','Coloration cuivrée sur coupe mi-longue dégradée'],
 ['j20','Balayage blond, ondulé','dès 85 €','Balayage blond sur cheveux mi-longs ondulés'],
 ['j16','Boucles et reflets dorés','dès 68 €','Boucles blondes aux reflets dorés'],
 ['j10','Blond froid, carré court','dès 85 €','Carré court plongeant, blond froid'],
 ['j06','Ondulations souples','40 €','Cheveux longs châtains, brushing ondulé']
];
const grid=$('#lumGrid');
LUM.forEach(([k,t,p,alt],i)=>{
  const f=document.createElement('figure');f.className='lp';
  f.innerHTML='<div class="ph"><img class="base" src="img/p-'+k+'.webp" alt="'+alt+'" width="900" height="1125"'+(i>2?' loading="lazy"':'')+'>'
   +'<img class="lit" src="img/p-'+k+'.webp" alt="" aria-hidden="true" width="900" height="1125"'+(i>2?' loading="lazy"':'')+'>'
   +'<img class="hl" src="img/h-'+k+'.webp" alt="" aria-hidden="true" width="900" height="1125" loading="lazy"></div>'
   +'<figcaption><span>'+t+'</span><span>'+p+'</span></figcaption>';
  grid.appendChild(f);
});
const phs=$$('.lp .ph');
let lx=0,ly=0,tx=0,ty=0,user=0,inView=false,raf=0,t0=performance.now();
const isTouch=matchMedia('(hover:none)').matches;
$('#lumHint').textContent=isTouch?'Glissez le doigt sur les photos':'Déplacez la souris sur les photos';
const narrow=matchMedia('(max-width:760px)');
function area(){let r=grid.getBoundingClientRect();if(narrow.matches){let bd=1e9;for(const p of phs){const q=p.getBoundingClientRect(),d=Math.abs(q.left+q.width/2-innerWidth/2);if(d<bd){bd=d;r=q}}}const l=Math.max(r.left,0),rr=Math.min(r.right,innerWidth);return{l,r:rr,t:Math.max(r.top,60),b:Math.min(r.bottom,innerHeight)}}
function drift(now){const a=area(),s=(now-t0)/1000;const w=a.r-a.l,h=a.b-a.t;
  return[a.l+w*(.5+.38*Math.sin(s*.42)),a.t+h*(.45+.3*Math.sin(s*.31+1.3))]}
function frame(now){
  raf=0;if(!inView)return;
  if(now-user>2200){const [dx,dy]=drift(now);tx=dx;ty=dy}
  lx+=(tx-lx)*(RM?1:.12);ly+=(ty-ly)*(RM?1:.12);
  for(const p of phs){const r=p.getBoundingClientRect();
    p.style.setProperty('--x',(lx-r.left)+'px');p.style.setProperty('--y',(ly-r.top)+'px');p.style.setProperty('--r',(r.width*.58)+'px')}
  if(!RM||now-user<2200)raf=requestAnimationFrame(frame);
}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
function point(x,y){tx=x;ty=y;user=performance.now();kick()}
const sec=$('#lumiere');
sec.addEventListener('pointermove',e=>point(e.clientX,e.clientY),{passive:true});
sec.addEventListener('touchmove',e=>{const t=e.touches[0];t&&point(t.clientX,t.clientY)},{passive:true});
sec.addEventListener('pointerdown',e=>point(e.clientX,e.clientY),{passive:true});
new IntersectionObserver(es=>{inView=es[0].isIntersecting;if(inView){if(!lx){const [a,b]=drift(performance.now());lx=tx=a;ly=ty=b}kick()}}).observe(grid);
addEventListener('scroll',()=>{if(inView)kick()},{passive:true});
grid.addEventListener('scroll',kick,{passive:true});
if(RM){/* lampe fixe au centre de chaque photo */phs.forEach(p=>{p.style.setProperty('--x','50%');p.style.setProperty('--y','40%');p.style.setProperty('--r','90%')})}

/* ---------- Avant / après ---------- */
const AA=[['apres1','avant1'],['apres2','avant2']],ph=$('#aaPhoto');
const hold=on=>ph.classList.toggle('on',on);
ph.addEventListener('pointerdown',e=>{hold(true)});
['pointerup','pointerleave','pointercancel'].forEach(ev=>ph.addEventListener(ev,()=>hold(false)));
ph.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();hold(true)}});
ph.addEventListener('keyup',()=>hold(false));
ph.addEventListener('contextmenu',e=>e.preventDefault());
$$('.aa-switch button').forEach(b=>b.addEventListener('click',()=>{
  $$('.aa-switch button').forEach(x=>x.setAttribute('aria-selected',x===b));
  const [a,v]=AA[+b.dataset.v];ph.querySelector('.after').src='img/'+a+'.webp';ph.querySelector('.before').src='img/'+v+'.webp'}));

/* ---------- Prestations (tarifs Planity) ---------- */
const C=[
 {t:'Femme',g:[
  ['Rituel femme',[['Shampooing, soin, modelage, coupe, brushing · mi-long et long','1 h','49 €'],['Shampooing, soin, modelage, coupe, brushing · court','1 h','44 €'],['Shampooing, coupe, brushing · mi-long et long','45 min','44 €'],['Shampooing, coupe, brushing · court','45 min','39 €'],['Shampooing et brushing wavy','45 min','40 €','Ondulations souples, volume et mouvement.']]],
  ['Fille',[['De 13 à 15 ans','45 min','32 €'],["Jusqu'à 12 ans",'30 min','28 €']]],
  ['Rituel boucle',[['Permanente','1 h 30','85 €',null,1]]]]},
 {t:'Homme & enfant',g:[
  ['Rituel homme',[['Shampooing, modelage et coupe','30 min','23 €'],['Rituel barbe','30 min','25 €','Taille, serviette chaude, modelage, crème et huile à barbe.'],['Barbe','20 min','20 €'],["Garçon jusqu'à 12 ans",'30 min','18 €'],['Coupe bébé, moins de 3 ans','20 min','10 €']]]]},
 {t:'Couleur & balayage',g:[
  ['Rituel coloration',[['Coloration, shampooing, coupe, brushing · longs','1 h 45','99 €',null,1],['Coloration, shampooing, coupe, brushing · mi-longs','1 h 15','84 €',null,1],['Coloration, shampooing, coupe, brushing · courts','1 h 45','74 €',null,1],['Coloration, shampooing, brushing · longs','1 h 30','73 €',null,1],['Coloration, shampooing, brushing · mi-longs','1 h 30','68 €',null,1]]],
  ['Rituel balayage',[['Balayage J&J, shampooing, brushing · courts','2 h 30','85 €',null,1],['Patine','15 min','20 €','Sur rendez-vous par téléphone.',1]]],
  ['Balayage signature J&J',[['Shampooing, coupe, brushing · longs','4 h','154 €','Supplément sur devis.',1],['Shampooing, coupe, brushing · mi-longs','3 h 30','154 €',null,1],['Shampooing, coupe, brushing · courts','3 h 30','144 €',null,1],['Shampooing, brushing · longs ou mi-longs','3 h 30','138 €',null,1]]]]},
 {t:'Soins Sothys',g:[
  ['Soins visage',[['Soin de saison, fève tonka et cacao','1 h','70 €'],['Soin Organics, bio et végan','1 h','65 €'],['Traitement intensif hydratant','1 h 15','85 €'],['Traitement intensif défense éclat','1 h 15','85 €']]],
  ['Soins signature corps',[['Hanakasumi','1 h 05','80 €','Gommage au gant, massage des pieds, fleur de cerisier et lotus.'],['Sensations orientales','1 h 25','90 €','Gommage au gant et massage oriental aux senteurs épicées.']]],
  ['Massages sur mesure',[['1 à 3 zones au choix','30 min','45 €','Pression douce, modérée ou appuyée, senteur Sothys au choix.'],['2 à 4 zones au choix','45 min','55 €'],['Corps complet','1 h','70 €'],['Modelage bien-être','1 h','70 €'],['Gommage corps','30 min','40 €'],['Gommage et massage','1 h 10','85 €']]]]},
 {t:'Épilations & beauté',g:[
  ['Forfaits',[['Demi-jambes et aisselles','30 min','29 €'],['Jambes entières et aisselles','40 min','38 €'],['Aisselles et maillot classique','30 min','29 €'],['Aisselles et maillot intégral','45 min','38 €'],['Demi-jambes, aisselles, maillot classique','55 min','45 €']]],
  ['Visage',[['Sourcils, lèvre ou menton','15 min','9,50 €']]],
  ['Corps',[['Maillot intégral','35 min','30 €'],['Maillot semi-intégral','30 min','25 €'],['Maillot échancré','25 min','23 €'],['Maillot classique','20 min','20 €'],['Aisselles','15 min','12 €'],['Jambes entières','30 min','30 €'],['Demi-jambes ou cuisses','20 min','20 €']]],
  ['Homme',[['Dos et torse','1 h','45 €'],['Dos ou torse','25 min','25 €'],['Sourcils','15 min','9,50 €']]],
  ['Sourire et teint',[['Blanchiment dentaire','1 h','60 €',null,1],['Blanchiment dentaire et strass','1 h 15','70 €',null,1],['Strass dentaire','15 min','15 €',null,1],['Tan bronze visage, buste et corps','1 h','60 €'],['Tan bronze corps','40 min','40 €'],['Tan bronze visage et buste','30 min','25 €']]]]}
];
const tabs=$('#tabs'),lst=$('#lst');
function show(i){
  $$('#tabs button').forEach((b,k)=>b.setAttribute('aria-selected',k===i));
  lst.innerHTML=C[i].g.map(([h,rows])=>'<div class="grp"><h3>'+h+'</h3>'+rows.map(([n,d,p,x,from])=>
    '<div class="row"><span class="n">'+n+'</span><span class="d">'+d+'</span><span class="p">'+(from?'<small>dès </small>':'')+p+'</span>'+(x?'<span class="x">'+x+'</span>':'')+'</div>').join('')+'</div>').join('');
}
C.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.role='tab';b.textContent=c.t;b.onclick=()=>show(i);tabs.appendChild(b)});
show(0);

/* ---------- Head spa ---------- */
const HS=[['Head spa découverte','1 h','75 €','Nettoyage du cuir chevelu, massage crânien, eau.'],['Head spa','1 h 15','90 €','Avec massage de la nuque, des trapèzes et du buste.'],['Head spa J&J','2 h','154 €','Le massage continue aux bras et aux mains.'],['Head spa signature','2 h 30','184 €','Avec modelage du corps, face avant ou dos, et des jambes.'],['Head spa enfant','30 min','30 €','À partir de 7 ou 8 ans, avec un parent.']];
$('#hsList').innerHTML=HS.map(([n,d,p,x])=>'<li><b>'+n+' <span style="font-weight:400;opacity:.6">· '+d+'</span></b><span class="p">'+p+'</span><small>'+x+'</small></li>').join('');

/* ---------- Chèque cadeau (démo, rien n'est envoyé) ---------- */
const form=$('#cadForm'),tk=$('#ticket');
const clean=s=>s.replace(/[<>]/g,'').trim();
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(form.site.value)return;
  let ok=true;
  ['pour','de','tel'].forEach(n=>{const el=form[n];const v=clean(el.value);const good=n==='tel'?/^(?:\+33|0)[1-9](?:[ .-]?\d{2}){4}$/.test(v):v.length>1;el.classList.toggle('bad',!good);if(!good)ok=false});
  if(!ok){form.querySelector('.bad').focus();return}
  const m=form.querySelector('input[name=m]:checked').value,num='CC-'+String(Date.now()).slice(-5);
  tk.hidden=false;tk.textContent='';
  tk.insertAdjacentHTML('beforeend','<b>Demande '+num+'</b><br>');
  tk.append('Chèque cadeau « '+m+' » pour '+clean(form.pour.value)+', de la part de '+clean(form.de.value)+'.');
  tk.insertAdjacentHTML('beforeend','<br>Le salon vous rappelle quand il est prêt. Démonstration : rien n\'a été envoyé.');
});
})();
