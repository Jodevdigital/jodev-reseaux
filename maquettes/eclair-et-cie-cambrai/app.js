(()=>{
/* ---------- Horaires en direct (heure de Paris) ---------- */
const H={3:[[480,750]],4:[[480,750]],5:[[480,750],[900,1080]],6:[[480,750],[900,1080]]};
const DAYS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function paris(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),m:(+g('hour'))%24*60+(+g('minute'))}}
const fmt=m=>Math.floor(m/60)+'h'+String(m%60).padStart(2,'0');
function status(){const {d,m}=paris();const today=H[d]||[];
  for(const [a,b] of today){if(m>=a&&m<b)return{open:true,short:'Ouvert',long:'Ouvert, jusqu\'à '+fmt(b)}}
  for(const [a] of today){if(m<a)return{open:false,short:'Fermé',long:'Ouvre aujourd\'hui à '+fmt(a)}}
  for(let k=1;k<8;k++){const dd=(d+k)%7;if(H[dd])return{open:false,short:'Fermé',long:'Ouvre '+(k===1?'demain':DAYS[dd])+' à '+fmt(H[dd][0][0])}}
}
function paintStatus(){const s=status();document.querySelectorAll('[data-status]').forEach(e=>{e.classList.toggle('open',s.open);e.querySelector('b').textContent=s.short});
  document.querySelectorAll('[data-status-long]').forEach(e=>e.textContent=s.long);
  const d=paris().d;document.querySelectorAll('#hours tr').forEach(tr=>tr.classList.toggle('today',tr.dataset.d.split(',').includes(String(d))))}
paintStatus();setInterval(paintStatus,60000);

/* ---------- Le guide des pains ---------- */
const P=[
 ['tradition','Pain tradition','Farine T65 – T80 bio','Mie couleur crème','Accompagne tout','Gluten','#dcb27a'],
 ['pave-cambrai','Pavé de Cambrai','Farine T65 – T80 bio','Mie couleur crème, très alvéolée','Accompagne tout','Gluten','#cfb084'],
 ['campagne','Pain de campagne','Farine T80, seigle T170 bio · noix ou figues sur commande','Pain de campagne au levain','Les salades, le fromage, les viandes','Gluten','#c3915f'],
 ['campagne-cereales','Campagne aux céréales','Farine T80 bio, céréales bio : lin brun, courge, tournesol, millet','Arômes de céréales torréfiées, mie fondante','Les viandes, le poisson, le fromage','Gluten','#c9a35e'],
 ['campagne-fruits','Campagne aux fruits','Farine T80 bio, cranberries, raisins, abricots, figues (ou cranberries-noix)','Mie fondante au goût légèrement sucré','Le foie gras, le fromage','Gluten, noix','#b45a4c'],
 ['citrouille','Pain à la citrouille','Farine T80 bio, courge, graines de courge, cumin','Pain de saison','Le fromage, les viandes, les salades','Gluten','#d7863a'],
 ['cidre','Pain au cidre','Farine T65 – T80 bio, pommes, cidre','Pain de saison','Le fromage, les salades, le gibier','Gluten','#b9ab4c'],
 ['chanvre','Pain au chanvre','Farine de chanvre bio, graines de chanvre bio','Pain au goût très prononcé','Le fromage, le gibier, ou se mange seul','Gluten','#8e8a5c'],
 ['ciabatta','Ciabatta','Farine T65 – T80 bio, huile d\'olive','Mie tendre aux arômes d\'olive','Le fromage, la salade, la charcuterie','Gluten','#a9a764'],
 ['khorasan','Pain khorasan','Farine de kamut bio','Pain rustique, meilleure digestibilité','Accompagne tout','Gluten','#d6a64c'],
 ['sarrasin','Pain au sarrasin','Farine T80 bio, farine de sarrasin','Arômes très prononcés, meilleure digestibilité, faible teneur en gluten','Accompagne tout','Gluten','#8f7465'],
 ['petit-epeautre','Petit épeautre','Engrain T150 bio','Arômes très prononcés, meilleure digestibilité, faible teneur en gluten','Accompagne tout','Gluten','#c2894f'],
 ['seigle','Pain au seigle','Seigle T170, farine T80 bio · noix ou citron sur commande','Pain au seigle','Petit déjeuner, déjeuner, dîner, fromage','Gluten','#7f5d47'],
 ['complet','Pain complet','Farine T150 bio','Pain rustique, riche en fibres','Vous accompagne au quotidien','Gluten','#9d7d58'],
 ['mie','Pain de mie','Farine T65, beurre, sucre','Pain de mie au levain','Le foie gras, le saumon fumé, le petit déjeuner, le goûter','Gluten, lactose','#eed6a8'],
 ['mie-complete','Pain de mie complet','Farine T65 – T150 bio, beurre, sucre','Pain de mie au levain','Le foie gras, le saumon fumé, le petit déjeuner, le goûter','Gluten, lactose','#e2c18e']
];
const $=id=>document.getElementById(id);
const guide=document.querySelector('.guide'),loaf=$('loaf'),img=$('loafImg'),nameEl=$('gName'),dots=$('dots'),shadow=$('shadow');
$('gTot').textContent=P.length;
P.forEach((p,i)=>{const b=document.createElement('button');b.setAttribute('role','tab');b.setAttribute('aria-label',p[1]);b.innerHTML=`<img src="img/pains/${p[0]}-s.webp" alt="">`;b.onclick=()=>go(i,i>cur?1:-1);dots.appendChild(b);
  const pre=new Image();pre.src=`img/pains/${p[0]}.webp`});
function shade(hex,f){const n=parseInt(hex.slice(1),16);return `rgb(${Math.round((n>>16)*f)},${Math.round((n>>8&255)*f)},${Math.round((n&255)*f)})`}
function deep(hex){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const L=(r*.3+g*.59+b*.11);return L>150?'#3b1f12':'#fff8ee'}
let queued=null,cur=0,x=0,v=0,rot=0,dragging=false,sx=0,lastX=0,lastT=0,animating=false;
function fill(i){const p=P[i];
  nameEl.innerHTML=p[1].split(' ').map((w,k)=>`<span class="w" style="transition-delay:${k*40}ms">${w}</span>`).join(' ');
  $('gFlour').textContent='Levain · '+p[2];$('gTaste').textContent=p[3];$('gWith').textContent=p[4];$('gAll').textContent=p[5];
  $('gIdx').textContent=String(i+1).padStart(2,'0');
  guide.style.setProperty('--bg',p[6]);guide.style.setProperty('--shade',shade(p[6],.8));guide.style.setProperty('--deep',deep(p[6]));
  [...dots.children].forEach((d,k)=>d.setAttribute('aria-selected',k===i))}
function setT(){loaf.style.transform=`translate3d(${x}px,${Math.abs(x)*-.06}px,0) rotate(${rot}deg)`;shadow.style.opacity=String(1-Math.min(1,Math.abs(x)/500));shadow.style.transform=`translateX(calc(-50% + ${x*.9}px)) scaleX(${1-Math.min(.4,Math.abs(x)/1200)})`}
function spring(target,done){animating=true;let vx=v;const k=.13,d=.7;
  (function f(){vx=(vx+(target-x)*k)*d;x+=vx;rot=x*.018;setT();
    if(Math.abs(target-x)<.6&&Math.abs(vx)<.6){x=target;rot=x*.018;setT();animating=false;if(done)done();else if(queued){const q=queued;queued=null;go(q[0],q[1])}return}
    requestAnimationFrame(f)})()}
function go(i,dir){if(i===cur)return;if(animating){queued=[i,dir];return}const W=guide.clientWidth;
  // le pain part du côté du geste, le suivant arrive de l'autre côté
  v=dir*-14;nameEl.classList.add('out');spring(-dir*W*.75,()=>{cur=i;fill(i);nameEl.classList.remove('out');img.src=`img/pains/${P[i][0]}.webp`;x=dir*W*.75;rot=x*.018;setT();v=dir*-22;spring(0)})}
const next=()=>go((cur+1)%P.length,1),prev=()=>go((cur-1+P.length)%P.length,-1);
$('next').onclick=next;$('prev').onclick=prev;
loaf.addEventListener('pointerdown',e=>{if(animating)return;dragging=true;sx=e.clientX-x;lastX=e.clientX;lastT=performance.now();v=0;loaf.setPointerCapture(e.pointerId)});
loaf.addEventListener('pointermove',e=>{if(!dragging)return;const now=performance.now();v=(e.clientX-lastX)/Math.max(1,now-lastT)*16;lastX=e.clientX;lastT=now;x=e.clientX-sx;rot=x*.018;setT()});
const up=()=>{if(!dragging)return;dragging=false;const W=guide.clientWidth;
  if(x<-W*.12||v<-9){go((cur+1)%P.length,1)}else if(x>W*.12||v>9){go((cur-1+P.length)%P.length,-1)}else spring(0)};
loaf.addEventListener('pointerup',up);loaf.addEventListener('pointercancel',up);
document.addEventListener('keydown',e=>{const r=guide.getBoundingClientRect();if(r.top<innerHeight*.5&&r.bottom>innerHeight*.5){if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')prev()}});
// léger relief au survol (souris uniquement)
guide.addEventListener('pointermove',e=>{if(dragging||animating||e.pointerType!=='mouse')return;const r=loaf.getBoundingClientRect();const dx=(e.clientX-(r.left+r.width/2))/r.width,dy=(e.clientY-(r.top+r.height/2))/r.height;
  img.style.transform=`perspective(900px) rotateY(${dx*8}deg) rotateX(${-dy*6}deg)`});
guide.addEventListener('pointerleave',()=>img.style.transform='');
img.style.transition='transform .4s cubic-bezier(.2,.7,.2,1)';
fill(0);setT();

/* ---------- Bûches ---------- */
const B=[
 ['montblanc','Mont Blanc','Crème légère aux marrons, crème cassis, crème vanille mascarpone, billes de cassis, pâte sucrée avec de la crème d\'amandes',[6],5.5,'#e3a8c6'],
 ['tentation','Tentation','Mousse noisette, mousse pistache, biscuit moelleux noisettes',[6],5.5,'#b9d47c'],
 ['roussillon','La Roussillon','Mousse abricot, passion, verveine, compotée d\'abricots, biscuit madeleine citron, sablé chocolat blanc',[4,6,8],5.5,'#f2c534'],
 ['william','William','Compotée de poires, crème vanille tonka, streusel aux noix',[6],5.5,'#dcae6c'],
 ['expresso','Expresso','Mousse chocolat blanc café, crémeux vanille, ganache café intense, pain de Gênes, sablé',[7],5.5,'#e09a62'],
 ['origine','L\'Origine','Mousse chocolat noir pure origine Vietnam, crémeux chocolat au lait, croustillant praliné feuilleté, biscuit chocolat',[4,6,8],5.5,'#d6a35a']
];
const T=[['Crème au beurre café',[5,6,8]],['Crème au beurre chocolat',[5,6,8]],['Crème au beurre Grand Marnier',[5,6,8]],['Crème au beurre caramel noix',[5,6,8]],['Ambassadeur',[5,6,8]]];
const grid=$('bgrid'),oB=$('oB'),oP=$('oP');
const ALL=[...B.map(b=>({n:b[1],parts:b[3],price:b[4],i:b})),...T.map(t=>({n:t[0],parts:t[1],price:5.3}))];
ALL.forEach((o,k)=>{const op=document.createElement('option');op.value=k;op.textContent=o.n+(o.price===5.5?' · création':' · traditionnelle');oB.appendChild(op)});
B.forEach((b,k)=>{const c=document.createElement('article');c.className='bcard';c.tabIndex=0;c.style.setProperty('--c',b[5]);
  c.innerHTML=`<img src="img/buches/${b[0]}.webp" alt="Bûche ${b[1]}" loading="lazy"><div class="t"><h3>${b[1]}</h3><p>${b[2]}</p><span class="pill">${b[3].join(', ').replace(/, (\d+)$/,' ou $1')} parts</span></div>`;
  const pick=()=>{oB.value=k;syncParts();calc();document.querySelectorAll('.bcard').forEach(x=>x.classList.toggle('sel',x===c));document.getElementById('commande').scrollIntoView({behavior:'smooth',block:'center'})};
  c.onclick=pick;c.onkeydown=e=>{if(e.key==='Enter')pick()};grid.appendChild(c)});
const eur=n=>n.toFixed(2).replace('.',',')+' €';
function syncParts(){const o=ALL[oB.value];oP.innerHTML=o.parts.map(p=>`<option value="${p}">${p} parts</option>`).join('');oP.value=o.parts.includes(6)?6:o.parts[0]}
function calc(){const o=ALL[oB.value],p=+oP.value;$('oSum').textContent=`${o.n}, ${p} parts`;const t=$('oTot');t.textContent=eur(o.price*p);t.classList.remove('bump');void t.offsetWidth;t.classList.add('bump');
  document.querySelectorAll('.bcard').forEach((x,k)=>x.classList.toggle('sel',k==oB.value))}
oB.onchange=()=>{syncParts();calc()};oP.onchange=calc;syncParts();calc();
$('commande').addEventListener('submit',e=>{e.preventDefault();$('oMsg').hidden=false});
})();
