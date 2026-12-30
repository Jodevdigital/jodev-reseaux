(()=>{const $=s=>document.querySelector(s),cv=$('#caf'),sec=$('.tasse'),ph=[...document.querySelectorAll('.ph img')],mots=[...document.querySelectorAll('.mots>div')];
let p=0,lait=0;const doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* un vrai fluide : vitesse, pression, lait dilué dans le café */
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});let F=null;
if(gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))){
const V='#version 300 es\nprecision highp float;in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}',H='#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform vec2 t;';
const vs=gl.createShader(gl.VERTEX_SHADER);gl.shaderSource(vs,V);gl.compileShader(vs);
const P=src=>{const f=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(f,H+src);gl.compileShader(f);if(!gl.getShaderParameter(f,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(f));const q=gl.createProgram();gl.attachShader(q,vs);gl.attachShader(q,f);gl.bindAttribLocation(q,0,'a');gl.linkProgram(q);const u={};for(let i=0;i<gl.getProgramParameter(q,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(q,i).name;u[n]=gl.getUniformLocation(q,n)}return{q,u}};
const adv=P('uniform sampler2D U,S;uniform float dt,d,cib,rel;uniform float A;void main(){vec2 c=v-dt*texture(U,v).xy*vec2(1./A,1.);vec4 s=texture(S,c)/(1.+d*dt);o=s+(cib-s)*rel;o.a=1.;}'),
spl=P('uniform sampler2D S;uniform vec2 c;uniform vec3 k;uniform float r,A;void main(){vec2 q=v-c;q.x*=A;o=vec4(texture(S,v).xyz+k*exp(-dot(q,q)/r),1.);}'),
div=P('uniform sampler2D U;void main(){float L=texture(U,v-vec2(t.x,0)).x,R=texture(U,v+vec2(t.x,0)).x,B=texture(U,v-vec2(0,t.y)).y,T=texture(U,v+vec2(0,t.y)).y;vec2 c=texture(U,v).xy;if(v.x-t.x<0.)L=-c.x;if(v.x+t.x>1.)R=-c.x;if(v.y-t.y<0.)B=-c.y;if(v.y+t.y>1.)T=-c.y;o=vec4(.5*(R-L+T-B),0,0,1);}'),
jac=P('uniform sampler2D Q,D;void main(){o=vec4((texture(Q,v-vec2(t.x,0)).x+texture(Q,v+vec2(t.x,0)).x+texture(Q,v-vec2(0,t.y)).x+texture(Q,v+vec2(0,t.y)).x-texture(D,v).x)*.25,0,0,1);}'),
gra=P('uniform sampler2D Q,U;void main(){vec2 g=vec2(texture(Q,v+vec2(t.x,0)).x-texture(Q,v-vec2(t.x,0)).x,texture(Q,v+vec2(0,t.y)).x-texture(Q,v-vec2(0,t.y)).x);o=vec4(texture(U,v).xy-g*.5,0,1);}'),
rot=P('uniform sampler2D U;uniform float dt,e;float w(vec2 p){return texture(U,p+vec2(t.x,0)).y-texture(U,p-vec2(t.x,0)).y-texture(U,p+vec2(0,t.y)).x+texture(U,p-vec2(0,t.y)).x;}void main(){float c=w(v);vec2 g=vec2(abs(w(v+vec2(0,t.y)))-abs(w(v-vec2(0,t.y))),abs(w(v+vec2(t.x,0)))-abs(w(v-vec2(t.x,0))));g/=length(g)+1e-4;g*=e*c*vec2(1,-1);o=vec4(texture(U,v).xy+g*dt,0,1);}'),
aff=P(`uniform sampler2D S;uniform float b,A,mob;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec3 ton(float m){m=clamp(m,0.,1.);vec3 c=mix(vec3(.075,.035,.018),vec3(.235,.105,.045),smoothstep(0.,.16,m));c=mix(c,vec3(.50,.275,.13),smoothstep(.12,.38,m));c=mix(c,vec3(.745,.52,.31),smoothstep(.34,.6,m));c=mix(c,vec3(.89,.755,.58),smoothstep(.55,.8,m));return mix(c,vec3(.965,.915,.835),smoothstep(.76,1.,m));}
void main(){float m=texture(S,v).x;vec2 e=t*1.5;float dx=texture(S,v+vec2(e.x,0)).x-texture(S,v-vec2(e.x,0)).x,dy=texture(S,v+vec2(0,e.y)).x-texture(S,v-vec2(0,e.y)).x;
float z=mob>.5?smoothstep(.56,.46,v.y):smoothstep(.62,.30,v.x)*smoothstep(.95,.6,abs(v.y-.45)*2.);m=mix(m,b,.62*z);
vec3 c=ton(m);vec3 N=normalize(vec3(-dx*2.2,-dy*2.2,1.));vec3 L=normalize(vec3(-.4,.6,.75));float s=dot(N,L)/.75;c*=mix(1.,clamp(s,.6,1.35),.55*(1.-.6*z));
float sp=pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),60.);c+=sp*.05*(1.-b);
c*=1.06-.28*dot((v-.5)*vec2(1.,.9),(v-.5)*vec2(1.,.9))*2.;c+=(h(gl_FragCoord.xy)-.5)*.018;o=vec4(c,1);}`);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const T=(w,h)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);for(const[k,z]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,z);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{x,f,w,h}},DD=(w,h)=>({a:T(w,h),b:T(w,h),s(){[this.a,this.b]=[this.b,this.a]}});
let A,U,S,Q,D;const tail=()=>{const d=Math.min(devicePixelRatio||1,1.5);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;A=cv.width/cv.height;const n=(b)=>A>1?[Math.round(b*A),b]:[b,Math.round(b/A)];const[w,h]=n(128),[W,G]=n(innerWidth<900?384:640);U=DD(w,h);Q=DD(w,h);D=T(w,h);S=DD(W,G)};
const run=(P,cible,tex,vals)=>{gl.useProgram(P.q);let i=0;for(const k in tex){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[k].x);gl.uniform1i(P.u[k],i++)}for(const k in vals){const z=vals[k];if(Array.isArray(z))gl['uniform'+z.length+'fv'](P.u[k],z);else gl.uniform1f(P.u[k],z)}gl.bindFramebuffer(gl.FRAMEBUFFER,cible?cible.f:null);gl.viewport(0,0,cible?cible.w:cv.width,cible?cible.h:cv.height);gl.drawArrays(gl.TRIANGLES,0,3)};
const goutte=(x,y,vx,vy,m,r)=>{run(spl,U.b,{S:U.a},{c:[x,y],k:[vx,vy,0],r:r*1.6,A});U.s();if(m){run(spl,S.b,{S:S.a},{c:[x,y],k:[m,0,0],r,A});S.s()}};
const pas=(dt,cib)=>{const t=[1/U.a.w,1/U.a.h];run(rot,U.b,{U:U.a},{t,dt,e:7});U.s();run(adv,U.b,{U:U.a,S:U.a},{t,dt,d:.55,cib:0,rel:0,A});U.s();run(div,D,{U:U.a},{t});for(let i=0;i<14;i++){run(jac,Q.b,{Q:Q.a,D},{t});Q.s()}run(gra,U.b,{Q:Q.a,U:U.a},{t});U.s();run(adv,S.b,{U:U.a,S:S.a},{t,dt,d:0,cib,rel:.006,A});S.s()};
tail();addEventListener('resize',()=>{if(Math.abs(cv.clientWidth*Math.min(devicePixelRatio||1,1.5)-cv.width)>2){tail();for(let i=0;i<8;i++)versee()}});
let g=0;const versee=(s=1)=>{g+=2.4;const x=.12+.8*((Math.sin(g*3.1)+1)/2),y=.1+.8*((Math.sin(g*1.7+1)+1)/2),a=g*1.9;goutte(x,y,Math.cos(a)*1.1*s,Math.sin(a)*1.1*s,(b0<.5?.42:b0<.8?.28:-.16)*s,.0035)};let b0=.05;
F={pas:(dt,b,verse)=>{b0=b;if(verse)versee(verse);pas(dt,b);run(aff,null,{S:S.a},{t:[1/S.a.w,1/S.a.h],b,A,mob:innerWidth<900?1:0})},goutte,cale:b=>{for(let i=0;i<70;i++){b0=b;if(i%6==0)versee(.9);pas(.016,b)}}};
F.cale(.06);
let lx,ly;const bouge=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;if(lx!==undefined&&y>0&&y<1)goutte(x,y,(x-lx)*70*A,(y-ly)*70,b0<.6?.03:-.02,.0022);lx=x;ly=y};addEventListener('pointermove',e=>{if(sec.getBoundingClientRect().bottom>0)bouge(e)});cv.addEventListener('touchmove',e=>bouge(e.touches[0]),{passive:true});cv.addEventListener('touchstart',()=>{lx=undefined},{passive:true})}
else{cv.style.background='#2a140a'}
const N=[.05,.05,.24,.48,.8,.97],niv=q=>{const P=[0,.2,.4,.58,.76,.92];for(let i=1;i<6;i++)if(q<=P[i]){const k=(q-P[i-1])/(P[i]-P[i-1]),s=k*k*(3-2*k);return N[i-1]+(N[i]-N[i-1])*s}return N[5]};
const FP=[[0,.3],[.3,.66],[.66,.84],[.84,2]];let der=0,t0=performance.now(),vis=true;
const boucle=t=>{const r=sec.getBoundingClientRect(),m=sec.offsetHeight-innerHeight,c=Math.max(0,Math.min(1,-r.top/m));p+=(c-p)*.14;const dt=Math.min(.022,(t-t0)/1000||.016);t0=t;
if(r.bottom>0){const b=niv(p);lait=b;const v=Math.abs(p-der);if(F){if(!doux||v>0)F.pas(dt,b,v>.0006?Math.min(1,v*160):(Math.random()<.02?.35:0))}der=p;
mots.forEach(e=>{const a=+e.dataset.a,z=+e.dataset.b,k=Math.max(0,Math.min(1,Math.min((p-a)/.03,(z-p)/.03)));e.style.opacity=k;e.style.visibility=k>.01?'visible':'hidden';e.style.color=b>.55?'#1b100b':'#fbf1e3'});
ph.forEach((e,i)=>{e.style.opacity=i===0?1:Math.max(0,Math.min(1,(p-FP[i][0]+.012)/.024))})}
requestAnimationFrame(boucle)};requestAnimationFrame(boucle);
/* les cafés de leur carte */
const O=[['Le Mélange Corsé','50 % robusta du Brésil, 50 % arabica d\'Éthiopie. Mélange de caractère.',['cacao','cacahuète','amande','pain grillé']],['Brésil Conillon','100 % robusta. Café de caractère, brut et généreux.',['cacahuète','pain grillé','cacao']],['Éthiopie Boji Wollega','100 % arabica. Café de caractère et généreux.',['cacao','céréales']],['Nicaragua El Toston','100 % arabica. Café dessert gourmand et fruité, idéal en filtre.',['chocolat noir','caramel','cerise','fraise']],['Papouasie-Nouvelle-Guinée Raggiana','100 % arabica. Café de caractère, pour l\'expresso.',['caramel','cacao','amande','noix de macadamia']]];
$('#orig').innerHTML=O.map(o=>`<li><b>${o[0]}</b><span>${o[1]}</span><span>Notes de ${o[2].join(', ')}</span></li>`).join('');
$('#notes').innerHTML=[...new Set(O.flatMap(o=>o[2]))].map(n=>`<button type="button" aria-pressed="false">${n}</button>`).join('');
$('#notes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';document.querySelectorAll('#notes button').forEach(x=>x.setAttribute('aria-pressed',x===b&&on));document.querySelectorAll('#orig li').forEach((l,i)=>l.classList.toggle('non',on&&!O[i][2].includes(b.textContent)))};
$('#f').onsubmit=e=>{e.preventDefault();const r=$('#ret'),n=$('#nom').value.trim();if(!n||!/^\S+@\S+\.\S+$/.test($('#mail').value.trim())||!$('#jour').value)return r.textContent='Il manque votre prénom, un email valide ou le jour.';r.textContent=`Démonstration : ${n}, une table pour ${document.querySelector('input[name=n]:checked').value} vers ${$('#h').value}. Rien n'est envoyé.`};
})();
