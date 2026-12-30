// Moteur de tricot : chaque pixel de l'image devient une maille de jersey, éclairée fibre par fibre.
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;out vec4 o;
uniform vec2 R,F;uniform float N,Z,K,M,T,AA,TAIL;uniform sampler2D A,B;uniform vec4 UA,UB;uniform vec2 TA,TB;
const float H=.78;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
vec3 ech(sampler2D t,vec4 U,vec2 ts,vec2 v,float n){vec2 uv=U.xy+v*U.zw;float l=log2(max(1.,ts.x*U.z/n));return textureLod(t,uv,l).rgb;}
// position d'une maille (col,rang) dans l'image 0..1
vec2 pos(vec2 c){return vec2((c.x+.5)/N,1.-(c.y+.5)*H/N*R.x/R.y);}
float ordre(vec2 c){float d=mod(c.y,2.)<1.?c.x/N:1.-c.x/N;float tot=N*R.y/R.x/H;return (c.y+d)/tot;}
vec3 teinte(vec2 c){vec2 v=pos(c);vec3 a=ech(A,UA,TA,v,N),b=ech(B,UB,TB,v,N);return pow(mix(a,b,step(ordre(c),K)),vec3(2.2));}
vec3 maille(vec2 u,float pps){
 float D=smoothstep(2.2,8.,pps);float cx=floor(u.x);
 vec2 w=u;w.x+=(ns(u*vec2(.7,1.3))-.5)*.10*D;w.y+=(ns(u*1.1+9.)-.5)*.12*D;
 cx=floor(w.x);float lx=fract(w.x)-.5,a=abs(lx),s=sign(lx);
 float bz=-9.;vec3 col=vec3(0.),n=vec3(0,0,1);float ph=0.,alo=0.,dd=1.;vec2 bc=vec2(cx,floor(w.y));
 for(int k=-1;k<=1;k++){float r=floor(w.y)+float(k);float ly=w.y-r+.28;float t=ly/1.62;if(t<=0.||t>=1.)continue;
  float xc=.06+.225*smoothstep(0.,.62,t)+.02*sin(t*6.28);
  float wd=(.218+.02*(ns(u*vec2(3.,5.)+h1(vec2(cx,r))*9.)-.5))*pow(sin(3.1416*clamp(t*.9+.085,0.,1.)),.5);
  float d=(a-xc)/wd;if(abs(d)>=1.)continue;
  float z=sqrt(1.-d*d)*.5+(1.-t)*.42-.35*smoothstep(.13,.0,t);
  if(z>bz){bz=z;bc=vec2(cx,r);float sl=.235/.62*(1.-abs(2.*t/.62-1.))*step(t,.62);n=normalize(vec3(d*s*.95,-.35*(t-.35)-sl*d*.3,sqrt(1.-d*d)+.18));dd=d;alo=t;ph=t*2.5-asin(d)*s*.62+h1(vec2(cx,r))*.5+(ns(u*4.)-.5)*.16;}
 }
 vec3 base=teinte(bc);
 vec3 fond=base*.12;
 if(bz<-1.)return mix(base*.62,fond,D);
 float ply=sqrt(abs(sin(ph*3.1416)));float fib=ns(vec2(ph*17.+alo*2.,alo*3.6+dd*1.2*s)+bc*7.)*.55+ns(vec2(ph*41.,alo*7.-dd*2.*s)+bc*3.)*.45;
 float E=smoothstep(14.,60.,pps);
 {float q=(fract(ph)-.5)*1.5*E;n.x-=q*s*.75;n.y+=q*.8;}n=normalize(n);
 vec3 L=normalize(vec3(-.45,.62,.66));float df=max(dot(n,L),0.);
 float ao=smoothstep(.05,.78,bz)*.75+.25;float bord=1.-smoothstep(.62,1.,abs(dd))*.5;
 float g=mix(.86,.3+.8*smoothstep(.0,.8,ply),max(E,.35));
 float l=(.42+1.15*df)*ao*bord*g*mix(1.,.5+1.*fib,.25+.75*E);
 vec3 c=base*l;
 c+=(base*.5+.03)*pow(1.-n.z,2.5)*.5; // duvet
 // fibres folles
 vec2 q=u*7.+vec2(ns(u*3.)*3.,ns(u*3.3+5.)*3.);float hl=abs(ns(q)-.5);c+=(base*.7+.06)*smoothstep(.022,.0,hl)*.38*E;
 float hp=ns(u*vec2(9.,5.)+20.+ns(u*2.)*4.);c+=(base*.8+.08)*smoothstep(.016,0.,abs(hp-.52))*.3*E;
 return mix(base*.8,c*1.28,D);
}
void main(){
 vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 float pps=R.x/N*Z;vec3 c=vec3(0.);int n=AA>1.5?2:1;
 for(int i=0;i<n;i++)for(int j=0;j<n;j++){
  vec2 g=f+(n>1?vec2(float(i)-.5,float(j)-.5)*.5:vec2(0.));
  vec2 v=(g/R-F)/Z+F;                       // image 0..1, origine en haut
  vec2 u=vec2(v.x*N,(1.-v.y)*N*R.y/R.x/H);  // mailles, origine en bas
  c+=maille(u,pps);
 }
 c/=float(n*n);
 vec2 v=(f/R-F)/Z+F;
 float pli=.93+.12*ns(v*vec2(3.,2.2)*1.3)+.05*ns(v*9.);c*=pli;
 if(M>0.){vec2 u=vec2(v.x*N,(1.-v.y)*N*R.y/R.x/H);vec2 cc=floor(u);float th=(v.x*.55+(1.-v.y)*.45)*.72+h1(cc)*.28;float m=smoothstep(th-.02,th+.02,M*1.05);
  vec3 ph=textureLod(B,UB.xy+v*UB.zw,0.).rgb;c=mix(c,pow(ph,vec3(2.2)),m);}
 o=vec4(pow(c,vec3(1./2.2)),1.);}`;
export function tricot(cv,dpr=2){
 const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);gl.useProgram(P);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const u=n=>gl.getUniformLocation(P,n),U={};for(const n of ['R','F','N','Z','K','M','T','AA','A','B','UA','UB','TA','TB'])U[n]=u(n);
 const k={gl,dpr,tex(src,t){t=t||{t:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,t.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);t.w=src.naturalWidth||src.width;t.h=src.naturalHeight||src.height;return t},
  taille(){const w=Math.round(cv.clientWidth*k.dpr),h=Math.round(cv.clientHeight*k.dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}},
  cadre(t){if(t.plein)return[0,0,1,1];const a=cv.width/cv.height,b=t.w/t.h,fx=t.fx??.5,fy=t.fy??.5;let w=1,h=1;if(a>b)h=b/a;else w=a/b;return[(1-w)*fx,(1-h)*fy,w,h]},
  dessine({a,b,n,z=1,f=[.5,.5],k:kk=1,m=0,aa=1}){k.taille();gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b.t);gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform4fv(U.UA,k.cadre(a));gl.uniform4fv(U.UB,k.cadre(b));gl.uniform2f(U.TA,a.w,a.h);gl.uniform2f(U.TB,b.w,b.h);gl.uniform2f(U.R,cv.width,cv.height);gl.uniform2f(U.F,f[0],f[1]);gl.uniform1f(U.N,n);gl.uniform1f(U.Z,z);gl.uniform1f(U.K,kk);gl.uniform1f(U.M,m);gl.uniform1f(U.AA,aa);gl.drawArrays(gl.TRIANGLES,0,3)}};
 return k}
