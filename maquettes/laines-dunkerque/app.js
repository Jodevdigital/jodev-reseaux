import{tricot}from'./knit.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),re=(a,b,x)=>cl((x-a)/(b-a)),dx=x=>x*x*(3-2*x);
const mob=()=>innerWidth<=820,ch=s=>{const i=new Image;i.src=s;return i.decode().then(()=>i)},DPR=Math.min(devicePixelRatio||1,1.5);
const film=$('.film'),cv=$('#tricot');let K1=null;try{K1=tricot(cv,DPR)}catch(e){console.warn(e)}
// — le film : logo tricoté, puis rayon, ours, boutique
if(K1)(async()=>{
 const[lg,mur,ours,bou]=await Promise.all(['logo.webp','mur.jpg','ours.jpg','boutique.jpg'].map(n=>ch('img/'+n)));
 const H=.78,F=[[.5,.5],[.5,.5],[.5,.42],[.5,.45]];let N,hero=null,T=[];
 const t1=K1.tex(mur),t2=K1.tex(ours),t3=K1.tex(bou);t1.fy=.45;t2.fx=.6;t2.fy=.52;t3.fy=.35;
 // une case de ce canvas = une maille
 function peindre(){N=mob()?104:200;const w=N,h=Math.ceil(N*cv.clientHeight/cv.clientWidth/H),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
  x.fillStyle='#f1e6d3';x.fillRect(0,0,w,h);const S=mob()?w*.86:Math.min(w*.46,h*H*.86),cx=mob()?w*.5:w*.69,cy=mob()?h*.36:h*.52,sh=S*lg.height/lg.width/H;
  const fl=['..1.1..','.11111.','1112111','.12221.','1112111','.11111.','..1.1..'],P=['#c75f89','#b9a23a'],Q=['#022e63','#c06a42'];const px=mob()?15:16,py=mob()?17:18;
  for(let j=0;j*py<h+9;j++)for(let i=-1;i*px<w+9;i++){const ox=i*px+(j%2?px/2|0:0)+3,oy=j*py+3,d=Math.hypot((ox+3-cx)/(S*.57),(oy+3-cy)/(sh*.57));if(d<1.02)continue;const pal=(i+j)%2?P:Q;fl.forEach((r,b)=>[...r].forEach((k,a)=>{if(k!='.'){x.fillStyle=pal[k-1];x.fillRect(ox+a,oy+b,1,1)}}))}
  x.imageSmoothingQuality='high';const pet=document.createElement('canvas');pet.width=S*2|0;pet.height=sh*2|0;const y=pet.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(lg,0,0,pet.width,pet.height);x.drawImage(pet,cx-S/2,cy-sh/2,S,sh);
  hero=K1.tex(c,hero);const g=K1.gl;g.bindTexture(g.TEXTURE_2D,hero.t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);hero.plein=1;T=[hero,t1,t2,t3];F[0]=[cx/w,cy/h]}
 const et=$$('.et').map(e=>({e,a:+e.dataset.a,b:+e.dataset.b}));let der='';
 function rendu(){const r=film.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight)return;const LG=11.1,t=cl(-r.top/(film.offsetHeight-innerHeight))*LG;
  for(const x of et)x.e.classList.toggle('on',t>=x.a&&t<x.b);
  // scène k : gros plan entre deux images
  const D=3.4,k=Math.min(2,Math.max(0,Math.floor((t-.35)/D))),u=t-.35-k*D,ZM=mob()?11:14,f0=F[k],f1=F[k+1];
  const zi=dx(re(.15,1.15,u)),zo=dx(re(1.75,2.75,u)),z=Math.exp(Math.log(ZM)*(zi-zo)),q=re(1.0,1.85,u);
  const f=[f0[0]+(f1[0]-f0[0])*0,f0[1]];let m=0,a=T[k],b=T[k+1],kk;
  const fo=q>=1?f1:f0,ff=q>=1?[f1[0],f1[1]]:f;
  // au plus près, les deux images partagent le même point visé
  const lo=1-((1-f[1])/z+f[1]),hi=1-(f[1]-f[1]/z);kk=q<=0?0:q>=1?1.01:lo+(hi-lo)*q*1.02;
  if(u<.35&&k>0){m=1-re(0,.33,u);b=T[k];a=T[k];kk=1.01}
  else if(u>2.35){m=dx(re(2.35,3.1,u))}
  const pps=cv.clientWidth*DPR/N*z,s=[t.toFixed(4),cv.clientWidth,cv.clientHeight].join();if(s===der)return;der=s;
  K1.dessine({a,b,n:N,z,f:u<1.5?f:f1.map((v,i)=>f[i]+(v-f[i])*dx(re(1.5,1.9,u))),k:kk,m,aa:pps<18?2:1})}
 let att=0;const dem=()=>{if(!att){att=1;requestAnimationFrame(()=>{att=0;rendu()})}};
 peindre();film.classList.add('ok');rendu();addEventListener('scroll',dem,{passive:true});let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||!mob()){lw=innerWidth;peindre()}der='';dem()});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();film.classList.remove('ok')})})();
// — les couleurs choisies
const COL=[],MOT={jacquard:'Jacquard',rayures:'Rayures',fines:'Rayures fines',chevrons:'Chevrons',pois:'Petits pois'};let mot='jacquard';
$('#mo').innerHTML=Object.entries(MOT).map(([k,v])=>`<label><input type="radio" name="mo" value="${k}"${k==mot?' checked':''}><span>${v}</span></label>`).join('');
const D={jacquard(x,y,n){const b=y%34;if(b<3)return 1%n;if(b<5)return 0;if(b<20){const u=(x%14)-7,v=b-12,a=Math.abs(u),c=Math.abs(v);if(a===c&&a>0&&a<6||(a<2&&c<2&&a+c<2)||(a===0&&c>2&&c<6)||(c===0&&a>2&&a<6))return n>2?2:1%n;return 0}if(b<22)return 0;if(b<25)return 1%n;if(b<27)return(x+b)%2?3%n:1%n;if(b<30)return 4%n;return 0},rayures:(x,y,n)=>Math.floor(y/9)%n,fines:(x,y,n)=>Math.floor(y/3)%n,chevrons:(x,y,n)=>Math.floor((y+Math.abs(x%16-8)*1.01)/6)%n,pois:(x,y,n)=>{const r=Math.floor(y/7),u=(x+(r%2?5:0))%10,v=y%7;return n>1&&u>3&&u<7&&v>1&&v<5&&!((u==4||u==6)&&(v==2||v==4)&&0)?1+r%(n-1):0}};
const ec=$('#echarpe');let K2=null,A=null,B=null,NE=0,anim=0;try{K2=tricot(ec,DPR)}catch(e){}
function toile(){NE=mob()?46:104;const h=Math.ceil(NE*ec.clientHeight/ec.clientWidth/.78),c=document.createElement('canvas');c.width=NE;c.height=h;const x=c.getContext('2d');for(let j=0;j<h;j++)for(let i=0;i<NE;i++){x.fillStyle=COL.length?COL[D[mot](i,h-1-j,COL.length)].c:'#e9dfce';x.fillRect(i,j,1,1)}return c}
function net(t){const g=K2.gl;g.bindTexture(g.TEXTURE_2D,t.t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);t.plein=1;return t}
function tricoter(dir){if(!K2)return;const c=toile();if(!B){B=net(K2.tex(c));A=net(K2.tex(c))}else{const o=A;A=B;B=net(K2.tex(c,o))}cancelAnimationFrame(anim);const t0=performance.now(),du=dir||matchMedia('(prefers-reduced-motion:reduce)').matches?1:1500;const pas=n=>{const k=cl((n-t0)/du);K2.dessine({a:A,b:B,n:NE,k:k>=1?1.01:k,aa:1});if(k<1)anim=requestAnimationFrame(pas)};anim=requestAnimationFrame(pas)}
const rimg=$('#rimg');let pix=null;
const lire=()=>{const c=document.createElement('canvas');c.width=750;c.height=Math.round(750*rimg.naturalHeight/rimg.naturalWidth);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(rimg,0,0,c.width,c.height);pix={x,w:c.width,h:c.height}};
function teinte(u,v){const R=17,d=pix.x.getImageData(cl(u*pix.w-R,0,pix.w-2*R)|0,cl(v*pix.h-R,0,pix.h-2*R)|0,2*R,2*R).data,L=[];for(let i=0;i<d.length;i+=4)L.push([d[i],d[i+1],d[i+2]]);L.sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]);const m=L.slice(L.length*.55|0,L.length*.92|0),s=[0,1,2].map(i=>m.reduce((a,p)=>a+p[i],0)/m.length);return`rgb(${s.map(n=>Math.round(n)).join()})`}
function ajouter(u,v,muet){if(COL.length>=5)COL.shift();COL.push({u,v,c:teinte(u,v)});if(!muet)maj()}
function maj(dir){$('#pts').innerHTML=COL.map(o=>`<i style="left:${o.u*100}%;top:${o.v*100}%;background:${o.c}"></i>`).join('');$('#ch').innerHTML=COL.map((o,i)=>`<button type="button" data-i="${i}" aria-label="Retirer la couleur ${i+1}" style="background:${o.c}"></button>`).join('');const c2=$('#ch2');c2.hidden=!COL.length;c2.innerHTML=COL.map(o=>`<span style="background:${o.c}"></span>`).join('');tricoter(dir)}
$('#ray').addEventListener('click',e=>{const r=rimg.getBoundingClientRect();ajouter((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)});
$('#ch').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&COL.length>1){COL.splice(+b.dataset.i,1);maj()}});
$('#mo').addEventListener('change',e=>{mot=e.target.value;maj()});
rimg.decode().then(()=>{lire();[[.055,.79],[.952,.53],[.637,.8],[.297,.745]].forEach(p=>ajouter(...p,1));maj(1)});
let lw2=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw2){lw2=innerWidth;maj(1)}});
// — horaires et demande
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],HO={2:'10h à 12h, 14h à 18h',3:'10h à 12h, 14h à 18h',5:'10h à 12h, 14h à 18h30',6:'10h à 12h, 14h à 18h30'};
$('#ho tbody').innerHTML=[1,2,3,4,5,6,0].map(d=>`<tr class="${d===new Date().getDay()?'j':''}"><td>${J[d]}</td><td>${HO[d]||'Fermé'}</td></tr>`).join('');
$$('[data-s]').forEach(a=>a.addEventListener('click',()=>$('#su').value=a.dataset.s));$('#dem').addEventListener('click',()=>$('#su').value='Des laines à mettre de côté');
$('#f').addEventListener('submit',e=>{e.preventDefault();const n=$('#nom'),m=$('#mail'),ko=[n,m].filter(i=>{const b=i===m?!/^\S+@\S+\.\S+$/.test(i.value):!i.value.trim();i.setAttribute('aria-invalid',b);return b}),r=$('#ret');if(ko.length){r.textContent=ko[0]===n?'Il manque votre prénom.':'Il manque un email valide pour vous répondre.';ko[0].focus();return}r.textContent=`Merci ${n.value.trim()}. Ceci est une démonstration : sur le vrai site, la boutique recevrait votre demande avec vos couleurs.`});
