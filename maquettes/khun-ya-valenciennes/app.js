(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- plats de la table ---------- */
const dishes=[
 {img:'nems',cat:'Entrée',name:'Nems au poulet',thai:'4 pièces, salade et sauce',desc:'Aussi aux crevettes (6 €) ou végétariens (5 €).',price:'5,50 €'},
 {img:'satay',cat:'Entrée',name:'Brochettes de poulet, sauce cacahuètes',thai:'Kai Satay · 4 pièces',desc:'Quatre brochettes de poulet et leur sauce aux cacahuètes.',price:'8 €'},
 {img:'tempura',cat:'Entrée',name:'Tempura de crevettes',thai:'Goong Tod · 4 pièces',desc:'Quatre crevettes en tempura et leur sauce.',price:'8 €'},
 {img:'yam-goong',cat:'Entrée',name:'Salade de crevettes à l’ananas',thai:'Yam Goong Saparod',desc:'Crevettes, ananas, tomates, oignons blancs, coriandre, menthe.',price:'11 €'},
 {img:'tom-kha',cat:'Soupe',name:'Soupe de lait coco',thai:'Tom Kha',desc:'Champignons, oignons blancs, tomates, poivrons, coriandre. Au poulet, aux crevettes ou végétarienne.',price:'9 à 11 €'},
 {img:'curry-rouge',cat:'Curry',name:'Curry rouge',thai:'Kaeng Daeng',desc:'Pousses de bambou, poivrons, basilic. Au bœuf, aux crevettes, au poulet ou au tofu.',price:'11 à 14 €'},
 {img:'curry-vert',cat:'Curry',name:'Curry vert au poulet',thai:'Kaeng Khiao Wan Kai',desc:'Pousses de bambou, poivrons, basilic.',price:'12 €'},
 {img:'poulet-cajou',cat:'Plat',name:'Poulet aigre-doux, ananas et noix de cajou',thai:'Pad Priew Wan Kai',desc:'Ananas, tomates, poivrons, oignons blancs, ail, noix de cajou, coriandre.',price:'14 €'},
 {img:'pho',cat:'Wok et nouilles',name:'Phô au bœuf',thai:'Bouillon, nouilles de riz',desc:'Boulettes de bœuf, viande mi-cuite, coriandre, cébette, salade, oignons blancs.',price:'14 €'},
 {img:'chirashi',cat:'Sushis',name:'Chirashi saumon avocat',thai:'Riz vinaigré, saumon, avocat',desc:'Aussi au thon (16,90 €) ou duo (15,90 €).',price:'14,90 €'},
 {img:'sushis',cat:'Sushis',name:'Sushis, makis et rolls',thai:'Crispy rolls, spécialités, sashimi, nigiri',desc:'Et la Box Khun Ya de 44 pièces à 39,90 €.',price:'dès 4,20 €'}
];
const stage=$('#stage'),A=$('#plateA'),B=$('#plateB'),thumbs=$('#thumbs');
let cur=-1,front=A,back=B,busy=false,auto=null,touched=false;
dishes.forEach((d,i)=>{const b=document.createElement('button');b.type='button';b.role='tab';b.className='thumb';b.setAttribute('aria-label',d.name);b.innerHTML=`<img src="img/s-${d.img}.webp" alt="" width="60" height="60">`;b.addEventListener('click',()=>{stop();show(i,i>cur?1:-1)});thumbs.appendChild(b);new Image().src=`img/p-${d.img}.webp`});
function info(d){$('#dCat').textContent=d.cat;$('#dName').textContent=d.name;$('#dThai').textContent=d.thai;$('#dDesc').textContent=d.desc;$('#dPrice').textContent=d.price}
function show(i,dir=1){
  i=(i+dishes.length)%dishes.length;if(i===cur||busy)return;busy=true;
  const d=dishes[i];const w=stage.clientWidth;
  $$('.thumb').forEach((t,k)=>{t.setAttribute('aria-selected',k===i);if(k===i)thumbs.scrollTo({left:t.offsetLeft-thumbs.offsetLeft-(thumbs.clientWidth-t.offsetWidth)/2,behavior:reduce||cur<0?'auto':'smooth'})});
  const inc=back,out=front;inc.src=`img/p-${d.img}.webp`;inc.alt=d.name;
  const go=()=>{
    const infoEl=$('.table__info');
    if(reduce||cur<0){out.style.opacity=0;inc.style.opacity=1;inc.style.transform='none';info(d);finish();return}
    const r1=dir*(14+Math.random()*10),r0=-dir*(20+Math.random()*14);
    out.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${-dir*w*0.9}px,${-w*0.04}px) rotate(${r1}deg) scale(.94)`,opacity:0}],{duration:620,easing:'cubic-bezier(.55,0,.75,.35)',fill:'forwards'});
    infoEl.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(6px)'}],{duration:220,fill:'forwards'}).onfinish=()=>{info(d);infoEl.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:380,delay:260,fill:'forwards',easing:'ease-out'})};
    inc.style.opacity=1;
    const a=inc.animate([{transform:`translate(${dir*w*0.95}px,${w*0.05}px) rotate(${r0}deg) scale(1.04)`},{transform:'translate(-4px,0) rotate(1.2deg) scale(1)',offset:.82},{transform:'translate(0,0) rotate(0deg) scale(1)'}],{duration:900,delay:120,easing:'cubic-bezier(.16,.84,.3,1)',fill:'forwards'});
    a.onfinish=()=>{finish()};
  };
  const finish=()=>{out.getAnimations().forEach(x=>x.cancel());out.style.opacity=0;inc.getAnimations().forEach(x=>{x.commitStyles?.();x.cancel()});inc.style.transform='none';front=inc;back=out;cur=i;busy=false};
  if(inc.complete&&inc.naturalWidth)go();else{inc.onload=()=>{inc.onload=null;go()};inc.onerror=()=>{busy=false}}
}
function stop(){touched=true;clearInterval(auto)}
$('#next').addEventListener('click',()=>{stop();show(cur+1,1)});
$('#prev').addEventListener('click',()=>{stop();show(cur-1,-1)});
/* glisser pour changer de plat */
let sx=null,sy=null;
stage.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});
stage.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){stop();show(cur+(dx<0?1:-1),dx<0?1:-1)}});
stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){stop();show(cur+1,1)}if(e.key==='ArrowLeft'){stop();show(cur-1,-1)}});
show(0);
const io=new IntersectionObserver(es=>es.forEach(en=>{clearInterval(auto);if(en.isIntersecting&&!touched&&!reduce)auto=setInterval(()=>show(cur+1,1),4200)}),{threshold:.4});io.observe($('#table'));

/* ---------- carte complète ---------- */
const P=(n,p,t,d)=>({n,p,t,d});
const carte=[
 {id:'entrees',label:'Entrées',groups:[{items:[
  P('Salade de papaye','9','Som Tam'),P('Tempura de crevettes 4 p.','8','Goong Tod'),P('Nems au poulet 4 p.','5,50'),P('Nems aux crevettes 4 p.','6'),P('Nems végétariens 4 p.','5'),P('Ailes de poulet frites 6 p.','8'),
  P('Brochettes de poulet à la sauce de cacahuètes 4 p.','8','Kai Satay'),P('Salade de crevettes à l’ananas','11','Yam Goong Saparod','crevettes, ananas, tomates, oignons blancs, coriandre, menthe'),P('Salade coleslaw au saumon','6',null,'chou blanc, carottes, mayonnaise sésame'),
  P('Salade de bœuf façon thaï','11','Yam Nuea','oignon rouge, citron, menthe, coriandre, riz grillé en poudre, piment'),P('Crevettes frites façon thaï','10',null,'ail, sel, poivre, coriandre')]},
  {title:'Soupes',items:[P('Soupe à la citronnelle au poulet','10','Tom Yam Kai','tomates, citronnelle, champignons, oignons blancs, coriandre'),P('Soupe à la citronnelle aux crevettes','11','Tom Yam Goong'),P('Soupe à la citronnelle végétarienne','9','Tom Yam Phak'),
  P('Soupe de lait coco au poulet','10','Tom Kha Kai','champignons, oignons blancs, tomates, poivrons, coriandre'),P('Soupe de lait coco aux crevettes','11','Tom Kha Goong'),P('Soupe de lait coco végétarienne','9','Tom Kha Phak')]}]},
 {id:'wok',label:'Wok et nouilles',groups:[{items:[P('Riz au poulet pané','13',null,'riz cantonais, poulet pané')]},
  {title:'Pad thaï',note:'pâtes de riz, œuf, pousses de soja, feuille d’ail, concentré de tamarin, cacahuètes',items:[P('Aux crevettes','14'),P('Au poulet','13'),P('Au bœuf','14'),P('Végétarien (tofu)','11')]},
  {title:'Pad see ew',note:'pâtes de riz, œuf, brocoli, ail, carottes, chou de Shanghai, sauce soja',items:[P('Aux crevettes','14'),P('Au poulet','13'),P('Au bœuf','14'),P('Végétarien (tofu)','11')]},
  {title:'Riz sauté',note:'riz, tomates, carottes, œuf, ail, cébette, coriandre',items:[P('Aux crevettes','14','Khao Pad Goong'),P('Au bœuf','13','Khao Pad Nuea'),P('Au poulet','12','Khao Pad Kai')]},
  {items:[P('Phô au bœuf','14',null,'pâtes de riz, boulettes de bœuf, viande mi-cuite, coriandre, cébette, salade, oignons blancs')]}]},
 {id:'currys',label:'Currys',groups:[
  {title:'Curry rouge',note:'pousses de bambou, poivrons, basilic',items:[P('Au bœuf','13','Kaeng Daeng Nuea'),P('Aux crevettes','14','Kaeng Daeng Goong'),P('Au poulet','12','Kaeng Daeng Kai'),P('Végétarien au tofu','11','Kaeng Daeng Phak')]},
  {title:'Curry vert',note:'pousses de bambou, poivrons, basilic',items:[P('Au poulet','12','Kaeng Khiao Wan Kai'),P('Aux crevettes','14','Kaeng Khiao Wan Goong'),P('Au bœuf','13','Kaeng Khiao Wan Nuea'),P('Végétarien au tofu','11','Kaeng Khiao Wan Phak')]},
  {title:'Curry thaï',note:'lait de coco, feuille de combava',items:[P('Au bœuf','13','Panaeng Nuea'),P('Aux crevettes','14','Panaeng Goong'),P('Au poulet','12','Panaeng Kai')]},
  {items:[P('Curry rouge de saumon au lait de coco','15')]}]},
 {id:'plats',label:'Plats',groups:[{items:[
  P('Tigre qui pleure','17','Suea Rong Hai','entrecôte marinée, concentré de tamarin, riz grillé en poudre, citron'),P('Bœuf sauté aux oignons','13','Nuea Pad Huahom'),
  P('Bœuf sauté au basilic','13','Pad Krapao Nuea','basilic, ail, piment, oignons blancs'),P('Poulet sauté au basilic','12','Pad Krapao Kai'),P('Crevettes sautées au basilic','14','Pad Krapao Goong'),
  P('Crevettes sauce aigre-douce à l’ananas et noix de cajou','15','Pad Priew Wan Goong'),P('Poulet sauce aigre-douce à l’ananas et noix de cajou','14','Pad Priew Wan Kai','ananas, tomates, poivrons, oignons blancs, ail, noix de cajou, coriandre'),
  P('Bœuf loc lac','14'),P('Canard à la sauce du chef','17')]}]},
 {id:'sushi',label:'Sushis',groups:[
  {title:'Crispy rolls 8 p.',items:[P('Crispy saumon avocat','5,90'),P('Crispy poulet tempura','5,90'),P('Crispy crevettes tempura','6,50')]},
  {title:'Sushis chauds 8 p.',items:[P('Chicken hot','9,90',null,'poulet, comté, cheddar'),P('Beef hot','10,90',null,'bœuf mariné, mozza, cheddar')]},
  {title:'Spécialités 8 p.',items:[P('Dragon','10,90',null,'crevettes tempura, concombre, sauce spicy, saumon, tobiko'),P('Dragon fire','10,90',null,'crevettes tempura, fromage, sauce spicy, saumon, épices'),P('Teriyaki rolls','9,90',null,'thon, saumon, avocat, oignons frits'),P('Épices snacké','8,90',null,'saumon, fromage, ciboulette, épices')]},
  {title:'Sashimi 6 p. / 12 p.',items:[P('Saumon','6,90 / 12,90'),P('Thon','7,90 / 14,90'),P('Mixte duo','7,50 / 13,90')]},
  {title:'Nigiri 2 p.',items:[P('Saumon','4,20'),P('Saumon fromage','4,40'),P('Thon','4,50'),P('Thon fromage','4,70'),P('Crevettes','4,50')]}]},
 {id:'bowls',label:'Chirashi et poke',groups:[
  {title:'Chirashi',items:[P('Saumon avocat','14,90'),P('Thon avocat','16,90'),P('Duo avocat','15,90')]},
  {title:'Poke bowl',note:'edamame, betterave cuite, concombre, tomates cerises, mangue, avocat',items:[P('Saumon ou poulet','14,90'),P('Thon ou crevettes','16,90')]},
  {title:'Box Khun Ya',items:[P('44 pièces de sushis, makis, californias et rolls','39,90')]}]},
 {id:'acc',label:'Accompagnements',groups:[{items:[P('Riz nature','2,90'),P('Riz gluant','3,50'),P('Riz cantonais','4,90'),P('Riz vinaigré','2,50'),P('Légumes sautés','4,90'),P('Salade coleslaw','2,90'),P('Soupe miso','2,90')]}]}
];
const tabs=$('#tabs'),sheets=$('#sheets');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
carte.forEach((c,i)=>{
  const t=document.createElement('button');t.type='button';t.role='tab';t.textContent=c.label;t.setAttribute('aria-selected',i===0);t.dataset.i=i;tabs.appendChild(t);
  const s=document.createElement('div');s.className='sheet';s.role='tabpanel';s.hidden=i!==0;
  s.innerHTML=c.groups.map(g=>`<div class="grp">${g.title?`<h3 class="caps">${esc(g.title)}</h3>`:''}${g.note?`<p class="grp__note">${esc(g.note)}</p>`:''}<ul>${g.items.map(x=>`<li><span class="it"><span class="it__n">${esc(x.n)}</span>${x.t?` <span class="it__t">${esc(x.t)}</span>`:''}${x.d?`<span class="it__d">${esc(x.d)}</span>`:''}</span><span class="it__p">${esc(x.p)} €</span></li>`).join('')}</ul></div>`).join('');
  sheets.appendChild(s);
});
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));$$('.sheet').forEach((s,k)=>s.hidden=k!=+b.dataset.i)});

/* ---------- horaires ---------- */
const H=[null,[[690,870],[1110,1350]],[[690,870],[1110,1350]],[[690,870],[1110,1350]],[[690,870],[1110,1350]],[[690,870],[1110,1350]],[[690,870],[1110,1350]]];
const names=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const fmt=m=>`${Math.floor(m/60)}h${m%60?String(m%60).padStart(2,'0'):''}`;
const now=new Date(),day=now.getDay(),min=now.getHours()*60+now.getMinutes();
$('#hours').innerHTML=[1,2,3,4,5,6,0].map(d=>`<tr${d===day?' class="today"':''}><th>${names[d]}${d===day?' <em>aujourd’hui</em>':''}</th><td>${H[d]?H[d].map(r=>fmt(r[0])+' – '+fmt(r[1])).join('<br>'):'Fermé'}</td></tr>`).join('');
(function(){let txt,open=false;const t=H[day];if(t){for(const r of t){if(min>=r[0]&&min<r[1]){open=true;txt='Ouvert, jusqu’à '+fmt(r[1])}}if(!open){const n=t.find(r=>min<r[0]);if(n)txt='Fermé, ouvre à '+fmt(n[0])}}
 if(!txt){let d=(day+1)%7;while(!H[d])d=(d+1)%7;txt='Fermé, ouvre '+(d===(day+1)%7?'demain':names[d].toLowerCase())+' à '+fmt(H[d][0][0])}
 $('#status').textContent=txt;$('#statusDot').classList.toggle('on',open)})();

/* ---------- header + barre mobile ---------- */
const top=$('#top');const onS=()=>{top.classList.toggle('solid',scrollY>40);document.body.classList.toggle('past',scrollY>innerHeight*.7)};addEventListener('scroll',onS,{passive:true});onS();

/* ---------- réservation (démo) ---------- */
const dI=$('#rDate');const td=new Date();dI.min=td.toISOString().slice(0,10);dI.value=td.toISOString().slice(0,10);
$('#resa').addEventListener('submit',e=>{e.preventDefault();const f=e.target,m=$('#resaMsg');if(f.site.value)return;
  const d=new Date(f.date.value+'T12:00');if(d.getDay()===0){m.textContent='Le restaurant est fermé le dimanche : choisissez un autre jour.';return}
  if(!f.nom.value.trim()||!f.contact.value.trim()){m.textContent='Indiquez votre nom et un moyen de vous joindre.';return}
  m.textContent=`Demande prête pour le ${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}, ${f.svc.value}, ${f.pers.value}. Démonstration : rien n’a été envoyé.`});
})();
