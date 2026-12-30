(()=>{const $=s=>document.querySelector(s),cv=$('#c'),film=$('#film'),ec=$('#ecrire');
const B=[["sod",0,0.4222,0.74,4,4,337,592],["camion",0.82,0.2807,1,351,4,224,800],["chti",1.62,0.3013,1,585,4,241,800],["ambre",2.62,0.2202,0.95,836,4,176,760],["rose53",3.42,0.2409,1,1022,4,192,800],["n6",4.22,0.2845,1,1224,4,227,800],["pimms",5.27,0.2334,0.98,1461,4,186,784],["chir",6.07,0.2676,1,1657,4,214,800],["charrue",7.12,0.2544,1.02,4,840,203,816],["pastis",7.94,0.2172,1,217,840,173,800],["jenny",8.76,0.2668,0.98,400,840,213,784]];
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* le film : position (0..1), regard x, hauteur de vue, azimut et hauteur du soleil, heure (0 plein jour, 1 couchant) */
const K=[[0,-.66,2.35,-.95,.30,.15],[.07,-.5,2.35,-.7,.3,.18],[.18,1.5,2.5,-.5,.27,.3],[.27,1.62,2.5,-.3,.26,.36],[.41,3.42,2.5,-.62,.22,.5],[.49,3.6,2.5,-.35,.2,.55],[.62,5.67,2.5,.62,.17,.68],[.69,5.75,2.5,.4,.15,.74],[.82,7.94,2.5,.66,.12,.85],[.9,8.05,2.5,.8,.1,.93],[1,8.3,2.5,1.0,.05,1.12]];
const KP=[[0,-.02,3.05,-.62,.3,.15],[.07,0,3,-.5,.3,.18],[.15,1.14,2.75,-.5,.27,.3],[.26,1.68,2.75,-.32,.26,.36],[.34,2.66,2.75,-.6,.22,.5],[.48,4.26,2.75,-.38,.2,.55],[.56,5.25,2.75,.5,.17,.68],[.68,6.05,2.75,.4,.15,.74],[.76,7.12,2.75,.55,.12,.85],[.89,8.72,2.75,.7,.1,.93],[1,8.9,2.9,1.1,.05,1.12]];
const FO=[[.82,-.62,.25],[4.22,-.62,.3],[6.07,-.62,.3],[8.76,-.62,.35],[7.94,-.62,.3]];
let W,H,po,hr=1,d=1;const F=()=>film.offsetHeight-innerHeight;
const at=(L,p)=>{let i=0;while(i<L.length-2&&p>L[i+1][0])i++;const t=ss(L[i][0],L[i+1][0],p);return L[i].slice(1).map((v,j)=>mix(v,L[i+1][j+1],t))};
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl){document.documentElement.classList.add('nogl');return}
const VS=`#version 300 es
in vec2 q;out vec2 v;void main(){v=q*2.-1.;gl_Position=vec4(v,0.,1.);}`;
const COM=`precision highp float;uniform vec3 S;uniform vec2 Z;uniform float H;uniform sampler2D O,G;uniform vec3 E;
const float ZB=.5,D=.85;
float n1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* la vitrine : des carreaux, des montants et le logo collé dessus. p est ramené sur le mur */
uniform vec4 L;
float vitre(vec2 p,float b){float x=mod(p.x+2.62,3.3);float a=smoothstep(.0-b,.0+b,x-.09)*smoothstep(.0-b,.0+b,3.21-x);a*=smoothstep(b,-b,p.y-L.w);
 a*=1.-.8*(smoothstep(-b,b,p.y-L.w+.24)*smoothstep(b,-b,p.y-L.w+.21));return a;}
vec3 soleil(){return mix(mix(vec3(1.18,.93,.66),vec3(1.28,.76,.36),smoothstep(.1,.6,H)),vec3(1.1,.42,.14),smoothstep(.65,1.1,H))*(1.-.96*smoothstep(1.0,1.12,H));}
vec3 ambiante(){return mix(mix(vec3(.25,.175,.11),vec3(.25,.145,.075),smoothstep(.1,.7,H)),vec3(.075,.05,.055),smoothstep(.75,1.12,H));}
`;
const FS=`#version 300 es
${COM}in vec2 v;out vec4 o;uniform vec4 C;uniform vec2 R;uniform sampler2D M,W;
float logo(vec2 p,float l){vec2 u=(p-L.xy)/L.z;if(abs(u.x)>.5||abs(u.y)>.5)return 0.;return textureLod(G,vec2(u.x+.5,.5-u.y),l).r;}
vec3 strie(vec2 p,float r,float a){vec3 s=vec3(0.);float l=log2(max(1.,r*400.*.55));for(int i=0;i<10;i++){float f=float(i),t=f*2.39996+a,k=sqrt((f+.5)/10.)*r;vec2 u=p+k*vec2(cos(t),sin(t));vec3 c=textureLod(O,vec2((u.x+.6)*400./4096.,1.-(u.y*400.+12.)/512.),l).rgb;if(u.x<-.59||u.x>9.6||u.y>1.2||u.y<-.028)c=vec3(.7297);c=mix(c,vec3(.7297),Z.y*smoothstep(.34,.44,abs(u.x-Z.x)));s+=pow(c,vec3(2.2))*2.;}return s/10.;}
void main(){vec3 ro=vec3(C.x,C.y,C.z);vec3 rd=normalize(vec3(v.x*C.w*R.x/R.y,v.y*C.w-.1,-1.));
 float tw=-ro.z/rd.z;vec3 P=ro+rd*tw;vec3 al;float nl=1.,ao=1.,mv=0.;vec3 N=vec3(0,0,1);
 float g=n1(gl_FragCoord.xy);
 if(P.y<0.){float ts=-ro.y/rd.y;vec3 Q=ro+rd*ts;
  if(Q.z<D){P=vec3(Q.x,0.,Q.z);N=vec3(0,1,0);}
  else{float tf=(D-ro.z)/rd.z;vec3 Qf=ro+rd*tf;if(Qf.y>-.085){P=Qf;N=vec3(0,0,1);mv=1.;}else{mv=2.;}}}
 vec3 l=vec3(S.x,S.y,1.);
 if(N.y>.5){float w=texture(W,vec2(P.x*.31,P.z*.42)).r-.5;al=vec3(.70,.50,.31)*(1.+w*.95);nl=.62;ao=.55+.45*smoothstep(0.,.3,P.z);}
 else if(mv==1.){float w=texture(W,vec2(P.x*.31+.2,.6+P.y*.6)).r-.5;al=vec3(.66,.46,.28)*(1.+w*.9);ao=mix(.72,1.,smoothstep(-.085,-.0,P.y));al*=1.+.35*smoothstep(-.012,-.002,P.y);}
 else if(mv==2.){al=vec3(.5,.36,.22);ao=.55*smoothstep(-.62,-.1,P.y)*.0+.32;nl=0.;float w=texture(M,P.xy*vec2(.42,.9)).r-.5;al*=1.+w*.3;}
 else{float w=texture(M,P.xy*vec2(.8,2.1)).r-.5;float w2=texture(M,P.xy*vec2(.13,.31)+.3).r-.5;al=vec3(.90,.73,.52)*(1.+w*.26+w2*.2);ao=.62+.38*smoothstep(0.,.42,P.y);}
 vec3 lum=vec3(0.);
 if(nl>0.){/* le rayon remonte vers le soleil : bouteilles, puis vitrine */
  float dz=ZB-P.z;vec3 T=vec3(1.);
  if(dz>0.&&mv==0.){vec2 b=P.xy+l.xy*dz;T=strie(b,.012+dz*.045,g*6.28);}
  vec2 w=P.xy+l.xy*(-P.z);/* même rayon, au niveau du mur */
  float V=vitre(w,.05);float lo=0.;for(int i=0;i<5;i++){float t=float(i)*1.2566+g*6.28;lo+=logo(w+.0055*vec2(cos(t),sin(t)),.7);}V*=1.-.94*lo/5.;
  float reb=.5+.5*smoothstep(3.4,.2,length((P.xy-vec2(C.x,.8))*vec2(.55,1.)));
  lum=soleil()*T*V*nl*(.82+.18*reb)*1.12;}
 if(N.y>.5){vec3 c=textureLod(O,vec2((P.x+.6)*400./4096.,1.-(.14*400.+12.)/512.),4.6).rgb;float k=1.-dot(c,vec3(.333))/.73;ao*=1.-.75*(1.-Z.y*smoothstep(.3,.5,abs(P.x-Z.x)))*clamp(k*1.5,0.,1.)*smoothstep(.2,.0,abs(P.z-ZB));}
 vec3 c=al*(ambiante()*ao+lum);
 c+=E*.0;c*=1.-.24*dot(v,v)*.5;c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.86)*.55);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.35);o=vec4(c+(g-.5)/170.,1.);}`;
const VB=`#version 300 es
in vec2 q;in vec4 a;in vec4 t;uniform vec4 C;uniform vec2 R;out vec2 u;out vec2 p;out vec2 k;out float cx;void main(){cx=a.x;p=vec2(a.x+(q.x-.5)*a.y,q.y*a.z-.004);k=q;vec3 r=vec3(p,.5)-vec3(C.xyz);float z=-r.z;vec2 s=vec2(r.x/z/(C.w*R.x/R.y),(r.y/z+.1)/C.w);u=(t.xy+vec2(q.x,1.-q.y)*t.zw)/vec2(2048.,1684.);gl_Position=vec4(s,0.,1.);}`;
const FB=`#version 300 es
${COM}in vec2 u;in vec2 p;in vec2 k;in float cx;out vec4 o;uniform sampler2D T;void main(){vec4 c=texture(T,u);c.a*=1.-Z.y*smoothstep(.3,.55,abs(cx-Z.x));if(c.a<.01)discard;vec3 a=pow(c.rgb,vec3(2.2));
 vec2 w=p-vec2(S.x,S.y)*.5;float V=vitre(w,.09);vec2 q=(w-L.xy)/L.z;if(abs(q.x)<.5&&abs(q.y)<.5)V*=1.-.7*textureLod(G,vec2(q.x+.5,.5-q.y),4.).r;
 float bord=(k.x-.5)*2.;float cote=1.+.45*bord*clamp(S.x*1.4,-1.,1.);
 vec3 l=ambiante()*1.75+soleil()*V*cote*1.02;vec3 r=a*l;r*=mix(.72,1.,smoothstep(0.,.09,p.y));r=r/(1.+max(0.,max(r.r,max(r.g,r.b))-.86)*.55);r=pow(max(r,0.),vec3(1./2.2));o=vec4(r*c.a,c.a);}`;
const pr=(v,f)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)});gl.bindAttribLocation(p,0,'q');gl.bindAttribLocation(p,1,'a');gl.bindAttribLocation(p,2,'t');gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const mur=pr(VS,FS),bou=pr(VB,FB);
const va=gl.createVertexArray();gl.bindVertexArray(va);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(B.flatMap(b=>[b[1],b[2],b[3],0,b[4],b[5],b[6],b[7]])),gl.STATIC_DRAW);[[1,0],[2,16]].forEach(([l,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)});
const an=gl.getExtension('EXT_texture_filter_anisotropic');
const tex=(i,src,rep)=>new Promise((ok,ko)=>{const m=new Image;m.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);if(an&&rep)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);ok()};m.onerror=ko;m.src='img/'+src+'?v=2'});
const taille=()=>{po=innerHeight>innerWidth;d=Math.min(devicePixelRatio||1,po?1.75:1.5)*hr;W=Math.round(cv.clientWidth*d);H=Math.round(cv.clientHeight*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}sale=1};
let sale=1,E=null,doigt=0,dv=0,choix=2,fx=null;const mots=[...document.querySelectorAll('.colle>*')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b}));
const but=()=>{const p=cl(scrollY/F()),r=ec.getBoundingClientRect(),dans=r.top<innerHeight*1.2&&r.bottom>0;let v=at(po?KP:K,p);if(dans){const[x,s,h]=FO[choix];v=po?[x,3.0,s,.24,h]:[x-.92,2.2,s,.24,h]}return{v,p,dans}};
let ouvert=0,seul=0;
function dessin(){const{v,p,dans}=but();if(!E||dans!==fx){if(!E||dans)E=v.slice();fx=dans}
 const lent=matchMedia('(prefers-reduced-motion:reduce)').matches?1:.13;let bouge=0;v.forEach((x,i)=>{const e=(x-E[i])*lent;E[i]+=e;bouge+=Math.abs(e)});const dd=(doigt-dv)*.09;dv+=dd;bouge+=Math.abs(dd);
 seul=dans?1:0;const [cx,hv,sx0,sy,h]=E,sx=sx0+dv*.85;const vis=dans||scrollY<film.offsetTop+film.offsetHeight;
 if(vis&&(sale||bouge>.0004)){sale=0;const fov=po?.36:.34,cz=.5+hv/2/fov,cy=hv/2-(po?.62:.36)*(hv/2.2)+.1*(cz-.5)+(po?.26:.0);
  const Lx=po?0:-1.46,Ly=po?1.66:1.03,Lz=po?1.26:1.92,s0=po?K[0][3]:K[0][3];
  gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.bindVertexArray(va);
  for(const g of[mur,bou]){gl.useProgram(g.p);const u=g.u;gl.uniform4f(u.C,cx,cy,cz,fov);gl.uniform2f(u.R,W,H);gl.uniform3f(u.S,sx,sy,1);gl.uniform1f(u.H,h);gl.uniform2f(u.Z,cx+(po?0:.92),seul);gl.uniform4f(u.L,Lx-(sx-(po?-.62:-.95))*.55,Ly-(sy-.3)*1.6,Lz,po?3.1:2.3);
   for(const[n,i]of[['O',0],['G',1],['M',2],['W',3],['T',4]])if(u[n])gl.uniform1i(u[n],i);
   if(g===mur){gl.vertexAttribDivisor(1,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1)}else{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,B.length)}}}
 for(const m of mots){const o=ss(m.a-.035,m.a,p)*(1-ss(m.b,m.b+.03,p));if(m.o!==o){m.o=o;m.e.style.opacity=o;m.e.style.visibility=o>.01?'visible':'hidden'}}
}
let t0=0,n=0,lents=0;const boucle=t=>{if(t0&&hr>.6&&n++>20){if(t-t0>30)lents++;else lents=Math.max(0,lents-1);if(lents>14){hr*=.8;lents=0;n=0;taille()}}t0=t;dessin();requestAnimationFrame(boucle)};
addEventListener('resize',taille);addEventListener('scroll',()=>sale=1,{passive:true});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')doigt=(e.clientX/innerWidth-.5)*1.5},{passive:true});
let g0=null;addEventListener('touchstart',e=>{g0=[e.touches[0].clientX,doigt]},{passive:true});addEventListener('touchmove',e=>{if(g0&&!e.target.closest('form'))doigt=cl(g0[1]+(e.touches[0].clientX-g0[0])/innerWidth*1.5,-1,1)},{passive:true});
document.querySelectorAll('input[name=t]').forEach(r=>r.onchange=()=>{choix=+r.value;sale=1});
Promise.all([tex(0,'ombres.webp'),tex(1,'logo.png'),tex(2,'mur.webp',1),tex(3,'bois.webp',1),tex(4,'bouteilles.webp')]).then(()=>{taille();document.documentElement.classList.add('pret');requestAnimationFrame(boucle)});
$('#f').onsubmit=e=>{e.preventDefault();const v=s=>$(s).value.trim(),r=$('#ret'),er=!v('#plat')?['#plat','Dites-nous le plat, ou à qui vous voulez l’offrir.']:!v('#nom')?['#nom','Il manque votre prénom.']:!/^\S+@\S+\.\S+$/.test(v('#mail'))?['#mail','L’adresse email ne semble pas complète.']:!$('#maj').checked?['#maj','La vente d’alcool est réservée aux personnes majeures.']:null;
 if(er){r.textContent=er[1];$(er[0]).focus();return}r.textContent=`Merci ${v('#nom')}. Votre demande : ${['un blanc','un rosé','un rouge','une bière','un spiritueux'][choix]}, « ${v('#plat')} ». Ceci est une démonstration, rien n’a été envoyé.`};
})();
