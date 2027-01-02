// Un seul plan : la caméra glisse au-dessus du comptoir d'ardoise, et la lumière de la vitrine avance avec elle.
(()=>{
const $=s=>document.querySelector(s),trav=$('.trav'),monde=$('#monde'),cv=$('#ard'),arr=[...document.querySelectorAll('.arr')],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const large=[[0,0],[.86,.3],[1.78,-.42],[2.8,.02],[3.66,.72],[4.66,.3],[5.6,-.3]],etroit=[[0,0],[.42,.9],[1.5,1.25],[1.34,2.22],[.3,2.6],[.55,3.56],[1.6,3.9]];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),li=x=>x*x*x*(x*(6*x-15)+10);let P=large,L=1,H=1,av=-1,sale=true,vis=true,gl=cv.getContext('webgl',{antialias:false,alpha:false}),U={},pret=false;
function pose(){L=innerWidth;H=$('.vue').clientHeight;P=L<=800?etroit:large;arr.forEach((a,i)=>{a.style.setProperty('--cx',P[i][0]);a.style.setProperty('--cy',P[i][1])});const d=Math.min(devicePixelRatio||1,L<=800?2:1.5);if(gl){cv.width=L*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height)}sale=true}
if(gl){const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}',FS=`precision highp float;uniform sampler2D A;uniform vec2 R;uniform vec3 C;uniform float S,J;
vec2 tuile(vec2 w){return w/vec2(1400.,700.);}
float t(vec2 u){return texture2D(A,u).g;}
float bande(float x,float a,float b,float f){return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/S;vec2 w=p/C.z+C.xy;vec2 u=tuile(w);
 vec2 e=vec2(1./2000.,1./1000.)*1.2;vec3 b=texture2D(A,u).rgb;vec2 g=vec2(t(u+vec2(e.x,0.))-t(u-vec2(e.x,0.)),t(u+vec2(0.,e.y))-t(u-vec2(0.,e.y)))*3.4;
 vec3 n=normalize(vec3(-g,1.));vec2 q=R/S;vec2 s=p/q;
 // la vitrine : deux carreaux de soleil rasant qui se déplacent
 float k=(w.x+w.y*.62)/1150.-J*.55;float m=fract(k);float f=.018+.05*s.y;float sol=bande(m,.16,.44,f)+bande(m,.49,.77,f);sol*=.55+.45*smoothstep(1.15,.1,s.y);
 vec3 l=normalize(vec3(-.55+J*.5,-.75,.34)),h=normalize(l+vec3(0.,.35,.94));float dif=max(0.,dot(n,l)),sp=pow(max(0.,dot(n,h)),38.);
 vec3 c=b*(.62+.25*dot(n,normalize(vec3(-.3,-.4,1.))));
 c+=sol*(b*vec3(1.5,1.18,.82)*dif*1.5+vec3(1.,.80,.56)*sp*.26);
 c*=1.-.42*dot(s-.5,s-.5)*1.6;gl_FragColor=vec4(c,1.);}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o},G=gl.createProgram();gl.attachShader(G,sh(gl.VERTEX_SHADER,VS));gl.attachShader(G,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(G);gl.useProgram(G);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(G,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);for(const n of['R','C','S','J'])U[n]=gl.getUniformLocation(G,n);
 const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=2048;c.height=1024;c.getContext('2d').drawImage(im,0,0,2048,1024);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);pret=true;sale=true};im.src='ardoise.webp'}
else cv.remove();
function image(){requestAnimationFrame(image);if(!vis)return;const r=trav.getBoundingClientRect(),k=cl(-r.top/(r.height-innerHeight));if(Math.abs(k-av)<1e-5&&!sale)return;av=k;sale=false;
 const N=P.length-1,x=k*(N+.35),i=Math.min(N-1,Math.floor(x)),f=cl((x-i-.34)/.66),e=calme?Math.round(f):li(f),A=P[i],B=P[i+1];const z=1-(calme?0:Math.sin(Math.PI*e)*.3);
 const bx=Math.sin(Math.PI*e)*(i%2?.06:-.06),cx=(A[0]+(B[0]-A[0])*e+bx*(B[1]-A[1])+.5)*L,cy=(A[1]+(B[1]-A[1])*e-bx*(B[0]-A[0])+.5)*H;
 const ox=cx-L/2/z,oy=cy-H/2/z;monde.style.transform=`scale(${z}) translate(${-ox}px,${-oy}px)`;
 if(gl&&pret){gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.S,cv.width/L);gl.uniform3f(U.C,ox,oy,z);gl.uniform1f(U.J,k);gl.drawArrays(gl.TRIANGLES,0,3)}}
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(trav);new ResizeObserver(pose).observe($('.vue'));pose();requestAnimationFrame(image);
// au clavier, la caméra rejoint l'article visé
monde.addEventListener('focusin',e=>{const i=arr.indexOf(e.target.closest('.arr'));$('.vue').scrollTo(0,0);if(e.target.matches(':focus-visible')&&i>=0){const r=trav.offsetHeight-innerHeight;scrollTo({top:trav.offsetTop+r*(i+.05)/(P.length-1+.35)})}});
// commande
const C=new Map,ul=$('#li'),nb=$('#nb');
function maj(){let t=0;ul.replaceChildren();C.forEach((q,n)=>{t+=q;const l=document.createElement('li'),s=document.createElement('span'),d=document.createElement('span');s.textContent=n;d.className='qt';const b=document.createElement('b');b.textContent=q;[['−',-1,'Un de moins'],['+',1,'Un de plus']].forEach(([c,v,a],i)=>{const x=document.createElement('button');x.type='button';x.textContent=c;x.setAttribute('aria-label',a+' : '+n);x.onclick=()=>{const k=q+v;k>0?C.set(n,k):C.delete(n);maj()};i?d.append(b,x):d.append(x)});l.append(s,d);ul.append(l)});$('#vi').hidden=C.size>0;nb.hidden=!t;nb.textContent=t;document.querySelectorAll('.aj').forEach(b=>{const o=C.has(b.dataset.n);b.setAttribute('aria-pressed',o);b.textContent=o?'C’est de côté':'Mettre de côté'})}
document.querySelectorAll('.aj').forEach(b=>b.onclick=()=>{C.has(b.dataset.n)?C.delete(b.dataset.n):C.set(b.dataset.n,1);maj()});maj();
const d=$('#d');d.min=new Date().toISOString().slice(0,10);
$('#f').onsubmit=e=>{e.preventDefault();const n=$('#nom').value.trim(),m=$('#mail').value.trim(),r=$('#ret');if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valable.';(!n?$('#nom'):$('#mail')).focus();return}if(d.value&&new Date(d.value+'T12:00').getDay()===2){r.textContent='Le mardi, la boulangerie est fermée. Choisissez un autre jour.';d.focus();return}const q=[...C].map(([a,b])=>b+' × '+a.replace(/^(La|Le|Les|L’)\s?/,'').toLowerCase());r.textContent=`Merci ${n}. ${q.length?'De côté : '+q.join(', ')+'. ':''}Ceci est une démonstration : rien n’a été envoyé.`}
})();
