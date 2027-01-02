const $=s=>document.querySelector(s),B=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a))),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fete=$('#fete'),st=$('#st'),tb=$('#tb'),cv=$('#c'),im=[...tb.querySelectorAll('img')].reverse(),dis=[...document.querySelectorAll('.di p')];
const gl=calme?null:cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true});
// --- tissu : masses et ressorts (verlet), la photo est imprimee dessus
const NX=34,NY=42,N=NX*NY,id=(i,j)=>j*NX+i;let P=new Float32Array(N*3),Q=new Float32Array(N*3),R=new Float32Array(N*3),X=0,Y=0,LW=1,LH=1,W,H,dpr;
const liens=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){if(i+1<NX)liens.push([id(i,j),id(i+1,j),1]);if(j+1<NY)liens.push([id(i,j),id(i,j+1),1]);if(i+1<NX&&j+1<NY){liens.push([id(i,j),id(i+1,j+1),.35]);liens.push([id(i+1,j),id(i,j+1),.35])}if(i+3<NX)liens.push([id(i,j),id(i+3,j),.05]);if(j+3<NY)liens.push([id(i,j),id(i,j+3),.05])}
const LA=new Uint16Array(liens.map(l=>l[0])),LB=new Uint16Array(liens.map(l=>l[1])),LK=new Float32Array(liens.map(l=>l[2])),LL=new Float32Array(liens.length);
function pose(){for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=id(i,j)*3;R[k]=X+LW*i/(NX-1);R[k+1]=Y+LH*j/(NY-1);R[k+2]=0}P.set(R);Q.set(R);for(let n=0;n<LA.length;n++)LL[n]=Math.hypot(R[LA[n]*3]-R[LB[n]*3],R[LA[n]*3+1]-R[LB[n]*3+1])}
let main=null;// {x,y,z,pts:[[index,dx,dy,poids]]}
function saisir(x,y){const r=Math.max(LW,LH)*.1,pts=[];for(let n=0;n<N;n++){const dx=P[n*3]-x,dy=P[n*3+1]-y,d=Math.hypot(dx,dy);if(d<r)pts.push([n,dx,dy,1-d/r])}return pts}
// au telephone, deux mains tiennent tout le bord droit et le rabattent
function bord(c){const pts=[];for(let j=0;j<NY;j++)for(let i=NX-4;i<NX;i++){const k=id(i,j)*3;pts.push([id(i,j),R[k]-c.x,R[k+1]-c.y,(1-(NX-1-i)/4)*(.55+.45*Math.cos((j/(NY-1)-.5)*2.6))])}return pts}
function pas(rappel,froid){
 for(let n=0;n<N;n++){const k=n*3,sol=P[k+2]<3,a=sol?froid:.985;let vx=(P[k]-Q[k])*a,vy=(P[k+1]-Q[k+1])*a,vz=(P[k+2]-Q[k+2])*.93;Q[k]=P[k];Q[k+1]=P[k+1];Q[k+2]=P[k+2];P[k]+=vx+(R[k]-P[k])*rappel;P[k+1]+=vy+(R[k+1]-P[k+1])*rappel;P[k+2]+=vz-.55-P[k+2]*rappel}
 for(let t=0;t<9;t++){for(let n=0;n<LA.length;n++){const a=LA[n]*3,b=LB[n]*3;let x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];const d=Math.sqrt(x*x+y*y+z*z)||1e-4,f=(d-LL[n])/d*.5*LK[n];x*=f;y*=f;z*=f;P[a]+=x;P[a+1]+=y;P[a+2]+=z;P[b]-=x;P[b+1]-=y;P[b+2]-=z;
   if(d<LL[n]*.985&&LK[n]===1){const s=(LL[n]-d)*.12*Math.sin(a*1.7+b*.3);P[a+2]+=s;P[b+2]-=s*.4}}// le trop-plein part en pli
  if(main)for(const[n,dx,dy,w]of main.pts){const k=n*3,g=w*.9+.1,s=1-.55*main.serre;P[k]+=(main.x+dx*s-P[k])*g;P[k+1]+=(main.y+dy*s-P[k+1])*g;P[k+2]+=(main.z*w-P[k+2])*g}
  for(let k=2;k<N*3;k+=3)if(P[k]<0)P[k]=0}}
// --- rendu
let pr,po,tex=[],bP,bN,nb,NO=new Float32Array(N*3),u={};
function gpu(){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,`#version 300 es
 in vec3 p;in vec3 n;in vec2 t;uniform vec2 r;uniform vec3 o;uniform float om;out vec2 v;out vec3 m;out float z;void main(){vec3 q=p;q.xy+=o.xy*(q.z*.55+6.)*om;float s=mix(1.+q.z/1500.,1.,om);vec2 c=(q.xy/r*2.-1.)*s;gl_Position=vec4(c.x,-c.y,om>.5?.9:-q.z/900.,1.);v=t;m=n;z=q.z;}`));
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec2 v;in vec3 m;in float z;uniform sampler2D s;uniform vec3 o;uniform float om;out vec4 c;void main(){if(om>.5){c=vec4(0.,0.,0.,o.z);return;}
 vec3 n=normalize(m);float dos=n.z<0.?1.:0.;if(dos>.5)n=-n;vec3 L=normalize(vec3(-.45,-.62,.64));float d=dot(n,L)/L.z;float h=pow(max(0.,dot(n,normalize(L+vec3(0,0,1)))),22.)-pow(dot(vec3(0,0,1),normalize(L+vec3(0,0,1))),22.);
 vec3 k=texture(s,v).rgb;k=mix(k,mix(k,vec3(dot(k,vec3(.33))),.6)*.45+.42,dos);k*=clamp(mix(1.,d,.78),.28,1.4);k+=max(0.,h)*.1;c=vec4(k,1.);}`));
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);gl.useProgram(pr);['r','o','om'].forEach(k=>u[k]=gl.getUniformLocation(pr,k));
 const T=new Float32Array(N*2),I=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){if(i+1<NX&&j+1<NY)I.push(id(i,j),id(i,j+1),id(i+1,j),id(i+1,j),id(i,j+1),id(i+1,j+1))}
 const at=(n,d,a,y)=>{const b=gl.createBuffer(),l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,y);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,d,gl.FLOAT,false,0,0);return b};
 bP=at('p',3,P,gl.DYNAMIC_DRAW);bN=at('n',3,NO,gl.DYNAMIC_DRAW);gpu.bT=at('t',2,T,gl.DYNAMIC_DRAW);const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);nb=I.length;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
function texture(n){if(tex[n])return tex[n];const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im[n]);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex[n]=t}
function cadrage(n){// meme recadrage que object-fit:cover dans la page
 const e=im[n],ri=e.naturalWidth/e.naturalHeight,rb=LW/LH,py=W<801?.7:.5;let sx=1,sy=1;if(ri>rb)sx=rb/ri;else sy=ri/rb;const ox=(1-sx)/2,oy=(1-sy)*py,T=new Float32Array(N*2);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){T[id(i,j)*2]=ox+sx*i/(NX-1);T[id(i,j)*2+1]=oy+sy*j/(NY-1)}gl.bindBuffer(gl.ARRAY_BUFFER,gpu.bT);gl.bufferSubData(gl.ARRAY_BUFFER,0,T)}
function dessine(n){for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=id(Math.max(0,i-1),j)*3,b=id(Math.min(NX-1,i+1),j)*3,c=id(i,Math.max(0,j-1))*3,d=id(i,Math.min(NY-1,j+1))*3,ax=P[b]-P[a],ay=P[b+1]-P[a+1],az=P[b+2]-P[a+2],bx=P[d]-P[c],by=P[d+1]-P[c+1],bz=P[d+2]-P[c+2],k=id(i,j)*3;let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=Math.hypot(x,y,z)||1;NO[k]=x/l;NO[k+1]=y/l;NO[k+2]=z/l}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferSubData(gl.ARRAY_BUFFER,0,P);gl.bindBuffer(gl.ARRAY_BUFFER,bN);gl.bufferSubData(gl.ARRAY_BUFFER,0,NO);gl.uniform2f(u.r,W,H);gl.bindTexture(gl.TEXTURE_2D,texture(n));
 gl.uniform1f(u.om,1);gl.disable(gl.DEPTH_TEST);
 for(let q=0;q<7;q++){gl.uniform3f(u.o,.35+q*.13,.5+q*.17,.032);gl.drawElements(gl.TRIANGLES,nb,gl.UNSIGNED_SHORT,0)}
 gl.uniform1f(u.om,0);gl.enable(gl.DEPTH_TEST);gl.drawElements(gl.TRIANGLES,nb,gl.UNSIGNED_SHORT,0)}
// --- deroule : deux nappes a tirer, la table rose dessous
let n=-1,vu=0,but=0,tire=0,doigt=null,tour=0,anim=0,repos=0;
const montre=(a,v)=>im.forEach((e,i)=>e.style.visibility=i<a||(v&&i===a)?'hidden':'');
const pos=()=>{const r=fete.getBoundingClientRect();return Math.max(0,Math.min(1,-r.top/(r.height-H)))*2.25};// 0..2 : nappes retirees
const hauteur=k=>fete.offsetTop+(fete.offsetHeight-H)*k/2.25;
const etat=k=>{if(+st.dataset.n!==k){st.dataset.n=k;dis.forEach((e,i)=>e.classList.toggle('on',i===k));$('#tire').textContent=k>1?'Remettre les nappes':'Tirer la nappe'}};
function chemin(t){// la main part du bord, leve le tissu, et l'emporte de cote
 const d=W<801,e=t*t*(3-2*t);return d?{x:X+LW*(1-2.15*e),y:Y+LH*(.5-.1*Math.sin(e*3.1)),z:20+110*Math.sin(Math.min(1,t*1.5)*1.57)}:{x:X+LW*.94+(W-X+LW*.75)*e,y:Y+LH*(.5+.12*Math.sin(e*3.1)),z:30+170*Math.sin(Math.min(1,t*1.5)*1.57)}}
function charge(k,plat){n=k;pose();cadrage(k);if(!plat){const c=chemin(1),x=c.x-P[id(NX-1,NY>>1)*3];for(let i=0;i<N;i++){P[i*3]+=x+(W<801?-LW*.4:0);Q[i*3]=P[i*3]}}}
function boucle(){anim=0;const s=doigt?doigt.k:pos();let k=Math.min(1,Math.floor(s)),t=B(.1,.9,s-k);if(s>=2||(k===1&&t>=1)){k=1;t=1}
 if(!doigt){if(k!==n){charge(k,t<.5);vu=t;tire=0}but=t}
 vu+=Math.sign(but-vu)*Math.min(Math.abs(but-vu),.045);// la main ne se teleporte pas
 if(doigt){main={x:doigt.x,y:doigt.y,z:Math.min(150,doigt.d*.6),pts:doigt.pts,serre:B(0,LW*.5,doigt.d)}}
 else if(vu>.002){if(!tire){const c=chemin(0);tire=W<801?bord(c):saisir(c.x,c.y)}main={...chemin(vu),pts:tire,serre:W<801?B(0,.6,vu)*.45:B(0,.35,vu)}}else{main=null;tire=0}
 etat(doigt?k:k+(t>.45?1:0));
 const parti=!doigt&&vu>=1&&but>=1;tour=parti?tour+1:0;
 if(parti&&tour>26){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);montre(k+1,0);repos=1;return}
 const rap=main?0:.05;pas(rap,main?.8:.6);if(main)pas(0,.8);
 let e=0;if(!main){for(let i=0;i<N*3;i+=7)e=Math.max(e,Math.abs(P[i]-R[i]));if(e<.6&&t===0){pose();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);montre(k,0);repos=1;return}}
 dessine(n);montre(n,1);va()}
const va=()=>{if(gl&&!anim&&pret&&!document.hidden)anim=requestAnimationFrame(boucle)};
function simple(){const k=Math.min(2,Math.floor(pos()+.5));etat(k);montre(k,0)}
let pret=0;function taille(){const r=st.getBoundingClientRect(),b=tb.getBoundingClientRect();W=st.clientWidth;H=st.clientHeight;X=b.left-r.left;Y=b.top-r.top;LW=b.width;LH=b.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;if(pret){n=-1;va()}else if(!gl)simple()}
let lw=0;addEventListener('resize',()=>{if(innerWidth!==lw||W>800){lw=innerWidth;taille()}});addEventListener('scroll',()=>{const r=fete.getBoundingClientRect();if(r.bottom<-50)return;gl?va():simple()},{passive:true});
lw=innerWidth;taille();if(gl)Promise.all(im.map(i=>i.decode().catch(()=>{}))).then(()=>{gpu();pret=1;va()});
const aller=k=>scrollTo({top:hauteur(k),behavior:'instant'});
$('#tire').onclick=()=>{const s=pos(),k=Math.floor(s+.55);if(k>=2)return scrollTo({top:hauteur(0),behavior:'instant'});aller(k+1.02)};
// attraper la nappe
tb.onpointerdown=e=>{if(!gl||!pret||pos()>=1.9||e.button)return;const r=st.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=Math.min(1,Math.floor(pos()+.1));if(k!==n)charge(k,1);if(vu>.05)return;doigt={x,y,x0:x,y0:y,d:0,k,pts:saisir(x,y)};tb.setPointerCapture(e.pointerId);va()};
tb.onpointermove=e=>{if(!doigt)return;const r=st.getBoundingClientRect();doigt.x=e.clientX-r.left;doigt.y=e.clientY-r.top;doigt.d=Math.hypot(doigt.x-doigt.x0,doigt.y-doigt.y0);va()};
const lache=e=>{if(!doigt)return;const d=doigt;doigt=null;main=null;if(d.d>LW*.3&&e.type==='pointerup'){tire=d.pts;const c=d.k;vu=.5;but=1;aller(c+1.02)}else{vu=0;tire=0;if(pos()%1>.05)aller(d.k)}va()};tb.onpointerup=lache;tb.onpointercancel=lache;
// reservation
document.querySelectorAll('.ty button').forEach(b=>b.onclick=()=>document.querySelectorAll('.ty button').forEach(x=>x.setAttribute('aria-pressed',x===b)));
$('#pers').oninput=e=>$('#nb').textContent=e.target.value+' personnes';
$('#f').onsubmit=e=>{e.preventDefault();const r=$('#ret'),a=$('#nom').value.trim(),m=$('#mail').value.trim();if(!a||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valide.';(a?$('#mail'):$('#nom')).focus();return}r.textContent=`Merci ${a}, votre demande pour ${$('#pers').value} personnes est prête. Maquette de démonstration : rien n’est envoyé.`};
