(()=>{const $=s=>document.querySelector(s),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sec=$('.paillette'),cv=$('#c'),et=[...$('#et').children],g=cv.getContext('webgl2',{antialias:true,alpha:false});
const PH=['fete.webp','ete.webp','hiver.webp'],ROSE='#b3124f',OR='#d9a945';
// un sequin = un disque cousu, qui bascule autour de son fil ; recto : image en cours, verso : image suivante
const VS=`#version 300 es
in vec2 a;in vec4 i;in float f;uniform vec2 S;uniform float R;out vec2 l;out vec2 c;out vec3 N;out float F;out float h;
void main(){float t=f*3.14159265+.17+(i.z-.5)*.10;float ct=cos(t),st=sin(t);vec3 p=vec3(a.x,a.y*ct,a.y*st)*R;vec2 q=i.xy+p.xy;float per=1.+p.z/900.;
 gl_Position=vec4(q.x/S.x*2.-1.,1.-q.y/S.y*2.,clamp(-p.z/R*.02-i.w*.0004,-.9,.9),1.);l=a;c=i.xy;h=i.z;F=f;float r=(i.z-.5)*.34;N=normalize(vec3(r+(fract(i.z*37.)-.5)*.16,-st,ct));}`;
const FS=`#version 300 es
precision highp float;in vec2 l;in vec2 c;in vec3 N;in float F;in float h;out vec4 o;uniform sampler2D A,B;uniform vec2 S,L;uniform float R,Q,T;
void main(){float d=length(l);if(d>1.||length(l-vec2(0.,-.62))<.085)discard;bool av=gl_FrontFacing;
 vec2 p=c+vec2(l.x,av?l.y:-l.y)*R;vec2 u=p/S,uc=c/S;vec4 tx=av?mix(texture(A,u),texture(A,uc),Q):texture(B,u);vec3 k=tx.rgb;float uni=1.-tx.a;
 vec3 n=av?N:-N;n.xy+=l*.10;n=normalize(n);
 vec2 m=(c-L)/max(S.x,S.y);vec3 v=vec3(0.,0.,1.),li=normalize(vec3(-m.x*1.5-.15,-m.y*1.5-.42,1.)),hh=normalize(li+v);
 float sp=pow(max(dot(n,hh),0.),90.),la=pow(max(dot(n,hh),0.),9.),plat=abs(N.z);
 float mouv=1.-smoothstep(.86,.985,plat);
 float ma=mix(.16,1.,uni);ma=max(ma,mouv);
 vec3 mt=k*(.42+.62*la)+k*k*.35+mix(vec3(1.),k,.35)*sp*.75;
 float bord=smoothstep(.80,1.,d);mt*=1.-.34*bord;
 vec3 ph=k*(.97+.05*la)*(1.-.16*bord)+vec3(1.)*sp*.05;
 // le fond de l'étoffe passe en ombre sous le bord haut
 float om=smoothstep(-.35,-1.,l.y*(av?1.:-1.));mt*=1.-.30*om;ph*=1.-.10*om;
 vec3 x=mix(ph,mt,ma);x+=mouv*vec3(1.,.96,.9)*pow(1.-abs(plat-.72),6.)*.28*step(.62,h);o=vec4(x,1.);}`;
let W=1,H=1,R=6,n=0,I,f,v,tg,rub,cols=0,tx=[],ok=0,raf=0,av=0,ph=0,pos=0,lx=0,ly=0,im=[],seg=-1;
const go=()=>{if(!raf&&ok)raf=requestAnimationFrame(dess)},prog=()=>{const r=sec.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))};
const nette=x=>{const s=cl(x/.97)*3+.0;const i=Math.min(2,Math.floor(s)),k=s-i;return i+cl((k-.16)/.62)};
const fond=x=>{x.fillStyle=ROSE;x.globalAlpha=.004;x.globalAlpha=1;x.fillRect(0,0,W,H)};
function toile(k){const d=Math.min(devicePixelRatio||1,2),c=document.createElement('canvas');c.width=W*d;c.height=H*d;const x=c.getContext('2d');x.scale(d,d);x.imageSmoothingQuality='high';x.fillStyle=ROSE;x.fillRect(0,0,W,H);const m=W<860;let zone=null;
 if(k===0){const bas=0,hh=H-bas,fs=Math.min(m?W*.43:W*.205,hh*.42);x.font=`700 ${fs}px F`;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=OR;x.strokeStyle=OR;x.lineWidth=fs*.035;x.lineJoin='round';if(m){for(const[t,y]of[['Lili',hh*.5-fs*.02],['Rose',hh*.5+fs*.80]]){x.fillText(t,W/2,y);x.strokeText(t,W/2,y)}}else{x.fillText('Lili Rose',W*.5,H*.5);x.strokeText('Lili Rose',W*.5,H*.5)}}
 else{const i=im[k-1],bas=0,hh=H-bas,z=m?Math.min(W/i.width,hh/i.height):H/i.height,w=i.width*z,h=i.height*z,X=m?(W-w)/2:W*.36+(W*.64-w)/2,Y=m?(hh-h)/2:0;x.drawImage(i,X,Y,w,h);zone=[X,Y,w,h]}
 // alpha = 1 sur la photo, 0 sur les sequins unis (canvas a part pour garder les couleurs)
 const o=g.createTexture();g.bindTexture(3553,o);const px=x.getImageData(0,0,c.width,c.height).data,a=new Uint8Array(px.length);a.set(px);const zz=zone&&zone.map(q=>q*d);for(let y=0,p=3;y<c.height;y++)for(let X=0;X<c.width;X++,p+=4)a[p]=zz&&X>=zz[0]&&X<zz[0]+zz[2]&&y>=zz[1]&&y<zz[1]+zz[3]?255:0;
 g.texImage2D(3553,0,g.RGBA,c.width,c.height,0,6408,5121,a);for(const[p,q]of[[10242,33071],[10243,33071],[10241,9729],[10240,9729]])g.texParameteri(3553,p,q);return o}
let P,U={},bi,bf;
function taille(){const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.viewport(0,0,cv.width,cv.height);const pas=W<860?Math.max(6.6,W/56):Math.max(11,W/128),dy=pas*.80;R=pas*.64;cols=Math.ceil(W/pas)+2;const rows=Math.ceil(H/dy)+2;n=cols*rows;I=new Float32Array(n*4);f=new Float32Array(n);v=new Float32Array(n);rub=new Float32Array(n);let s=7;const al=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let y=0,k=0;y<rows;y++)for(let x=0;x<cols;x++,k++){I[k*4]=(x-.5+(y&1)*.5)*pas+(al()-.5)*.7;I[k*4+1]=(y-.3)*dy+(al()-.5)*.6;I[k*4+2]=al();I[k*4+3]=y}
 g.bindBuffer(34962,bi);g.bufferData(34962,I,35044);g.bindBuffer(34962,bf);g.bufferData(34962,f,35048);tx.forEach(t=>g.deleteTexture(t));tx=[0,1,2,3].map(toile);seg=-1;lx=W*.35;ly=H*.3;g.uniform2f(U.S,W,H);g.uniform1f(U.R,R)}
function dess(ts){raf=0;const dt=Math.min(.033,(ts-av)/1000||.016);av=ts;ph=nette(prog());const i=Math.min(2,Math.floor(ph)),k=ph-i;
 if(i!==seg){const sens=i>seg;f.fill(seg<0?(k>.5?1:0):sens?0:1);v.fill(0);rub.fill(0);seg=i}
 let vif=false;for(let j=0;j<n;j++){const y=I[j*4+1]/H,z=I[j*4+2];let t=cl((k*1.5-y*.82-z*.22-.04)/.16);if(rub[j]){t=rub[j]>0?1:0;const s=Math.sign(rub[j]);rub[j]-=s*dt*.42;if(rub[j]*s<=0)rub[j]=0;vif=true}
  if(calme){f[j]=t>.5?1:0;continue}const e=t-f[j];if(Math.abs(e)>.0015||Math.abs(v[j])>.01){v[j]+=(e*150-v[j]*15)*dt;f[j]=cl(f[j]+v[j]*dt,-.06,1.06);vif=true}else f[j]=t}
 g.bindBuffer(34962,bf);g.bufferSubData(34962,0,f);g.activeTexture(33984);g.bindTexture(3553,tx[i]);g.activeTexture(33985);g.bindTexture(3553,tx[i+1]);g.uniform1f(U.Q,i===0?1:0);g.uniform2f(U.L,lx,ly);g.clearColor(.22,.02,.09,1);g.clear(16640);g.drawArraysInstanced(5,0,4,n);
 const e=Math.round(ph-.02);et.forEach((x,j)=>x.classList.toggle('on',j===e));if(vif)go()}
function frotte(x,y,dx,dy){lx=x;ly=y;const r=W<860?30:62,s=Math.abs(dy)>Math.abs(dx)*.6?(dy>0?1:-1):1,r2=r*r;for(let j=0;j<n;j++){const a=I[j*4]-x,b=I[j*4+1]-y;if(a*a+b*b<r2)rub[j]=s*(.9+I[j*4+2]*.5)}go()}
let der=null;cv.onpointermove=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(der&&!calme){const dx=x-der[0],dy=y-der[1],l=Math.hypot(dx,dy);if(l<2)return;const m=Math.min(8,Math.ceil(l/24));for(let q=1;q<=m;q++)frotte(der[0]+dx*q/m,der[1]+dy*q/m,dx,dy)}der=[x,y]};cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();der=[e.clientX-r.left,e.clientY-r.top]};cv.onpointerleave=cv.onpointercancel=()=>der=null;
if(g){const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,35713))console.error(g.getShaderInfoLog(o));return o};P=g.createProgram();g.attachShader(P,sh(35633,VS));g.attachShader(P,sh(35632,FS));['a','i','f'].forEach((x,j)=>g.bindAttribLocation(P,j,x));g.linkProgram(P);g.useProgram(P);for(const x of['S','L','R','Q','T','A','B'])U[x]=g.getUniformLocation(P,x);g.uniform1i(U.A,0);g.uniform1i(U.B,1);g.enable(2929);g.frontFace(2304);
 const bq=g.createBuffer();g.bindBuffer(34962,bq);g.bufferData(34962,new Float32Array([-1,-1,1,-1,-1,1,1,1]),35044);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,5126,false,0,0);bi=g.createBuffer();g.bindBuffer(34962,bi);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,4,5126,false,0,0);g.vertexAttribDivisor(1,1);bf=g.createBuffer();g.bindBuffer(34962,bf);g.enableVertexAttribArray(2);g.vertexAttribPointer(2,1,5126,false,0,0);g.vertexAttribDivisor(2,1);
 Promise.all([document.fonts.load('700 80px F'),...PH.map(s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s}))]).then(([,...l])=>{im=l;taille();ok=1;go()});
 addEventListener('scroll',go,{passive:true});let lw=innerWidth;addEventListener('resize',()=>{if(ok&&(innerWidth!==lw||innerWidth>860)){lw=innerWidth;taille();go()}})}

// pièces à mettre en cabine : surpiqûre autour du vêtement touché (repères sur la photo 1300 x 1635)
const PI=[['le pull écru','107 161 231 161 269 217 368 248 413 372 424 599 413 796 351 810 347 769 83 740 25 769 0 889 0 248 93 217'],['le sac bleu','21 775 83 740 310 744 355 785 310 930 196 976 83 961 25 909'],['le jean','87 980 196 992 327 934 372 806 434 816 438 1157 451 1622 145 1633 128 1323 74 1075'],['la robe cachemire','444 217 533 169 568 196 682 196 713 155 769 207 837 238 860 393 852 620 878 992 930 1157 889 1426 713 1472 517 1447 506 1157 533 661 455 713 424 517 413 269'],['la robe verte fleurie','940 176 1033 134 1095 207 1157 134 1261 165 1298 248 1298 620 1257 827 1271 1033 1298 1240 1157 1277 940 1261 934 1033 982 682 971 517 940 620 868 682 858 413 878 227']],pr=[],box=$('#ph');
PI.forEach(([nom,p])=>{const q=p.split(' ').map(Number),pts=[];for(let i=0;i<q.length;i+=2)pts.push([q[i],q[i+1]]);const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Mettre en cabine '+nom);b.setAttribute('aria-pressed','false');const d='M'+pts.join('L');
 b.innerHTML=`<svg viewBox="0 0 1300 1635" aria-hidden="true"><path d="${d}Z"/></svg><i></i>`;b.lastChild.style.clipPath=`polygon(${pts.map(([x,y])=>`${(x/13).toFixed(1)}% ${(y/16.35).toFixed(1)}%`).join()})`;
 b.onclick=()=>{const k=pr.indexOf(nom);k<0?pr.push(nom):pr.splice(k,1);b.setAttribute('aria-pressed',k<0);const l=pr.length>1?pr.slice(0,-1).join(', ')+' et '+pr.at(-1):pr[0];$('#pris').textContent=pr.length?`En cabine : ${l}.`:'Rien en cabine pour l’instant.';$('#rap').textContent=pr.length?`On met de côté ${l}. Dites-nous votre taille et le moment qui vous arrange.`:'Dites-nous votre taille et le moment qui vous arrange. On vous répond par email.'};box.append(b)});
const tl=[...$('#tl').children];tl.forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>tl.forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('#jour').min=new Date().toISOString().slice(0,10);
$('#f').onsubmit=e=>{e.preventDefault();const n=$('#nom').value.trim(),m=$('#mail').value.trim(),r=$('#ret'),j=$('#jour').value,t=tl.find(x=>x.getAttribute('aria-pressed')==='true');if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valable.';(!n?$('#nom'):$('#mail')).focus();return}if(j&&[0,1].includes(new Date(j+'T12:00').getDay())){r.textContent='La boutique est fermée le dimanche et le lundi. Un autre jour ?';$('#jour').focus();return}r.textContent=`Merci ${n}. Votre cabine est demandée${t?` en taille ${t.textContent}`:''}${j?' le '+new Date(j+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}):''}${pr.length?', avec '+pr.join(', '):''}. Ceci est une démonstration : rien n’a été envoyé.`}
})();
