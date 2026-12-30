(()=>{const $=s=>document.querySelector(s),ai=$('#ailes'),mou=$('#mou'),sc=$('#sc'),om=$('#om'),im=[...sc.querySelectorAll('img')],js=[...$('#js').children];
const J=[['Lundi','de 11 h 30 à 14 h'],['Mardi','de 11 h 30 à 14 h'],['Jeudi','de 11 h 30 à 14 h'],['Vendredi','de 11 h 30 à 14 h 30,<br>puis de 18 h 30 à 23 h']],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mod=(a,n)=>((a%n)+n)%n;let a=0,v=0,but=0,raf=0,pris=null,jour=0;
// les quatre ailes balaient la photo : derriere chacune apparait l'assiette suivante
function peins(){ai.style.transform='rotate('+a.toFixed(3)+'deg)';let p=a/90,i=Math.floor(p+1e-4),f=Math.max(0,(p-i)*90);if(f<.05)f=0;const b=im[mod(i,4)],n=im[mod(i+1,4)];
im.forEach(e=>{e.style.visibility=e===b||e===n&&f?'visible':'hidden';e.style.zIndex=e===n?2:1;if(e!==n){e.style.webkitMaskImage=e.style.maskImage='none'}});
if(f){const g='repeating-conic-gradient(from 43deg at 50% 50%,#000 0deg,#000 '+(f-.25).toFixed(2)+'deg,transparent '+(f+.25).toFixed(2)+'deg,transparent 90deg)';n.style.webkitMaskImage=n.style.maskImage=g;
const o=Math.min(1,f/6,(90-f)/6)*.5,e=Math.min(90,f+16);om.style.background='repeating-conic-gradient(from 43deg at 50% 50%,transparent 0deg,transparent '+f.toFixed(2)+'deg,rgba(10,14,34,'+o.toFixed(3)+') '+(f+.3).toFixed(2)+'deg,transparent '+e.toFixed(2)+'deg,transparent 90deg)';om.style.zIndex=3;om.style.display='block'}else om.style.display='none';
const k=mod(Math.round(a/90),4);if(k!==jour){jour=k;$('#j').textContent=J[k][0];$('#hh').innerHTML=J[k][1];js.forEach((x,m)=>x.setAttribute('aria-pressed',m===k))}}
function pas(){raf=0;if(!pris){if(calme){a=but;v=0}else{v=(v+(but-a)*.012)*.885;a+=v}if(Math.abs(but-a)<.05&&Math.abs(v)<.05){a=but;v=0;peins();return}}peins();go()}
const go=()=>{if(!raf)raf=requestAnimationFrame(pas)};
js.forEach((b,k)=>b.addEventListener('click',()=>{const c=mod(Math.round(but/90),4);but=Math.round(but/90)*90+mod(k-c,4)*90;if(k===c)but+=360;go()}));
const ang=(e,el,cx,cy)=>{const r=el.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height*cy,e.clientX-r.left-r.width*cx)*57.29578};
[[mou,.571,.4524],[sc,.5,.5]].forEach(([el,cx,cy])=>{let l=0,b=0,t=0;
el.addEventListener('pointerdown',e=>{pris=el;l=ang(e,el,cx,cy);b=0;v=0;t=performance.now();try{el.setPointerCapture(e.pointerId)}catch(_){}});
el.addEventListener('pointermove',e=>{if(pris!==el)return;const n=ang(e,el,cx,cy);let d=mod(n-l+180,360)-180;l=n;b+=Math.abs(d);if(b>1.5){a+=d;v=v*.5+d*.5;go()}});
const fin=e=>{if(pris!==el)return;pris=null;if(b<3&&e.type==='pointerup')but=Math.round(a/90)*90+90;else{const pro=a+v*9;but=Math.round(pro/90)*90}go()};el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);el.addEventListener('dragstart',e=>e.preventDefault())});
im.forEach(i=>{i.decode&&i.decode().catch(()=>{})});peins();window.__m={set:x=>{a=but=x;v=0;peins()}};
// table
const dj=$('#dj'),ds=[...$('#ds').children],note=$('#note'),D=[];const d=new Date;d.setHours(12,0,0,0);d.setDate(d.getDate()+1);while(D.length<4){if([1,2,4,5].includes(d.getDay())&&!(d.getMonth()===0&&d.getDate()===1)&&!(d.getMonth()===11&&d.getDate()===31))D.push(new Date(d));d.setDate(d.getDate()+1)}
let jo=D[0],soir=false,n=2;const fm=x=>x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const maj=()=>{const v=jo.getDay()===5;ds[1].disabled=!v;if(!v)soir=false;ds.forEach((b,i)=>b.setAttribute('aria-pressed',soir===!!i));note.textContent=soir?'De 18 h 30 à 23 h.':v?'De 11 h 30 à 14 h 30. Le vendredi, il y a aussi un service le soir.':'De 11 h 30 à 14 h. Le soir, c’est le vendredi.'};
D.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=fm(x);b.setAttribute('aria-pressed',!i);b.onclick=()=>{jo=x;[...dj.children].forEach(o=>o.setAttribute('aria-pressed',o===b));maj()};dj.append(b)});
ds.forEach((b,i)=>b.onclick=()=>{soir=!!i;maj()});maj();document.querySelector('.nb').addEventListener('click',e=>{const b=e.target.closest('button');if(b){n=Math.max(1,Math.min(40,n+ +b.dataset.d));$('#nb').textContent=n}});
$('#f').addEventListener('submit',e=>{e.preventDefault();const R=$('#ret'),nm=$('#nom'),m=$('#mail');if(!nm.value.trim()){R.textContent='Il manque votre nom.';nm.focus();return}if(!/^\S+@\S+\.\S+$/.test(m.value)){R.textContent='Vérifiez votre adresse email.';m.focus();return}
R.textContent='Merci '+nm.value.trim()+'. Table pour '+n+', '+fm(jo)+(soir?' au soir':' à midi')+'. Ceci est une démonstration, aucune demande n’est partie.'})})();
