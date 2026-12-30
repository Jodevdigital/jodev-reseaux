(()=>{const $=s=>document.querySelector(s),B=[{"c":636.5,"R":301.5,"t":[7.07,5.59,1618.05],"b":[-23.71,-8.85,2275.91],"m":[478.232,293.316,0],"q":[0,0,0,0,1],"K":293.32},{"c":1653.0,"R":285.0,"t":[2.37,0.43,1670.59],"b":[-26.9,-2.16,2329.22],"m":[419.834,276.938,0],"q":[0,0,0,0,1],"K":276.94},{"c":2690.5,"R":307.5,"t":[7.25,-0.13,1591.77],"b":[-25.63,12.03,2278.55],"m":[439.282,286.557,0],"q":[0,0,0,0,1],"K":286.56},{"c":1140.5,"R":222.5,"t":[-5.25,-0.31,1887.73],"b":[-28.74,-8.37,2539.81],"m":[187.718,233.996,5.79],"q":[-0.8218,-1.0297,1.2735,-0.8188,1.0003],"K":224.51},{"c":2157.0,"R":225.0,"t":[-7.18,4.98,1902.57],"b":[-30.14,8.06,2570.79],"m":[142.498,212.181,10.079],"q":[-0.5472,-1.0498,1.2992,-0.6945,0.9976],"K":198.18},{"c":3253.0,"R":257.0,"t":[-9.14,3.8,1909.13],"b":[-33.76,19.49,2607.44],"m":[181.798,226.681,0.554],"q":[-1.5119,0.6383,0.6661,-0.8036,0.9976],"K":225.79}];
const N=[['Belle Saison','Blonde légère, 4,5&nbsp;% d’alcool.'],['Rustique IPA','Bière houblonnée, 6,0&nbsp;% d’alcool.'],['Triple Trouble','Style belge, 8,0&nbsp;% d’alcool.']];
const MAX=[1.2,1.2,1.2,1.1,1.05,1.12],r=[0,0,0,0,0,0],but=[0,0,0,0,0,0],v=[0,0,0,0,0,0],sg=i=>i<3?1:-1;
const ph=$('#ph'),cv=$('#c'),ch=[...$('#ch').children],h=$('#h'),s=$('#s'),H0=h.innerHTML,S0=s.innerHTML;let gl,U={},pret=0,W=0,anim=0,tenu=-1;
const VS='attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
const FS=`precision highp float;varying vec2 q;uniform sampler2D P,G,E,I;uniform vec2 cR[6];uniform vec3 T[6],D[6],M[6];uniform vec4 Q[6];uniform float A[6],K[6],r[6],px;
vec3 pap=vec3(188.585,181.966,162.328)/255.;
float edge(float i,float y){if(i<.5)return y<1660.?938.:y<1790.?mix(938.,929.,(y-1660.)/130.):y<1880.?mix(929.,917.,(y-1790.)/90.):917.;if(i<1.5)return y<1770.?1939.:mix(1939.,1930.,clamp((y-1770.)/120.,0.,1.));if(i<2.5)return y<1850.?2999.:2995.;return 9999.;}
void main(){vec2 X=q*3600.;vec3 base=texture2D(P,q).rgb,col=base;
for(int n=0;n<6;n++){float R=cR[n].y,x=(X.x-cR[n].x)/R,ro=r[n],fi=float(n);if(abs(x)>=1.||abs(ro)<.0004)continue;
vec3 ux=vec3(x*x,x,1.);float yt=dot(T[n],ux),yb=dot(D[n],ux);if(X.y<yt-9.||X.y>yb+9.)continue;
float av=smoothstep(0.,px,edge(fi,X.y)-X.x)*smoothstep(0.,px*.6,(1.-abs(x))*R);if(av<=0.)continue;
float vv=(X.y-yt)/(yb-yt);vec3 gc=texture2D(G,(q-vec2(.08,.42))/vec2(.9,.32)).rgb;
float ay=clamp((X.y-yt)/px+.5,0.,1.)*clamp((yb-X.y)/px+.5,0.,1.);vec3 som=vec3(0.);
for(int k=0;k<5;k++){float xk=clamp(x+(float(k)-2.)*.2*px/R,-.999,.999),a=asin(xk);float t=M[n].x+M[n].y*a+M[n].z*a*a-ro*K[n];
float vt=vv;if(n>2){float da=a-A[n];vt=(vv*640.-Q[n].x-Q[n].y*da-Q[n].z*da*da)/(Q[n].w*640.);}
vec3 il=texture2D(I,vec2((clamp(xk*.5+.5,.008,.992)),(fi+clamp(vv,.02,.98))/6.)).rgb;
float ts=t;if(n>2&&t<-97.)ts=820.;float la=clamp(ts/px*2.+.5,0.,1.)*ay;
vec3 e=texture2D(E,vec2(clamp(ts,1.,876.)/880.,(mod(fi,3.)+clamp(vt,.004,.996))/3.)).rgb;
vec3 lab=e*il/pap;vec3 ve=gc*(1.-.35*smoothstep(-14.,0.,t)*step(t,0.)*step(-97.,t));
vec3 hors=ts<0.?ve:base;som+=mix(hors,lab,la);}
col=mix(col,som/5.,av*smoothstep(0.,.05,abs(ro)));}
gl_FragColor=vec4(col,1.);}`;
const img=u=>new Promise((ok,ko)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=ko;i.src=u});
async function init(){gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)return;
const L=await Promise.all(['photo.jpg','verre.jpg','etiq.jpg','ill.png'].map(n=>img('img/'+n)));
const sh=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));return}gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(p,'p'),2,gl.FLOAT,false,0,0);
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
L.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.uniform1i(gl.getUniformLocation(p,'PGEI'[i]),i)});
const u=n=>gl.getUniformLocation(p,n),f=(n,g)=>new Float32Array(B.flatMap(g));
gl.uniform2fv(u('cR'),f(0,b=>[b.c,b.R]));gl.uniform3fv(u('T'),f(0,b=>b.t));gl.uniform3fv(u('D'),f(0,b=>b.b));gl.uniform3fv(u('M'),f(0,b=>b.m));gl.uniform4fv(u('Q'),f(0,b=>[b.q[0],b.q[1],b.q[2],b.q[4]]));gl.uniform1fv(u('A'),f(0,b=>[b.q[3]]));gl.uniform1fv(u('K'),f(0,b=>[b.K]));U={r:u('r'),px:u('px')};pret=1;taille()}
function taille(){if(!pret)return;W=Math.min(2000,Math.round(ph.clientWidth*Math.min(devicePixelRatio||1,3)));if(cv.width!==W){cv.width=cv.height=W;gl.viewport(0,0,W,W)}dessine()}
function dessine(){if(!pret)return;gl.uniform1fv(U.r,new Float32Array(r));gl.uniform1f(U.px,Math.max(3600/W,1.8));gl.drawArrays(gl.TRIANGLES,0,3)}
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
function pas(){anim=0;let vit=0;for(let i=0;i<6;i++){if(i===tenu)continue;if(calme){r[i]=but[i];continue}v[i]=(v[i]+(but[i]-r[i])*.045)*.8;r[i]+=v[i];if(Math.abs(v[i])+Math.abs(but[i]-r[i])>.0006)vit=1;else{r[i]=but[i];v[i]=0}}dessine();if(vit||tenu>=0)go()}
function go(){if(!anim)anim=requestAnimationFrame(pas)}
function dit(k){ch.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));h.innerHTML=k<0?H0:N[k][0].replace(' ','<br>');s.innerHTML=k<0?S0:N[k][1]}
const ou=e=>{const b=ph.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*3600,y=(e.clientY-b.top)/b.height*3600;if(y<450||y>2800)return-1;let m=-1,d=1e9;B.forEach((o,i)=>{const z=Math.abs(x-o.c);if(z<o.R+20&&z<d){d=z;m=i}});return m};
let x0=0,r0=0,bouge=0,ech=1;
ph.addEventListener('pointerdown',e=>{const i=ou(e);if(i<0)return;tenu=i;x0=e.clientX;r0=r[i];bouge=0;v[i]=0;ech=ph.clientWidth/3600*B[i].R;try{ph.setPointerCapture(e.pointerId)}catch(_){}});
ph.addEventListener('pointermove',e=>{if(tenu<0)return;const d=e.clientX-x0;if(Math.abs(d)>5)bouge=1;if(!bouge)return;const a=sg(tenu)*(r0+d/ech),m=MAX[tenu],z=a<0?-.0:a>m?m+(a-m)*.12:a;const n=sg(tenu)*Math.min(z,m+.06);v[tenu]=n-r[tenu];r[tenu]=n;go()});
const lache=e=>{if(tenu<0)return;const i=tenu,m=MAX[i];tenu=-1;if(!bouge){if(e.type==='pointercancel')return;but[i]=but[i]?0:sg(i)*m}else{const a=Math.abs(r[i])+Math.abs(v[i])*6*Math.sign(v[i]*sg(i)||1);but[i]=a>m*.5?sg(i)*m:0}dit(i%3);go()};
ph.addEventListener('pointerup',lache);ph.addEventListener('pointercancel',lache);ph.addEventListener('dragstart',e=>e.preventDefault());
ch.forEach((b,k)=>b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';for(let i=0;i<6;i++)but[i]=on&&i%3===k?sg(i)*MAX[i]:0;dit(on?k:-1);go()}));
window.__col={r,but,go,dessine};addEventListener('resize',taille);init();
// carton
const Q=[0,0,0],nb=[...document.querySelectorAll('.nb')],tot=$('#tot'),T0=tot.textContent;
const li=()=>Q.map((n,i)=>n?n+' '+N[i][0]:'').filter(Boolean),et=a=>a.length>1?a.slice(0,-1).join(', ')+' et '+a[a.length-1]:a[0],bo=n=>n+(n>1?' bouteilles':' bouteille');
nb.forEach((d,i)=>d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Q[i]=Math.max(0,Math.min(48,Q[i]+ +b.dataset.d));d.querySelector('output').textContent=Q[i];const t=Q[0]+Q[1]+Q[2];tot.textContent=t?bo(t)+' : '+et(li())+'.':T0}));
const jo=$('#jour'),d=new Date;d.setHours(12,0,0,0);d.setDate(d.getDate()+1);const J=[];while(J.length<3){if(d.getDay()===5&&!(d.getMonth()===0&&d.getDate()===1))J.push(new Date(d));d.setDate(d.getDate()+1)}
J.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});b.setAttribute('aria-pressed',!i);b.onclick=()=>[...jo.children].forEach(o=>o.setAttribute('aria-pressed',o===b));jo.append(b)});
$('#f').addEventListener('submit',e=>{e.preventDefault();const R=$('#ret'),n=$('#nom'),m=$('#mail'),t=Q[0]+Q[1]+Q[2];if(!t){R.textContent='Ajoutez au moins une bouteille au carton.';return}if(!n.value.trim()){R.textContent='Il manque votre nom.';n.focus();return}if(!/^\S+@\S+\.\S+$/.test(m.value)){R.textContent='Vérifiez votre adresse email.';m.focus();return}
R.textContent='Merci '+n.value.trim()+'. '+bo(t)+' à retirer '+jo.querySelector('[aria-pressed=true]').textContent+', entre 17 h et 20 h. Ceci est une démonstration, aucune demande n’est partie.'})})();
