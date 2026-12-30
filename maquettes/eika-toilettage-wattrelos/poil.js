// un vrai pelage : des dizaines de milliers de poils, chacun courbé, éclairé et couché dans le sens de la brosse
window.Poil=(cv,zone,opt)=>{const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return null;
const M=96,RD=matchMedia('(prefers-reduced-motion:reduce)').matches,NS=7;
const vs=`#version 300 es
precision highp float;const float M=${M}.;in vec2 v;in vec2 r;in vec4 a;uniform vec2 S;uniform vec2 Z;uniform float L,E,K,Q;uniform sampler2D F,B;uniform vec3 C[6];out vec3 c;out float u;
void main(){float t=v.x;vec2 q=r*(Z+M)-M;vec2 f0=q/Z;vec4 f=texture(F,f0);vec2 d=f.xy*2.-1.;float nap=length(d);d/=max(nap,.001);float heris=1.-clamp(nap,0.,1.),mot=f.z;
vec4 n1=texture(B,q/340.),n2=texture(B,q/95.+.37),n3=texture(B,q/30.+.71);
float an=(n1.x-.5)*.7+(n2.y-.5)*(.75+heris*3.4)+(n3.z-.5)*(.35+K*1.4+heris*2.6)+(a.x-.5)*(.34+heris*1.5);
float cs=cos(an),sn=sin(an);d=mat2(cs,sn,-sn,cs)*d;vec2 p=vec2(-d.y,d.x);
float lg=L*(.55+.75*a.y)*(.8+.5*n2.w);float dv=max(texture(F,f0+d*L*.45/Z).z,texture(F,f0+d*L*.85/Z).z);lg*=mix(mix(1.,.5,dv),.36,mot);float cb=(a.z-.5)*.55+(n3.x-.5)*(.6+K*2.2);
float lift=mix(.34,.16,t)+heris*.5+mot*.12;
vec2 pos=q+d*lg*t*cos(lift)+p*lg*(cb*t*t+K*.16*sin(t*9.+a.w*6.28+n3.y*9.)*t);
vec2 tg=normalize(d*cos(lift)+p*(2.*cb*t+K*1.44*cos(t*9.+a.w*6.28+n3.y*9.)*t+K*.16*sin(t*9.)));
float wd=E*(1.-t*t*.92)*(.7+.6*a.w);pos+=vec2(-tg.y,tg.x)*v.y*wd*.5;
vec3 T=normalize(vec3(tg*cos(lift),sin(lift)*1.2)),l=normalize(vec3(-.42,-.72,.62)),h=normalize(l+vec3(0,0,1));
float mp=texture(F,pos/Z).z*step(0.,pos.x)*step(0.,pos.y);float tl=dot(T,l),th=dot(T,h),di=sqrt(max(0.,1.-tl*tl)),s1=pow(sqrt(max(0.,1.-th*th)),70.),s2=pow(sqrt(max(0.,1.-(th+.12)*(th+.12))),18.);
float pat=smoothstep(.50,.72,n1.y*.65+n2.x*.35+(a.x-.5)*.16);
vec3 A=mix(C[0],C[1],smoothstep(.05,.55,t)),A2=mix(C[3],C[4],smoothstep(.05,.55,t));A=mix(A,C[2],smoothstep(.5,1.,t));A2=mix(A2,C[5],smoothstep(.5,1.,t));vec3 k=mix(A,A2,pat);k*=k;
float ao=mix(mix(.16,.5,clamp(-d.y*1.3,0.,1.)*(1.-mot)),1.,smoothstep(0.,.75,t))*(.66+.62*n3.w)*(.74+.52*n2.z);
c=k*ao*(.3+.95*di)*(.8+.4*a.y)*mix(1.,Q,mp)+mix(vec3(1.),sqrt(k)*1.6,.55)*(s1*.1+s2*.06)*ao*(1.-mp*.8);c=sqrt(c);u=v.y;
vec2 g=pos/S*2.-1.;gl_Position=vec4(g.x,-g.y,0,1);}`;
const fs=`#version 300 es
precision mediump float;in vec3 c;in float u;out vec4 o;void main(){float a=.94-.34*abs(u);o=vec4(c*a,a);}`;
const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(P,h)}
gl.bindAttribLocation(P,0,'v');gl.bindAttribLocation(P,1,'r');gl.bindAttribLocation(P,2,'a');gl.linkProgram(P);gl.useProgram(P);const U=n=>gl.getUniformLocation(P,n);
const T=[];for(let i=0;i<=NS;i++)T.push(i/NS,-1,i/NS,1);const buf=(d,l,n,dv)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,dv);return b};buf(T,0,2,0);const bR=buf([0,0],1,2,1),bA=buf([0,0,0,0],2,4,1);
// bruit doux périodique
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;const N=128,bn=new Uint8Array(N*N*4);for(let c=0;c<4;c++){const m=new Float32Array(N*N);for(const[k,w]of[[8,1],[16,.55],[32,.25]]){const g=Array.from({length:k*k},rnd);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*k,Y=y/N*k,i=X|0,j=Y|0;let e=X-i,f=Y-j;e=e*e*(3-2*e);f=f*f*(3-2*f);const G=(a,b)=>g[(b%k)*k+a%k];m[y*N+x]+=w*((G(i,j)*(1-e)+G(i+1,j)*e)*(1-f)+(G(i,j+1)*(1-e)+G(i+1,j+1)*e)*f)}}let lo=9,hi=-9;for(const q of m){lo=Math.min(lo,q);hi=Math.max(hi,q)}for(let i=0;i<N*N;i++)bn[i*4+c]=(m[i]-lo)/(hi-lo)*255}
const tex=(u,w)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,w);return t};
tex(1,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,bn);tex(0,gl.CLAMP_TO_EDGE);gl.uniform1i(U('F'),0);gl.uniform1i(U('B'),1);
let W=0,H=0,dp=1,G=4,gw,gh,F,O,R8,nb=0,R=opt.robe,raf=0,mot=opt.mot,m0=null;
const base=(x,y)=>{const a=1.12+.5*Math.sin(x*2.1+y*1.2)-.25*Math.cos(y*3.1);return[Math.cos(a),Math.sin(a)]};
const masque=()=>{const c=document.createElement('canvas');c.width=gw;c.height=gh;const x=c.getContext('2d',{willReadFrequently:true});let f=gh*.62;x.font='700 '+f+'px '+opt.font;if('letterSpacing' in x)x.letterSpacing=f*(W<500?.08:.035)+'px';const w=x.measureText(mot).width;f=Math.min(f,f*gw*(W<500?.93:.84)/Math.max(1,w));x.font='700 '+f+'px '+opt.font;if('letterSpacing' in x)x.letterSpacing=f*(W<500?.08:.035)+'px';x.textAlign='center';x.textBaseline='alphabetic';const m=x.measureText(mot);x.fillStyle='#fff';x.fillText(mot,gw/2,gh*.5+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2-f*.1);const d=x.getImageData(0,0,gw,gh).data,o=new Float32Array(gw*gh);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]/255;return o};
// O = état voulu, F = état courant : le poil rejoint sa place en douceur
const ecris=()=>{const m=masque();for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const k=(j*gw+i)*3,b=base(i/gw*W/800,j/gh*H/800),q=m[j*gw+i]>.5?1:0;O[k]=b[0]*.97;O[k+1]=b[1]*.97;O[k+2]=m[j*gw+i]}m0=m};
const envoie=()=>{for(let i=0,j=0;i<F.length;i+=3,j+=4){R8[j]=(F[i]*.5+.5)*255;R8[j+1]=(F[i+1]*.5+.5)*255;R8[j+2]=F[i+2]*255;R8[j+3]=255}gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gw,gh,0,gl.RGBA,gl.UNSIGNED_BYTE,R8)};
const coul=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const dessine=()=>{zone.style.background='linear-gradient('+R.c[0]+' calc(100% - 26px),transparent)';envoie();gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform2f(U('S'),W+M,H+M);gl.uniform2f(U('Z'),W,H);gl.uniform1f(U('L'),R.l*Math.max(.42,Math.min(1,W/760)));gl.uniform1f(U('E'),Math.max(R.e,1.05/dp));gl.uniform1f(U('K'),R.k);gl.uniform1f(U('Q'),W<500?.3:.4);gl.uniform3fv(U('C[0]'),R.c.flatMap(coul));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,T.length/2,nb)};
const pas=()=>{raf=0;let d=0;const v=RD?1:.16;for(let i=0;i<F.length;i++){const e=O[i]-F[i];F[i]+=e*v;const b=e<0?-e:e;if(b>d)d=b}dessine();if(d>.012)raf=requestAnimationFrame(pas)};const go=()=>{raf||(raf=requestAnimationFrame(pas))};
const taille=()=>{const r=zone.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||(w===W&&h===H))return;W=w;H=h;dp=Math.min(devicePixelRatio||1,2);cv.style.cssText=`left:0;top:0;width:${W+M}px;height:${H+M}px`;cv.width=(W+M)*dp;cv.height=(H+M)*dp;gw=Math.ceil(W/G);gh=Math.ceil(H/G);F=new Float32Array(gw*gh*3);O=new Float32Array(gw*gh*3);R8=new Uint8Array(gw*gh*4);ecris();F.set(O);
// les poils du bas d'abord : ceux du dessus les recouvrent
nb=Math.min(95000,Math.round((W+M)*(H+M)/7));sd=5;const rr=new Float32Array(nb*2),aa=new Float32Array(nb*4);for(let i=0;i<nb;i++){rr[i*2]=rnd();rr[i*2+1]=1-(i+rnd()*nb*.05)/nb*.985}for(let i=0;i<aa.length;i++)aa[i]=rnd();gl.bindBuffer(gl.ARRAY_BUFFER,bR);gl.bufferData(gl.ARRAY_BUFFER,rr,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bA);gl.bufferData(gl.ARRAY_BUFFER,aa,gl.STATIC_DRAW);dessine()};
const brosse=(x,y,dx,dy)=>{const n=Math.hypot(dx,dy);if(n<.5)return;dx/=n;dy/=n;const Q=Math.min(46,W*.1),i0=Math.max(0,(x-Q)/G|0),i1=Math.min(gw-1,(x+Q)/G|0),j0=Math.max(0,(y-Q)/G|0),j1=Math.min(gh-1,(y+Q)/G|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const e=Math.hypot(i*G-x,j*G-y)/Q;if(e>1)continue;const w=(1-e*e)*.75,k=(j*gw+i)*3;O[k]+=(dx-O[k])*w;O[k+1]+=(dy-O[k+1])*w;O[k+2]*=1-w}go()};
let l=null;zone.addEventListener('pointerdown',e=>{if(e.button)return;zone.setPointerCapture(e.pointerId);const r=zone.getBoundingClientRect();l=[e.clientX-r.left,e.clientY-r.top]});zone.addEventListener('pointermove',e=>{if(!l)return;const r=zone.getBoundingClientRect();for(const v of(e.getCoalescedEvents?.()||[e])){const x=v.clientX-r.left,y=v.clientY-r.top,dx=x-l[0],dy=y-l[1],n=Math.ceil(Math.hypot(dx,dy)/12);if(Math.hypot(dx,dy)<3)continue;for(let i=1;i<=n;i++)brosse(l[0]+dx*i/n,l[1]+dy*i/n,dx,dy);l=[x,y]}opt.touche&&opt.touche()});const fin=()=>l=null;zone.addEventListener('pointerup',fin);zone.addEventListener('pointercancel',fin);
new ResizeObserver(taille).observe(zone);taille();cv.addEventListener('webglcontextlost',e=>e.preventDefault());
return{ecrit:t=>{mot=t;ecris();go()},robe:r=>{R=r;go();dessine()}}};
