(()=>{const $=s=>document.querySelector(s),ph=$('#ph'),cv=$('#c'),NX=18,NY=24,N=NX*NY,px=new Float32Array(N),py=new Float32Array(N),vx=new Float32Array(N),vy=new Float32Array(N),T=new Float32Array(N*4);
let gl,L={},ok=0,vu=1,raf=0,t0=0,vent=0,ralenti=matchMedia('(prefers-reduced-motion:reduce)').matches;
// raideur propre a chaque zone, pour que rien ne bouge en meme temps
const K=new Float32Array(N);for(let i=0;i<N;i++)K[i]=16+14*Math.abs(Math.sin(i*12.9898+4)*43758.5453%1);
const VS='#version 300 es\nin vec2 p;out vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
const FS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D F,P,W,G,B;uniform float t,v;
vec4 cub(vec2 u){vec2 s=vec2(18.,24.),x=u*s-.5,f=fract(x);x-=f;vec2 a=f*f,b=a*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*a+3.*b)/6.,w3=b/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=x-.5+w1/g0,h1=x+1.5+w3/g1;h0+=0.;
vec2 A=(h0)/s,C=(h1)/s;return g0.y*(g0.x*texture(G,A)+g1.x*texture(G,vec2(C.x,A.y)))+g1.y*(g0.x*texture(G,vec2(A.x,C.y))+g1.x*texture(G,C));}
vec2 dep(vec2 u,out float e){vec4 g=cub(u);e=g.z;vec2 n=texture(B,u*vec2(5.,6.7)/8.+vec2(t*.05,-t*.037)).rg+texture(B,u*vec2(11.,14.7)/8.+vec2(-t*.09,t*.06)).ba*.6-.8;return g.xy+n*(1.4+g.z*7.);}
void main(){vec2 S=vec2(1350.,1800.);float e;vec2 d=dep(q,e)/S;
vec2 w=texture(W,q).rg;vec2 d2=d*texture(W,q-d*w.r).r;vec4 f=texture(F,q-d2);vec2 d3=d*texture(W,q-d*w.g).g;vec3 b=texture(P,q-d3).rgb;
o=vec4(f.rgb+b*(1.-f.a),1.);}`;
const img=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src='img/'+u});
async function init(){gl=cv.getContext('webgl2',{alpha:false,antialias:false});if(!gl||!gl.getExtension('OES_texture_float_linear')&&0)return;
const I=await Promise.all(['fleurs.webp','fond.webp','poids.png'].map(img));
const sh=(k,c)=>{const s=gl.createShader(k);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));return}gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=(n,nom,wr)=>{gl.activeTexture(gl.TEXTURE0+n);const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1i(gl.getUniformLocation(p,nom),n)};
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
tex(0,'F',gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,I[0]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
tex(1,'P',gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,I[1]);tex(2,'W',gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,I[2]);
tex(4,'B',gl.REPEAT);const R=new Uint8Array(16*16*4);for(let i=0;i<R.length;i++)R[i]=Math.random()*256;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,16,16,0,gl.RGBA,gl.UNSIGNED_BYTE,R);
tex(3,'G',gl.CLAMP_TO_EDGE);L={t:gl.getUniformLocation(p,'t')};ok=1;taille();go();if(!ralenti)setTimeout(()=>porte(1),700)}
function taille(){if(!ok)return;const w=Math.min(1350,Math.round(ph.clientWidth*Math.min(devicePixelRatio||1,2.5)));if(cv.width!==w){cv.width=w;cv.height=Math.round(w*4/3);gl.viewport(0,0,cv.width,cv.height)}}
// le courant d'air : un front qui traverse de droite a gauche, avec deux rafales
let g0=-1,force=0,T0=0;function porte(f){force=f;g0=T0;go()}
function pas(ms){raf=0;const n=ms/1000,dt=Math.min(.033,t0?n-t0:.016);t0=n;T0+=dt;const sous=2,h=dt/sous;
for(let s=0;s<sous;s++)for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*NX+x,a=T0-(1-x/NX)*.55-y/NY*.12;let fx=-34*(1+Math.sin(a*.9)*.8)*.35,fy=0;
if(g0>=0){const u=a-g0;if(u>0&&u<3.4){const q=Math.exp(-u*1.5)*(1-Math.exp(-u*14))*force,q2=u>.9?Math.exp(-(u-.9)*2.2)*.45*force:0;fx-=(q+q2)*620*(1+.25*Math.sin(u*9+y));fy-=(q+q2)*170*Math.sin(x*.8+u*5)}}
const l=x?i-1:i,r=x<NX-1?i+1:i,b=y?i-NX:i,c=y<NY-1?i+NX:i;const lx=px[l]+px[r]+px[b]+px[c]-4*px[i],ly=py[l]+py[r]+py[b]+py[c]-4*py[i];
vx[i]+=(fx-K[i]*px[i]+lx*20-vx[i]*3.1)*h;vy[i]+=(fy-K[i]*1.5*py[i]+ly*20-vy[i]*3.6)*h}
for(let i=0;i<N;i++){px[i]+=vx[i]*dt;py[i]+=vy[i]*dt;px[i]=Math.max(-34,Math.min(34,px[i]));py[i]=Math.max(-24,Math.min(24,py[i]));T[i*4]=px[i];T[i*4+1]=py[i];T[i*4+2]=Math.min(1,Math.hypot(vx[i],vy[i])/90);T[i*4+3]=1}
if(ok){gl.activeTexture(gl.TEXTURE3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,NX,NY,0,gl.RGBA,gl.FLOAT,T);gl.uniform1f(L.t,T0);gl.drawArrays(gl.TRIANGLES,0,3)}
if(vu&&!ralenti)go()}
function go(){if(!raf&&ok)raf=requestAnimationFrame(pas)}
let lx=null,ly=0,lt=0;const bouge=e=>{const b=ph.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height,n=performance.now();if(lx!==null&&n-lt<120){const dx=(x-lx)*1350,dy=(y-ly)*1800,X=x*NX-.5,Y=y*NY-.5;for(let j=-4;j<5;j++)for(let i=-4;i<5;i++){const c=Math.round(X)+i,r=Math.round(Y)+j;if(c<0||r<0||c>=NX||r>=NY)continue;const d2=(c-X)**2+(r-Y)**2,w=Math.exp(-d2/4.5);vx[r*NX+c]+=Math.max(-60,Math.min(60,dx))*w*2.6;vy[r*NX+c]+=Math.max(-60,Math.min(60,dy))*w*1.7}go()}lx=x;ly=y;lt=n};
ph.addEventListener('pointermove',bouge);ph.addEventListener('pointerdown',e=>{lx=null;bouge(e)});ph.addEventListener('pointerleave',()=>lx=null);
$('#porte').addEventListener('click',()=>{if(ralenti){ralenti=false}porte(1.15);if(innerWidth<761)ph.scrollIntoView({block:'start',behavior:'smooth'})});
new IntersectionObserver(e=>{vu=e[0].isIntersecting;if(vu){t0=0;go()}}).observe(ph);addEventListener('resize',()=>{taille();go()});window.__h={px,porte};init();
// demande
const ch={};document.querySelectorAll('.mo').forEach(m=>{const k=m.dataset.k,bs=[...m.children];ch[k]=bs[0].textContent;bs.forEach(b=>b.onclick=()=>{bs.forEach(o=>o.setAttribute('aria-pressed',o===b));ch[k]=b.textContent})});
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),j=$('#jour'),d=new Date;d.setDate(d.getDate()+1);while(d.getDay()===1||d.getDate()===1&&d.getMonth()===0)d.setDate(d.getDate()+1);j.min=iso(new Date);j.value=iso(d);
$('#f').addEventListener('submit',e=>{e.preventDefault();const R=$('#ret'),n=$('#nom'),m=$('#mail');if(!j.value){R.textContent='Choisissez un jour.';j.focus();return}const D=new Date(j.value+'T12:00');if(D.getDay()===1){R.textContent='La boutique est fermée le lundi, choisissez un autre jour.';j.focus();return}
if(!n.value.trim()){R.textContent='Il manque votre nom.';n.focus();return}if(!/^\S+@\S+\.\S+$/.test(m.value)){R.textContent='Vérifiez votre adresse email.';m.focus();return}
R.textContent='Merci '+n.value.trim()+'. Un bouquet '+(ch.ton.startsWith('comme')?ch.ton:'dans les tons '+ch.ton)+', '+ch.vase.toLowerCase()+', à retirer '+D.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'. Ceci est une démonstration, aucune demande n’est partie.'})})();
