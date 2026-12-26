(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* ---- heure de Paris + statut ---- */
const H=JSON.parse($('#hours').textContent);
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function paris(){const p=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return new Date(+g('year'),+g('month')-1,+g('day'),+g('hour'),+g('minute'))}
const mins=t=>{const[a,b]=t.split(':');return a*60+ +b};
const fh=t=>{const[a,b]=t.split(':');return (+a)+' h'+(b!=='00'?' '+b:'')};
const slots=d=>H[d.getDay()]||[];
function status(){const now=paris(),m=now.getHours()*60+now.getMinutes();
  for(const [o,c] of slots(now))if(m>=mins(o)&&m<mins(c))return{on:1,t:'Ouvert, jusqu\'à '+fh(c)};
  for(let i=0;i<8;i++){const d=new Date(now);d.setDate(d.getDate()+i);for(const [o] of slots(d))if(i>0||mins(o)>m)return{on:0,t:'Fermé, réouverture '+(i==0?'aujourd\'hui':i==1?'demain':JOURS[d.getDay()])+' à '+fh(o)}}
  return{on:0,t:'Fermé'}}
function paint(){const s=status(),el=$('#status');el.className='st '+(s.on?'on':'off');el.querySelector('span').textContent=s.t;const d=paris().getDay();$$('#week tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d))}
paint();setInterval(paint,60000);

/* ---- les jours où l'on peut préparer la commande ---- */
const DAYS=[];(function(){const now=paris();for(let i=0;i<10&&DAYS.length<5;i++){const d=new Date(now);d.setDate(d.getDate()+i);if(!slots(d).length)continue;
  if(i===0&&now.getHours()*60+now.getMinutes()>mins(slots(d).at(-1)[1])-90)continue;
  DAYS.push(i===0?'aujourd\'hui':i===1?'demain':JOURS[d.getDay()]+' '+d.getDate())}})();

/* ---- l'idée centrale : chaque occasion a ses mots, ses destinataires, ses compositions ---- */
const OCC={
 amour:{label:'dire je t\'aime',who:['à la personne que j\'aime','à ma femme','à mon mari','à ma maman'],how:['livrées à domicile','livrées sur son lieu de travail','livrées à l\'hôpital','à retirer en boutique'],
  title:'Ce que nous composons pour dire je t\'aime',hint:'Roses, gerberas, petites compositions : on vous conseille selon la personne et votre budget.',
  hero:['k040','k050','k184'],cap:'Composition rose et rouge, faite rue de Villars',
  photos:['k040','k050','k060','k061','k062','k184','k074','k001','k037']},
 merci:{label:'dire merci',who:['à une amie','à ma maîtresse ou mon maître d\'école','à une collègue','à mes parents'],how:['livrées à domicile','à retirer en boutique','livrées sur son lieu de travail'],
  title:'Des bouquets pour dire merci',hint:'Bouquets ronds, champêtres ou colorés, montés à la main le jour même.',
  hero:['k039','k045','k038'],cap:'Bouquet de chrysanthèmes et gerberas',
  photos:['k039','k045','k038','k046','k047','k049','k037','k009','k001']},
 deuil:{label:'rendre hommage',who:['à un proche disparu','à un ami disparu','au nom d\'une famille','au nom de collègues'],how:['livrées au funérarium','livrées à l\'église','livrées au cimetière','à retirer en boutique'],
  title:'Nos compositions de deuil',hint:'Dessus de cercueil, gerbes, coussins et croix. Nous prenons le temps avec vous, et nous livrons à l\'heure de la cérémonie.',
  hero:['k021','k029','k042'],cap:'Dessus de cercueil, roses rouges et blanches',
  photos:['k021','k017','k023','k024','k026','k029','k030','k031','k028','k042']},
 maison:{label:'fleurir la maison',who:['pour chez moi','pour mon jardin','pour ma terrasse','pour offrir à quelqu\'un'],how:['à retirer en boutique','livrées à domicile'],
  title:'Plantes, jardinières et compositions en pot',hint:'Plantes fleuries, orchidées, jardinières. Au printemps, nos plantes de saison sortent sur l\'étal.',
  hero:['k006','k004','k136'],cap:'Jardinière de pétunias',
  photos:['k006','k004','k003','k136','k137','k140','k141','k142','k144','k091']},
 souvenir:{label:'offrir un souvenir qui dure',who:['à quelqu\'un que j\'aime','à ma maman','pour une naissance','pour moi'],how:['à retirer en boutique','livrées à domicile'],
  title:'Roses éternelles et fleurs séchées',hint:'Sous cloche ou en composition, elles se gardent des mois sans eau.',
  hero:['k072','k075','k080'],cap:'Rose éternelle blanche sous cloche',
  photos:['k072','k074','k075','k077','k078','k080','k081','k076','k082','k183']}
};
const ORDER=['amour','merci','deuil','maison','souvenir'];
const st={occ:'amour',who:0,how:0,day:0,pick:null};

const slotEl=k=>$(`.slot[data-k="${k}"]`);
function opts(k){const o=OCC[st.occ];return k==='occ'?ORDER.map(x=>OCC[x].label):k==='who'?o.who:k==='how'?o.how:DAYS}
function val(k){return k==='occ'?OCC[st.occ].label:opts(k)[st[k]]}
function renderSlots(){['occ','who','how','day'].forEach(k=>{const s=slotEl(k);s.querySelector('b').textContent=val(k);
  const m=s.querySelector('.menu');m.innerHTML='';opts(k).forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.role='option';b.textContent=t;
    const sel=k==='occ'?ORDER[i]===st.occ:i===st[k];b.setAttribute('aria-selected',sel);
    b.onclick=e=>{e.stopPropagation();if(k==='occ'){if(ORDER[i]!==st.occ){st.occ=ORDER[i];st.who=0;st.how=0;st.pick=null;renderAll(true)}}else{st[k]=i;renderSlots();recap()}close()};m.appendChild(b)})})}
function close(){$$('.slot.open').forEach(s=>s.classList.remove('open'))}
$$('.slot>button').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const s=b.parentElement,was=s.classList.contains('open');close();if(!was)s.classList.add('open')}));
document.addEventListener('click',close);document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});

const bq=$('#bouquet');
function renderBouquet(anim){const o=OCC[st.occ];const imgs=bq.querySelectorAll('img');
  const put=()=>{imgs.forEach((im,i)=>{im.src=`img/${o.hero[i]}${i?'-s':''}.webp`;im.alt=i?'':o.cap});$('#cap').textContent=o.cap};
  if(!anim){put();return}
  bq.classList.add('swap');setTimeout(()=>{let n=0;const done=()=>{if(++n===3)requestAnimationFrame(()=>bq.classList.remove('swap'))};imgs.forEach(im=>{im.onload=done;im.onerror=done});put()},420)}

const grid=$('#grid');
function renderGrid(){const o=OCC[st.occ];$('#pickTitle').textContent=o.title;grid.innerHTML='';
  o.photos.forEach(p=>{const b=document.createElement('button');b.type='button';b.dataset.p=p;b.setAttribute('aria-label','Choisir cette composition');
    b.innerHTML=`<img src="img/${p}-s.webp" alt="" loading="lazy"><span class="tick">✓</span>`;
    b.onclick=()=>{st.pick=p;$$('.grid button').forEach(x=>x.classList.toggle('on',x===b));$('#chosenImg').src=`img/${p}.webp`;$('#chosenTxt').textContent='La composition choisie, adaptée à votre budget';recap();
      $('#carte').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})};grid.appendChild(b)})}

function recap(){$('#recap').innerHTML=`Des fleurs pour <em>${val('occ')}</em>, ${val('who')}, ${val('how')} <em>${val('day')}</em>.`;
  $('#hint').textContent=OCC[st.occ].hint;
  if(!st.pick){$('#chosenImg').src=`img/${OCC[st.occ].hero[0]}.webp`;$('#chosenTxt').textContent='Choisissez une composition plus haut, ou laissez-nous composer'}}
function renderAll(anim){document.body.dataset.occ=st.occ;renderSlots();renderBouquet(anim);renderGrid();recap()}
renderAll(false);

/* ---- carte message ---- */
const msg=$('#msg'),tk=$('#ticket');
msg.addEventListener('input',()=>{tk.textContent=msg.value.trim()||'Votre message apparaîtra ici.'});

/* ---- envoi (démonstration) ---- */
const form=$('#order'),res=$('#res');
form.addEventListener('submit',e=>{e.preventDefault();res.className='res';
  if(form.website.value)return;
  if(!$('#nom').value.trim()){res.className='res err';res.textContent='Indiquez votre nom.';return}
  const t=$('#tel');if(!t.value||!t.checkValidity()){res.className='res err';res.textContent='Indiquez un numéro de téléphone valide, nous vous rappelons pour confirmer.';return}
  res.className='res ok';res.textContent=`Démonstration : fleurs pour ${val('occ')}, ${val('who')}, ${val('how')} ${val('day')}, budget ${$('#budget').value}. Rien n'a été envoyé.`});
})();
