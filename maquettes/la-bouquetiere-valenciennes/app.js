(()=>{
const $=s=>document.querySelector(s);
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}));

/* ---------- De saison : calendrier glissant ---------- */
const MOIS=['janv.','févr.','mars','avril','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const MOISL=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const F=[
 {n:'Tulipes',img:'f-tulipes',m:[12,1,2,3,4],s:'décembre à avril'},
 {n:'Anémones',img:'f-anemones',m:[11,12,1,2,3,4],s:'novembre à avril'},
 {n:'Jacinthes',img:'f-jacinthe',m:[12,1,2,3],s:'décembre à mars'},
 {n:'Renoncules',img:'f-renoncules',m:[1,2,3,4,5],s:'janvier à mai'},
 {n:'Roses',img:'f-roses',m:[1,2,3,4,5,6,7,8,9,10,11,12],s:'toute l’année'},
 {n:'Gerberas',img:'f-gerberas',m:[1,2,3,4,5,6,7,8,9,10,11,12],s:'toute l’année'},
 {n:'Hortensias',img:'f-hortensias',m:[6,7,8,9],s:'juin à septembre'},
 {n:'Dahlias',img:'f-dahlias',m:[7,8,9,10],s:'juillet à octobre'},
 {n:'Fleurs séchées',img:'f-sechees',m:[1,2,3,4,5,6,7,8,9,10,11,12],s:'toute l’année'},
];
const months=$('#months'),fl=$('#fleurs'),count=$('#count');
const cur=document.createElement('span');cur.className='cursor';
MOIS.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.textContent=m;b.setAttribute('role','tab');b.onclick=()=>setMonth(i+1);months.appendChild(b)});
months.appendChild(cur);
const tiles=F.map(f=>{const el=document.createElement('figure');el.className='fl';el.innerHTML=`<img src="img/${f.img}.webp" alt="${f.n} en boutique" loading="lazy"><figcaption><b>${f.n}</b><span>De ${f.s}</span></figcaption>`;el.querySelector('span').textContent=f.s==='toute l’année'?'Toute l’année':'De '+f.s;fl.appendChild(el);return el});
let M=now.getMonth()+1;
function setMonth(m){
  M=m;const bs=months.querySelectorAll('button');bs.forEach((b,i)=>{b.classList.toggle('on',i===m-1);b.setAttribute('aria-selected',i===m-1)});
  const b=bs[m-1];cur.style.left=b.offsetLeft+'px';cur.style.width=b.offsetWidth+'px';
  let n=0;const mob=matchMedia('(max-width:860px)').matches;
  F.forEach((f,i)=>{const on=f.m.includes(m);if(on)n++;tiles[i].classList.toggle('on',on);tiles[i].classList.toggle('off',!on);tiles[i].style.order=mob?(on?0:1):''});
  count.textContent=`${n} fleurs de saison en ${MOISL[m-1]}`+(m===now.getMonth()+1?' (ce mois-ci)':'');
  const wrap=months.parentElement;if(wrap.scrollWidth>wrap.clientWidth){wrap.scrollTo({left:b.offsetLeft-wrap.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})}
}
/* glisser sur la frise pour changer de mois */
let drag=false;
function monthAt(x){const r=months.getBoundingClientRect();return Math.min(12,Math.max(1,Math.floor((x-r.left)/r.width*12)+1))}
months.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;drag=true;months.setPointerCapture(e.pointerId);setMonth(monthAt(e.clientX))});
months.addEventListener('pointermove',e=>{if(drag){const m=monthAt(e.clientX);if(m!==M)setMonth(m)}});
months.addEventListener('pointerup',()=>drag=false);
months.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){setMonth(M%12+1);months.querySelectorAll('button')[M-1].focus()}if(e.key==='ArrowLeft'){setMonth((M+10)%12+1);months.querySelectorAll('button')[M-1].focus()}});
setMonth(M);addEventListener('resize',()=>setMonth(M));
document.fonts&&document.fonts.ready.then(()=>setMonth(M));

/* ---------- Créations ---------- */
const C=[
 ['c062','b','Bouquet rond, roses et œillets'],['c018','c','Composition de table, blanc et or'],['c068','b','Bouquet rond'],['c024','c','Couronne de Noël'],
 ['c072','b','Bouquet rond, rose et vert'],['c055','p','Étagères de plantes'],['c073','b','Bouquet rond, gerbera et roses'],['c034','c','Bulbes en coupe de jute'],
 ['c069','b','Bouquet coloré'],['c017','c','Composition blanche'],['c076','b','Bouquet rouge et pastel'],['c052','c','Composition de bulbes, hiver'],
 ['c074','b','Bouquet rond, roses et hortensia'],['c064','c','Composition de deuil'],['c056','b','Bouquet blanc et rose'],['c020','p','Coin déco en boutique'],
 ['c077','b','Bouquet rose'],['c048','c','Composition blanche et verte'],['c059','b','Bouquet de saison'],['c063','b','Bouquet rose'],['c032','p','Seaux de fleurs coupées']
];
const ms=$('#masonry');
C.forEach(([k,f,a])=>{const el=document.createElement('figure');el.dataset.f=f;el.innerHTML=`<img src="img/${k}.webp" alt="${a}" loading="lazy">`;ms.appendChild(el)});
const more=document.createElement('button');more.type='button';more.className='more';more.textContent='Voir toutes les créations';ms.after(more);
let full=false,filt='all';
function applyF(){let n=0;ms.querySelectorAll('figure').forEach(fg=>{const vis=filt==='all'||fg.dataset.f===filt;fg.classList.toggle('hide',!vis);if(vis)n++;fg.classList.toggle('cut',vis&&!full&&n>8)});more.classList.toggle('show',!full&&n>8)}
more.onclick=()=>{full=true;applyF()};
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  document.querySelectorAll('#filters button').forEach(x=>x.classList.toggle('on',x===b));filt=b.dataset.f;applyF()});
applyF();

/* ---------- Horaires (Google) ---------- */
const H={0:[[9,13]],1:[],2:[[9,19]],3:[[9,19]],4:[[9,19]],5:[[9,19]],6:[[9,19]]};
const N=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const tb=$('#hours');
[1,2,3,4,5,6,0].forEach(d=>{const tr=document.createElement('tr');if(d===now.getDay())tr.className='today';
  tr.innerHTML=`<td>${N[d]}</td><td>${H[d].length?H[d].map(([a,b])=>a+'h–'+b+'h').join(' · '):'Fermé'}</td>`;tb.appendChild(tr)});
(function(){const d=now.getDay(),h=now.getHours()+now.getMinutes()/60;const open=H[d].some(([a,b])=>h>=a&&h<b);let nx='';
  if(!open){for(let k=0;k<8&&!nx;k++){const dd=(d+k)%7;const s=H[dd].find(([a])=>k>0||a>h);if(s)nx=(k===0?'aujourd’hui':k===1?'demain':N[dd].toLowerCase())+' à '+s[0]+'h'}}
  const el=$('#status');el.className='status'+(open?' on':'');el.innerHTML='<i></i>'+(open?'Ouvert jusqu’à '+H[d].find(([a,b])=>h>=a&&h<b)[1]+'h':'Fermé · ouvre '+nx)})();

/* ---------- Commande (démo) ---------- */
const OCC=['Anniversaire','Pour faire plaisir','Mariage','Naissance','Deuil'];
const COL=[['Tendre','#f2b8c6'],['Vif','#e2445c'],['Blanc et vert','#e9efe6'],['Champêtre','#e7b85a'],['Séché','#d9c3a5']];
let occ=OCC[0],col=COL[0][0],mode='retrait';
const occEl=$('#occ'),colEl=$('#col');
OCC.forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o;if(o===occ)b.className='on';b.onclick=()=>{occ=o;occEl.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};occEl.appendChild(b)});
COL.forEach(([c,h])=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<i style="background:${h};border:1px solid rgba(0,0,0,.12)"></i>${c}`;if(c===col)b.className='on';b.onclick=()=>{col=c;colEl.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};colEl.appendChild(b)});
$('#mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;$('#mode').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('#adrWrap').hidden=mode!=='livraison'});
const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const fd=$('#fDate');fd.min=iso(now);const t=new Date(now);t.setDate(t.getDate()+1);fd.value=iso(t);
$('#form').addEventListener('submit',e=>{e.preventDefault();if($('#fHp').value)return;
  const ok=$('#ok');ok.hidden=false;ok.className='ok';
  const d=new Date(fd.value+'T12:00');
  if(!fd.value||isNaN(d)){ok.className='ok err';ok.textContent='Choisissez une date.';return}
  if(d.getDay()===1){ok.className='ok err';ok.textContent='La boutique est fermée le lundi : choisissez un autre jour.';return}
  if(!$('#fName').value.trim()){ok.className='ok err';ok.textContent='Indiquez votre nom.';return}
  if(mode==='livraison'&&!$('#fAdr').value.trim()){ok.className='ok err';ok.textContent='Indiquez l’adresse de livraison.';return}
  ok.textContent=`Démonstration : bouquet « ${occ} », couleurs ${col.toLowerCase()}, environ ${$('#fBud').value} €, ${mode==='livraison'?'livré':'à retirer'} le ${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}. La demande arriverait directement à la boutique.`;
});
const mbar=$('.mbar');new IntersectionObserver(es=>es.forEach(e=>mbar.classList.toggle('hide',e.isIntersecting)),{threshold:.1}).observe($('#form'));
})();
