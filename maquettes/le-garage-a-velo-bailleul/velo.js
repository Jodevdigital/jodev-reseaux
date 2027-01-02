const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],B=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),S=x=>x*x*(3-2*x),L=(a,b,t)=>a+(b-a)*t,calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bike=$('#bike'),st=$('#st'),sc=$('#sc');let W,H,mob;
// chaque roue : ellipse relevee sur la photo, redressee en cercle pour tourner juste
const roues=[{e:$('#rr'),m:[.64244,.0156,.0156,.62698,368.83,834.36]},{e:$('#rv'),m:[.686361,.000966,.000966,.649133,1019.363,858.212]}];
for(const r of roues){const[a,b,c,d,x,y]=r.m;r.e.style.transform=`matrix(${a},${b},${c},${d},${x-340*(a+c)},${y-340*(b+d)})`;[r.n,r.f]=r.e.children;r.a=0;r.w=0}
// points de panne, en pixels de la photo
const P=[{x:337,y:900,n:'Les vitesses',c:[330,1]},{x:962,y:655,n:'Les freins',c:[1020,1]},{x:975,y:765,n:'La fourche',c:[1020,1]},{x:1190,y:994,n:'Les pneus',c:[1030,1]}];
const arts=$$('.fa article'),hs=P.map((p,i)=>{const b=document.createElement('button');b.type='button';b.ariaLabel=p.n;b.onclick=()=>aller(i+1);$('#hs').append(b);return b});
const pos=()=>{const r=bike.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-H)))*4.5},aller=k=>scrollTo({top:bike.offsetTop+(bike.offsetHeight-H)*(k+.1)/4.5,behavior:calme?'instant':'smooth'});
function vue(s){// 0 : vue d'ensemble ; 1 a 4 : une panne
 const e=mob?Math.max(H/1080,.7):Math.max(W/1440,H/1080),y=H-1080*e+(mob?0:Math.min(0,6)),cible=k=>k===0?(mob?1012:720):mob?P[k-1].c[0]:720;const k=Math.min(4,Math.floor(s)),t=S(B(.55,.95,s-k)),cx=L(cible(k),cible(Math.min(4,k+1)),t);
 return{s:e,x:Math.min(0,Math.max(W-1440*e,W/2-cx*e)),y:Math.min(0,y)}}
const fil=$('#fil path'),rond=$('#fil circle');
function scene(){const s=pos(),c=vue(s);sc.style.transform=`translate(${c.x}px,${c.y}px) scale(${c.s})`;
 const o=1-B(.25,.6,s);$('#ti').style.opacity=o;$('#ti').style.visibility=o?'':'hidden';hs.forEach((b,i)=>{b.style.transform=`translate(${c.x+P[i].x*c.s}px,${c.y+P[i].y*c.s}px)`;b.style.opacity=o;b.style.visibility=o?'':'hidden'});
 let vu=0;arts.forEach((a,i)=>{const d=s-(i+1),v=i===3?B(-.32,-.06,d):B(-.32,-.06,d)*(1-B(.5,.72,d));a.style.visibility=v>0?'visible':'hidden';a.style.opacity=v;if(!v)return;const g=i?-1:1;a.style.transform=mob?`translateY(${-(1-v)*40}px)`:`translateX(${g*(1-v)*60}px)`;
  const r={x:a.offsetLeft,y:a.offsetTop,w:a.offsetWidth,h:a.offsetHeight};if(!mob)r.y-=r.h/2;const px=c.x+P[i].x*c.s,py=c.y+P[i].y*c.s,bx=mob?(px<W*.5?r.x+18:r.x+r.w-18):g>0?r.x:r.x+r.w,by=mob?r.y+r.h:Math.min(r.y+r.h-40,Math.max(r.y+40,py-70));vu=1;
  const dx=px-bx,dy=py-by,l=Math.hypot(dx,dy)||1,ex=px-dx/l*32,ey=py-dy/l*32;// un cable de frein entre la piece et la photo
  fil.setAttribute('d',mob?`M${bx} ${by}C${bx} ${L(by,py,.75)} ${bx} ${py} ${px+Math.sign(bx-px)*32} ${py}`:`M${bx} ${by}C${bx+(ex-bx)*.5} ${by} ${ex} ${L(by,ey,.2)} ${ex} ${ey}`);fil.setAttribute('pathLength',1);fil.style.strokeDasharray='1';fil.style.strokeDashoffset=1-v;rond.setAttribute('cx',px);rond.setAttribute('cy',py);rond.style.opacity=v});
 $('#fil').style.visibility=vu?'':'hidden'}
// roues : inertie, frottement, flou quand ca file
let prise=null,raf=0,t0=0,sy=scrollY;
function tourne(t){raf=0;const dt=Math.min(40,t-t0||16);t0=t;let vit=0;for(const r of roues){if(prise?.r!==r){r.a+=r.w*dt;r.w*=Math.pow(.99915,dt);if(Math.abs(r.w)<.004)r.w=0}const v=Math.abs(r.w);vit=Math.max(vit,v);const f=B(.35,1.1,v);r.n.style.transform=`rotate(${r.a}deg)`;r.f.style.transform=`rotate(${r.a*.15}deg)`;r.n.style.opacity=1-f*.92;r.f.style.opacity=f}
 if(vit||prise)lance()}
const lance=()=>raf||(t0=performance.now(),raf=requestAnimationFrame(tourne));
const ang=(r,e)=>{const c=vue(pos()),b=st.getBoundingClientRect(),X=(e.clientX-b.left-c.x)/c.s-r.m[4],Y=(e.clientY-b.top-c.y)/c.s-r.m[5];return Math.atan2(Y/r.m[3],X/r.m[0])*57.2958};
for(const r of roues){r.e.onpointerdown=e=>{if(e.button)return;prise={r,a:ang(r,e),t:e.timeStamp,d:0};r.w=0;r.e.setPointerCapture(e.pointerId);lance()};
 r.e.onpointermove=e=>{if(prise?.r!==r)return;const a=ang(r,e);let d=a-prise.a;d-=Math.round(d/360)*360;const dt=Math.max(1,e.timeStamp-prise.t);r.a+=d;r.w=L(r.w,d/dt,.45);prise.a=a;prise.t=e.timeStamp;prise.d+=Math.abs(d)};
 const fin=e=>{if(prise?.r!==r)return;if(prise.d<2)r.w=.75;else if(e.timeStamp-prise.t>90)r.w=0;r.w=Math.max(-2.2,Math.min(2.2,r.w));prise=null;lance()};r.e.onpointerup=fin;r.e.onpointercancel=fin}
let at=0;const dem=()=>at||(at=requestAnimationFrame(()=>{at=0;scene()}));
addEventListener('scroll',()=>{const d=scrollY-sy;sy=scrollY;if(bike.getBoundingClientRect().bottom<0)return;if(!calme){for(const r of roues)if(prise?.r!==r)r.w=Math.max(-1.3,Math.min(1.3,r.w+d*.0016));lance()}dem()},{passive:true});
const taille=()=>{W=st.clientWidth;H=st.clientHeight;mob=W<801;dem()};addEventListener('resize',taille);taille();
if(!calme&&scrollY<9){roues[1].w=.16;lance()}// la roue avant tourne encore un peu
// de la piece touchee a la demande
const un=(g,b)=>g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.ty').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(g.id==='pb')b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');else un(g,b)});
const pb=$$('#pb button');arts.forEach((a,i)=>a.querySelector('button').onclick=()=>{pb[i].setAttribute('aria-pressed',true);$('#devis').scrollIntoView({behavior:calme?'instant':'smooth'})});
$('#f').onsubmit=e=>{e.preventDefault();const r=$('#ret'),n=$('#nom').value.trim(),m=$('#mail').value.trim();if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valide.';(n?$('#mail'):$('#nom')).focus();return}r.textContent=`Merci ${n}, votre demande est prête${$('#dom').checked?', avec retrait chez vous':''}. Maquette de démonstration : rien n’est envoyé.`};
