(()=>{const $=i=>document.getElementById(i),S=$('visite'),V=$('vue'),A=$('bout'),B=$('cave');
/* on avance dans la boutique : l'ouverture du fond (vraie photo decoupee) grandit, la cave derriere grandit moins vite */
const T={x0:612,y0:598,x1:1045,y1:1076,cx:829,cy:786},E0=.44;let W,H,sale=1,avant=-1;const mes=()=>{W=V.clientWidth;H=V.clientHeight;sale=1};addEventListener('resize',()=>{if(W!==V.clientWidth||H!==V.clientHeight)mes()});mes();
const mix=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const vue=()=>{requestAnimationFrame(vue);const r=S.getBoundingClientRect();if(r.bottom<-50)return;const p=cl(-r.top/(r.height-H)/.86,0,1);if(p===avant&&!sale)return;avant=p;sale=0;const port=W<H,pan=port?V.lastElementChild.offsetHeight:0,HH=H-pan*.0;
const s=Math.max(W/2000,HH/1500),fx=port?W/2:mix(W/2,W/2,0),fy=port?(H-pan)*.56:H*.5;const Z=Math.max(W/((T.x1-T.x0)*s),H/((T.y1-T.y0)*s))*1.12,t=ez(p)*.35+p*.65,z=Math.exp(Math.log(Z)*t);
/* position de depart de la boutique, photo cadree sans deborder */
const hx=cl(port?W/2-470*s:(W-2000*s)/2,W-2000*s,0),hy=cl(port?fy-(T.cy+40)*s:(H-1500*s)*.5,H-1500*s,0),c0x=hx+T.cx*s,c0y=hy+T.cy*s,k=1-Math.pow(1-t,1.6),cx=mix(c0x,fx,k),cy=mix(c0y,fy,k),sa=s*z;
A.style.transform=`translate(${cx-T.cx*sa}px,${cy-T.cy*sa}px) scale(${sa})`;A.style.opacity=cl(1-(z-Z*.74)/(Z*.2),0,1);A.style.visibility=z>=Z*.94?'hidden':'visible';
const s1=Math.max(W/2000,H/1500)*1.0,sb=Math.exp(mix(Math.log(E0*s),Math.log(s1),t)),bw=2000*sb,bh=1500*sb,gx=port?.56:.5,gy=.42;let bx=cx-mix(.5,gx,t)*bw,by=cy-gy*bh;
/* la cave couvre toujours l'ouverture visible */
const ox0=Math.max(0,cx-(T.cx-T.x0)*sa),ox1=Math.min(W,cx+(T.x1-T.cx)*sa),oy0=Math.max(0,cy-(T.cy-T.y0)*sa),oy1=Math.min(H,cy+(T.y1-T.cy)*sa);bx=Math.min(ox0,Math.max(ox1-bw,bx));by=Math.min(oy0,Math.max(oy1-bh,by));
B.style.transform=`translate(${bx}px,${by}px) scale(${sb})`;V.classList.toggle('la',t>.62);$('t1').setAttribute('aria-hidden',t>.62);$('t2').setAttribute('aria-hidden',t<=.62)};requestAnimationFrame(vue);
/* plateau */
const F=['Mimolette extra vieille','Maroilles fermier','Reblochon fermier','Sablé de Wissant','Fort d’Ambleteuse','Écume de Wimereux','Sainte Godeleine'],on=new Set([0,1,3,5]);let n=6,g=80;
const fr=$('fr');F.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span></span><b></b>';b.firstChild.textContent=x;b.onclick=()=>{on.has(i)?on.delete(i):on.add(i);calc()};fr.append(b)});
const kg=v=>v>=1000?(v/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' kg':v+' g';const calc=()=>{const c=on.size,t=n*g,q=c?Math.max(50,Math.round(t/c/10)*10):0;[...fr.children].forEach((b,i)=>{const o=on.has(i);b.setAttribute('aria-pressed',o);b.lastChild.textContent=o?kg(q):'ajouter'});$('nb').textContent=n;$('tot').textContent=c?`${c} fromage${c>1?'s':''} pour ${n} : environ ${kg(q*c)}, à ajuster à la coupe.`:'Choisissez au moins un fromage.'};
document.querySelectorAll('.nb button').forEach(b=>b.onclick=()=>{n=cl(n+ +b.dataset.d,1,40);calc()});
const choix=(id,f)=>{const L=[...$(id).children];L.forEach((b,i)=>b.onclick=()=>{L.forEach(o=>o.setAttribute('aria-pressed',o==b));f&&f(i)});return()=>L.find(o=>o.getAttribute('aria-pressed')=='true').textContent};choix('mo',i=>{g=i?220:80;calc()});const vin=choix('vin');calc();
const j=$('jour'),ret=$('ret'),iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),ferme=d=>d.getDay()==1||(!d.getMonth()&&d.getDate()==1);let d=new Date;d.setDate(d.getDate()+1);j.min=iso(d);while(ferme(d))d.setDate(d.getDate()+1);j.value=iso(d);
const pb=()=>!j.value?'Choisissez un jour.':ferme(new Date(j.value+'T12:00'))?'La boutique est fermée ce jour-là, choisissez du mardi au dimanche.':'';j.onchange=()=>{ret.textContent=pb();j.classList.toggle('err',!!pb())};
$('f').onsubmit=e=>{e.preventDefault();const a=$('nom'),m=$('mail');a.classList.toggle('err',!a.value.trim());m.classList.toggle('err',!/^\S+@\S+\.\S+$/.test(m.value));if(!on.size)return ret.textContent='Choisissez au moins un fromage.';if(pb())return ret.textContent=pb();if(document.querySelector('#f .err'))return ret.textContent='Il manque votre nom ou un email valide.';
ret.textContent=`Merci ${a.value.trim()} : ${on.size} fromage${on.size>1?'s':''} pour ${n}, ${vin().toLowerCase().replace('je vous laisse choisir','le vin à notre goût')}, à retirer ${new Date(j.value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}. (Démonstration : rien n’est envoyé.)`}})();
