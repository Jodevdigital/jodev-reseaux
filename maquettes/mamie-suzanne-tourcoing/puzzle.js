// 48 pièces découpées une fois (decoupe.webp : forme + relief du bord). Elles s'assemblent, puis se retournent pour montrer la photo suivante.
(()=>{
const $=s=>document.querySelector(s),sec=$('.puz'),cv=$('#c'),legs=[...document.querySelectorAll('#leg p')],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NX=8,NY=6,N=48,M=36/120,F=1500,IM=['facade','salon','gateaux','comptoir'],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),li=x=>x*x*(3-2*x),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
addEventListener('scroll',()=>document.body.classList.toggle('passe',scrollY>sec.offsetHeight-innerHeight*.5),{passive:true});
formulaire();
const gl=cv.getContext('webgl',{antialias:true,alpha:true});if(!gl){document.body.classList.add('plat');return}
const VS='attribute vec3 p;attribute vec2 a;attribute vec2 u;attribute vec4 k;uniform vec2 R;varying vec2 A;varying vec2 U;varying vec4 K;void main(){A=a;U=u;K=k;vec2 c=p.xy/R*2.-1.;gl_Position=vec4(c.x*p.z,-c.y*p.z,0,p.z);}';
// k : mode (0 ombre, 1 tranche, 2 face, 3 dos), photo suivante ?, inclinaison, opacité
const FS=`precision highp float;uniform sampler2D D,P,Q;varying vec2 A;varying vec2 U;varying vec4 K;
void main(){vec2 t=vec2(${(1/1536).toFixed(8)},${(1/1152).toFixed(8)});
 if(K.x<.5){float s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture2D(D,A+vec2(float(i),float(j))*t*(2.5+K.y*5.)).r;s=s/25.*K.w;gl_FragColor=vec4(vec3(.11,.14,.08)*s,s);return;}
 vec3 d=texture2D(D,A).rgb;float a=smoothstep(.38,.62,d.r);if(a<.01)discard;
 if(K.x<1.5){gl_FragColor=vec4(vec3(.64,.59,.47)*a,a);return;}
 vec2 n=(d.gb-.502)*2.;float rel=dot(n,vec2(.62,.78));
 vec3 c;if(K.x<2.5){vec2 u=clamp(U,vec2(.002),vec2(.998));c=K.y<.5?texture2D(P,u).rgb:texture2D(Q,u).rgb;}else{c=vec3(.69,.66,.56)+(fract(sin(dot(floor(U*vec2(900.,680.)),vec2(12.9898,78.233)))*43758.5)-.5)*.05;}
 c*=1.+rel*.5;c+=max(0.,rel-.3)*.14;
 float lu=K.z;c*=.82+.18*cos(lu);c+=vec3(1.,.97,.9)*pow(max(0.,cos(lu-.72)),26.)*.34*step(.02,abs(lu));
 gl_FragColor=vec4(c*a*K.w,a*K.w);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const G=gl.createProgram();gl.attachShader(G,sh(gl.VERTEX_SHADER,VS));gl.attachShader(G,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(G);gl.useProgram(G);
const D=new Float32Array(N*8*6*11);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);
let of=0;for(const[n,s]of[['p',3],['a',2],['u',2],['k',4]]){const l=gl.getAttribLocation(G,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,44,of*4);of+=s}
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const uR=gl.getUniformLocation(G,'R');['D','P','Q'].forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(G,n),i));
const tex=i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+a],gl[b]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);return t};
const ch=s=>new Promise((ok,ko)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=ko;i.src=s+'.webp'});
let g=9;const al=()=>(g=(g*16807)%2147483647)/2147483647;
const pc=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const bord=i===0||j===0||i===NX-1||j===NY-1;pc.push({i,j,bord,o:0,dos:al()<.26,a:(al()-.5)*5.6,h:al(),h2:al(),z:0,sx:0,sy:0})}
// ordre de pose : les coins, le tour, puis l'intérieur de proche en proche
const tour=pc.filter(p=>p.bord).sort((a,b)=>Math.atan2(a.j-2.5,a.i-3.5)-Math.atan2(b.j-2.5,b.i-3.5)),inte=pc.filter(p=>!p.bord).sort((a,b)=>(a.i+a.h*2.2)-(b.i+b.h*2.2));[...tour,...inte].forEach((p,n)=>p.o=n/N);
let L=0,H=0,C=100,X=0,Y=0,tD,tP=[],vis=true,av=-1,sale=true,px=-1e4,py=-1e4,n=0;
function taille(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(pc[0].sx&&Math.abs(r.width-L)<1&&Math.abs(r.height-H)<90&&L<800){return}L=r.width;H=r.height;cv.width=L*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(uR,L,H);
 const m=L<=800;let w=m?L-20:Math.min(L*.6,(H-150)*4/3);C=w/NX;X=m?(L-w)/2:L-w-Math.max(16,L*.036);const tb=m?$('h1').getBoundingClientRect().height+96:0;Y=m?Math.max(tb+12,(tb+H-150-C*NY)/2+10):(H-C*NY)/2+18;
 // dispersion sur le tapis, sans recouvrir les textes
 g=23;const z=m?[C*.4,tb+C*.3,L-C*.4,H-168]:[L*.37,76+C*.4,L-C*.5,H-C*.55],pl=[];for(const p of pc){let b=null,bd=-1;for(let k=0;k<26;k++){const x=z[0]+al()*(z[2]-z[0]),y=z[1]+al()*(z[3]-z[1]),q=Math.min(1e9,...pl.map(o=>Math.hypot(o[0]-x,o[1]-y)));if(q>bd){bd=q;b=[x,y]}}pl.push(b);[p.sx,p.sy]=b}sale=true}
const q6=[0,1,2,0,2,3];
function quad(p,x,y,z,rz,ty,tx,mode,sui,lu,op,e=1){const cz=Math.cos(rz),sz=Math.sin(rz),cy=Math.cos(ty),sy=Math.sin(ty),cx=Math.cos(tx),sx=Math.sin(tx),h=.5+M,U=(p.i+.5),V=(p.j+.5);const P=[];
 for(const[a,b]of[[-h,-h],[h,-h],[h,h],[-h,h]]){let vx=a*C*e,vy=b*C*e,vz=0;let y1=vy*cx,z1=vy*sx;let x1=vx*cy+z1*sy;z1=-vx*sy+z1*cy;const x2=x1*cz-y1*sz,y2=x1*sz+y1*cz;const w=(F-(z1+z))/F;P.push([(x+x2-L/2)/w+L/2,(y+y2-H/2)/w+H/2,w,(p.i+(a+h)/(2*h))/NX,(p.j+(b+h)/(2*h))/NY,(U+a)/NX,(V+b)/NY])}
 for(const i of q6){const v=P[i];D[n++]=v[0];D[n++]=v[1];D[n++]=v[2];D[n++]=v[3];D[n++]=v[4];D[n++]=v[5];D[n++]=v[6];D[n++]=mode;D[n++]=sui;D[n++]=lu;D[n++]=op}}
const ETAPES=[[.34,.47],[.56,.69],[.78,.91]];
function image(){requestAnimationFrame(image);if(!vis||!tD||!tP[0])return;const r=sec.getBoundingClientRect();let k=cl(-r.top/(r.height-innerHeight));if(calme)k=Math.max(.3,k);
 let agit=false;for(const p of pc){const hx=X+(p.i+.5)*C,hy=Y+(p.j+.5)*C,d=Math.hypot(hx-px,hy-py),c=k>.27?Math.max(0,1-d/(C*1.5)):0;p.z+=(c-p.z)*.14;if(Math.abs(c-p.z)>.004)agit=true}
 if(Math.abs(k-av)<1e-5&&!agit&&!sale)return;av=k;sale=false;
 let et=0;for(let m=0;m<3;m++)if(k>=ETAPES[m][0])et=m;const[a0,b0]=ETAPES[et],t=cl((k-a0)/(b0-a0)),A=tP[et]||tP[0],B=tP[et+1]||A;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tD);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,B);
 const L3=pc.map(p=>{const hx=X+(p.i+.5)*C,hy=Y+(p.j+.5)*C,f=io(cl((k-.035-p.o*.17)/.075)),arc=Math.sin(Math.PI*f);
  const on=et===0?(p.i/NX*.7+p.j/NY*.3):et===1?Math.hypot(p.i-3.5,p.j-2.5)/4.4:(1-p.i/NX)*.35+(1-p.j/NY)*.65,w=io(cl((t-on*.62)/.38));let ty=w*Math.PI,sui=0,dos=p.dos&&f<.5;if(ty>Math.PI/2){ty-=Math.PI;sui=1}
  let rt=p.dos?f*Math.PI:0;if(rt>Math.PI/2)rt-=Math.PI;
  return{p,x:p.sx+(hx-p.sx)*f+Math.sin(p.h*6)*C*.5*arc,y:p.sy+(hy-p.sy)*f-C*.5*arc,z:arc*C*1.25+Math.sin(w*Math.PI)*C*1.1+p.z*C*.3+(1-f)*p.h*4,rz:p.a*(1-f),ty:ty+rt+(px>-999?p.z*.0:0),tx:arc*.25*(p.h-.5)-p.z*.1,sui,dos,f}}).sort((a,b)=>a.z-b.z);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);n=0;
 const ep=Math.max(.9,C*.018);
 for(const o of L3){const h=o.z/C;quad(o.p,o.x+C*(.02+h*.16),o.y+C*(.035+h*.26),0,o.rz,o.ty,o.tx,0,cl(h),0,.62*(1-cl(h)*.42),1)}
 const fl=()=>{gl.bufferSubData(gl.ARRAY_BUFFER,0,D.subarray(0,n));gl.drawArrays(gl.TRIANGLES,0,n/11);n=0};fl();
 for(const o of L3){const nx=Math.sin(o.ty),nz=Math.cos(o.ty);for(let e=4;e>0;e--){const s=e*ep*.8;quad(o.p,o.x-nx*s,o.y+ (Math.abs(o.ty)<.3?s*.5:0),o.z-nz*s,o.rz,o.ty,o.tx,1,0,0,1)}quad(o.p,o.x,o.y,o.z,o.rz,o.ty,o.tx,o.dos?3:2,o.sui,o.ty,1);if(n>D.length-700)fl()}fl();
 const e=k<.1?0:k<(ETAPES[0][0]+ETAPES[0][1])/2?1:k<(ETAPES[1][0]+ETAPES[1][1])/2?2:k<(ETAPES[2][0]+ETAPES[2][1])/2?3:4;legs.forEach((l,i)=>l.classList.toggle('on',i===e))}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top}});cv.addEventListener('pointerleave',()=>px=-1e4);
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;if(e.pointerType!=='mouse')setTimeout(()=>px=-1e4,420)});
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();tD=null;document.body.classList.add('plat')});
(async()=>{await document.fonts.ready;const[d,a]=await Promise.all([ch('decoupe'),ch(IM[0])]);tD=tex(d);tP[0]=tex(a);taille();new ResizeObserver(taille).observe(cv);requestAnimationFrame(image);for(let i=1;i<4;i++){tP[i]=tex(await ch(IM[i]));sale=true}})();

function formulaire(){const bt=$('#pc'),pq=$('#pq');let x=9,y=37,r=-24,dep=null,pose=false;const met=()=>{bt.style.setProperty('--x',x+'%');bt.style.setProperty('--y',y+'%');bt.style.setProperty('--r',r+'deg')};met();
 const fixe=b=>{pose=b;bt.classList.toggle('pose',b);if(b){x=y=r=0}else{x=9;y=37;r=-24}met()};
 const valide=()=>{const n=$('#nom').value.trim(),m=$('#mail').value.trim(),ret=$('#ret');if(!n||!/^\S+@\S+\.\S+$/.test(m)){ret.textContent='Il manque votre nom ou un email valable.';(!n?$('#nom'):$('#mail')).focus({preventScroll:true});return false}ret.textContent=`Merci ${n}, le puzzle est complet. Atelier ${$('input[name=a]:checked').value}, nous vous proposons une date par email. Ceci est une démonstration : rien n’a été envoyé.`;return true};
 const essai=()=>{fixe(true);if(!valide())setTimeout(()=>fixe(false),700)};
 bt.addEventListener('pointerdown',e=>{if(pose)return;e.preventDefault();bt.setPointerCapture(e.pointerId);dep=[e.clientX,e.clientY,x,y];bt.classList.add('main')});
 bt.addEventListener('pointermove',e=>{if(!dep)return;const q=pq.getBoundingClientRect();x=dep[2]+(e.clientX-dep[0])/q.width*100;y=dep[3]+(e.clientY-dep[1])/q.height*100;r=-24*cl(Math.hypot(x,y)/45);met()});
 const fin=()=>{if(!dep)return;dep=null;bt.classList.remove('main');if(Math.hypot(x,y)<7)essai();else{x=cl(x,-58,30);y=cl(y,-40,46);met()}};bt.addEventListener('pointerup',fin);bt.addEventListener('pointercancel',fin);
 bt.addEventListener('click',e=>{if(e.detail===0&&!pose)essai()});
 $('#f').onsubmit=e=>{e.preventDefault();if(valide())fixe(true)}}
})();
