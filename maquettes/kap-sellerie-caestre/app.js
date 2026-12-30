const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
// bord cranté des échantillons (ciseaux à cranter)
{const n=11,p=[];for(let i=0;i<n;i++)p.push([i/n,0],[(i+.5)/n,.045]);for(let i=0;i<n;i++)p.push([1,i/n],[.955,(i+.5)/n]);for(let i=0;i<n;i++)p.push([1-i/n,1],[1-(i+.5)/n,.955]);for(let i=0;i<n;i++)p.push([0,1-i/n],[.045,1-(i+.5)/n]);
document.documentElement.style.setProperty('--zz','polygon('+p.map(([x,y])=>(x*100).toFixed(1)+'% '+(y*100).toFixed(1)+'%')+')')}
// matières : nom, taille du carreau, gain, brillance
const M={rouge:['rouge',300,1,.5],'noir':['noir grainé',330,.5,.55],camel:['camel',340,.98,.28],brun:['brun',300,1.05,.45],'vert-fonce':['vert foncé',300,1.5,.4],creme:['crème',340,1.1,.3],taupe:['taupe',340,1,.3],
'pied-de-poule':['pied-de-poule',118,.95,0],'vert-cotele':['velours côtelé vert',300,1,0],jaune:['velours jaune',320,1.08,0],ecossais:['écossais gris',330,1,0],'rouge-matelasse':['rouge matelassé',190,1.05,.15]};
const S=['rouge','noir','camel','brun','vert-fonce','creme','taupe'],C=['creme','pied-de-poule','vert-cotele','jaune','ecossais','rouge-matelasse','noir','camel'];
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
function gl(cv,fs){const g=cv.getContext('webgl',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!g)return null;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision highp float;varying vec2 v;'+fs));g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
 const L={},u=n=>L[n]??=g.getUniformLocation(p,n);
 const tex=(i,rep,net)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);const w=net?g.REPEAT:rep?g.MIRRORED_REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w);
  if(rep){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const e=g.getExtension('EXT_texture_filter_anisotropic');e&&g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t};
 const bind=(n,k,t)=>{g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(u(n),k)};
 const taille=()=>{const d=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h}g.viewport(0,0,cv.width,cv.height)};
 return{g,u,tex,bind,taille,go:()=>g.drawArrays(g.TRIANGLES,0,3)}}

/* ---- le siège : nouvelle housse qui se déroule sur la vraie photo ---- */
const choix={side:'rouge',cen:'creme'},ph={side:null,cen:null},T={};let G;
const FS=`uniform sampler2D col,map,sA,sB,cA,cB,dos;uniform vec4 psA,psB,pcA,pcB;uniform vec2 pr;
vec3 mat(sampler2D t,vec4 p,vec2 q,float s,vec3 o){if(p.w>.5&&p.w<1.5)return o;if(p.w>1.5)q=mat2(.7071,.7071,-.7071,.7071)*(q-vec2(451.,40.));vec3 c=texture2D(t,q/p.x).rgb*p.y;c=mix(c,c*c*1.25,.25);c*=pow(s,1.35);return c+p.z*(pow(clamp(s-.92,0.,1.),1.5)*.75);}
vec3 zone(sampler2D a,vec4 pa,sampler2D b,vec4 pb,vec2 q,float s,vec3 o,float p){
 vec3 A=mat(a,pa,q,s,o),B=mat(b,pb,q,s,o);if(p<=0.)return A;if(p>=1.)return B;
 float r=46.,y=mix(-60.,1410.,p)+(q.x-450.)*.16+sin(q.x*.011)*9.,t=q.y-y;
 if(t<-r)return B*mix(.72,1.,smoothstep(-r,-r-70.,t));
 if(t<r){float k=t/r,n=sqrt(max(0.,1.-k*k));vec3 d=texture2D(dos,vec2(q.x,asin(clamp(k,-1.,1.))*r)/420.).rgb;return d*(.34+.7*n)*(k>0.?1.-.35*k:1.)+.05*pow(n,18.);}
 return A*mix(.45,1.,smoothstep(r,r+95.,t));}
void main(){vec2 q=v*vec2(900.,1335.);vec4 o=texture2D(col,v);vec3 m=texture2D(map,v).bgr;float s=m.b*2.;
 vec2 e=q;if(q.y>752.)e.y=752.+(q.y-752.)*1.22;
 vec3 S=zone(sA,psA,sB,psB,e+vec2(37.,0.),s,o.rgb,pr.x),C=zone(cA,pcA,cB,pcB,e,s,o.rgb,pr.y);
 float w=clamp(m.r+m.g,0.,1.);vec3 c=w>.01?mix(o.rgb,(S*m.g+C*m.r)/(m.r+m.g),w):o.rgb;gl_FragColor=vec4(c*o.a,o.a);}`;
const par=(n,z)=>[M[n][1],M[n][2],M[n][3],(z==='side'&&n==='rouge')||(z==='cen'&&n==='creme')?1:n==='rouge-matelasse'?2:0];
const E={side:{a:'rouge',b:'rouge',p:1},cen:{a:'creme',b:'creme',p:1}};let dess=0;
async function charge(n){return T[n]??=G.tex(await img(`img/m/${n}.webp`),1,n==='pied-de-poule'||n==='rouge-matelasse')}
function siege(){if(!G)return;const{g,u,bind}=G;G.taille();bind('col',0,T._c);bind('map',1,T._m);bind('dos',6,T.dos);
 bind('sA',2,T[E.side.a]||T.dos);bind('sB',3,T[E.side.b]||T.dos);bind('cA',4,T[E.cen.a]||T.dos);bind('cB',5,T[E.cen.b]||T.dos);
 g.uniform4fv(u('psA'),par(E.side.a,'side'));g.uniform4fv(u('psB'),par(E.side.b,'side'));g.uniform4fv(u('pcA'),par(E.cen.a,'cen'));g.uniform4fv(u('pcB'),par(E.cen.b,'cen'));g.uniform2f(u('pr'),E.side.p,E.cen.p);G.go()}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function boucle(){let on=0;const n=performance.now();for(const z of['side','cen']){const e=E[z];if(e.p<1){e.p=Math.min(1,Math.max(.0001,ease(Math.min(1,(n-e.t)/1250))));if(n-e.t>=1250)e.p=1;else on=1}}siege();if(on)requestAnimationFrame(boucle);else{dess=0;mini()}}
async function pose(z,n){if(!G){choix[z]=n;noms();return}if(choix[z]===n)return;choix[z]=n;noms();await charge(n);if(choix[z]!==n)return;const e=E[z];e.a=e.b;e.b=n;e.p=calme?1:.0001;e.t=performance.now();if(!dess){dess=1;requestAnimationFrame(boucle)}}
function mini(){const m=$('#mini');const x=m.getContext('2d');x.clearRect(0,0,300,445);x.drawImage($('#siege'),0,0,300,445)}
function noms(){for(const z of['side','cen']){const n=M[choix[z]][0];$('#n-'+z).textContent=n;$('#c-'+z).textContent=(z==='side'?'Tour : ':'Milieu : ')+n;$$('#e-'+z+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===choix[z]))}}
for(const[z,l]of[['side',S],['cen',C]])$('#e-'+z).innerHTML=l.map(n=>`<button type="button" data-n="${n}" aria-pressed="false" aria-label="${M[n][0]}"><i style="background-image:url(img/m/${n}.webp);filter:brightness(${n==='noir'?.42:n==='vert-fonce'?1.5:1})"></i></button>`).join('');
const voir=()=>{const r=$('#siege').getBoundingClientRect();if(innerWidth<821&&r.top<-20||innerWidth<821&&r.bottom>innerHeight-180)scrollTo({top:scrollY+r.top-14,behavior:calme?'auto':'smooth'})};
for(const z of['side','cen'])$('#e-'+z).onclick=e=>{const b=e.target.closest('button');if(b){pose(z,b.dataset.n);voir()}};
$$('.ess').forEach(b=>{const[s,c]=b.dataset.c.split(',');b.innerHTML=`<span class="pa"><i style="background-image:url(img/m/${s}.webp);${s==='vert-fonce'?'filter:brightness(1.5)':''}"></i><i style="background-image:url(img/m/${c}.webp)"></i></span>${b.textContent.trim()||'Essayer sur le siège'}`;
 b.onclick=()=>{$('.h-s').scrollIntoView({behavior:calme?'auto':'smooth',block:'center'});setTimeout(()=>{pose('side',s);pose('cen',c)},calme?0:900)}});
noms();
(async()=>{const cv=$('#siege');G=gl(cv,FS);if(!G)return;const[c,m,d]=await Promise.all([img('img/siege.webp'),img('img/siege-map.webp'),img('img/m/dos.webp')]);T._c=G.tex(c);T._m=G.tex(m);T.dos=G.tex(d,1);siege();mini();addEventListener('resize',siege);
 window.__pret=1;(window.requestIdleCallback||setTimeout)(()=>[...S,...C].forEach(charge))})();

/* ---- la banquette : chaque photo se retire comme une vieille housse ---- */
(async()=>{const cv=$('#peau'),B=gl(cv,`uniform sampler2D A,Bt,dos;uniform float p,sens;
 const float PI=3.14159265;
 vec4 front(vec2 q){return texture2D(A,q/vec2(1.4,1.));}bool dans(vec2 q){return q.x>0.&&q.x<1.4&&q.y>0.&&q.y<1.;}
 vec3 env(vec2 q){return texture2D(dos,q*1.1).rgb*vec3(.93,.86,.76);}
 void main(){vec2 q=v*vec2(1.4,1.);vec3 n=texture2D(Bt,v).rgb;if(p<=0.){gl_FragColor=vec4(front(q).rgb,1.);return;}if(p>=1.){gl_FragColor=vec4(n,1.);return;}
 vec2 d=normalize(vec2(sens,.52));vec2 o=vec2(sens>0.?0.:1.4,0.);float R=.13*(1.-.35*p),mx=1.4*abs(d.x)+d.y,s=dot(q-o,d)+sin(dot(q,vec2(-d.y,d.x))*7.)*.012*p;
 float a=mix(mx+.02,-PI*R*.9-.12,p),t=s-a;vec3 c;
 if(t>R){float sh=smoothstep(R,R+.22,t);c=n*mix(.35,1.,sh);}
 else if(t>0.){float th=asin(t/R);vec2 b=q+d*((PI-th)*R-t),f=q+d*(th*R-t);
  if(dans(b)){float l=cos(th);c=env(b)*(.38+.62*l);}
  else if(dans(f))c=front(f).rgb*(.55+.45*cos(th));
  else c=n*mix(.45,.8,t/R);}
 else{vec2 b=q+d*(PI*R-2.*t);
  if(dans(b)){c=env(b)*(1.-.16*smoothstep(-.02,-.3,t));vec2 e=min(b,vec2(1.4,1.)-b);c*=mix(.8,1.,smoothstep(0.,.012,min(e.x,e.y)));}
  else{vec2 e=max(max(-b,b-vec2(1.4,1.)),0.);c=front(q).rgb*mix(.55,1.,smoothstep(0.,.1,length(e)));}}
 gl_FragColor=vec4(c,1.);}`);const li=$$('.tx li');li[0].classList.add('on');if(!B)return;
 const I=(await Promise.all(['b1','b2','b3','b4'].map(n=>img(`img/${n}.webp`)))).map(i=>B.tex(i)),D=B.tex(await img('img/m/dos.webp'),1),sec=$('.bq');let der=-1,but=0,cur=0,run=0;
 const lire=()=>{const r=sec.getBoundingClientRect(),h=r.height-innerHeight;but=Math.min(1,Math.max(0,-r.top/h));if(!run){run=1;requestAnimationFrame(pas)}};
 function pas(){cur+=calme?but-cur:(but-cur)*.16;if(Math.abs(but-cur)<.0004)cur=but;const x=Math.min(2.9999,Math.max(0,(cur*3.55-.12))),i=Math.floor(x),f=x-i,p=Math.min(1,Math.max(0,(f-.16)/.72));
  if(cur!==der){B.taille();B.bind('A',0,I[i]);B.bind('Bt',1,I[Math.min(3,i+1)]);B.bind('dos',2,D);B.g.uniform1f(B.u('p'),p);B.g.uniform1f(B.u('sens'),i%2?-1:1);B.go();const k=p>.5?i+1:i;li.forEach((l,j)=>l.classList.toggle('on',j===k));der=cur}
  if(cur!==but)requestAnimationFrame(pas);else run=0}
 addEventListener('scroll',lire,{passive:true});addEventListener('resize',()=>{der=-1;lire()});der=-1;lire()})();

/* ---- demande (démo, rien n'est envoyé) ---- */
$('#f').onsubmit=e=>{e.preventDefault();const f=e.target,o=$('.ok');if(!f.v.value.trim()){o.textContent='Indiquez le véhicule ou l\'objet à refaire.';f.v.focus();return}if(!f.m.checkValidity()){o.textContent='Vérifiez votre adresse email.';f.m.focus();return}
 o.textContent=`Merci. ${f.q.value} pour ${f.v.value.trim()}, ${M[choix.side][0]} et ${M[choix.cen][0]}. Ceci est une démonstration : la demande n'est pas envoyée.`};
