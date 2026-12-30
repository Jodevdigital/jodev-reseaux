(()=>{const $=s=>document.querySelector(s),cv=$('#c'),root=document.documentElement,sec=$('#feu'),LU=[...document.querySelectorAll('.lu')];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,gl=cv.getContext('webgl',{alpha:false,antialias:false});let U={},ok=0,feu=.42,but=.42,souf=0;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
if(!gl)cv.style.background='url(img/feu.webp) 50% 35%/cover';else{
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};const p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D A,F;uniform vec4 r;uniform float t,b,s;
uniform sampler2D N;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/256.).r*2.-1.;}
/* o = pied de la flamme (px photo), z = échelle, k = phase ; la flamme de la photo, tordue par l'air chaud */
vec3 fl(vec2 q,vec2 o,vec2 z,float k,float c){vec2 u=(q-o)/z;float up=clamp(-u.y/560.,0.,1.2);float T=t*1.55+k*17.;
vec2 d=vec2(n(vec2(u.x*.006+k,u.y*.006+T*1.1)),n(vec2(u.x*.009-k,u.y*.007+T*1.5)))*vec2(46.,34.)*(.12+up*1.25);d.x+=n(vec2(k*3.,u.y*.0024+T*.55))*70.*up*up;d.x+=n(vec2(u.x*.02,u.y*.018+T*2.4))*11.*up;
u+=d;u.y/=1.+.16*n(vec2(k*7.,T*.7));vec2 w=(u+vec2(240.,650.))/vec2(480.,680.);if(w.x<0.||w.x>1.||w.y<0.||w.y>1.)return vec3(0.);
vec3 e=texture2D(F,w).rgb;float ed=smoothstep(0.,.05,w.x)*smoothstep(1.,.94,w.x)*smoothstep(0.,.08,w.y);return e*e*1.35*ed*c;}
void main(){vec2 q=(r.xy+v*r.zw)*vec2(1000.,1333.);float bz=smoothstep(735.,300.,q.y)*smoothstep(0.,120.,q.y);
vec2 hz=vec2(n(vec2(q.x*.012,q.y*.012+t*1.6)),n(vec2(q.x*.014+9.,q.y*.012+t*1.9)));float z0=smoothstep(520.,330.,q.x-(q.y-400.)*.35)*bz;
vec2 m=q+hz*(2.2+z0*13.)*step(q.y,760.);vec3 c=texture2D(A,m/vec2(1000.,1333.)).rgb;
float fk=.93+.07*n(vec2(t*2.3,1.))+.05*n(vec2(t*6.1,5.));vec3 L=pow(c,vec3(2.55));
float gl=exp(-dot((q-vec2(420.,620.))/vec2(620.,430.),(q-vec2(420.,620.))/vec2(620.,430.)));L*=mix(.3,.78+.34*b,gl)*fk;L+=L*vec3(1.,.42,.1)*gl*b*.45;
/* braises */
float br=smoothstep(.5,1.,c.r)*smoothstep(740.,800.,q.y)*smoothstep(930.,860.,q.y);L+=vec3(1.,.25,.03)*br*(.22+.2*n(vec2(q.x*.02,t*1.3)))*(.5+b);
float g=q.y<742.?1.:exp(-(q.y-742.)*.09);
L+=(fl(q,vec2(470.,716.),vec2(.78,.8+.25*b),1.,smoothstep(.15,.4,b))+fl(q,vec2(705.,722.),vec2(-.86,.72+.42*b),2.3,smoothstep(.4,.62,b))+fl(q,vec2(300.,712.),vec2(-.62,.9+.35*b),3.7,smoothstep(.55,.8,b)*.8)+fl(q,vec2(850.,726.),vec2(.7,.55+.5*b),5.1,smoothstep(.68,.95,b)*.9))*g*(.92+s*.3);
c=sqrt(1.-exp(-L*1.5))*1.03;gl_FragColor=vec4(c,1.);}`));
gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);'A F r t b s'.split(' ').forEach(k=>U[k]=gl.getUniformLocation(p,k));gl.uniform1i(U.F,1);const nt=(u,l)=>{const d=new Uint8Array(65536);for(let i=0;i<65536;i++)d[i]=Math.random()*256;gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,d);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform1i(l,u)};nt(2,gl.getUniformLocation(p,'N'));
['feu','flamme'].forEach((s,i)=>{const m=new Image;m.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);ok++};m.src='img/'+s+'.webp'})}
let R=[0,0,1,1];const size=()=>{const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,w<800?2:1.25);cv.width=w*d;cv.height=h*d;gl&&gl.viewport(0,0,cv.width,cv.height);const s=Math.max(w/1000,h/1000),W=w/(1000*s),H=h/(1333*s);const top=Math.min(1-H,Math.max(0,(800-h/s)/1333));R=[(1-W)*.3,top,W,H]};size();addEventListener('resize',size);
const buche=()=>{but=Math.min(1,but+.3);souf=1;clearTimeout(buche.t);buche.t=setTimeout(function b(){but=Math.max(.42,but-.12);if(but>.42)buche.t=setTimeout(b,2500)},14000)};$('#buche').onclick=buche;cv.onclick=buche;
/* chaque photo s'éclaire quand elle arrive près du feu */
const lum=()=>{const h=innerHeight;LU.forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom<-50||r.top>h+50)return;const q=calm?1:cl((h*1.02-r.top)/(Math.min(r.height,h)*.85+h*.12));e.style.setProperty('--l',(q*q*(3-2*q)*1.02).toFixed(3))})};addEventListener('scroll',lum,{passive:true});addEventListener('resize',lum);lum();
let pf=0;const frame=t=>{requestAnimationFrame(frame);const T=t/1000;if(!calm&&t-pf>55){pf=t;const f=1+.035*Math.sin(T*7.3)*Math.sin(T*2.1)+.025*Math.sin(T*13.7+1)+.02*Math.sin(T*3.1);root.style.setProperty('--f',f.toFixed(3))}
feu+=(but-feu)*.02;souf*=.97;if(!gl||ok<2||sec.getBoundingClientRect().bottom<0)return;gl.uniform4fv(U.r,R);gl.uniform1f(U.t,calm?3:T%900);gl.uniform1f(U.b,feu);gl.uniform1f(U.s,souf);gl.drawArrays(gl.TRIANGLES,0,3)};requestAnimationFrame(frame);
$('#f').addEventListener('submit',e=>{e.preventDefault();const r=$('#ret'),j=$('#jour'),m=$('#mail'),say=(t,f)=>{r.textContent=t;f&&f.focus()};if(!j.value)return say('Quel jour venez-vous ?',j);const d=new Date(j.value+'T12:00');if(d.getDay()===1||d.getDay()===2)return say('Le café est fermé le lundi et le mardi. Choisissez un autre jour.',j);const n=parseInt($('#nb').value);if(!n)return say('Combien serez-vous ?',$('#nb'));if(!/^\S+@\S+\.\S+$/.test(m.value))return say('Il manque une adresse email valable pour vous répondre.',m);
say(`Table pour ${n} le ${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}, ${$('#h').value.toLowerCase()}${$('#pres').checked?', près du feu':''}. Ceci est une maquette, rien n’a été envoyé.`)})})();
