const $=s=>document.querySelector(s),B=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),S=x=>x*x*(3-2*x),L=(a,b,t)=>a+(b-a)*t;
const W0=1920,H0=1440,O={x:966,y:398,w:542,h:996},calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,mob;const sa=$('#sa'),sb=$('#sb'),sv=$('#sv'),cou=$('#cou'),coi=$('#coi');
// camera en coordonnees photo, sans jamais decouvrir le bord
const cam=(cx,cy,s,ax=.5,ay=.5)=>{s=Math.max(s,W/W0,H/H0);const x=Math.min(0,Math.max(W-W0*s,W*ax-cx*s)),y=Math.min(0,Math.max(H-H0*s,H*ay-cy*s));return{x,y,s}};
const pose=(e,c)=>e.style.transform=`translate(${c.x}px,${c.y}px) scale(${c.s})`;
const pr=s=>{const r=s.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-H)))};
let pousse=0,vise=0; // la poignee peut ouvrir un peu la porte avant le defilement
function porte(){const p=pr($('#porte'));const g=S(Math.max(B(.04,.42,p),pousse)),d=S(Math.max(B(.14,.5,p),pousse*.9)),z=S(B(.3,.82,p));
 const s0=mob?Math.max(H/H0,W/640):Math.max(W/W0,H/1120),c0=mob?cam(1237,790,s0,.5,.56):cam(1237,880,s0,.68,.55),s1=Math.max(W/O.w,H/O.h)*1.04;
 const s=c0.s*Math.pow(s1/c0.s,z);// recul exponentiel : vitesse percue constante
 const q=(s-c0.s)/(s1-c0.s),ox=L(c0.x+O.x*c0.s,(W-O.w*s1)/2,q),oy=L(c0.y+O.y*c0.s,(H-O.h*s1)/2,q),c={x:ox-O.x*s,y:oy-O.y*s,s};
 pose(sa,c);pose(sb,c);sb.style.visibility=sa.style.visibility=z>=1?'hidden':'';
 $('#vg').style.transform=`rotateY(${g*82}deg)`;$('#vd').style.transform=`rotateY(${-d*82}deg)`;$('#vg').style.setProperty('--o',g*.55);$('#vd').style.setProperty('--o',d*.62);
 const l=Math.max(0,ox),t=Math.max(0,oy),r=Math.max(0,W-ox-O.w*s),b=Math.max(0,H-oy-O.h*s);cou.style.clipPath=`inset(${t}px ${r}px ${b}px ${l}px)`;
 const i0=O.h*c0.s*1.04/1350,i1=mob?H/1350:Math.max(H/1350,.62),i=L(i0,i1,S(z)),fx=mob?W*.5:W*.67,tx=L(c0.x+(O.x+O.w*.5)*c0.s,fx,S(z))-(mob?590:560)*i,ty=L(c0.y+O.y*c0.s-4,H-1350*i1,S(z));
 coi.style.transform=`translate(${tx}px,${ty}px) scale(${i})`;$('#omb').style.opacity=.72*(1-Math.max(g,d)*.9)*(1-z);
 const a=1-B(.16,.3,p);$('#pan').style.opacity=a;$('#pan').style.visibility=a<=0?'hidden':'';$('#pan').style.transform=`translateX(${-(1-a)*40}px)`;
 const e=B(.84,.95,p);$('#dd').style.opacity=e;$('#dd').style.visibility=e>0?'visible':'hidden'}
// homographie rectangle vers quadrilatere, en matrix3d
function homo(w,h,q){const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h1=(dx1*sy-sx*dy1)/D,a=x1-x0+g*x1,b=x3-x0+h1*x3,d=y1-y0+g*y1,e=y3-y0+h1*y3;
 return`matrix3d(${a/w},${d/w},0,${g/w},${b/h},${e/h},0,${h1/h},0,0,1,0,${x0},${y0},0,1)`}
const V=[{e:$('#b1'),w:620,h:540,q:[[216,468],[754,483],[778,908],[241,968]],t:'La pose d’abord : la crédence au ras du plafond.'},{e:$('#b2'),w:440,h:420,q:[[1222,497],[1573,501],[1589,826],[1238,860]],t:'Plus loin, c’est fini : les suspensions sont allumées.'}];
for(const v of V){v.e.style.clipPath='polygon('+v.q.map(p=>p[0]+'px '+p[1]+'px').join(',')+')';v.ta=v.e.querySelector('.ta');v.im=v.ta.firstChild;v.ta.style.cssText=`width:${v.w}px;height:${v.h}px;transform:${homo(v.w,v.h,v.q)}`;v.in=v.e.querySelector('.in');v.k=0}
let dit=-1;
function volets(){const p=pr($('#vol')),a=S(B(.1,.4,p)),b=S(B(.58,.88,p)),m=S(B(.4,.62,p));V[0].k=a;V[1].k=b;
 let c;if(mob){const s=Math.max(H/H0,W/660);c=cam(L(497,1410,m),L(720,690,m),L(s,W/520,m),.5,.42)}else{const s=Math.max(W/W0,H/H0),z=Math.max(s,Math.min(W/1130,H/620));c=cam(L(L(900,640,S(B(0,.3,p))),1290,m),L(760,720,m),L(s*1.02,z,S(B(0,.35,p))),.5,.47)}
 pose(sv,c);V.forEach((v,n)=>{v.im.style.transform=`translateY(${-v.k*96}%)`;v.e.style.setProperty('--o',.6*(1-v.k));v.in.style.transform=`translate(${(.5-p)*26}px,${(1-v.k)*-8}px)`});
 const n=b>.35?1:a>.35?0:-1;if(n!==dit){dit=n;$('#lp').textContent=n<0?'Derrière chacun, une cuisine.':V[n].t}}
let at=0;const go=()=>{at=0;const v=innerHeight*1.2;if($('#porte').getBoundingClientRect().bottom>-9)porte();const r=$('#vol').getBoundingClientRect();if(r.top<v&&r.bottom>-9)volets()},dem=()=>at||(at=requestAnimationFrame(go));
const taille=()=>{const e=$('.st');W=e.clientWidth;H=e.clientHeight;mob=W<761;dem()};addEventListener('scroll',dem,{passive:true});addEventListener('resize',taille);taille();
// pousser la porte du doigt, puis laisser le defilement faire entrer
$('#pousse').onclick=()=>{const s=$('#porte');if(calme)return scrollTo(0,s.offsetTop+(s.offsetHeight-H)*.97);const d=performance.now(),y0=scrollY,y1=s.offsetTop+(s.offsetHeight-H)*.97;let stop=0;const fin=()=>stop=1;['wheel','touchstart','keydown'].forEach(e=>addEventListener(e,fin,{once:true,passive:true}));
 const f=t=>{if(stop)return;const k=Math.min(1,(t-d)/3200);scrollTo({top:L(y0,y1,k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2),behavior:'instant'});k<1&&requestAnimationFrame(f)};requestAnimationFrame(f)};
// metiers
const ch=[];$('#ms').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=b.textContent,i=ch.indexOf(n);i<0?ch.push(n):ch.splice(i,1);b.setAttribute('aria-pressed',i<0);
 const l=ch.length>1?ch.slice(0,-1).join(', ')+' et '+ch.at(-1):ch[0];$('#bi').textContent=!ch.length?'Un seul interlocuteur, quel que soit le nombre de métiers.':`${ch.length>1?ch.length+' ouvriers spécialisés':'Un ouvrier spécialisé'}, toujours un seul interlocuteur.`;$('#rc').textContent=ch.length?'À faire chez vous : '+l+'.':'Aucun métier choisi pour l’instant. Vous pouvez aussi tout expliquer ici.'};
const pts=[...document.querySelectorAll('.pt')],lis=[...document.querySelectorAll('#ol li')];pts.forEach((b,i)=>{b.ariaLabel=lis[i].querySelector('b').textContent;b.onclick=()=>pts.forEach((x,j)=>{x.setAttribute('aria-pressed',i===j);lis[j].classList.toggle('on',i===j)})});
$('#f').onsubmit=e=>{e.preventDefault();const r=$('#ret'),n=$('#nom').value.trim(),m=$('#mail').value.trim();if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valide.';(n?$('#mail'):$('#nom')).focus();return}r.textContent=`Merci ${n}, votre demande est prête. Maquette de démonstration : rien n’est envoyé.`};
