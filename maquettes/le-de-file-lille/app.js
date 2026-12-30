(()=>{
// ---- film: their chapka reel, frame by frame on scroll
const N=100,cv=document.getElementById('film'),cx=cv.getContext('2d'),fr=[];let cur=-1,want=0;
for(let i=1;i<=N;i++){const im=new Image();im.decoding='async';im.src='img/film/f_'+String(i).padStart(3,'0')+'.webp';im.onload=()=>{if(i-1===want)draw(want)};fr.push(im)}
function draw(i){let k=i;while(k>=0&&!(fr[k].complete&&fr[k].naturalWidth))k--;if(k<0||k===cur)return;cur=k;cx.drawImage(fr[k],0,0,cv.width,cv.height)}
const vie=document.getElementById('vie'),vc=[...document.querySelectorAll('.vc')],tag=document.getElementById('tagtxt'),rul=document.getElementById('rul'),cm=document.getElementById('cm');
function onScroll(){
  const r=vie.getBoundingClientRect(),h=vie.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/h));
  want=Math.min(N-1,Math.floor(p*N));draw(want);
  const s=Math.min(3,Math.floor(p*4));vc.forEach((e,i)=>e.classList.toggle('on',i===s));
  tag.textContent=want<40?'Avant':'Après';
  rul.style.left=cm.style.left=(p*100)+'%';cm.textContent=Math.round(p*100)+' cm';
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

// ---- coulisses: steps cycle, click to pick
const li=[...document.querySelectorAll('#cl li')],im=[...document.querySelectorAll('.cl-img img')];let st=0,tm;
function show(i){st=i;li.forEach((e,k)=>e.classList.toggle('on',k===i));im.forEach((e,k)=>e.classList.toggle('on',k===i));clearTimeout(tm);tm=setTimeout(()=>show((st+1)%li.length),4500)}
li.forEach((e,i)=>e.addEventListener('click',()=>show(i)));
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)show(st);else clearTimeout(tm)})).observe(document.getElementById('coulisses'));

// ---- jour J cards tilt
document.querySelectorAll('.card').forEach(c=>{const base=getComputedStyle(c).transform;
  c.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;c.style.transform=`rotateY(${x*14}deg) rotateX(${-y*14}deg) translateY(-6px)`});
  c.addEventListener('pointerleave',()=>c.style.transform='')});

// ---- mur de fils: spools sampled from their real photo
const SP=[['Vert sapin',15,6.2,'#349166'],['Vert canard',27.5,15,'#1c4742'],['Chocolat',40,26.6,'#3a2a10'],['Bleu ciel',55,34.4,'#acb7bd'],['Marine',70,42.2,'#24223f'],['Orange brûlé',21.2,40.6,'#9b3a07'],['Ocre',28.8,45.3,'#8a5410'],['Noir',35,46.9,'#151514'],['Brun',47.5,53.1,'#3a2414'],['Taupe',70,62.5,'#5b5242'],['Grège',82.5,71.9,'#98907a'],['Rose poudré',55,79.7,'#cc8d77'],['Prune',67.5,85,'#3a1a4a'],['Jaune',82.5,88.1,'#c99a12'],['Carmin',91.2,90,'#8a0c12'],['Sable',17.5,73.4,'#b7ac8d']];
const wall=document.getElementById('wall'),sw=document.getElementById('sw'),swn=document.getElementById('swn');let fil=null;
SP.forEach(([n,x,y,c])=>{const b=document.createElement('button');b.className='spool';b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label','Fil '+n);b.innerHTML='<span>'+n+'</span>';
  b.addEventListener('click',()=>{wall.querySelectorAll('.spool').forEach(s=>s.classList.remove('on'));b.classList.add('on');fil=[n,c];sw.style.background=c;swn.textContent=n;upd()});wall.appendChild(b)});

// ---- ticket de dépôt (demo, nothing is sent)
const $=id=>document.getElementById(id),tk=$('tk');let no=1+Math.floor(Math.random()*400)+600;
function upd(){$('tv').textContent=$('vt').value;const r=[...document.querySelectorAll('fieldset input:checked')].map(i=>i.value);$('tr').textContent=r.length?r.join(', '):'à préciser';
  $('tn').textContent=$('nm').value.trim()||'…';$('tf').textContent=fil?fil[0]:'à choisir ensemble';$('tsw').style.background=fil?fil[1]:'transparent'}
['vt','nm'].forEach(i=>$(i).addEventListener('input',upd));document.querySelectorAll('fieldset input').forEach(i=>i.addEventListener('change',upd));
$('go').addEventListener('click',()=>{no++;const s=String(no).padStart(4,'0');$('tno').textContent=$('tno2').textContent=s;upd();
  tk.classList.remove('torn','print');void tk.offsetWidth;tk.classList.add('print');setTimeout(()=>tk.classList.add('torn'),1300);setTimeout(()=>tk.classList.remove('torn'),3600)});
upd();

// ---- horaires + statut en direct (heure de Paris)
const H=[['Lundi','10h – 12h30 · 13h30 – 18h',[[600,750],[810,1080]]],['Mardi','10h – 12h30 · 13h30 – 18h',[[600,750],[810,1080]]],['Mercredi','10h – 12h30 · 13h30 – 17h',[[600,750],[810,1020]]],['Jeudi','10h – 12h30 · 13h30 – 18h',[[600,750],[810,1080]]],['Vendredi','10h – 12h30 · 13h30 – 18h',[[600,750],[810,1080]]],['Samedi','11h – 17h',[[660,1020]]],['Dimanche','Fermé',[]]];
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})),d=(now.getDay()+6)%7,m=now.getHours()*60+now.getMinutes();
$('hl').innerHTML=H.map((h,i)=>`<li class="${i===d?'today':''}"><span>${h[0]}</span><span>${h[1]}</span></li>`).join('');
const open=H[d][2].some(([a,b])=>m>=a&&m<b);$('st').textContent=open?'· ouvert':'· fermé';
})();
