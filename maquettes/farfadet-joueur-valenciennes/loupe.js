(()=>{const $=s=>document.querySelector(s),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,IW=2400,IH=1800;
// x, y, rayon dans la photo ; indice ; nom une fois trouvé
const O=[[1560,290,150,'Un lapin qui porte une couronne','Bunny Kingdom, suspendu au plafond.'],[431,543,80,'Des tortues pressées','La Course des tortues, au rayon jaune.'],[1068,477,80,'Une planète entre deux boîtes','Planet, tout en haut.'],[2085,308,95,'Un anneau noir dans un hexagone','Abalone, sur sa pile.'],[1966,966,70,'Deux yeux au-dessus d’un foulard bleu','Targui, au coin du meuble.'],[1411,1052,62,'Et le chapeau du farfadet','Le chapeau ! Il était sur une chaise.']];
const ol=$('#liste'),cpt=$('#cpt'),li=O.map(o=>{const l=document.createElement('li');l.innerHTML='<span class="ind"></span><span class="nm"></span>';l.firstChild.textContent=o[3];l.lastChild.textContent=o[4];ol.append(l);return l});
const sec=$('#jeu'),sc=$('#scene'),cv=$('#c'),g=cv.getContext('webgl2',{antialias:false,alpha:false});
const VS='#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D P;uniform vec2 S,D,L;uniform float R,K,G;uniform vec3 F[6];
vec2 uv(vec2 p){return(p+D)/K/vec2(2400.,1800.);}
float lum(vec2 p){float l=.36;for(int i=0;i<6;i++){float d=length(p+D-F[i].xy*K)/(F[i].z*K+1.);l=max(l,mix(.36,1.,(1.-smoothstep(.55,1.15,d))*step(.5,F[i].z)));}return mix(l,1.,G);}
vec3 nuit(vec3 c,float l){vec3 n=c*c*vec3(.55,.66,.62)+c*vec3(.30,.36,.34);return mix(n*.78,c,smoothstep(.34,1.,l));}
void main(){vec2 p=v*S,d=(p-L)/R;float r=length(d);
 vec3 c=nuit(texture(P,uv(p)).rgb,lum(p));
 // ombre et lumière concentrée sous le verre
 vec2 q=(p-L-vec2(R*.10,R*.16))/R;float s=length(q);c*=1.-.62*(1.-smoothstep(.82,1.22,s));
 vec2 q2=(p-L-vec2(R*.34,R*.52))/R;c+=vec3(1.,.9,.7)*.16*(1.-smoothstep(.1,.62,length(q2)))*smoothstep(.98,1.06,r);
 if(r<1.){float z=.47;vec2 n=d/max(r,1e-4);float b=r*(z+(1.-z)*pow(r,4.))+.22*pow(r,14.),e=.014*pow(r,5.);
  vec3 t=vec3(texture(P,uv(L+n*R*(b-e))).r,texture(P,uv(L+n*R*b)).g,texture(P,uv(L+n*R*(b+e))).b);
  t*=1.06-.16*pow(r,3.);float bord=smoothstep(.90,.985,r);t=mix(t,t*.42+vec3(.05,.07,.06),bord*.85);
  float h=dot(n,normalize(vec2(-.55,-.83)));t+=vec3(1.,.98,.93)*(smoothstep(.935,.965,r)*(1.-smoothstep(.972,.994,r)))*(pow(max(h,0.),3.)*.95+pow(max(-h,0.),6.)*.5);
  // reflet de la vitrine, courbé par le verre
  vec2 w=(d-vec2(-.50,-.58))*mat2(.80,-.60,.60,.80);w.y+=w.x*w.x*.9;float f=smoothstep(.0,.03,.20-abs(w.x))*smoothstep(.0,.03,.075-abs(w.y))*smoothstep(.0,.016,abs(w.x)-.012);t+=f*.34;
  t+=.05*smoothstep(.2,1.,dot(d,vec2(.55,.83)));
  c=mix(t,c,smoothstep(1.-1.6/R,1.,r));}
 o=vec4(c,1.);}`;
let W=1,H=1,K=1,R=90,u={},ok=0,raf=0,lx=.5,ly=.5,tx=.5,ty=.5,main=0,tri=0,dern=-1,G=0,jeu=new Set(),eclat=O.map(()=>0);
// la position de la loupe commande aussi le cadrage de la photo
const vers=(ox,oy)=>{const ex=IW*K-W,ey=IH*K-H;// cherche l dans 0..1 : l*W + l*ex = ox*K
 return[cl(ox*K/(W+ex)),cl(oy*K/(H+ey))]};
const STOP=[[.0,[1150,1010]],[.05,[1150,1010]]].map(s=>s);O.forEach((o,i)=>{const a=.13+i*.152;STOP.push([a,[o[0],o[1]]],[a+.055,[o[0],o[1]]])});STOP.push([.97,[1411,1052]],[1,[1411,1052]]);
const chemin=t=>{let i=0;while(i<STOP.length-2&&STOP[i+1][0]<t)i++;const a=STOP[i],b=STOP[i+1],k=cl((t-a[0])/(b[0]-a[0]||1)),e=k*k*(3-2*k),arc=Math.sin(Math.PI*k)*90*(a[1]===b[1]?0:1);return[a[1][0]+(b[1][0]-a[1][0])*e,a[1][1]+(b[1][1]-a[1][1])*e+arc*(i%4<2?1:-1)*(a[1][0]===b[1][0]?0:1)]};
const prog=()=>{const r=sec.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))};
function affiche(){const n=jeu.size,nx=O.findIndex((_,i)=>!jeu.has(i)),mont=performance.now()-tri<1900&&dern>=0?dern:nx<0?5:nx;li.forEach((l,i)=>{l.classList.toggle('vu',jeu.has(i));l.classList.toggle('ici',i===mont)});cpt.textContent=n===6?'6 sur 6, tout est trouvé':n?`${n} trouvé${n>1?'s':''} sur 6`:'À trouver avec la loupe'}
function trouve(i){if(jeu.has(i))return;jeu.add(i);dern=i;tri=performance.now();affiche();setTimeout(affiche,1950)}
function taille(){const d=Math.min(devicePixelRatio||1,2);W=sc.clientWidth;H=sc.clientHeight;K=Math.max(W/IW,H/IH);R=cl(Math.min(W,H)*.27,86,190);cv.width=W*d;cv.height=H*d;if(g){g.viewport(0,0,cv.width,cv.height);g.uniform2f(u.S,W,H);g.uniform1f(u.R,R);g.uniform1f(u.K,K)}}
const go=()=>{if(!raf)raf=requestAnimationFrame(im)};let av=0,immo=0;
function im(ts){raf=0;if(!ok)return;const dt=Math.min(.05,(ts-av)/1000||.016);av=ts;const k=calme?1:1-Math.exp(-dt*(main?16:6.5));lx+=(tx-lx)*k;ly+=(ty-ly)*k;
 const dx=(IW*K-W)*lx,dy=(IH*K-H)*ly,px=lx*W,py=ly*H,ox=(px+dx)/K,oy=(py+dy)/K;
 let sous=-1;O.forEach((o,i)=>{if(Math.hypot(ox-o[0],oy-o[1])<Math.max(o[2],R*.3/K))sous=i});if(sous>=0&&!jeu.has(sous)){immo+=dt;if(immo>.16)trouve(sous)}else immo=0;
 let bouge=Math.abs(tx-lx)+Math.abs(ty-ly)>.0004||immo>0;const f=[];O.forEach((o,i)=>{const c=jeu.has(i)?1:0;eclat[i]+=(c-eclat[i])*(calme?1:1-Math.exp(-dt*5));if(Math.abs(c-eclat[i])>.004)bouge=true;f.push(o[0],o[1],o[2]*1.35*eclat[i])});const cg=jeu.size===6?1:0;G+=(cg-G)*(calme?1:1-Math.exp(-dt*1.6));if(Math.abs(cg-G)>.004)bouge=true;
 g.uniform2f(u.D,dx,dy);g.uniform2f(u.L,px,py);g.uniform3fv(u.F,f);g.uniform1f(u.G,G);g.drawArrays(4,0,3);if(bouge)go()}
if(g){const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,35713))console.error(g.getShaderInfoLog(o));return o},P=g.createProgram();g.attachShader(P,sh(35633,VS));g.attachShader(P,sh(35632,FS));g.bindAttribLocation(P,0,'a');g.linkProgram(P);g.useProgram(P);
 g.bindBuffer(34962,g.createBuffer());g.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,5126,false,0,0);for(const n of'S D L R K G'.split(' '))u[n]=g.getUniformLocation(P,n);u.F=g.getUniformLocation(P,'F');
 taille();const i=$('#repli'),pret=()=>{g.bindTexture(3553,g.createTexture());g.texImage2D(3553,0,g.RGB8,6407,5121,i);g.generateMipmap(3553);g.texParameteri(3553,10241,9987);g.texParameteri(3553,10240,9729);g.texParameteri(3553,10242,33071);g.texParameteri(3553,10243,33071);ok=1;suis();lx=tx;ly=ty;go();setTimeout(()=>i.style.visibility='hidden',60)};i.complete&&i.naturalWidth?pret():i.onload=pret}else cv.remove();
function suis(){const z=prog();O.forEach((_,i)=>{if(z>.13+i*.152+.06)trouve(i)});const[a,b]=chemin(z),t=vers(a,b);tx=t[0];ty=t[1]}
let y0=scrollY;addEventListener('scroll',()=>{if(main&&Math.abs(scrollY-y0)<60)return;main=0;suis();go()},{passive:true});
addEventListener('resize',()=>{const w=W;if(innerWidth===w&&Math.abs(H-sc.clientHeight)<2)return;taille();if(!main)suis();go()});
const pose=e=>{const r=cv.getBoundingClientRect();main=1;y0=scrollY;tx=cl((e.clientX-r.left)/r.width);ty=cl((e.clientY-r.top)/r.height);go()};
let tient=false;cv.onpointerdown=e=>{tient=true;cv.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')pose(e);else{const r=cv.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-lx*W,e.clientY-r.top-ly*H);pose.f=d<R*1.35;if(!pose.f)pose(e)}};
cv.onpointermove=e=>{if(e.pointerType==='mouse'||tient)pose(e)};cv.onpointerup=cv.onpointercancel=()=>tient=false;
// le doigt posé sur la loupe la déplace, ailleurs la page défile
cv.addEventListener('touchmove',e=>{if(pose.f&&e.cancelable)e.preventDefault()},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];if(!k)return;e.preventDefault();main=1;y0=scrollY;tx=cl(tx+k[0]);ty=cl(ty+k[1]);go()};
affiche();

// l'étagère : chaque boîte se détache
const B={1:[['Hop hop hop Lapins',-5,10,182,235,138,262,330,85,388],['Zéro',4,247,108,320,102,327,175,256,183],['Aya',-3,243,188,437,158,439,228,398,236,400,290,257,315],['Piratoons',2,440,140,674,128,668,300,625,285,515,280,480,270,478,228,441,226],['Crazy Time',5,676,164,757,175,740,310,662,297],['Armadöra',4,752,206,882,228,858,350,735,320],['Papayoo Flip',-4,397,232,478,226,480,312,400,318]],2:[['Clac Clac',-5,25,205,185,173,213,310,75,355],['Bazar Bizarre',-3,207,220,300,207,302,290,217,303],['Crazy Cups',4,295,165,405,157,398,280,298,287],['Qwixx',-4,352,74,404,70,406,150,355,155],['Panic Lab',3,480,92,549,94,548,183,480,183],['Quoridor',-2,551,167,655,175,652,285,550,272],['Focus',4,660,167,770,185,752,332,650,300],['Pickomino',5,768,245,893,260,882,368,757,345]],3:[['Matchmaster',-4,62,48,165,38,180,150,77,175],['Sixstix',4,164,30,255,22,266,128,180,146],['L’Île aux dragons',-3,2,192,278,136,295,265,245,272,243,335,30,385],['Splatto',2,280,117,463,110,464,272,300,275],['Bison',4,648,142,900,190,880,368,668,285],['Quickomino',-4,557,250,673,246,672,320,668,358,538,345],['Le Jeu des fruits',4,652,66,757,82,748,160,650,140]]},HT={1:396,2:376,3:394},pris=[];
document.querySelectorAll('.ray').forEach(r=>{const n=r.dataset.r;B[n].forEach(([nom,rot,...p])=>{const q=[];let sx=0,sy=0;for(let i=0;i<p.length;i+=2){const x=p[i]/9,y=p[i+1]/HT[n]*100;q.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);sx+=x;sy+=y}const c=q.length,b=document.createElement('button'),pg=`polygon(${q.join(',')})`;b.type='button';b.className='bo';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',nom);b.style.cssText=`--r:${rot}deg;--o:${sx/c}% ${sy/c}%`;const i=document.createElement('i');i.style.clipPath=pg;const o=document.createElement('b'),s=document.createElement('span');s.style.cssText=`clip-path:${pg};background-image:url(e${n}.webp)`;o.append(s);b.append(o,i);o.style.pointerEvents='none';
 b.onclick=()=>{const k=pris.indexOf(nom);k<0?pris.push(nom):pris.splice(k,1);b.setAttribute('aria-pressed',k<0);const l=pris.length>1?pris.slice(0,-1).join(', ')+' et '+pris.at(-1):pris[0];$('#pris').textContent=pris.length?`Vous aimez ${l}. C’est noté.`:'Aucun jeu choisi pour l’instant.';$('#rap').textContent=pris.length?`Vous aimez ${l}. On vous répond par email avec deux ou trois idées dans cet esprit, à venir essayer en boutique.`:'On vous répond par email avec deux ou trois idées, à venir essayer en boutique.'};r.append(b)})});
let nb=4;const aff=()=>$('#n').textContent=nb===1?'1 joueur':nb===9?'9 et plus':nb+' joueurs';$('#mo').onclick=()=>{nb=Math.max(1,nb-1);aff()};$('#pl').onclick=()=>{nb=Math.min(9,nb+1);aff()};
$('#f').onsubmit=e=>{e.preventDefault();const n=$('#nom').value.trim(),m=$('#mail').value.trim(),r=$('#ret'),a=parseInt($('#age').value);if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valable.';(!n?$('#nom'):$('#mail')).focus();return}r.textContent=`Merci ${n}. On cherche pour ${$('#n').textContent}${a?`, dès ${a} ans`:''}${pris.length?', dans l’esprit de '+pris.join(', '):''}. Ceci est une démonstration : rien n’a été envoyé.`}
})();
