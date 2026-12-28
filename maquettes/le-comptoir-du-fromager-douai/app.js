(()=>{
const $=s=>document.querySelector(s);
/* La tournée, reprise de leurs publications (0 = dimanche) */
const T={1:['Béthune','Marché',[510,780]],3:['Courrières','Marché',[510,720]],4:['Arras','Marché',[510,780]],5:['Douvrin','Marché du vendredi matin',[510,720]],6:['Athies','Marché du terroir',[465,720]],0:['Wailly','Marché',[510,750]]};
const P={'Béthune':[50.530,2.640],'Douvrin':[50.507,2.830],'Courrières':[50.458,2.948],'Arras':[50.291,2.778],'Athies':[50.306,2.840],'Wailly':[50.252,2.723],'Monchy-le-Preux':[50.269,2.892]};
const ORDER=[1,3,4,5,6,0];
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],JS=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
const hm=m=>Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'');

/* projection simple (lat/long → carte) */
const lat0=50.39,lon0=2.80,k=Math.cos(lat0*Math.PI/180),S=2050;
const xy=n=>{const[a,b]=P[n];return[500+(b-lon0)*k*S,390-(a-lat0)*S]};
const svg=$('#map'),NS='http://www.w3.org/2000/svg';
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const x in a)e.setAttribute(x,a[x]);(p||svg).appendChild(e);return e};
const g0=el('g',{class:'grid'});for(let i=0;i<=10;i++){el('line',{x1:i*100,y1:0,x2:i*100,y2:760},g0);if(i<=8)el('line',{x1:0,y1:i*95,x2:1000,y2:i*95},g0)}
const pts=ORDER.map(d=>xy(T[d][0]));
const pathD='M'+pts.map(p=>p.join(' ')).join(' L')+' Z';
const route=el('path',{d:pathD,class:'route'});
const done=el('path',{d:pathD,class:'done'});
const total=route.getTotalLength();
/* longueur cumulée jusqu'à chaque étape */
const cum=[0];for(let i=1;i<pts.length;i++){cum[i]=cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])}
done.style.strokeDasharray=total+' '+total;
const towns={};
Object.keys(P).forEach(n=>{const[x,y]=xy(n),extra=!Object.values(T).some(t=>t[0]===n);const g=el('g',{class:'town'+(extra?' extra':'')});
 el('circle',{cx:x,cy:y,r:extra?8:11},g);
 const left=n==='Wailly'||n==='Arras';const tx=left?x-20:x+20,an=left?'end':'start';
 el('text',{x:tx,y:y+2,'text-anchor':an},g).textContent=n;
 const days=ORDER.filter(d=>T[d][0]===n).map(d=>JS[d]).join(' · ')||'Livraison';
 el('text',{x:tx,y:y+(innerWidth<900?36:26),'text-anchor':an,class:'d'},g).textContent=days;
 towns[n]=g});
/* échelle 5 km */
const km=S/111*5;const sc=el('g',{class:'scale'});el('line',{x1:215,y1:695,x2:215+km,y2:695},sc);el('text',{x:215,y:680},sc).textContent='5 km';
const truck=el('g',{});const pulse=el('circle',{r:16,class:'pulse'},truck);el('circle',{r:9,fill:'#f2c46b'},truck);

/* jours */
const now=new Date(),today=now.getDay(),mins=now.getHours()*60+now.getMinutes();
const days=$('#days'),fm=$('#fmarket');
[1,2,3,4,5,6,0].forEach(d=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.d=d;
 b.innerHTML=`<span>${J[d]}${d===today?' <span class="td">Auj.</span>':''}</span><small>${T[d]?T[d][0]:'Pas de marché'}</small>`;
 if(!T[d])b.classList.add('off');b.onclick=()=>show(d,true);days.appendChild(b)});
ORDER.forEach(d=>{const o=document.createElement('option');o.value=d;o.textContent=J[d]+' · '+T[d][0];fm.appendChild(o)});

let curLen=0,anim=0;
function moveTo(target,smooth){
 cancelAnimationFrame(anim);
 let from=curLen,to=target;if(to<from)to+=total; /* le camion avance toujours dans le sens de la tournée */
 const dur=smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(1400,300+(to-from)*1.4):0,t0=performance.now();
 const step=t=>{const p=dur?Math.min(1,(t-t0)/dur):1,e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,L=(from+(to-from)*e)%total;
  const pt=route.getPointAtLength(L);truck.setAttribute('transform',`translate(${pt.x} ${pt.y})`);done.style.strokeDashoffset=total-L;
  if(p<1)anim=requestAnimationFrame(step);else curLen=to%total};
 anim=requestAnimationFrame(step)}

function show(d,smooth){
 [...days.children].forEach(b=>b.setAttribute('aria-selected',+b.dataset.d===d));
 const off=(d-today+7)%7,when=off===0?"Aujourd'hui":off===1?'Demain':J[d]+(off>0?` · dans ${off} jours`:'');
 $('#when').textContent=when;const sp=$('#spot');
 Object.values(towns).forEach(g=>g.classList.remove('on'));
 if(!T[d]){sp.classList.add('none');$('#town').textContent='Pas de marché';$('#what').textContent='Aucun marché annoncé ce jour-là.';$('#hrs').textContent='—';$('#spotBtn').textContent='Réserver pour un autre marché';return}
 sp.classList.remove('none');
 const[t,w,[a,b]]=T[d];$('#town').textContent=t;$('#what').textContent=w;
 $('#hrs').textContent=hm(a)+' – '+hm(b);
 if(off===0){$('#hrs').insertAdjacentHTML('beforeend','<small>'+(mins<a?'Bientôt':mins<b?'En ce moment':'Terminé pour aujourd\'hui')+'</small>')}
 $('#spotBtn').textContent=`Réserver un plateau pour ${t}`;$('#spotBtn').dataset.d=d;
 towns[t].classList.add('on');
 moveTo(cum[ORDER.indexOf(d)],smooth)}
/* jour affiché au départ : aujourd'hui, ou le prochain marché */
let first=today;for(let i=0;i<7;i++){const d=(today+i)%7;if(T[d]&&!(i===0&&mins>T[d][2][1])){first=d;break}}
show(first,false);
const tt=$('#todayTag span');if(T[today]){const[t,,[a,b]]=T[today];tt.textContent=`Aujourd'hui : marché de ${t}, ${hm(a)} – ${hm(b)}`}else{const[t]=T[first];tt.textContent=`Prochain marché : ${J[first].toLowerCase()} à ${t}`}
days.addEventListener('keydown',e=>{const L=[1,2,3,4,5,6,0],cur=L.findIndex(x=>days.querySelector(`[data-d="${x}"]`).getAttribute('aria-selected')==='true');
 if(/Arrow(Down|Right)/.test(e.key)){e.preventDefault();const n=L[(cur+1)%7];show(n,true);days.querySelector(`[data-d="${n}"]`).focus()}
 if(/Arrow(Up|Left)/.test(e.key)){e.preventDefault();const n=L[(cur+6)%7];show(n,true);days.querySelector(`[data-d="${n}"]`).focus()}});
$('#spotBtn').addEventListener('click',e=>{const d=e.currentTarget.dataset.d;if(d!=null)fm.value=d});
$('#form').addEventListener('submit',e=>{e.preventDefault();$('#ok').hidden=false});
})();
