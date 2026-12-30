const $=s=>document.querySelector(s),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches,MAX=150,sec=$('#combien'),rg=$('#r');
/* emplacement de chaque plat découpé dans table.webp */
const AT={rouget:[14,14,540,846],saumon:[582,14,540,828],caille:[1150,14,800,800],jambon:[14,888,810,522],petoncle:[852,888,481,481],volaille:[1361,888,481,481],tourte:[14,1438,396,396],chevre:[438,1438,396,396],aumoniere:[862,1438,396,396],betterave:[1286,1438,272,272]};
const RD={rouget:.2,saumon:.13,jambon:.2,caille:.86};
const TL=2.86,TH=1.2,PX=3.42,PY=1.66;
let mode=0,N=1,cible=1;
const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)};
let tables=[],plats=[],cadres=[],po=false;
function dresse(){
 const cols=po?2:3,rows=po?8:5,L=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)L.push([(c-(cols-1)/2)*PX,((rows-1)/2-r)*PY]);
 const o=L.reduce((a,b)=>Math.hypot(...a)<=Math.hypot(...b)?a:b);tables=L.map(p=>[p[0]-o[0],p[1]-o[1]]).sort((a,b)=>(po?Math.hypot(a[0]*.5,a[1]*.7)-Math.hypot(b[0]*.5,b[1]*.7):Math.hypot(a[0]*.47,a[1])-Math.hypot(b[0]*.47,b[1]))).slice(0,15);
 plats=[];const add=(k,x,y,w,r,g)=>plats.push({k,x,y,w,h:w*AT[k][3]/AT[k][2],r,g});
 tables.forEach(([tx,ty],t)=>{const g0=t*10;
  const ordre=[2,1,3,0,4];
  if(mode===0){for(let s=0;s<10;s++){const b=s%2,c=ordre[s>>1],i=g0+s,x=tx+(c-2)*.545,y=ty+(b?.375:-.375);add(i===0?'caille':'volaille',x,y,i===0?.39:.365,(b?Math.PI:0)+(i?(rnd(i)-.5)*.3:0),i+1)}
   [['tourte',0,.31,2],['chevre',-.29,.2,2],['betterave',.27,.15,2],['tourte',-.82,.31,6],['aumoniere',.8,.21,5],['betterave',-.55,.15,4],['chevre',.52,.2,4],['betterave',1.05,.15,8],['chevre',-1.1,.2,8],['betterave',-1.32,.13,9],['tourte',1.28,.24,9]].forEach(([k,x,w,g],j)=>add(k,tx+x,ty+(rnd(g0+j+50)-.5)*.03,w,rnd(g0+j)*6.28,g0+g))}
  if(mode===1){const f=t%2?Math.PI:0;[['jambon',0,.16,.88,0,1],['betterave',-.36,-.42,.15,0,2],['betterave',-.18,-.42,.15,1,2],['betterave',0,-.42,.15,2,2],['betterave',.18,-.42,.15,3,3],['betterave',.36,-.42,.15,4,3],['rouget',-.79,0,.6,0,4],['saumon',.79,0,.6,0,6],['tourte',-1.26,.36,.27,.4,7],['tourte',-1.26,.04,.27,2,8],['chevre',-1.26,-.25,.2,1,8],['chevre',-1.26,-.47,.2,3,9],['aumoniere',1.26,.42,.21,1,9],['aumoniere',1.26,.19,.21,2,9],['chevre',1.26,-.04,.2,4,10],['chevre',1.26,-.26,.2,5,10],['betterave',1.26,-.45,.15,1,10]].forEach(([k,x,y,w,r,g])=>add(k,tx+(f?-x:x),ty+y,w,r+(AT[k][3]!==AT[k][2]?f:0),g0+g))}
  if(mode===2){let q=0;const ks=['betterave','chevre','betterave','aumoniere','betterave','tourte'];const pts=[];for(let c=0;c<11;c++)for(let r=0;r<5;r++)pts.push([c,r]);pts.sort((a,b)=>Math.hypot(a[0]-5,(a[1]-1.8)*1.1)-Math.hypot(b[0]-5,(b[1]-1.8)*1.1));for(const[c,r]of pts){const k=ks[c%6];add(k,tx+(c-5)*.25,ty+(r-2)*.215,k==='betterave'?.15:k==='tourte'?.225:.2,k==='betterave'?rnd(q)*.6:rnd(q+t*60)*6.28,g0+1+Math.floor(q/5.3));q++}}
 });
 /* cadrage pour chaque nombre de convives */
 cadres=[];for(let n=1;n<=MAX;n++){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of plats)if(p.g<=n){const m=Math.max(p.w,p.h)/2;a=Math.min(a,p.x-m);b=Math.max(b,p.x+m);c=Math.min(c,p.y-m);d=Math.max(d,p.y+m)}cadres.push([(a+b)/2,(c+d)/2,b-a,d-c])}
 for(let k=0;k<14;k++)cadres=cadres.map((c,i)=>i<2?c:c.map((v,j)=>(cadres[i-1][j]+v*2+cadres[Math.min(MAX-1,i+1)][j])/4));
}
const CAP=[[1,'Le plat du jour à emporter, pour un midi tranquille.'],[2,'Une entrée, une tourte à partager, et la soirée est faite.'],[5,'Le repas du dimanche, sans passer la matinée en cuisine.'],[12,'Un anniversaire, un baptême. Vous recevez, on cuisine.'],[35,'Un départ en retraite, une association, une grande famille.'],[80,'Un mariage, toute une salle à servir.']];
function dit(){const n=Math.round(N);$('#n').textContent=n;$('#nl').textContent=n>1?'convives':'convive';$('#cap').textContent=CAP.filter(c=>c[0]<=n).pop()[1];const p=Math.log(N)/Math.log(MAX);if(document.activeElement!==rg||!tire)rg.value=p*1000;rg.style.setProperty('--p',p*100+'%');rg.setAttribute('aria-valuetext',n+(n>1?' convives':' convive'));$('#h').style.opacity=1-ss(1.12,1.55,N);$('#h').style.visibility=N>1.55||mode?'hidden':'visible';}
let tire=false;const course=()=>sec.offsetHeight-innerHeight;
rg.addEventListener('pointerdown',()=>tire=true);addEventListener('pointerup',()=>tire=false);
rg.addEventListener('input',()=>{$('#nbc').value=Math.round(Math.exp(rg.value/1000*Math.log(MAX)));scrollTo({top:sec.offsetTop+rg.value/1000*.94*course(),behavior:'instant'})});
document.querySelectorAll('[name=m]').forEach(r=>r.onchange=()=>{mode=+r.value;$('#typ').value=mode;if(mode&&cible<10)$('#nbc').value=12;dresse();pose=0;sale=1;if(mode&&cible<10)scrollTo({top:sec.offsetTop+Math.log(12)/Math.log(MAX)*.94*course(),behavior:'instant'});dit()});
let pose=1,sale=1;
(async()=>{
const cv=$('#c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false});if(!gl)return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pg=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));for(let i=0;i<5;i++)gl.bindAttribLocation(p,i,'abcde'[i]);gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const sol=pg(`in vec2 a;uniform mat4 V;out vec2 w;void main(){w=a*70.;gl_Position=V*vec4(w,0.,1.);}`,`in vec2 w;uniform vec3 T[15];uniform vec3 F;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float bx(vec2 p,vec2 b,float r){p=abs(p)-b+r;return length(max(p,0.))+min(max(p.x,p.y),0.)-r;}
void main(){float px=length(fwidth(w));float pl=smoothstep(.02,.0,abs(fract(w.x/.9)-.5)-.492)*.0;
vec3 c=vec3(.052,.058,.066)*(.86+.28*ns(w*vec2(3.,9.)))*(.9+.2*ns(w*.7));
float li=exp(-dot((w-F.xy)/F.z,(w-F.xy)/F.z)*.55);
for(int i=0;i<15;i++){float k=T[i].z;if(k<=0.)continue;vec2 p=w-T[i].xy;if(abs(p.x)>2.4||abs(p.y)>1.3)continue;vec2 b=vec2(${TL}/2.,${TH}/2.)*mix(.86,1.,k);
 float s=bx(p-vec2(.10,-.13),b,.05);c*=1.-.72*k*smoothstep(.3,-.12,s);
 float d=bx(p,b,.03);float m=smoothstep(px,-px,d)*smoothstep(0.,.35,k);
 float fade=smoothstep(.006,.0012,px);vec2 q=p*330.;float tr=(sin(q.x+ns(p*60.)*1.6)*.5+sin(q.y+ns(p*50.+9.)*1.6)*.5)*.028*fade;float fi=(ns(p*vec2(40.,420.))+ns(p*vec2(420.,40.))-1.)*.05*smoothstep(.012,.002,px);
 float pli=(ns(p*vec2(1.1,3.)+T[i].xy)-.5)*.075;float ar=exp(-abs(p.x)*46.)*.035-exp(-abs(p.x-.022)*46.)*.03;
 vec3 n=vec3(.915,.898,.862)*(1.+tr+fi+pli+ar);n*=1.-.13*smoothstep(-.14,0.,d);
 float g=smoothstep(.0035+px,.0035,abs(d+.055)-.0035);n=mix(n,vec3(.55,.66,.10),g*.9);
 c=mix(c,n*n,m);}
c*=mix(.42,1.08,li);o=vec4(pow(c,vec3(.5)),1.);}`);
const VS=`in vec2 a;in vec4 b;in vec4 c;in vec4 d;in vec2 e;uniform mat4 V;uniform float O;out vec2 uv,q;flat out vec4 s;out vec2 pw;void main(){vec2 z=b.zw*(1.+O*.32);float C=cos(c.x),S=sin(c.x);q=a*2.*(1.+O*.32);vec2 p=mat2(C,S,-S,C)*(a*z);float hz=c.y;p+=b.xy+O*vec2(.012+hz*.5,-.017-hz*.6);pw=p;gl_Position=V*vec4(p,(1.-O)*(hz+.004),1.);uv=d.xy+(a*vec2(1,-1)+.5)*d.zw;s=vec4(c.zw,b.zw);}`;
const spr=pg(VS,`in vec2 uv,q;flat in vec4 s;in vec2 pw;uniform sampler2D M;uniform vec3 F;out vec4 o;void main(){vec4 t=texture(M,uv,-.6);float li=exp(-dot((pw-F.xy)/F.z,(pw-F.xy)/F.z)*.55);t.rgb*=mix(.62,1.03,li);o=t*s.x;}`);
const omb=pg(VS,`in vec2 uv,q;flat in vec4 s;in vec2 pw;out vec4 o;void main(){vec2 e=s.zw*.5;float r=s.y*min(s.z,s.w);vec2 p=abs(q*e)-e+r;float d=length(max(p,0.))+min(max(p.x,p.y),0.)-r;float w=.012+.06*min(s.z,s.w);float k=smoothstep(w,-w*.8,d);o=vec4(.05,.04,.03,1.)*k*.62*s.x;}`);
const qv=gl.createBuffer(),iv=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,qv);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const FL=12,B=new Float32Array(900*FL);gl.bindBuffer(gl.ARRAY_BUFFER,iv);gl.bufferData(gl.ARRAY_BUFFER,B.byteLength,gl.DYNAMIC_DRAW);[[1,4,0],[2,4,16],[3,4,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,FL*4,o);gl.vertexAttribDivisor(l,1)});
const im=new Image;im.src='img/table.webp';await im.decode();const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
let W=0,H=0,vu=1;const taille=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=cv.width=r.width*d|0;H=cv.height=r.height*d|0;const p=W/H<1.05;if(p!==po||!plats.length){po=p;dresse()}sale=1};new ResizeObserver(taille).observe(cv);taille();
new IntersectionObserver(e=>{vu=e[0].isIntersecting;sale=1}).observe(sec);
const FOV=30*Math.PI/180;
function dessin(){
 const as=W/H,tg=Math.tan(FOV/2),i=cl(N-1,0,MAX-1),a=Math.floor(i),f=i-a,C=cadres[a].map((v,j)=>mix(v,cadres[Math.min(MAX-1,a+1)][j],f));
 const e0=1-ss(1,1.9,N),marge=mix(1.16,1.34,e0),pit=mix(.42,.6,ss(8,60,N));
 let w=C[2]*marge,h=C[3]*marge*Math.cos(pit)*1.06;if(e0>0){w=mix(w,po?.46:.9,e0);h=mix(h,po?.70:.46,e0)}
 const dist=Math.max(w/(2*tg*as),h/(2*tg)),cx=C[0]-(po?0:.23*e0),cy=C[1]+(po?.125*e0:.0)-(1-e0)*C[3]*.02;
 const fw=[0,Math.sin(pit),-Math.cos(pit)],up=[0,Math.cos(pit),Math.sin(pit)],E=[cx,cy-fw[1]*dist,-fw[2]*dist],n=dist*.2,z=dist*6,A=1/(tg*as),Bb=1/tg,q=(z+n)/(n-z),Q=2*z*n/(n-z);
 /* V = P * vue, regard (0,sin,-cos) */
 const d1=-E[0],d2=-(up[1]*E[1]+up[2]*E[2]),d3=(fw[1]*E[1]+fw[2]*E[2]);
 const V=new Float32Array([A,0,0,0, 0,Bb*up[1],-q*fw[1],fw[1], 0,Bb*up[2],-q*fw[2],fw[2], A*d1,Bb*d2,q*d3+Q,-d3]);
 const F=[cx+w*.05,cy+h*.12,Math.max(w,h*as)*.72];
 gl.viewport(0,0,W,H);gl.clearColor(.13,.14,.16,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(va);
 gl.useProgram(sol.p);gl.uniformMatrix4fv(sol.u.V,false,V);const TT=[];tables.forEach((t,j)=>TT.push(t[0],t[1],j?ss(j*10-1.5,j*10+.6,N):1));gl.uniform3fv(sol.u['T[0]'],TT);gl.uniform3fv(sol.u.F,F);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 let k=0;for(const p of plats){const t=p.g<=1?1:cl((N-p.g+.75)/.75),v=pose<1?cl(pose*2.2-p.g/Math.max(8,N)*1.1):1,s=Math.min(t,v);if(s<=0)continue;const r=1-s,hz=r*r*.5,al=cl(s*2.4),A0=AT[p.k];B.set([p.x,p.y,p.w,p.h,p.r+r*.4,hz,al,RD[p.k]&&RD[p.k]<.5?RD[p.k]:.5,A0[0]/2048,A0[1]/2048,A0[2]/2048,A0[3]/2048],k*FL);k++}
 gl.bindBuffer(gl.ARRAY_BUFFER,iv);gl.bufferSubData(gl.ARRAY_BUFFER,0,B,0,k*FL);
 for(const[p,o]of[[omb,1],[spr,0]]){gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.V,false,V);gl.uniform1f(p.u.O,o);if(p.u.F)gl.uniform3fv(p.u.F,F);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,k)}
}
const boucle=()=>{requestAnimationFrame(boucle);if(!vu||!W)return;const r=sec.getBoundingClientRect(),p=cl(-r.top/(course()*.94));cible=Math.exp(p*Math.log(MAX));const a=Math.log(N),b=Math.log(cible),d=b-a;if(Math.abs(d)<.0006&&!sale&&pose>=1)return;N=calme||Math.abs(d)<.0006?cible:Math.exp(a+d*(tire?.3:.13));if(pose<1)pose=calme?1:Math.min(1,pose+.022);sale=0;dit();dessin()};boucle();
})();dit();
/* l'ardoise */
const J=[['Mardi','Endives au gratin',430,540],['Mercredi','Chili con carne',538,636],['Jeudi','Suprême de pintade aux poires',612,732],['Vendredi','Sauté de bœuf',738,850],['Samedi','Paëlla ou filet de canard',848,990]],vo=$('#voile');
$('#jours').innerHTML=J.map((j,i)=>`<li><button type="button" aria-pressed="false" data-i="${i}"><b>${j[0]}</b>${j[1]}</button></li>`).join('');const bj=[...document.querySelectorAll('#jours button')];
const jour=i=>{bj.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));vo.style.setProperty('--h1',i<0?'0%':J[i][2]/10.8+'%');vo.style.setProperty('--h2',i<0?'0%':100-J[i][3]/10.8+'%')};
bj.forEach((b,i)=>{b.onclick=()=>jour(b.getAttribute('aria-pressed')==='true'&&!matchMedia('(hover:hover)').matches?-1:i);b.onpointerenter=e=>e.pointerType==='mouse'&&jour(i)});$('#jours').onpointerleave=e=>e.pointerType==='mouse'&&jour(-1);
/* devis */
$('#f').onsubmit=e=>{e.preventDefault();const v=s=>$(s).value.trim(),r=$('#ret'),er=!v('#occ')?['#occ','Dites-nous l’occasion, même en deux mots.']:!(+v('#nbc')>0)?['#nbc','Il manque le nombre de personnes, même à peu près.']:!v('#jour')?['#jour','Il manque la date.']:!v('#nom')?['#nom','Il manque votre prénom.']:!/^\S+@\S+\.\S+$/.test(v('#mail'))?['#mail','L’adresse email ne semble pas complète.']:0;if(er){r.textContent=er[1];$(er[0]).focus();return}
 const n=+v('#nbc'),d=new Date(v('#jour')+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});r.textContent=`Merci ${v('#nom')}. Votre demande : ${v('#occ')}, ${n>1?n+' personnes':'une personne'}, ${['repas assis','buffet','apéritif'][v('#typ')]}, le ${d}. Ceci est une démonstration, rien n’a été envoyé.`};
