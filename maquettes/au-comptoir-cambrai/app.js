(()=>{const S=document.getElementById('haut'),cv=document.getElementById('c'),T=[...document.querySelectorAll('#txt>div')],N=5;
const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(gl){
const V='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const F=`precision highp float;uniform sampler2D A,B,Z;uniform vec2 R,M;uniform float t,m,ar,br,pt,mk;
float n(vec2 p){return texture2D(Z,p/256.).r;}
float n2(vec2 p){return texture2D(Z,p/256.).g;}
float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s;}
vec3 ph(sampler2D s,float r,vec2 u,vec2 d){float k=R.x/R.y;vec2 q;
 if(pt>.5){q=vec2(u.x,u.y*r/k);}else{q=k>r?vec2(u.x,.5+(u.y-.5)*r/k):vec2(.5+(u.x-.5)*k/r,u.y);}
 q+=d;vec3 c=texture2D(s,clamp(q,.001,.999)).rgb;if(pt>.5)c*=smoothstep(1.,.9,q.y);return c;}
void main(){vec2 u=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);vec2 q=vec2(u.x*R.x/R.y,u.y)*3.4;
 vec2 w=vec2(f(q*.8+vec2(t*.10,-t*.05)),f(q*.8+vec2(5.2-t*.07,1.3)));
 float a=f(q*vec2(.9,1.35)+w*2.1+vec2(-t*.13,-t*.10));
 float b=n2(q*4.+w*5.+vec2(t*.5,-t*.3))*.5+f(q*2.3-w*1.5+vec2(t*.2,-t*.17))*.5;
 float d=a*.74+b*.26;
 vec2 g=(u-M)*vec2(R.x/R.y,1.);float h=mk*exp(-dot(g,g)*16.);
 float e=smoothstep(0.,1.,1.-abs(m*2.-1.));
 float lift=mix(.0,.34,1.-u.y)*(m>.5?-1.:1.)*(1.-e);
 float lvl=mix(.16,1.35,e)+lift*.35-h*.5;
 float al=smoothstep(.92-lvl,1.32-lvl*.92,d+.28);
 float sw=smoothstep(.36,.64,m+(d-.5)*.35);
 vec2 df=(w-.5)*.012*al;
 vec3 c=mix(ph(A,ar,u,df),ph(B,br,u,df),sw);
 vec3 fog=mix(vec3(.50,.53,.58),vec3(.90,.92,.95),smoothstep(.3,.72,d));
 fog=mix(fog,vec3(.22,.17,.95),smoothstep(.72,1.12,u.y)*.55);
 c=mix(c,fog,al*.96);
 float bas=smoothstep(pt>.5?.62:.48,1.,u.y);c*=1.-bas*.72;
 gl_FragColor=vec4(c,1.);}`;
const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const P=gl.createProgram();gl.attachShader(P,sh(35633,V));gl.attachShader(P,sh(35632,F));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'p');const lp=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,5126,false,0,0);
const U=k=>gl.getUniformLocation(P,k),u={};for(const k of['A','B','Z','R','M','t','m','ar','br','pt','mk'])u[k]=U(k);
const pt=()=>innerWidth<innerHeight;let port=pt(),tex=[],ok=0;
const load=(src,rep)=>new Promise(r=>{const i=new Image;i.onload=()=>{const x=gl.createTexture();gl.activeTexture(33987);gl.bindTexture(3553,x);gl.texImage2D(3553,0,6407,6407,5121,i);gl.texParameteri(3553,10241,9729);gl.texParameteri(3553,10240,9729);const w=rep?10497:33071;gl.texParameteri(3553,10242,w);gl.texParameteri(3553,10243,w);r({x,r:i.naturalWidth/i.naturalHeight})};i.src=src});
let Z;const charge=async()=>{port=pt();const k=port?'m':'d';ok=0;Z=Z||await load('img/bruit.png',1);const L=[];for(let i=0;i<N;i++)L.push(load(`img/${k}${i}.webp`).then(o=>{tex[i]=o;if(i==0)ok=1}));await Promise.all(L)};
const dim=()=>{const d=Math.min(devicePixelRatio||1,1.5)*(innerWidth>1500?.8:1);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;gl.viewport(0,0,cv.width,cv.height);if(pt()!==port){tex=[];charge()}};
addEventListener('resize',dim);dim();charge();
let mx=.5,my=.4,tx=.5,ty=.4,mk=0,tk=0;S.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;tk=1});S.addEventListener('pointerleave',()=>tk=0);
let av=-1,vu=1;new IntersectionObserver(e=>{vu=e[0].isIntersecting}).observe(S);
const doux=matchMedia('(prefers-reduced-motion:reduce)').matches;let der=0,tot=0;
const im=now=>{requestAnimationFrame(im);if(!vu||!ok)return;const dt=Math.min(.05,(now-der)/1000);der=now;tot+=doux?0:dt;
mx+=(tx-mx)*.08;my+=(ty-my)*.08;mk+=(tk-mk)*.05;
const r=S.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)))*(N-1)*1.08,x=Math.min(N-1,p),i=Math.min(N-2,Math.floor(x));let l=x-i;l=Math.max(0,Math.min(1,(l-.28)/.5));
const j=Math.min(N-1,i+(l>.5?1:0));if(j!==av){av=j;T.forEach((e,k)=>e.classList.toggle('on',k===j))}
const a=tex[i]||tex[0],b=tex[i+1]||a;gl.activeTexture(33984);gl.bindTexture(3553,a.x);gl.uniform1i(u.A,0);gl.activeTexture(33985);gl.bindTexture(3553,b.x);gl.uniform1i(u.B,1);gl.activeTexture(33986);gl.bindTexture(3553,Z.x);gl.uniform1i(u.Z,2);
gl.uniform2f(u.R,cv.width,cv.height);gl.uniform2f(u.M,mx,my);gl.uniform1f(u.t,tot+20);gl.uniform1f(u.m,l);gl.uniform1f(u.ar,a.r);gl.uniform1f(u.br,b.r);gl.uniform1f(u.pt,port?1:0);gl.uniform1f(u.mk,mk);gl.drawArrays(4,0,3)};requestAnimationFrame(im)}
const $=i=>document.getElementById(i),nb=$('nb'),jour=$('jour'),he=$('heure'),ret=$('ret');nb.oninput=()=>$('n').textContent=nb.value;
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);let d0=new Date;d0.setDate(d0.getDate()+1);if(d0.getDay()===1)d0.setDate(d0.getDate()+1);jour.min=iso(new Date);jour.value=iso(d0);
const cren=()=>{const j=new Date(jour.value+'T12:00').getDay();he.innerHTML='';jour.classList.remove('err');if(j===1){ret.textContent='Le restaurant est fermé le lundi, choisissez un autre jour.';jour.classList.add('err');he.innerHTML='<option value="">fermé</option>';return}
ret.textContent='';const w=j===0||j===6,g=(l,a,b)=>{const o=document.createElement('optgroup');o.label=l;for(let m=a;m<=b;m+=15){const x=document.createElement('option');x.textContent=(m/60|0)+' h'+(m%60?' '+m%60:'');o.append(x)}he.append(o)};g('Midi',720,w?825:795);g('Soir',1140,j===6?1290:1260)};jour.onchange=cren;cren();
$('f').onsubmit=e=>{e.preventDefault();const q=[];[['nom',v=>v.trim()],['mail',v=>/^\S+@\S+\.\S+$/.test(v)],['heure',v=>v]].forEach(([i,t])=>{const b=!t($(i).value);$(i).classList.toggle('err',b);if(b)q.push($(i))});if(q.length){ret.textContent=he.value?'Il manque votre nom ou un email valide.':'Le restaurant est fermé le lundi, choisissez un autre jour.';q[0].focus();return}
const d=new Date(jour.value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});ret.textContent=`C’est noté : ${nb.value} personne${nb.value>1?'s':''}, ${d} à ${he.value}. (Démonstration, rien n’est envoyé.)`}})();
