const C=[['iguane',0,'Le Mat'],['nuit',2,'La Papesse'],['geisha',3,'L’Impératrice'],['aigle',4,'L’Empereur'],['roses',6,'L’Amoureux'],['bart',7,'Le Chariot'],['plume',8,'La Justice'],['ermite',9,'L’Hermite'],['barre',10,'La Roue de Fortune'],['force',11,'La Force'],['temps',12,'Le Pendu'],['mort',13,'L’Arcane sans nom'],['coeur',14,'Tempérance'],['loup',15,'Le Diable'],['feu',16,'La Maison Dieu'],['lune',18,'La Lune'],['soleil',19,'Le Soleil'],['oeil',20,'Le Jugement']];
const A=[[5,'Le Chariot','Jean Bart, sabre levé devant le drapeau de Dunkerque. Il tient sur un avant-bras.'],
[8,'La Roue de Fortune','Une barre, une ancre et trois mots latins : la chance sourit aux audacieux.'],
[15,'La Lune','Dans le vrai tarot, des chiens hurlent sous la lune. Ici, c’est un loup.'],
[9,'La Force','Un lion dans les fleurs. La carte dit la même chose depuis des siècles.'],
[11,'L’Arcane sans nom','La treizième carte ne dit jamais son nom. Elle parle de changement, et c’est le numéro du salon.']];
const $=s=>document.querySelector(s),N=C.length,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#arcs').innerHTML=A.map(a=>`<div><h2>${a[1]}</h2><p>${a[2]}</p></div>`).join('');const arcs=[...$('#arcs').children];

/* ---------- le jeu de cartes, en WebGL ---------- */
(async()=>{
const cv=$('#c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}),sec=$('#jeu');
if(!gl){sec.classList.add('plat');return}
const FOV=28*Math.PI/180,H=1.6,D=.42,NS=24,NT=8;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pg=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const VS=`in vec2 a;uniform mat4 V,L;uniform mat3 R;uniform vec3 T;uniform float K,S;out vec2 uv;out vec3 n,w;out vec4 l;
void main(){vec2 q=a*vec2(1.,1.6)*S;vec3 p=vec3(q,0.);vec3 m=vec3(0,0,1);if(abs(K)>.001){p.x=sin(K*q.x)/K;p.z=(1.-cos(K*q.x))/K;m=vec3(-sin(K*q.x),0.,cos(K*q.x));}
w=R*p+T;n=R*m;uv=a+.5;l=L*vec4(w,1);gl_Position=V*vec4(w,1);}`;
const COM=`uniform sampler2DShadow Z;in vec4 l;uniform vec3 E,F;
float omb(float b){vec3 q=l.xyz/l.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float s=0.,a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.),t=float(i)*2.4+a;s+=texture(Z,vec3(q.xy+vec2(cos(t),sin(t))*r*vec2(.0035,.0062),q.z-b));}return s/12.;}
float lum(vec3 w){vec2 d=(w.xy-F.xy)/vec2(F.z,2.6);return exp(-dot(d,d)*.9);}`;
const pc=pg(VS,COM+`in vec2 uv;in vec3 n,w;uniform sampler2DArray X;uniform float I,B;out vec4 o;
void main(){vec2 q=abs((uv-.5)*vec2(1.,1.6))-vec2(.5,.8)+.05;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.05,fw=max(fwidth(d),.0006),al=cl_;
vec3 N=normalize(n);bool f=dot(N,E-w)>0.;vec2 t=vec2(uv.x,1.-uv.y);if(!f){N=-N;t.x=1.-t.x;}
vec3 c=texture(X,vec3(t,f?I:${N}.)).rgb;c*=c;
vec3 Ld=normalize(vec3(-.45,.75,1.25)),Vd=normalize(E-w),Hh=normalize(Ld+Vd);float s=omb(.0016);
float df=max(dot(N,Ld),0.);float g=mix(lum(w),1.,B);
vec3 r=c*(.16+1.02*df*mix(.18,1.,s))*mix(.13,1.,g)*(1.+.32*B);
float fr=pow(1.-max(dot(N,Vd),0.),4.);r+=(pow(max(dot(N,Hh),0.),70.)*.22+fr*.10)*s*g;
r*=mix(.72,1.,smoothstep(0.,.012,-d));o=vec4(pow(r,vec3(.5)),al);}`.replace('cl_','1.-smoothstep(-fw,fw*.2,d)'));
const pt=pg(`in vec2 a;uniform mat4 V,L;out vec3 w;out vec4 l;void main(){w=vec3(a.x*40.,a.y*24.,0.);l=L*vec4(w,1);gl_Position=V*vec4(w,1);}`,COM+`in vec3 w;uniform sampler2D M;uniform float G;out vec4 o;
void main(){vec2 u=vec2(w.x/9.2+.5,w.y/3.4+.5);vec3 c=texture(M,u).rgb;c=pow(c,vec3(2.4))*.2;float e=smoothstep(2.3,.5,abs(w.y))*smoothstep(7.4,4.,abs(w.x));vec3 b=vec3(.0055,.006,.0068);
float s=omb(.0012);vec3 r=mix(b,c+b,e)*mix(.10,1.,s)*(.10+1.1*lum(w))*G;o=vec4(pow(r,vec3(.5)),1);}`);
const pz=pg(`in vec2 a;uniform mat4 L;uniform mat3 R;uniform vec3 T;uniform float K,S;void main(){vec2 q=a*vec2(1.,1.6)*S;vec3 p=vec3(q,0.);if(abs(K)>.001){p.x=sin(K*q.x)/K;p.z=(1.-cos(K*q.x))/K;}gl_Position=L*vec4(R*p+T,1);}`,`void main(){}`);
const vb=[],ib=[];for(let y=0;y<=NT;y++)for(let x=0;x<=NS;x++)vb.push(x/NS-.5,y/NT-.5);for(let y=0;y<NT;y++)for(let x=0;x<NS;x++){const k=y*(NS+1)+x;ib.push(k,k+1,k+NS+1,k+1,k+NS+2,k+NS+1)}
const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vb),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ib),gl.STATIC_DRAW);
/* ombre portée */
const ZT=2048,zt=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,zt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,ZT,ZT);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zt,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
/* images */
const TW=innerWidth<700?512:640,TH=TW*1.6|0,ld=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tx);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(TH))+1,gl.RGBA8,TW,TH,N+1);
gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
const k2=document.createElement('canvas');k2.width=TW;k2.height=TH;const g2=k2.getContext('2d',{willReadFrequently:true});
const met=(im,i)=>{g2.drawImage(im,0,0,TW,TH);gl.activeTexture(gl.TEXTURE0);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,TW,TH,1,gl.RGBA,gl.UNSIGNED_BYTE,k2)};
met(await ld('img/c-dos.webp'),N);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
const mt=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,await ld('img/film.webp'));gl.generateMipmap(gl.TEXTURE_2D);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.MIRRORED_REPEAT);
Promise.all(C.map((c,i)=>ld(`img/c-${c[0]}.webp`).then(im=>met(im,i)))).then(()=>{gl.activeTexture(gl.TEXTURE0);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);sale=1});
/* petites maths */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const nz=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vue=(e,f,u)=>{const z=f.map(x=>-x),x=nz(cx(u,z)),y=cx(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1])};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qa=(x,y,z,t)=>{const s=Math.sin(t/2);return[x*s,y*s,z*s,Math.cos(t/2)]};
const sl=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(x=>-x);d=-d}if(d>.9995)return nz(a.map((x,i)=>mix(x,b[i],t)));const o=Math.acos(d),s=Math.sin(o);return a.map((x,i)=>(Math.sin((1-t)*o)*x+Math.sin(t*o)*b[i])/s)};
const m3=q=>{const[x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)])};
/* lumière */
const Lf=nz([.45,-.75,-1.25]),Lv=vue(Lf.map(x=>-x*9),Lf,[0,1,0]),Lo=new Float32Array([1/6.6,0,0,0,0,1/3.8,0,0,0,0,-1/12,0,0,0,-.4,1]),LM=mul(Lo,Lv);
let W=0,Hh=0,sale=1,t=0,vu=1,px=0,py=0,sx=0,sy=0,T0=performance.now();
const taille=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=cv.width=r.width*d|0;Hh=cv.height=r.height*d|0;sale=1};new ResizeObserver(taille).observe(cv);
new IntersectionObserver(e=>{vu=e[0].isIntersecting;sale=1}).observe(sec);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5}});
const FIN=9.4;const but=()=>{const r=sec.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))*FIN};
const X0=i=>(i-(N-1)/2)*D;
function dessin(now){
 const as=W/Hh,po=as<.9,tg=Math.tan(FOV/2);
 /* caméra */
 const a=ss(.35,1.5,t),onde=ss(1.95,3.35,t),mj=ss(3.7,4.3,t);
 const dHero=po?1.6/(2*tg*.47):1.6/(2*tg*.70),lar=po?2.75:10,dRub=lar/(2*tg*as);
 const dX=mix(0,X0(N-1),ss(.35,1.1,t)),hX=mix(X0(N-1),X0(0)+.6,ss(1.1,1.95,t)),suit=po?(t<1.1?dX:t<1.95?hX:mix(X0(0)+.6,X0(N-1)-.9,onde)):0;
 let cxx=po?suit:mix(0,-.5*onde,a),dist=mix(dHero,dRub,a),pit=mix(0,po?.42:.62,a);cxx=mix(cxx,-.5,mj);dist=mix(dist,po?9.5:dRub*.86,mj);
 const tgt=[cxx,mix(0,po?-.25:-.05,a)+(po?0:1.02*mj),mix(.35,0,a)],fw=[0,Math.sin(pit),-Math.cos(pit)],up=[0,Math.cos(pit),Math.sin(pit)],eye=tgt.map((v,i)=>v-fw[i]*dist);
 const n=.3,f=60,P=new Float32Array([1/(tg*as),0,0,0,0,1/tg,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]),V=mul(P,vue(eye,fw,up));
 /* cartes */
 const pos=[];const deckX=mix(0,X0(N-1),ss(.35,1.1,t)),main=mix(X0(N-1),X0(0),ss(1.1,1.95,t)),lev=1-ss(.35,1.05,t);
 const osc=calme?0:Math.sin(now/1700)*.05;
 for(let i=0;i<N;i++){
  const w=cl(onde*(N+7)/7-i/7),th=mix(.022,Math.PI-.022,w*w*(3-2*w)),K=Math.sin(th)*.55*(1-Math.abs(w-.5)*.6);
  const hx=t<1.1?deckX:Math.max(X0(i),main),pile=t<1.1?1:cl((hx-X0(i))/D);
  let p=[hx-.5+.5*Math.cos(th),0,.5*Math.sin(th)+.006+(N-i)*.0045*pile],q=qa(0,1,0,Math.PI-th);
  if(t<1.1){p[0]=deckX-.5*(1-lev)+.5*(1-lev)*Math.cos(th);const e=(N-i)*.005;const r=qm(qa(0,1,0,(sx*.5+osc)*lev),qa(1,0,0,(sy*.4+osc*.5)*lev));
   const m=m3(r);p[0]+=m[6]*e*lev;p[1]+=m[7]*e*lev;p[2]=mix(p[2],.35+m[8]*e,lev);q=qm(r,q)}
  let br=0;
  for(let j=0;j<A.length;j++)if(A[j][0]===i){const s=4+j*1.02,k=ss(s-.45,s+.05,t)*(1-ss(s+.68,s+1.12,t));if(k>0){
   const dc=po?5.3:3.95,ox=po?0:.66,oy=po?.40:-.03,rt=[1,0,0],cb=eye.map((v,z)=>v+fw[z]*dc+rt[z]*ox+up[z]*oy);
   const dv=(t-s-.3),qc=qm(qa(1,0,0,pit),qm(qa(0,1,0,-dv*.55+sx*.35),qa(1,0,0,sy*.25)));
   p=p.map((v,z)=>mix(v,cb[z],k));p[1]-=Math.sin(k*Math.PI)*.35;q=sl(q,qc,k);br=k}}
  pos.push({p,R:m3(q),K:K*(1-br),i,br});
 }
 /* passe ombre */
 gl.bindVertexArray(va);gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,ZT,ZT);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pz.p);gl.uniformMatrix4fv(pz.u.L,false,LM);
 for(const c of pos){if(c.br>.5)continue;gl.uniformMatrix3fv(pz.u.R,false,c.R);gl.uniform3fv(pz.u.T,c.p);gl.uniform1f(pz.u.K,c.K);gl.uniform1f(pz.u.S,.995);gl.drawElements(gl.TRIANGLES,ib.length,gl.UNSIGNED_SHORT,0)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,Hh);gl.clearColor(.02,.02,.022,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const F=[mix(0,po?cxx:mix(X0(0),X0(N-1),t<2?.5:onde*.6+.2),a),0,mix(2.2,po?2.4:5.2,a)],som=mix(.42,1-.72*mj,a);
 gl.useProgram(pt.p);gl.uniformMatrix4fv(pt.u.V,false,V);gl.uniformMatrix4fv(pt.u.L,false,LM);gl.uniform3fv(pt.u.F,F);gl.uniform1i(pt.u.M,1);gl.uniform1i(pt.u.Z,2);gl.uniform1f(pt.u.G,som);gl.drawElements(gl.TRIANGLES,ib.length,gl.UNSIGNED_SHORT,0);
 gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.useProgram(pc.p);gl.uniformMatrix4fv(pc.u.V,false,V);gl.uniformMatrix4fv(pc.u.L,false,LM);gl.uniform3fv(pc.u.E,eye);gl.uniform1i(pc.u.X,0);gl.uniform1i(pc.u.Z,2);gl.uniform1f(pc.u.S,1);
 const F2=[F[0],mix(0,-6.5,mj),F[2]];
 for(const c of pos){gl.uniform3fv(pc.u.F,F2);gl.uniformMatrix3fv(pc.u.R,false,c.R);gl.uniform3fv(pc.u.T,c.p);gl.uniform1f(pc.u.K,c.K);gl.uniform1f(pc.u.I,c.i);gl.uniform1f(pc.u.B,c.br);gl.drawElements(gl.TRIANGLES,ib.length,gl.UNSIGNED_SHORT,0)}
 gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
}
const h=$('#t0'),hb=$('#t0b'),l1=$('#t1');
const textes=()=>{const o=1-ss(.15,.6,t);h.style.opacity=hb.style.opacity=o;h.style.setProperty('--e',t);l1.style.opacity=ss(2.6,3,t)*(1-ss(3.6,3.85,t));arcs.forEach((e,j)=>{const s=4+j*1.02,k=ss(s-.18,s+.08,t)*(1-ss(s+.62,s+.82,t));e.style.opacity=k;e.style.visibility=k>.01?'visible':'hidden'})};
sec.classList.add('pret');
window.__va=v=>{t=v;textes();dessin(0)};
t=but();const boucle=now=>{requestAnimationFrame(boucle);if(!vu||!W)return;const b=but(),d=b-t;t=calme||Math.abs(d)>3?b:t+d*.14;sx+=(px-sx)*.07;sy+=(py-sy)*.07;const bouge=Math.abs(d)>.0004||Math.abs(px-sx)+Math.abs(py-sy)>.0006||(t<.9&&!calme);if(!bouge&&!sale)return;sale=0;textes();dessin(now)};requestAnimationFrame(boucle);
})();

/* ---------- le tirage ---------- */
const M=$('#main'),P=$('#pose'),res=$('#res'),txt0=res.textContent;let pris=[];
const pd=(c,b='')=>`<span class="v"><img src="img/c-${c[0]}.webp" alt="${c[2]}" ${b} width="640" height="1024"></span><span class="r"><img src="img/c-dos.webp" alt="" width="640" height="1024"></span>`;
const melange=()=>{const o=C.map((_,i)=>i);for(let i=N-1;i;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return o};
const poser=()=>{pris=[];P.querySelectorAll('button').forEach(b=>b.remove());M.innerHTML='';melange().forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.className='k';b.dataset.i=k;b.style.setProperty('--n',i-(N-1)/2);b.setAttribute('aria-label','Tirer la carte '+(i+1));b.innerHTML=pd(C[k]);b.onclick=()=>tirer(b);M.append(b)});dire()};
const liste=()=>pris.map(i=>C[i][2]);
const dire=()=>{const l=liste();res.textContent=l.length?(l.length<3?`${l.join(', ')}. Encore ${3-l.length===1?'une carte':'deux cartes'}.`:`${l[0]}, ${l[1]}, ${l[2]}. On les garde sous la main pour votre rendez-vous.`):txt0;M.classList.toggle('fini',l.length>2);const k=$('#kept');k.hidden=!l.length;k.textContent=l.length?'Vos cartes : '+l.join(', '):''};
function tirer(b){if(pris.length>2||b.classList.contains('ici'))return;const s=P.children[pris.length],i=+b.dataset.i,av=b.getBoundingClientRect(),cx0=av.left+av.width/2,cy0=av.top+av.height/2,la=b.offsetWidth,an=(+b.style.getPropertyValue('--n'))*(innerWidth<700?3.1:3.6);
 pris.push(i);b.classList.add('ici');b.setAttribute('aria-label',C[i][2]);s.append(b);const ap=s.getBoundingClientRect(),dx=cx0-ap.left-ap.width/2,dy=cy0-ap.top-ap.height/2,e=la/ap.width;
 if(!calme)b.animate([{transform:`translate(${dx}px,${dy}px) scale(${e}) rotate(${an}deg) rotateY(180deg)`},{transform:`translate(${dx*.35}px,${dy*.3-40}px) scale(${(1+e)/2*1.08}) rotate(${an*.2}deg) rotateY(100deg)`,offset:.55},{transform:'none'}],{duration:900,easing:'cubic-bezier(.3,.1,.2,1)'});dire()}
$('#bat').onclick=poser;poser();
const G=$('#grille');$('#tout').onclick=e=>{if(!G.children.length)G.innerHTML=C.map(c=>`<img src="img/c-${c[0]}.webp" alt="${c[1]}, ${c[2]}" loading="lazy" width="640" height="1024">`).join('');G.hidden=!G.hidden;e.target.setAttribute('aria-expanded',!G.hidden);e.target.textContent=G.hidden?'Voir tout le jeu':'Ranger le jeu'};

/* ---------- la carte du client ---------- */
const ch=(id,n,L)=>{$(id).innerHTML=L.map((x,i)=>`<label><input type="radio" name="${n}" value="${x}" ${i?'':'checked'}><span>${x}</span></label>`).join('')};
ch('#end','en',['Avant-bras','Bras','Main','Mollet','Dos','Ailleurs']);ch('#tai','ta',['pièce de monnaie','carte à jouer','main ouverte','manche entière']);
const nc=$('#nomc');$('#idee').oninput=e=>{nc.textContent=e.target.value.trim()||'Votre carte'};
$('#img').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=$('#ins');im.src=URL.createObjectURL(f);im.hidden=false;$('#fi').textContent='Changer de photo';$('#ma').classList.add('ph')};
const ma=$('#ma');if(!calme&&matchMedia('(hover:hover)').matches)$('#rdv').addEventListener('pointermove',e=>{const r=ma.getBoundingClientRect();ma.style.transform=`perspective(1200px) rotateY(${cl((e.clientX-r.left-r.width/2)/innerWidth,-1,1)*16}deg) rotateX(${-cl((e.clientY-r.top-r.height/2)/innerHeight,-1,1)*10}deg)`});
$('#f').onsubmit=e=>{e.preventDefault();const v=s=>$(s).value.trim(),r=$('#ret'),er=!v('#idee')?['#idee','Dites en quelques mots ce que vous voulez porter.']:!v('#nom')?['#nom','Il manque votre prénom.']:!/^\S+@\S+\.\S+$/.test(v('#mail'))?['#mail','L’adresse email ne semble pas complète.']:0;
 if(er){r.textContent=er[1];$(er[0]).focus();return}
 const en=$('[name=en]:checked').value.toLowerCase(),l=liste();r.textContent=`Merci ${v('#nom')}. Votre demande : « ${v('#idee')} », ${en==='ailleurs'?'emplacement à voir ensemble':en}, taille d’une ${$('[name=ta]:checked').value}${l.length?', avec '+l.join(', ')+' comme inspiration':''}. Ceci est une démonstration, rien n’a été envoyé.`};
