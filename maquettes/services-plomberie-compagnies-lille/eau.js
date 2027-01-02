(()=>{const $=s=>document.querySelector(s),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
// r = instant où l'eau atteint le point, gb = pente des gouttes restées sur la vitre
const FS=`precision highp float;varying vec2 v;uniform sampler2D A,B,E;uniform float p,t,f;uniform vec2 px;
float T(vec2 u){vec2 d=px*1.5;return(texture2D(E,u).r*2.+texture2D(E,u+d).r+texture2D(E,u-d).r+texture2D(E,u+vec2(d.x,-d.y)).r+texture2D(E,u+vec2(-d.x,d.y)).r)/6.;}
float H(vec2 u){float k=p-T(u);return smoothstep(0.,.055,k)*(1.-smoothstep(.10,.42,k));}
void main(){vec2 u=v;u.x+=sin(v.y*23.+t*1.3)*.0016*f;float q=T(u),k=p-q;
 vec2 e=px*3.5;float h=H(u);vec2 n=vec2(H(u+vec2(e.x,0.))-H(u-vec2(e.x,0.)),H(u+vec2(0.,e.y))-H(u-vec2(0.,e.y)));
 n.y+=sin(v.y*95.-t*9.+q*40.)*.03*h*f;
 vec3 m=texture2D(E,v).rgb;vec2 g=(m.gb-.50196)*2.;float reste=smoothstep(.10,.2,k)*(1.-smoothstep(.45,.85,k+length(g)*.1));g*=reste;
 vec2 o=n*.055+g*.075;vec3 a=texture2D(A,v-o).rgb,b=texture2D(B,v-o).rgb;
 float w=smoothstep(.0,.045,k);vec3 c=mix(a,b,w);
 vec2 s=n*1.5+g*1.15;float l=dot(s,vec2(-.55,-.83));
 c*=1.-.30*clamp(-l,0.,1.)-.10*h;c+=vec3(.93,.97,1.)*(pow(clamp(l,0.,1.),2.2)*.85+.05*h);
 gl_FragColor=vec4(c,1.);}`;
const img=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s});
function vitre(cv,src,carte){const g=cv.getContext('webgl',{antialias:false,alpha:false});if(!g){return null}
 const sh=(ty,s)=>{const o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);return o},P=g.createProgram();g.attachShader(P,sh(35633,VS));g.attachShader(P,sh(35632,FS));g.linkProgram(P);if(!g.getProgramParameter(P,35714))return null;g.useProgram(P);
 g.bindBuffer(34962,g.createBuffer());g.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'a');g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,5126,false,0,0);
 const U=n=>g.getUniformLocation(P,n),u={p:U('p'),t:U('t'),f:U('f'),px:U('px'),A:U('A'),B:U('B'),E:U('E')},M=g.getParameter(3379);
 const tex=i=>{let s=i;const k=Math.min(1,M/i.width,cv.clientWidth*Math.min(devicePixelRatio,2)*1.15/i.width);if(k<1&&i!==carteI){s=document.createElement('canvas');s.width=i.width*k;s.height=i.height*k;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,s.width,s.height)}const o=g.createTexture();g.bindTexture(3553,o);g.texImage2D(3553,0,6407,6407,5121,s);for(const[a,b]of[[10242,33071],[10243,33071],[10241,9729],[10240,9729]])g.texParameteri(3553,a,b);return o};
 let carteI,tx=[],ok=0;Promise.all([img(carte),...src.map(img)]).then(l=>{carteI=l[0];tx=l.map(tex);g.uniform2f(u.px,1/carteI.width,1/carteI.height);g.uniform1i(u.A,0);g.uniform1i(u.B,1);g.uniform1i(u.E,2);ok=1;taille();cv.dataset.ok=1;redraw()}).catch(()=>cv.remove());
 const taille=()=>{const d=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}g.viewport(0,0,w,h)};
 const o={get ok(){return ok},taille,dessine(i,p,t){if(!ok)return;const b=(n,x)=>{g.activeTexture(33984+n);g.bindTexture(3553,tx[x])};b(0,i+1);b(1,Math.min(i+2,src.length));b(2,0);g.uniform1f(u.p,p*1.9-.02);g.uniform1f(u.t,t);g.uniform1f(u.f,calme?0:1);g.drawArrays(4,0,3)}};return o}

const sec=$('.desc'),vue=$('#vue'),txt=$('.txt'),et=[...$('#et').children],ici=$('#ici');
const V=vitre($('#c'),['douche.webp','cuisine.webp','cave.webp'],'eau.png');
const W=vitre($('#d'),['avant.webp','apres.webp'],'eau2.png');
const NOMS=['Ça fuit ici','Ça coule ici','Ça chauffe mal ici'],F=[[13,108,180],[58,84,104],[35,24,17]];
let cible=0,pos=0,eau=0,ouvert=0,fini=0,raf=0,av=0,etage=-1;
const lis=()=>{const r=sec.getBoundingClientRect();cible=cl(-r.top/(r.height-innerHeight))};
// la photo reste nette un moment, puis l'eau passe
const pas=x=>{const z=x*2.5;return z<.12?0:z<1.12?z-.12:z<1.38?1:z<2.38?z-.38:2};
function redraw(){if(!raf)raf=requestAnimationFrame(im)}
function im(ts){raf=0;const dt=Math.min(.05,(ts-av)/1000||.016);av=ts;const d=cible-pos;pos+=calme?d:d*(1-Math.exp(-dt*7));if(Math.abs(d)<.0002)pos=cible;
 const s=pas(pos),i=Math.min(1,Math.floor(s)),q=s-i;V&&V.dessine(i,q,ts/1000);
 const f=Math.floor(s),k=s-f,a=F[Math.min(2,f)],b=F[Math.min(2,f+1)];sec.style.setProperty('--fond',`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*k))})`);
 const e=Math.floor(s+.68);if(e!==etage||(txt.classList.contains('bas')!==pos>.025)){etage=e;txt.classList.toggle('bas',pos>.025);et.forEach((n,j)=>n.classList.toggle('vu',j===e&&pos>.025));ici.textContent=NOMS[e]}
 const v0=eau;if(ouvert)eau=cl(eau+dt/3.8);else if(!fini)eau=cl(eau-dt/1.6);if(eau>=1&&!fini){fini=1;ouvert=0;bt.firstChild.textContent='Recommencer'}
 if(W&&(ouvert||eau!==v0||!im.w&&W.ok)){W.dessine(0,Math.pow(eau,1.6),ts/1000);im.w=W.ok;bt.style.setProperty('--q',eau)}
 if(pos!==cible||(q>.01&&q<.99&&!calme&&vis)||ouvert||eau!==v0)redraw()}
let vis=1;new IntersectionObserver(e=>{vis=e[0].isIntersecting;vis&&redraw()}).observe(vue);
const bt=$('#rob'),on=()=>{if(calme){eau=fini?0:1;fini=!fini;bt.firstChild.textContent=fini?'Recommencer':'Ouvrir l’eau';im.w=0;redraw();return}if(fini){fini=0;eau=0;im.w=0}ouvert=1;bt.firstChild.textContent='L’eau coule';redraw()},off=()=>{if(!ouvert)return;ouvert=0;bt.firstChild.textContent='Ouvrir l’eau';redraw()};
bt.onpointerdown=e=>{bt.setPointerCapture(e.pointerId);on()};bt.onpointerup=bt.onpointercancel=off;bt.oncontextmenu=e=>e.preventDefault();
bt.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();on()}};bt.onkeyup=off;bt.onblur=off;
addEventListener('scroll',()=>{lis();redraw()},{passive:true});addEventListener('resize',()=>{V&&V.taille();W&&W.taille();im.w=0;lis();redraw()});lis();pos=cible;redraw();
const ou=[...$('#ou').children],qu=[...$('#quoi').children],un=(l,b)=>l.forEach(x=>x.setAttribute('aria-pressed',x===b&&x.getAttribute('aria-pressed')!=='true'));
ou.forEach(b=>b.onclick=()=>un(ou,b));qu.forEach(b=>b.onclick=()=>un(qu,b));
ici.onclick=()=>{ou.forEach((x,j)=>x.setAttribute('aria-pressed',j===etage));qu.forEach((x,j)=>x.setAttribute('aria-pressed',j===0))};
$('#f').onsubmit=e=>{e.preventDefault();const n=$('#nom').value.trim(),m=$('#mail').value.trim(),r=$('#ret'),c=l=>(l.find(x=>x.getAttribute('aria-pressed')==='true')||{}).textContent;if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valable.';(!n?$('#nom'):$('#mail')).focus();return}const a=c(qu),b=c(ou);r.textContent=`Merci ${n}. ${a?`Il s’agit ${a}${b?` (${b.toLowerCase()})`:''}. `:b?`Pièce concernée : ${b.toLowerCase()}. `:''}Ceci est une démonstration : rien n’a été envoyé.`}
})();
