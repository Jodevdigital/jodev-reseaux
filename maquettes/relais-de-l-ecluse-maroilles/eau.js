// L'éclusée : l'eau monte dans la page, recouvre la scène, puis redescend sur la suivante.
(()=>{
const $=s=>document.querySelector(s),root=document.documentElement,sas=$('.sas'),cv=$('#eau'),geste=$('#geste');
const scenes=[...document.querySelectorAll('.scene')].map(e=>({t:e.querySelector('h1,h2').textContent,p:e.querySelector('p').textContent,src:e.dataset.img,h1:!!e.querySelector('h1')}));
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl',{antialias:false,alpha:false});
if(!gl){document.body.classList.add('plat')}else eau();

function eau(){
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';
const FS=`precision highp float;
uniform vec2 R;uniform float T,W,H0,mouille;uniform sampler2D S,C;uniform vec4 G[6];uniform float calme;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float houle(vec2 p){float t=T;return n(p*vec2(1.,1.)+vec2(t*.22,t*.5))*.55+n(p*vec2(2.3,1.9)+vec2(-t*.35,t*.7))*.28+n(p*vec2(5.1,3.7)+vec2(t*.3,t*1.1))*.13+n(p*vec2(9.,8.3)+vec2(-t*.6,t*1.7))*.05;}
vec3 scene(vec2 u){return texture2D(S,clamp(u,vec2(.001),vec2(.999))).rgb;}
void main(){
 vec2 u=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);float asp=R.x/R.y;
 float bord=W+(n(vec2(u.x*asp*26.,T*.9))-.5)*.0022;
 if(u.y<bord){ // au-dessus de l'eau
  vec3 c=scene(u);
  float sec=(bord-u.y)/max(.001,mouille);float hu=(1.-smoothstep(0.,1.,sec+ (n(vec2(u.x*asp*40.,u.y*9.))-.5)*.5))*step(.002,mouille);
  c*=1.-.2*hu;
  c*=1.-.16*(1.-smoothstep(0.,.004,bord-u.y));
  gl_FragColor=vec4(c,1);return;}
 float d=u.y-bord;                         // profondeur à l'écran sous la ligne d'eau
 float z=1./(d*2.4+.075);                  // perspective : loin en haut, proche en bas
 vec2 q=vec2((u.x-.5)*asp*z*4.6,z*4.4);
 float e=.03+.02*z;float a0=houle(q);vec2 g=vec2(houle(q+vec2(e,0.))-a0,houle(q+vec2(0.,e))-a0)/e;
 for(int i=0;i<6;i++){vec4 r=G[i];if(r.w<=0.)continue;float dd=max(.0,r.y-bord);float rz=1./(dd*2.4+.075);vec2 c=vec2((r.x-.5)*asp*rz*4.6,rz*4.4);
  vec2 v=(q-c)*vec2(1.,1.9);float l=length(v)+1e-4,age=r.w;float front=age*1.5;float env=exp(-pow((l-front)*1.9,2.))*exp(-age*1.15);g+=v/l*cos((l-front)*11.)*env*1.9;}
 float proche=smoothstep(0.,.3,d);
 float amp=(.0035+.05*proche)*mix(1.,.25,calme);
 vec2 dec=vec2(g.x*amp*.55/asp,g.y*amp*1.15);
 float my=W-d*1.04+dec.y;                 // miroir
 float mx=u.x+dec.x,fl=.0012+.004*proche,bas=W-.0015;vec3 mir=(scene(vec2(mx,min(my,bas)))*2.+scene(vec2(mx-fl*.6,min(my-fl,bas)))+scene(vec2(mx+fl*.6,min(my+fl,bas)))+scene(vec2(mx,min(my+fl*2.,bas))))/5.;
 // au delà du haut de la page : le vrai ciel au-dessus de la Sambre
 float pc=asp>1.?1.:asp*1.15;vec3 ciel=texture2D(C,vec2(.5+(u.x-.5+dec.x*1.5)*pc,clamp(1.-(d*.86)+dec.y*1.1,.01,.99))).rgb;
 float haut=smoothstep(.14,-.06,my)*1.;
 float plein=smoothstep(.3,.02,W);
 mir=mix(mir,ciel,max(haut*.9,plein));
 float f=mix(.9,.5,smoothstep(0.,.75,d))+g.y*.07;
 vec3 fond=mix(vec3(.33,.37,.28),vec3(.10,.135,.10),smoothstep(0.,.7,d));
 vec3 c=mix(fond,mir*vec3(.9,.95,.93),clamp(f,.25,.96));
 c+=pow(max(0.,g.y*.34+g.x*.12),3.)*.5*proche*vec3(1.,.98,.92);
 c*=.84+.16*smoothstep(0.,.01,d);        // ombre au ras de l'eau
 gl_FragColor=vec4(c,1);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),u={R:U('R'),T:U('T'),W:U('W'),S:U('S'),C:U('C'),G:U('G'),m:U('mouille'),calme:U('calme')};
const tex=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);return t};
const charge=s=>new Promise((ok,ko)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=ko;i.src=s});
let L=0,Hh=0,dpr=1,w0=.8,ciel=null,vis=true,pret=false,mouil=0,vu=-1;const gouttes=[];

// chaque scène est composée comme une affiche dans un canvas 2D, pour que le texte se reflète aussi
function compose(s){const c=document.createElement('canvas');c.width=L*dpr;c.height=Hh*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);
 const g=x.createLinearGradient(0,0,0,Hh*w0);g.addColorStop(0,'#cfe0e9');g.addColorStop(1,'#eef1ec');x.fillStyle=g;x.fillRect(0,0,L,Hh);
 const large=L>800,m=large?Math.min(Math.max(L*.04,24),56):16,base=Hh*w0,r=s.im.width/s.im.height;let pw,ph;
 if(large){ph=Math.min(base-96,(L*.56)/r);pw=ph*r;if(pw>s.im.width){pw=s.im.width;ph=pw/r}}else{pw=L;ph=pw/r}
 const px=large?L-m-pw:0,py=base-ph;x.imageSmoothingQuality='high';x.drawImage(s.im,px,py,pw,ph);x.drawImage(s.im,0,s.im.height-4,s.im.width,4,px,base-.5,pw,14);
 const lw=large?px-m-Math.max(28,L*.03):L-32;let fs=large?Math.min(L*(s.h1?.074:.054),118):Math.min(L*.145,Math.max(30,(py-84)*.3));
 const plie=(t,f,w)=>{x.font=f;const o=[];let l='';for(const k of t.split(' ')){const e=l?l+' '+k:k;if(x.measureText(e).width>w&&l){o.push(l);l=k}else l=e}o.push(l);return o};
 const long=Math.max(...s.t.split(' ').map(k=>k.length));let T;for(;;){const f=`800 ${fs}px O`;x.font=f;T=plie(s.t,f,lw);if(fs>26&&(Math.max(...T.map(l=>x.measureText(l).width))>lw||T.length>(large?4:3)))fs*=.94;else break}
 const ps=large?Math.min(21,L*.0145+3):17,Pp=plie(s.p,`400 ${ps}px O`,Math.min(lw,large?400:360));
 const bloc=T.length*fs*1.0+18+Pp.length*ps*1.5;let y=large?Math.max(110,base-bloc-34):Math.max(74,py-bloc-22);
 x.textBaseline='top';x.fillStyle='#173f8f';try{x.letterSpacing=(-.025*fs)+'px'}catch(e){}x.font=`800 ${fs}px O`;for(const l of T){x.fillText(l,m,y);y+=fs*1.0}
 try{x.letterSpacing='0px'}catch(e){}y+=18;x.fillStyle='#14233a';x.font=`400 ${ps}px O`;for(const l of Pp){x.fillText(l,m,y);y+=ps*1.5}
 return c}
function taille(){const l=cv.clientWidth,hh=cv.clientHeight;if(!l)return;if(pret&&l===L&&Math.abs(hh-Hh)<2)return;L=l;Hh=hh;dpr=Math.min(devicePixelRatio||1,L>800?1.75:2);cv.width=L*dpr;cv.height=Hh*dpr;gl.viewport(0,0,cv.width,cv.height);w0=L>800?.78:.74;
 scenes.forEach(s=>{if(s.im){if(s.tx)gl.deleteTexture(s.tx);s.tx=tex(compose(s))}})}
const lis=t=>t*t*t*(t*(6*t-15)+10);
function etat(){const r=sas.getBoundingClientRect(),k=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight))),N=scenes.length;
 // temps : pause, montée, descente ; la dernière scène reste à l'air
 const pas=N-1,t=k*(pas+.35);let i=Math.min(pas,Math.floor(t)),f=t-i;if(i>=pas)return{i:pas,niv:0,sens:-1};
 if(f<.3)return{i,niv:0,sens:1};if(f<.64)return{i,niv:lis((f-.3)/.34),sens:1};if(f<.68)return{i,niv:1,sens:0};return{i:i+1,niv:1-lis((f-.68)/.32),sens:-1}}
let t0=performance.now(),niv=0;
function image(now){requestAnimationFrame(image);if(!vis||!pret)return;const T=(now-t0)/1000,e=etat(),s=scenes[e.i].tx?scenes[e.i]:scenes[0];
 if(s.t!==vu){vu=s.t}
 const W=w0-e.niv*(w0+.35);mouil+=((e.sens<0&&e.niv>0?.34:0)-mouil)*.02;
 const G=new Float32Array(24);gouttes.forEach((g,i)=>{const a=T-g.t;if(a<4){G.set([g.x,g.y,0,a+.001],i*4)}});
 gl.uniform2f(u.R,cv.width,cv.height);gl.uniform1f(u.T,calme?3:T);gl.uniform1f(u.W,W);gl.uniform1f(u.m,mouil);gl.uniform1f(u.calme,calme?1:0);gl.uniform4fv(u.G,G);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.tx);gl.uniform1i(u.S,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ciel);gl.uniform1i(u.C,1);gl.activeTexture(gl.TEXTURE0);
 gl.drawArrays(gl.TRIANGLES,0,3);geste.style.opacity=e.i===0&&e.niv<.05?1:0}
let k=0,der=0;const goutte=ev=>{if(calme)return;const r=cv.getBoundingClientRect(),now=performance.now();if(ev.type==='pointermove'&&now-der<170)return;der=now;gouttes[k++%6]={x:(ev.clientX-r.left)/r.width,y:(ev.clientY-r.top)/r.height,t:(now-t0)/1000}};
cv.addEventListener('pointerdown',goutte);cv.addEventListener('pointermove',goutte);
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sas);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();pret=false;document.body.classList.add('plat')});
(async()=>{await document.fonts.load('800 60px O');await document.fonts.load('400 18px O');const[a,c]=await Promise.all([charge(scenes[0].src),charge('ciel.webp')]);scenes[0].im=a;ciel=tex(c);taille();pret=true;requestAnimationFrame(image);
 addEventListener('resize',taille);for(const s of scenes.slice(1)){s.im=await charge(s.src);s.tx=tex(compose(s))}})();
}

// les lits
const choix={};document.querySelectorAll('.lit').forEach(d=>{const c=d.dataset.c;d.setAttribute('role','group');d.setAttribute('aria-label','Chambre '+c);d.innerHTML='<i></i><button type="button">Deux lits</button><button type="button">Un grand lit</button>';const b=[...d.querySelectorAll('button')],i=d.querySelector('i');
const met=n=>{choix[c]=n;b.forEach((x,j)=>x.setAttribute('aria-pressed',j===n));i.style.width=b[n].offsetWidth+'px';i.style.transform=`translateX(${b[n].offsetLeft}px)`;resume()};b.forEach((x,j)=>x.onclick=()=>met(j));d._m=()=>met(choix[c]);choix[c]=1;d._m()});
function resume(){const g=Object.values(choix).filter(Boolean).length,s=(4-g)*2+1;$('#lits').textContent=(g?`${g} grand${g>1?'s':''} lit${g>1?'s':''} et `:'')+`${s} lit${s>1?'s':''} simple${s>1?'s':''}, comme choisi plus haut.`}
const replace=()=>document.querySelectorAll('.lit').forEach(d=>d._m());document.fonts.ready.then(replace);addEventListener('resize',replace);
// la ligne des distances se remplit avec la lecture
const km=$('#km');addEventListener('scroll',()=>{const r=km.getBoundingClientRect();km.style.setProperty('--p',calme?1:Math.min(1,Math.max(.02,(innerHeight*.72-r.top)/r.height)))},{passive:true});
const d1=$('#d1'),d2=$('#d2');d1.min=d2.min=new Date().toISOString().slice(0,10);d1.onchange=()=>{d2.min=d1.value;if(d2.value&&d2.value<=d1.value)d2.value=''};
$('#f').onsubmit=e=>{e.preventDefault();const n=$('#nom').value.trim(),m=$('#mail').value.trim(),r=$('#ret');if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valable.';(!n?$('#nom'):$('#mail')).focus();return}const f=v=>new Date(v+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'});r.textContent=`Merci ${n}. ${d1.value&&d2.value?`Du ${f(d1.value)} au ${f(d2.value)}, `:''}${$('#lits').textContent.replace(', comme choisi plus haut.','')}. Ceci est une démonstration : rien n’a été envoyé.`}
})();
