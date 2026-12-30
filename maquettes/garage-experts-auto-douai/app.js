(()=>{
const $=(s,r=document)=>r.querySelector(s),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const barre=$('.barre');

/* 1. Les pignons tournent : 18 images calculées depuis la vraie photo, une dent par tour de boucle */
const N=18,cv=$('#film'),cx=cv.getContext('2d'),ims=[];
let pos=0,v=0,cible=.35,vu=true,der=-1;
for(let i=0;i<N;i++){const im=new Image();im.src=`img/film/g_${String(i).padStart(2,'0')}.webp`;im.decode().then(()=>{ims[i]=im;if(i===0)peindre(0)}).catch(()=>{})}
function taille(){const d=Math.min(devicePixelRatio||1,2);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;der=-1;if(ims[0])peindre(0)}
function peindre(i){const im=ims[i];if(!im||i===der)return;der=i;const W=cv.width,H=cv.height,mob=W<H;
  const e=Math.max(W/1600,H/900),w=1600*e,h=900*e;
  let x=(W-w)*(mob?.44:.5),y=mob?0:(H-h)*.3;cx.drawImage(im,x,y,w,h)}
addEventListener('resize',taille);taille();
new IntersectionObserver(e=>vu=e[0].isIntersecting).observe(cv);
let t0=performance.now();
(function boucle(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;
  if(vu){v+=(cible-v)*Math.min(1,dt*2.6);pos=((pos+v*dt*N)%N+N)%N;const i=Math.floor(pos)%N;if(ims.filter(Boolean).length===N)peindre(i)}
  requestAnimationFrame(boucle)})(t0);

/* 2. La grille : le pommeau ne passe que dans les rails */
function grille(el,surChoix){
  const r=el.dataset.r==='1',W=r?250:196,H=190,X=r?[36,96,156,214]:[38,98,158],yh=46,yb=H-46,ym=H/2,c0=r?1:0;
  const pts=[];if(r)pts.push({n:'R',x:X[0],y:yh});
  for(let i=0;i<3;i++){pts.push({n:String(i*2+1),x:X[i+c0],y:yh},{n:String(i*2+2),x:X[i+c0],y:yb})}
  const d=`M${X[0]} ${ym}H${X[X.length-1]}`+X.map((x,i)=>r&&i===0?`M${x} ${ym}V${yh}`:`M${x} ${yh}V${yb}`).join('');
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="#3b3e45" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#050506" stroke-width="10" stroke-linecap="round"/></svg>`;
  const bt=pts.map(p=>{const b=document.createElement('button');b.type='button';b.textContent=p.n;b.setAttribute('aria-label',p.n==='R'?'Marche arrière':'Vitesse '+p.n);
    b.style.left=p.x/W*100+'%';b.style.top=(p.y<ym?p.y-27:p.y+27)/H*100+'%';b.onclick=()=>{if(!bouge)choisir(p)};el.append(b);return b});
  const pom=document.createElement('span');pom.className='pom';el.append(pom);
  let x=X[c0],y=yh,tire=false,bouge=false,anim=0;
  const poser=(a,b,n)=>{x=a;y=b;const k=el.clientWidth/W;pom.style.transform=`translate(${a*k}px,${b*k}px)`;if(n!==undefined)pom.textContent=n};
  const marquer=n=>{pom.textContent=n;bt.forEach((b,i)=>b.classList.toggle('on',pts[i].n===n))};
  function aller(p){cancelAnimationFrame(anim);const ch=[];if(Math.abs(p.x-x)>2){ch.push([x,ym],[p.x,ym])}ch.push([p.x,p.y]);
    let s=[x,y],i=0,t1=performance.now();(function pas(t){const u=Math.min(1,(t-t1)/(calme?1:130)),e=1-(1-u)**3,a=ch[i];poser(s[0]+(a[0]-s[0])*e,s[1]+(a[1]-s[1])*e);
      if(u===1){s=a;i++;t1=t}if(i<ch.length)anim=requestAnimationFrame(pas)})(t1)}
  function choisir(p,sans){marquer(p.n);aller(p);if(!sans)surChoix(p.n)}
  el.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;tire=true;bouge=false;el.setPointerCapture(e.pointerId);cancelAnimationFrame(anim)});
  el.addEventListener('pointermove',e=>{if(!tire)return;bouge=true;const b=el.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*W,py=(e.clientY-b.top)/b.height*H;
    const col=X.reduce((a,c)=>Math.abs(c-px)<Math.abs(a-px)?c:a);
    if(Math.abs(y-ym)<10&&Math.abs(py-ym)<26)poser(Math.max(X[0],Math.min(X[X.length-1],px)),ym,'N');
    else{const cx=Math.abs(y-ym)<10?col:x,max=r&&cx===X[0]?ym:yb;poser(cx,Math.max(yh,Math.min(max,py)))}});
  const fin=()=>{if(!tire)return;tire=false;if(bouge){let p=null;if(Math.abs(y-ym)>16)p=pts.find(q=>q.x===x&&(q.y<ym)===(y<ym));if(p)choisir(p);else{poser(x,ym,'N');marquer('N');surChoix('N')}}setTimeout(()=>bouge=false,0)};
  el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);
  addEventListener('resize',()=>poser(x,y));poser(x,y);marquer('1');
  return{poser,marquer,X,yh,yb,ym,get tire(){return tire}}
}
const vit={N:0,R:-.5,1:.35,2:.6,3:.95,4:1.35,5:1.8,6:2.3},etat=$('#etat');
grille($('#g1'),n=>{cible=vit[n];etat.textContent=n==='N'?'Point mort, les pignons s\'arrêtent.':n==='R'?'Marche arrière, tout repart dans l\'autre sens.':(n==='1'?'1re':n+'e')+' engagée.'});

/* 3. Le voyage : la caméra suit la grille en H */
const sec=$('.voyage'),monde=$('#monde');
const P=[[1,.5,'N'],[0,.5,'N'],[0,0,'1'],[0,1,'2'],[0,.5,'N'],[1,.5,'N'],[1,0,'3'],[1,1,'4'],[1,.5,'N'],[2,.5,'N'],[2,0,'5'],[2,1,'6']];
const seg=[];let T=0;const arret={};
P.forEach((p,i)=>{const pause=p[2]!=='N'?1:i===0?.35:0;if(pause){seg.push({a:p,b:p,d:pause,t:T,n:p[2]});arret[p[2]]=T+pause/2;T+=pause}
  if(i<P.length-1){const q=P[i+1],d=(Math.abs(p[0]-q[0])*.6+Math.abs(p[1]-q[1])*.7);seg.push({a:p,b:q,d,t:T});T+=d}});
const g2=grille($('#g2'),n=>{if(n==='N')n='1';const h=sec.offsetHeight-innerHeight;scrollTo({top:sec.offsetTop+h*arret[n]/T,behavior:calme?'auto':'smooth'})});
let dernier='';
function voyage(){
  barre.classList.toggle('fond',scrollY>innerHeight*.8);
  const h=sec.offsetHeight-innerHeight,p=Math.max(0,Math.min(.9999,(scrollY-sec.offsetTop)/h))*T;
  let s=seg[0];for(const k of seg)if(p>=k.t)s=k;
  let u=s.d?(p-s.t)/s.d:0;u=u*u*(3-2*u);
  const x=s.a[0]+(s.b[0]-s.a[0])*u,y=s.a[1]+(s.b[1]-s.a[1])*u;
  monde.style.transform=`translate3d(${-x*33.3333}%,${-y*56.5217}%,0)`;
  if(!g2.tire){g2.poser(g2.X[0]+(g2.X[2]-g2.X[0])*x/2,g2.yh+(g2.yb-g2.yh)*y);
    const n=y<.12?String(Math.round(x)*2+1):y>.88?String(Math.round(x)*2+2):'N';if(n!==dernier){dernier=n;g2.marquer(n)}}
}
let dem=false;const dmd=()=>{if(!dem){dem=true;requestAnimationFrame(()=>{dem=false;voyage()})}};
addEventListener('scroll',dmd,{passive:true});addEventListener('resize',dmd);voyage();

/* 4. Compteur kilométrique à rouleaux */
const km=$('#km');[1,2,4,5,0,0].forEach((c,i)=>{const r=document.createElement('div');r.className='roue';r.tabIndex=0;r.setAttribute('role','spinbutton');r.setAttribute('aria-valuemin',0);r.setAttribute('aria-valuemax',9);r.setAttribute('aria-label','Chiffre '+(i+1));
  const s=[0,1,2].map(()=>{const e=document.createElement('span');r.append(e);return e});let p=c,y0=null,p0,raf;
  const dess=()=>{const b=Math.floor(p),f=p-b;s.forEach((e,k)=>{const n=b+k-0;e.textContent=((n%10)+10)%10;e.style.transform=`translateY(${(k-f)*58}px)`});r.setAttribute('aria-valuenow',((Math.round(p)%10)+10)%10)};
  const cale=c=>{cancelAnimationFrame(raf);(function a(){p+=(c-p)*.25;if(Math.abs(c-p)<.01)p=c;dess();if(p!==c)raf=requestAnimationFrame(a)})()};
  r.onpointerdown=e=>{y0=e.clientY;p0=p;r.setPointerCapture(e.pointerId);cancelAnimationFrame(raf)};
  r.onpointermove=e=>{if(y0!==null){p=p0-(e.clientY-y0)/40;dess()}};
  r.onpointerup=e=>{if(y0===null)return;const cl=Math.abs(e.clientY-y0)<4;y0=null;cale(cl?Math.round(p)+1:Math.round(p))};r.onpointercancel=()=>{y0=null;cale(Math.round(p))};
  r.onkeydown=e=>{const d=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;if(d){e.preventDefault();cale(Math.round(p)+d)}else if(/^\d$/.test(e.key)){cale(+e.key);r.nextElementSibling?.focus()}};
  dess();km.append(r)});
$('#f').onsubmit=e=>{e.preventDefault();$('#ok').textContent='Merci, votre demande est prête. Sur le vrai site, elle arriverait au garage (ici, rien n\'est envoyé).'};

/* 5. Ouvert ou fermé, à l'heure de Douai */
const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',weekday:'short',hour:'numeric',hourCycle:'h23'}).formatToParts(new Date()),j=f.find(x=>x.type==='weekday').value,h=+f.find(x=>x.type==='hour').value;
const o=!['Sat','Sun'].includes(j);$('#ouv').textContent=o&&h>=9&&h<18?'Ouvert jusqu\'à 18 h':o&&h<9?'Ouvre à 9 h':(j==='Fri'&&h>=18)||!o&&!(j==='Sun')?'Fermé, réouverture lundi':'Fermé, ouvre demain à 9 h';
})();
