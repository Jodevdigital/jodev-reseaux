(()=>{
const $=id=>document.getElementById(id);
// ---- tour de tête: pointer x picks the view (dos / profil)
const head=$('head'),turn=$('turn').querySelector('span');
const setSide=s=>{head.classList.toggle('side',s);turn.textContent=s?'Vue de profil':'Vue de dos'};
$('hero').addEventListener('pointermove',e=>setSide(e.clientX<innerWidth*.45));
if(matchMedia('(hover:none)').matches)setInterval(()=>setSide(!head.classList.contains('side')),2600);

// ---- balayage: sweeping strokes reveal the after photo, driven by scroll
const cv=$('cv'),cx=cv.getContext('2d'),W=cv.width,H=cv.height,A=new Image(),B=new Image(),mask=document.createElement('canvas');
mask.width=W;mask.height=H;const mx=mask.getContext('2d');let ok=0;A.onload=B.onload=()=>{if(++ok===2)paint(0)};A.src='img/avant.webp';B.src='img/apres.webp';
// strokes: long diagonal sweeps, like a balayage brush going down the lengths
const S=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let i=0;i<26;i++){const x=W*(.05+.9*rnd()),y0=-60+rnd()*H*.25,len=H*(.55+.6*rnd()),sk=(rnd()-.5)*W*.35;S.push({x,y0,len,sk,w:60+rnd()*90,t:i/26})}
function paint(p){if(ok<2)return;mx.clearRect(0,0,W,H);mx.lineCap='round';mx.filter='blur(14px)';
  S.forEach(s=>{const q=Math.min(1,Math.max(0,(p*1.25-s.t*.85)/.4));if(q<=0)return;mx.lineWidth=s.w;mx.strokeStyle='#000';mx.beginPath();mx.moveTo(s.x,s.y0);
    const n=24;for(let k=1;k<=n*q;k++){const u=k/n;mx.lineTo(s.x+s.sk*u+Math.sin(u*6+s.x)*14,s.y0+s.len*u)}mx.stroke()});
  if(p>.92){mx.globalAlpha=(p-.92)/.08;mx.fillRect(0,0,W,H);mx.globalAlpha=1}
  mx.filter='none';cx.globalCompositeOperation='source-over';cx.drawImage(A,0,0,W,H);
  const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d');tx.drawImage(mask,0,0);tx.globalCompositeOperation='source-in';tx.drawImage(B,0,0,W,H);cx.drawImage(t,0,0)}
const bal=$('balayage'),bc=[...document.querySelectorAll('.bc')],st=[...document.querySelectorAll('.b-steps li')],ba=$('ba');let last=-1,raf=0;
function onScroll(){const r=bal.getBoundingClientRect(),h=bal.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/h));
  const i=p<.12?0:p<.85?1:2;bc.forEach((e,k)=>e.classList.toggle('on',k===i));st.forEach((e,k)=>e.classList.toggle('on',k===i));ba.textContent=['Avant','Balayage','Après'][i];
  const q=Math.min(1,Math.max(0,(p-.1)/.8));if(Math.abs(q-last)>.004&&!raf){raf=requestAnimationFrame(()=>{raf=0;last=q;paint(q)})}}
addEventListener('scroll',onScroll,{passive:true});onScroll();

// ---- diagnostic couleur (demo)
const BASE=[['Châtain foncé','#3f2c1f'],['Châtain','#6b4a30'],['Blond foncé','#9a7445'],['Blond jaune','#c9a35e']];
const GOAL=[['Blond perlé','#dcccb6'],['Blond beige','#c4a682'],['Cuivré végétal','#9a4f2a'],['Châtain glacé','#6a5546']];
let b=BASE[3],g=GOAL[0],L='Courts';
function mk(id,arr,cb){const el=$(id);arr.forEach((c,i)=>{const bt=document.createElement('button');bt.innerHTML=`<i style="background:${c[1]}"></i>${c[0]}`;bt.onclick=()=>{el.querySelectorAll('button').forEach(x=>x.classList.remove('on'));bt.classList.add('on');cb(c)};el.appendChild(bt);if((id==='base'&&i===3)||(id==='goal'&&i===0))bt.classList.add('on')})}
mk('base',BASE,c=>{b=c;upd()});mk('goal',GOAL,c=>{g=c;upd()});
document.querySelectorAll('#len button').forEach(bt=>bt.onclick=()=>{document.querySelectorAll('#len button').forEach(x=>x.classList.remove('on'));bt.classList.add('on');L=bt.dataset.l;upd()});
function upd(){const s=$('strand').querySelector('i');s.style.setProperty('--a',b[1]);s.style.setProperty('--b',g[1]);s.style.setProperty('--c',g[1]);
  s.style.setProperty('--h',{Courts:'38%','Mi-longs':'68%',Longs:'100%'}[L]);
  $('fb').textContent=b[0];$('fg').textContent=g[0];$('fl').textContent=L;
  const veg=g[0].includes('végétal');const light=GOAL.indexOf(g)<2&&BASE.indexOf(b)<2;
  $('ft').textContent=veg?'Coloration végétale':light?'Balayage en plusieurs étapes':GOAL.indexOf(g)<2?'Balayage, patine':'Coloration traditionnelle'}
upd();

// ---- horaires + statut en direct (Paris)
const HO=[['Lundi','Fermé',[]],['Mardi','9h – 18h30',[[540,1110]]],['Mercredi','9h – 18h30',[[540,1110]]],['Jeudi','9h – 18h30',[[540,1110]]],['Vendredi','9h – 18h30',[[540,1110]]],['Samedi','9h – 17h',[[540,1020]]],['Dimanche','Fermé',[]]];
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})),d=(now.getDay()+6)%7,m=now.getHours()*60+now.getMinutes();
$('hl').innerHTML=HO.map((h,i)=>`<li class="${i===d?'today':''}"><span>${h[0]}</span><span>${h[1]}</span></li>`).join('');
$('st').textContent=HO[d][2].some(([a,c])=>m>=a&&m<c)?'· ouvert':'· fermé';
})();
