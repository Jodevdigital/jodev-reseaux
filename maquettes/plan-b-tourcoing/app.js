(()=>{const L=[['Rentrer, étendre le linge.','Plan b : les tartelettes aux framboises, sur leur crème pistache.'],['Un café debout, dans la cuisine.','Plan b : un café assis, face à l’église, avec une part de cheesecake.'],['Manger une pomme.','Plan b : le chocolat fondu, les fraises et la chantilly.'],['Boire un verre d’eau.','Plan b : un milkshake aux fruits, et de quoi l’accompagner.'],['Faire le gâteau soi-même.','Plan b : nous le demander. Il arrive avec ses fleurs et ses macarons.']],N=L.length,M=N*2;
const $=i=>document.getElementById(i),S=$('haut'),cv=$('c'),pad=$('pad'),dit=$('dit');
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(gl){
const V='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',F=`precision highp float;uniform sampler2D A,B;uniform vec2 R;uniform vec4 b;uniform float k,D,pa,pb,vb;
const float PI=3.14159265;
vec3 pap(sampler2D s,vec2 q){return texture2D(s,q/b.zw).rgb;}
bool inn(vec2 q){return q.x>=0.&&q.y>=0.&&q.x<=b.z&&q.y<=b.w;}
void main(){vec2 f=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;vec2 q=f-b.xy;vec2 n=normalize(vec2(.52,.86));float r=b.z*.105;
float mx=dot(b.zw,n),c=mix(mx+2.,-PI*r-4.,k),d=dot(q,n),x=d-c;vec4 o=vec4(0.);
bool in0=inn(q);
if(in0){vec3 u=vb>.5?pap(B,q):vec3(0.);float al=vb;
 if(x>0.){float s=exp(-max(0.,x-r*.9)/(r*1.1))*.5*smoothstep(0.,.06,k);u*=1.-s;}
 o=vec4(u,al);}
else{ // ombre portée sur le fond
 vec2 e=max(max(-q,q-b.zw),0.);float m=length(e);o=vec4(0.,0.,0.,.22*exp(-m*m/420.)*smoothstep(.0,1.,1.-m/60.));}
if(x<=r){float th=0.;vec2 q1=q;
 if(x>0.){th=asin(clamp(x/r,0.,1.));q1=q+n*(th*r-x);}
 if(inn(q1)){vec3 u=pap(A,q1);u*=1.-.38*pow(clamp(x/r,0.,1.),2.);
  o=vec4(u,1.);}
 vec2 q2=x>0.?q+n*((PI-th)*r-x):q+n*(PI*r-2.*x);
 vec2 z=max(-q2,q2-b.zw);float m=max(z.x,z.y);if(m<.5&&dot(q2,n)>=c){float t=x>0.?x/r:0.;vec3 g=pap(A,q2);float l=dot(g,vec3(.3,.59,.11));vec3 u=mix(vec3(.965,.955,.93),vec3(l),.055);
  float sh=x>0.?mix(1.,.62,pow(t,2.2)):1.;sh*=x>0.?1.:mix(1.,.93,clamp(-x/(r*3.),0.,1.));u*=sh+.05*sin(clamp(t,0.,1.)*PI);float cv=clamp(.5-m*D,0.,1.);o=vec4(mix(o.rgb*o.a,u,cv)/max(1e-3,mix(o.a,1.,cv)),mix(o.a,1.,cv));}
 else if(x<=0.&&k>.005){float l=length(max(z,0.)),w=b.z*.075;float s=.34*pow(max(0.,1.-l/w),2.);o=vec4(o.rgb*o.a*(1.-s)/max(1e-3,o.a+s*(1.-o.a)),o.a+s*(1.-o.a));}
}
gl_FragColor=vec4(o.rgb*o.a,o.a);}`;
const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))throw gl.getShaderInfoLog(o);return o},P=gl.createProgram();gl.attachShader(P,sh(35633,V));gl.attachShader(P,sh(35632,F));gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);const lp=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,5126,false,0,0);
const u={};for(const x of['A','B','R','b','k','D','vb'])u[x]=gl.getUniformLocation(P,x);gl.uniform1i(u.A,0);gl.uniform1i(u.B,1);
const T=[];const tx=(im,i)=>{const t=T[i]||gl.createTexture();gl.activeTexture(33986);gl.bindTexture(3553,t);gl.texImage2D(3553,0,6407,6407,5121,im);gl.texParameteri(3553,10241,9729);gl.texParameteri(3553,10240,9729);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);T[i]=t;sale=1};
let sale=1,B,W,H,D;const feuille=i=>{const w=Math.min(1200,Math.round(B[2]*D)),h=Math.round(w*B[3]/B[2]),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fbfaf6';x.fillRect(0,0,w,h);const m=w*.1,fs=w*.088;x.strokeStyle='#e6e4dd';x.lineWidth=Math.max(1,w/600);for(let y=h*.2;y<h;y+=fs*1.42){x.beginPath();x.moveTo(0,y+fs*.28);x.lineTo(w,y+fs*.28);x.stroke()}
x.fillStyle='#8a8a86';x.font=`${fs*.62}px Arial,Helvetica,sans-serif`;x.fillText('Plan a',m,h*.2-fs*.45+fs*.4);x.fillStyle='#55555a';x.font=`${fs}px Arial,Helvetica,sans-serif`;let l='',y=h*.2+fs*1.42;for(const t of L[i][0].split(' ')){if(x.measureText(l+' '+t).width>w-2*m&&l){x.fillText(l,m,y);l=t;y+=fs*1.42}else l+=(l?' ':'')+t}x.fillText(l,m,y);tx(c,i*2)};
const dim=()=>{D=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;gl.viewport(0,0,cv.width,cv.height);const o=cv.getBoundingClientRect(),r=pad.getBoundingClientRect();B=[r.left-o.left,r.top-o.top,r.width,r.height];for(let i=0;i<N;i++)feuille(i);sale=1};let w0=0;addEventListener('resize',()=>{if(innerWidth!==w0||Math.abs(cv.clientHeight-H)>2){w0=innerWidth;dim()}});dim();
L.forEach((_,i)=>{const im=new Image;im.onload=()=>{tx(im,i*2+1);if(!i)S.classList.add('pret')};im.src=`img/s${i}.webp`});
let pr=-1,cur=-1;const Q=M-1,st=.36,ez=x=>x*x*(3-2*x);
const im=()=>{requestAnimationFrame(im);const r=S.getBoundingClientRect();if(r.bottom<0)return;let p=st+Math.max(0,Math.min(1,-r.top/(r.height-H)*1.05))*(Q-st);if(!sale&&Math.abs(p-pr)<1e-4)return;if(!T[1])return;sale=0;pr=p;const i=Math.min(M-1,Math.floor(p)),e=p-i,a=i%2;let k=a?Math.max(0,Math.min(1,(e-.42)/.58)):Math.max(0,Math.min(1,i?(e-.12)/.88:e));if(i==M-1)k=0;k=i?ez(k):k;
const j=i>>1;const w=(a?e<.62:e>.5||i==0)?j:-1;if(cur!==w){cur=w;dit.textContent=w<0?'Ou alors…':L[w][1]}
gl.activeTexture(33984);gl.bindTexture(3553,T[i]||T[0]);gl.activeTexture(33985);const nx=T[i+1];gl.bindTexture(3553,nx||T[1]);gl.uniform1f(u.vb,1);gl.uniform2f(u.R,W,H);gl.uniform4f(u.b,...B);gl.uniform1f(u.k,k);gl.uniform1f(u.D,D);gl.drawArrays(4,0,3)};im()}
const ret=$('ret'),j=$('jour'),iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);let d=new Date;d.setDate(d.getDate()+7);if(!d.getDay())d.setDate(d.getDate()+1);j.min=iso(new Date);j.value=iso(d);
const dim0=()=>new Date(j.value+'T12:00').getDay()==0;j.onchange=()=>{j.classList.toggle('err',dim0());ret.textContent=dim0()?'Le dimanche, plan.b est fermé. Le samedi, c’est ouvert de 12 h à 19 h.':''};
$('f').onsubmit=e=>{e.preventDefault();const q=[[$('quoi'),$('quoi').value.trim(),'ce qu’il faut fêter'],[$('nb'),+$('nb').value>1,'le nombre de parts'],[j,j.value&&!dim0(),'un jour d’ouverture (fermé le dimanche)'],[$('nom'),$('nom').value.trim(),'votre nom'],[$('mail'),/^\S+@\S+\.\S+$/.test($('mail').value),'un email valide']].filter(([x,ok])=>{x.classList.toggle('err',!ok);return !ok});if(q.length){ret.textContent='Il manque '+q.map(x=>x[2]).join(', ')+'.';q[0][0].focus();return}
ret.textContent=`C’est noté : ${$('quoi').value.trim()}, ${$('nb').value} parts, ${$('forme').value}, pour le ${new Date(j.value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}. (Démonstration, rien n’est envoyé.)`}})();
