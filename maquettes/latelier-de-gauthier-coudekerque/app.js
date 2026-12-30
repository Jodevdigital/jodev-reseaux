(()=>{const $=s=>document.querySelector(s),cv=$('#c'),film=$('#film'),bande=$('#bande'),vue=$('#vue'),root=document.documentElement;
const S=[{n:'cox',k:[125,178,176],box:[.06,.27,.88,.92],f:[.30,.70],y:.40},{n:'gt3',k:[104,196,12],box:[.0,.42,.66,.98],f:[.2,.62],y:.52},{n:'mcl',k:[232,204,30],box:[.13,.3,.9,.9],f:[.34,.66],y:.6}];
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=460,W=400,H=300;
S.forEach(s=>{const c=document.createElement('canvas');c.width=W;c.height=H;s.cv=c;s.x=c.getContext('2d',{willReadFrequently:false});s.i=0;s.u=[];s.d=true;s.x.fillRect(0,0,W,H)});
const pos=(s,t)=>{const[a,b,c,d]=s.box,n=6,r=Math.min(t,.9999)*n,l=Math.floor(r),f=r-l,g=l%2?1-f:f;return[a+(c-a)*(g*1.06-.03),b+(d-b)*(l+.5)/n+Math.sin(f*9+l)*.012]};
const br=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(.35,'rgba(255,255,255,.24)');g.addColorStop(.7,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return c})();
const st=(s,x,y,r)=>{r*=W;s.x.drawImage(br,x*W-r,y*H-r,2*r,2*r);s.d=true};
const to=(s,p)=>{const n=Math.round(p*N);if(n<s.i){s.x.fillStyle='#000';s.x.fillRect(0,0,W,H);s.i=0;s.u.forEach(u=>st(s,...u))}for(;s.i<n;s.i++){const[x,y]=pos(s,s.i/N);st(s,x,y,.115)}};
let V=[0,0],prog,U={},T={},ready=0;
if(!gl){cv.style.background='url(img/cox.webp) center/cover'}else{
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D A,Am,Ac,B,Bm,Bc;uniform vec4 ra,rb;uniform float mixv,fa,fb,time,mist,coat,ton;uniform vec2 noz,px;uniform vec3 base,ka,t0,t1;
uniform sampler2D N;float h(vec2 p){return texture2D(N,(p+.5)/256.).r;}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/256.).r;}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 teint(vec3 c,vec3 t){float l=lu(c)/lu(base);return t*min(l,1.12)+vec3(max(l-1.12,0.)*.62);}
vec3 car(sampler2D P,sampler2D M,sampler2D C,vec4 r,float full,float on){vec2 u=r.xy+v*r.zw;vec3 c=texture2D(P,u).rgb;float m=texture2D(M,u).r,cv=texture2D(C,u).r;
vec2 g=u*vec2(4.,3.);float gr=h(floor(g*520.)),gr2=ns(g*150.);
cv=max(smoothstep(.10,.72,cv+(gr-.5)*.30*(1.-abs(cv*2.-1.))+(gr2-.5)*.16*step(.02,cv)),full);
float l=lu(c);vec3 pr=(.27+.40*pow(l,.9)+(gr-.5)*.012)*vec3(1.,1.,1.015);vec3 k=c;
if(on>.5){float n=ns(g*9.)*.10+gr*.05,w=smoothstep(0.,.10,coat*1.3-u.x-n);k=mix(teint(c,t0),teint(c,t1),w);}
return mix(c,mix(pr,k,cv),m);}
void main(){vec3 a=car(A,Am,Ac,ra,fa,ton);if(mixv>0.){float e=mixv*1.16-.08,q=smoothstep(e-.004,e+.004,1.-v.y);vec3 b=car(B,Bm,Bc,rb,fb,0.);float om=smoothstep(.10,0.,abs(1.-v.y-e));a=mix(b*(1.-.55*om),a*(1.-.35*om),q);}
vec2 d=(v-noz)*vec2(px.x/px.y,1.);float q=exp(-dot(d,d)*26.);float f=ns(d*7.+vec2(time*.7,-time*.5))*.6+ns(d*19.-vec2(time*1.3,time*.4))*.4;a=mix(a,ka*.55+.42,clamp(q*f*mist,0.,.72));
gl_FragColor=vec4(a,1.);}`));
gl.linkProgram(prog);gl.useProgram(prog);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(prog,0,'p');const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
'A Am Ac B Bm Bc ra rb mixv fa fb time mist coat ton noz px base ka t0 t1'.split(' ').forEach(k=>U[k]=gl.getUniformLocation(prog,k));['A','Am','Ac','B','Bm','Bc'].forEach((k,i)=>gl.uniform1i(U[k],i));const nt=(u,l)=>{const d=new Uint8Array(65536);for(let i=0;i<65536;i++)d[i]=Math.random()*256;gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,d);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform1i(l,u)};nt(6,gl.getUniformLocation(prog,'N'));gl.activeTexture(gl.TEXTURE0);
const tex=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);return t};
const im=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
S.reduce((q,s,i)=>q.then(()=>Promise.all([im('img/'+s.n+'.webp'),im('img/'+s.n+'-m.webp')]).then(([a,m])=>{s.t=tex(a);s.m=tex(m);s.c=tex(s.cv);ready=i+1})),Promise.resolve())}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=x=>x*x*(3-2*x);
const size=()=>{const d=Math.min(devicePixelRatio||1,innerWidth<800?2:1.5);V=[cv.clientWidth,cv.clientHeight];cv.width=V[0]*d;cv.height=V[1]*d;gl&&gl.viewport(0,0,cv.width,cv.height)};addEventListener('resize',size);size();
const small=()=>V[0]<=800;
/* cadrage : zone visible = boîte (x,y,w,h) en px, l'image 4:3 la couvre */
const cad=(box,fx,fy)=>{const r=Math.max(box[2]/4,box[3]/3),w=4*r,h=3*r,ox=box[0]-(w-box[2])*fx,oy=box[1]-(h-box[3])*fy;return[-ox/w,-oy/h,V[0]/w,V[1]/h]};
let cur=0,P=[.13,0,0],mixv=0,mist=0,noz=[.5,.5],mode=0,rA,rB,last=[0,0,0],ptr=null;
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),TE=[['Turquoise Coccinelle','#7db2b0'],['Vert GT3 RS','#5cab10'],['Jaune McLaren','#d8bc12'],['Rouge GT3','#d9281c'],['Bleu 911 Turbo','#1c3a6e'],['Gris anthracite','#3b3d42']];
let t0=hex(TE[0][1]),t1=t0,coat=1.2,cible=1.2;
const lum=c=>(.3*c[0]+.59*c[1]+.11*c[2]);
const pose=h=>{t0=t1;t1=hex(h);coat=0;cible=1.2;root.style.setProperty('--t',h);root.style.setProperty('--tw',lum(t1)>125?'#111':'#fff')};
$('#pots').innerHTML=TE.map((t,i)=>`<label style="--q:${t[1]};--w:${lum(hex(t[1]))>125?'#111':'#fff'}"><input type="radio" name="t" value="${t[1]}"${i?'':' checked'}><span>${t[0]}</span></label>`).join('');
$('#pots').addEventListener('change',e=>pose(e.target.value));$('#libre').addEventListener('input',e=>{document.querySelectorAll('#pots input').forEach(i=>i.checked=false);pose(e.target.value)});
root.style.setProperty('--t',TE[0][1]);
const txs=[...document.querySelectorAll('.tx')];
const scene=()=>{const h=innerHeight,r=film.getBoundingClientRect(),L=film.offsetHeight-h,p=cl(-r.top/L)*3;const vr=vue.getBoundingClientRect();
mode=vr.top<h&&r.bottom<h*.2?1:0;if(mode)return;
const i=Math.min(2,Math.floor(p)),q=p-i;cur=i;mixv=i<2?cl((q-.84)/.16):0;
P=S.map((s,j)=>j<i?1:j>i?.13:.13+.87*cl(q/.76))};
const cam=(s,p)=>{const sm=small(),b=bande.offsetHeight,box=[0,0,V[0],innerHeight-b+(sm?0:innerHeight*.06)];const f=s.f[0]+(s.f[1]-s.f[0])*ss(p);return cad(box,sm?f:.5,s.y)};
const inv=(r,x,y)=>[r[0]+x/V[0]*r[2],r[1]+y/V[1]*r[3]];
const paint=(e)=>{if(mode||e.clientY>innerHeight-bande.offsetHeight)return;const s=S[cur],[x,y]=inv(rA,e.clientX,e.clientY),n=ptr&&performance.now()-ptr[2]<120?Math.min(14,Math.ceil(Math.hypot(x-ptr[0],y-ptr[1])/.02)):1;for(let i=1;i<=n;i++){const a=ptr&&n>1?[ptr[0]+(x-ptr[0])*i/n,ptr[1]+(y-ptr[1])*i/n]:[x,y];const u=[a[0],a[1],small()?.085:.08];s.u.push(u);if(s.u.length>900)s.u.shift();st(s,...u)}ptr=[x,y,performance.now()];noz=[e.clientX/V[0],e.clientY/V[1]];mist=.95};
addEventListener('pointermove',e=>{if(rA&&(e.pointerType==='mouse'?!e.target.closest('a,form'):1)&&scrollY<film.offsetHeight-innerHeight*.5)paint(e)},{passive:true});
const up=(u,s)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.activeTexture(gl.TEXTURE1+u);gl.bindTexture(gl.TEXTURE_2D,s.m);gl.activeTexture(gl.TEXTURE2+u);gl.bindTexture(gl.TEXTURE_2D,s.c);if(s.d){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s.cv);s.d=false}};
let pt=0,sm=P.slice(),vis='';
const frame=t=>{requestAnimationFrame(frame);const dt=Math.min(.05,(t-pt)/1000);pt=t;scene();
for(let j=0;j<3;j++)sm[j]+=(P[j]-sm[j])*(calm?1:1-Math.exp(-dt*7));
const a=S[cur],pc=sm[cur],K=a.k;const k=`rgb(${K})`;if(vis!==k){vis=k;root.style.setProperty('--k',k);root.style.setProperty('--e',lum(K)>120?'#111214':'#fff')}
const it=mixv>.5?Math.min(2,cur+1):cur;txs.forEach((x,i)=>x.classList.toggle('on',i===it));bande.style.setProperty('--p',mixv>.5?.13:pc.toFixed(4));
if(it!==cur){const k2=`rgb(${S[it].k})`;root.style.setProperty('--k',k2);vis=k2}
if(!gl||!ready)return;const top=film.getBoundingClientRect(),vr=vue.getBoundingClientRect();if(!mode&&top.bottom<0)return;if(mode&&vr.bottom<0)return;
coat+=(cible-coat)*(1-Math.exp(-dt*1.9));mist*=Math.exp(-dt*3.2);
if(mode){const b=small()?[0,vr.top,V[0],vr.height]:[0,Math.min(0,vr.top)*0,vr.width,innerHeight];rA=cad(b,small()?.42:.38,.6);up(0,S[0]);if(coat<1.05){noz=[(coat*1.18-rA[0])/rA[2],(.62-rA[1])/rA[3]];mist=.7}
gl.uniform1f(U.ton,1);gl.uniform1f(U.fa,1);gl.uniform1f(U.mixv,0);gl.uniform3fv(U.ka,t1.map(v=>v/255))}
else{to(a,cl(pc));rA=cam(a,cl(pc));up(0,a);gl.uniform1f(U.ton,0);gl.uniform1f(U.fa,cl((pc-.93)/.07));gl.uniform1f(U.mixv,mixv);
if(mixv>0&&S[cur+1].t){const b=S[cur+1];to(b,cl(sm[cur+1]));rB=cam(b,cl(sm[cur+1]));up(3,b);gl.uniform4fv(U.rb,rB);gl.uniform1f(U.fb,0)}else if(mixv>0)gl.uniform1f(U.mixv,0);
const v=Math.abs(pc-last[cur]);if(v>.0004&&pc<.985){const[x,y]=pos(a,pc);noz=[(x-rA[0])/rA[2],(y-rA[1])/rA[3]];mist=Math.min(.95,mist+v*30)}last=sm.slice();gl.uniform3fv(U.ka,K.map(v=>v/255))}
gl.uniform4fv(U.ra,rA);gl.uniform1f(U.coat,coat);gl.uniform3fv(U.t0,t0.map(v=>v/255));gl.uniform3fv(U.t1,t1.map(v=>v/255));gl.uniform3f(U.base,.506,.69,.69);gl.uniform1f(U.time,t/1000%600);gl.uniform1f(U.mist,calm?0:mist);gl.uniform2fv(U.noz,noz);gl.uniform2fv(U.px,V);gl.drawArrays(gl.TRIANGLES,0,3)};
requestAnimationFrame(frame);window.__g={S,cad,get r(){return ready}};
$('#f').addEventListener('submit',e=>{e.preventDefault();const r=$('#ret'),m=$('#mail'),a=$('#auto');if(!a.value.trim()){r.textContent='Dites-nous quelle voiture vous avez.';a.focus();return}if(!/^\S+@\S+\.\S+$/.test(m.value)){r.textContent='Il manque une adresse email valable pour vous répondre.';m.focus();return}
const c=document.querySelector('#pots input:checked');r.textContent=`Demande prête : ${a.value.trim()}, ${$('#trav').value.toLowerCase()}, teinte ${c?c.nextElementSibling.textContent:$('#libre').value}. Ceci est une maquette, rien n’a été envoyé.`})})();
