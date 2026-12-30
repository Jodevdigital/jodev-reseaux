(()=>{const $=s=>document.querySelector(s),cv=$('#gl'),gl=cv.getContext('webgl',{preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:false});
const FS=`precision highp float;uniform vec2 R;uniform float s,H,rot,ptl,seul,cuit;uniform vec2 C;uniform float ra,lo;uniform sampler2D tf,tp,tr,ta,to;
const float PI=3.14159265;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);/* pixels, y vers le bas */
 float wy=px.y+s;vec2 w=vec2(px.x,wy)/H;
 /* le sol : inox, chapelure, ardoise */
 float n=vn(w*7.)*.5+vn(w*23.)*.3+vn(w*70.)*.2;
 vec3 ac=texture2D(ta,w*1.0).rgb*1.12+.08;vec3 pa=texture2D(tp,w*2.3).rgb;vec3 ar=texture2D(to,w*1.3).rgb*.8;
 float c1=smoothstep(0.,.05,wy/H-2.62+(n-.5)*.75)*smoothstep(0.,.05,3.92-wy/H+(n-.5)*.75);
 float db=min(abs(wy/H-2.6),abs(wy/H-3.95));float gn=vn(w*210.)*.6+vn(w*95.+7.)*.4;float gr=smoothstep(.0,.05,gn-.80+.26*smoothstep(.55,.0,db)+(n-.5)*.35)*step(db,.6);
 float c3=smoothstep(0.,.004,wy/H-4.62);
 vec3 sol=mix(ac,pa*1.04,max(c1,gr*.8*(1.-c3)));
 float rel=lum(pa);sol=mix(sol,sol*(.72+.7*rel),c1);
 sol=mix(sol,ar,c3);sol*=1.-.35*smoothstep(.03,.0,abs(wy/H-4.62));
 float vig=length((px/R-.5)*vec2(1.1,.9));sol*=1.06-.38*vig*vig;
 /* la croquette : capsule vue de dessus */
 vec2 q=px-C;float a=.09;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
 float fl=lo-ra;float ex=max(abs(q.x)-fl,0.);
 float bo=(vn(vec2(q.x/ra*2.1+3.,rot*.6))-.5)*.10+(vn(vec2(q.x/ra*6.,rot*1.7))-.5)*.05;
 float rr=ra*ra*(1.+bo)*(1.+bo)-ex*ex*1.12;
 /* ombre */
 vec2 qs=q-vec2(ra*.30,ra*.42);float es=max(abs(qs.x)-fl,0.);float ds=length(vec2(es,qs.y))-ra*.96;float om=smoothstep(ra*.42,-ra*.35,ds)*.62;
 sol*=1.-om*(1.-seul);
 vec4 res=vec4(sol,1.-seul);
 if(rr>0.){float r=sqrt(rr);float y=q.y/r;
  if(abs(y)<1.02){float yy=clamp(y,-1.,1.);float th=asin(yy);
   vec2 tc=vec2(q.x/ra*.42,(th-rot)*.42*r/ra*0.+(th-rot)*.42);
   tc.y=(th-rot)*.4;tc.x+=sign(q.x)*ex/ra*.18;
   vec3 f=texture2D(tf,tc*.9).rgb,p=texture2D(tp,tc).rgb,d=texture2D(tr,tc*1.15).rgb;
   float roule=ptl;float nn=vn(tc*vec2(22.,22.))*.5+vn(tc*60.)*.5;
   float cou=smoothstep(-.25,.35,roule-(th+PI)+(nn-.5)*1.5);
   vec3 al=mix(f*vec3(1.12,1.02,.84),p*1.05,cou);float hd=mix(lum(f),lum(p),cou);
   float cu=smoothstep(.0,.35,cuit*1.35-nn);al=mix(al,d*1.08,cu);hd=mix(hd,lum(d),cu);
   /* relief depuis la photo */
   float e=.006;vec3 tx1,tx2;float hx,hy;
   if(cuit>.5){hx=lum(texture2D(tr,(tc+vec2(e,0))*1.15).rgb);hy=lum(texture2D(tr,(tc+vec2(0,e))*1.15).rgb);}else if(cou>.5){hx=lum(texture2D(tp,tc+vec2(e,0)).rgb);hy=lum(texture2D(tp,tc+vec2(0,e)).rgb);}else{hx=lum(texture2D(tf,(tc+vec2(e,0))*.9).rgb);hy=lum(texture2D(tf,(tc+vec2(0,e))*.9).rgb);}
   vec2 g=vec2(hd-hx,hd-hy)*mix(1.6,2.6,max(cou,cu));
   vec3 N=normalize(vec3(sign(q.x)*ex/r,yy,sqrt(max(1.-yy*yy,0.))*r/ra+.02)+vec3(g,0.));
   vec3 L=normalize(vec3(-.45,-.62,.72));float di=max(dot(N,L),0.);float amb=.46+.16*N.z;
   vec3 Hh=normalize(L+vec3(0,0,1));float sp=pow(max(dot(N,Hh),0.),mix(18.,34.,cu))*mix(.10,.34,cu);
   vec3 co=al*(amb+di*.86)+sp*vec3(1.,.95,.85);
   co*=mix(.66,1.,smoothstep(0.,.34,N.z));
   float bord=(1.-abs(yy))*r;float bx=(r*r)/(ra*2.);float A=smoothstep(0.,1.6,min(bord+.4,bx))*step(abs(y),1.);
   res=mix(res,vec4(co,1.),A);}}
 gl_FragColor=res;}`;
const sh=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
let U={},pret=0;if(gl){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);
for(const k of['R','s','H','rot','ptl','seul','cuit','C','ra','lo','tf','tp','tr','ta','to'])U[k]=gl.getUniformLocation(p,k);
[['tf','farce'],['tp','panure'],['tr','frite'],['ta','acier'],['to','ardoise']].forEach(([u,f],i)=>{const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.uniform1i(U[u],i);if(++pret===5){sprites();sale=true}};im.src='img/t-'+f+'.jpg'})}
const film=$('.film'),mots=[...document.querySelectorAll('.mot')];let sale=true,sc=0,cible=0,W=0,Hh=0,D=1;
const taille=()=>{D=Math.min(devicePixelRatio||1,innerWidth<900?2:1.6);W=cv.clientWidth;Hh=cv.clientHeight;cv.width=W*D;cv.height=Hh*D;sale=true};addEventListener('resize',taille);taille();
const SP=[];function peint(o){gl.viewport(0,0,o.w,o.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.R,o.w,o.h);gl.uniform1f(U.H,o.H);gl.uniform1f(U.s,o.s);gl.uniform1f(U.rot,o.rot);gl.uniform1f(U.ptl,o.ptl);gl.uniform1f(U.cuit,o.cuit);gl.uniform1f(U.seul,o.seul);gl.uniform2f(U.C,o.x,o.y);gl.uniform1f(U.ra,o.ra);gl.uniform1f(U.lo,o.lo);gl.drawArrays(gl.TRIANGLES,0,3)}
/* petites croquettes dorées pour le plateau, rendues par le même moteur */
function sprites(){const w=cv.width,h=cv.height;cv.width=320;cv.height=190;for(let i=0;i<6;i++){peint({w:320,h:190,H:900,s:0,rot:i*1.37+.4,ptl:99,cuit:1,seul:1,x:160,y:95,ra:62,lo:142});SP.push(cv.toDataURL('image/png'))}cv.width=w;cv.height=h}
function image(){const r=film.getBoundingClientRect();cible=Math.max(0,Math.min(film.offsetHeight-Hh,-r.top));sc+=(cible-sc)*.22;if(Math.abs(cible-sc)<.3)sc=cible;
if(r.bottom>0&&(sale||sc!==image.d)){image.d=sc;if(gl&&pret===5){sale=false;const m=W<900,ra=(m?Math.min(W*.19,Hh*.125):Math.min(Hh*.185,W*.105)),x=m?W*.5:W*.69,y=m?Hh*.36:Hh*.53,lo=m?Math.min(W*.40,ra*2.25):ra*2.2;
const pied=y+sc,ent=2.70*Hh;peint({w:cv.width,h:cv.height,H:Hh*D,s:sc*D,rot:sc/ra,ptl:Math.max(-1,(pied-ent)/ra),cuit:Math.max(0,Math.min(1,(pied/Hh-4.35)/.75)),seul:0,x:x*D,y:y*D,ra:ra*D,lo:lo*D})}
const p=sc/(film.offsetHeight-Hh);mots.forEach(e=>{const a=+e.dataset.a,b=+e.dataset.b,k=Math.min((p-a)/.035,(b-p)/.035),o=Math.max(0,Math.min(1,k));e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'});mots[3].classList.toggle('cl',(sc+Hh*.35)/Hh>4.62);mots[4].classList.add('cl');$('.plan').classList.toggle('nuit',(sc+Hh*.35)/Hh>4.62);}
requestAnimationFrame(image)}requestAnimationFrame(image);
/* la malle */
const REC=[['La Dunkerquoise','Beurre, farine, lait, crevettes grises, fumet de crevettes grises, assaisonnements maison'],['La Parma','Beurre, farine, lait, jambon de Parme, tomates séchées, mozzarella, pesto'],["L'Ibérico",'Beurre, farine, lait, manchego, Serrano, piment d\'Espelette, paprika fumé'],['La Maroilles','Beurre, farine, lait, Maroilles, cumin']],Q=[0,0,0,0];
$('#liste').innerHTML=REC.map((r,i)=>`<li><b>${r[0]}</b><p>${r[1]}</p><div class="st"><button type="button" data-i="${i}" data-d="-1" aria-label="Retirer une ${r[0]}">−</button><output id="q${i}">0</output><button type="button" data-i="${i}" data-d="1" aria-label="Ajouter une ${r[0]}">+</button></div></li>`).join('');
$('#liste').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;Q[i]=Math.max(0,Math.min(48,Q[i]+ +b.dataset.d));$('#q'+i).value=Q[i];const n=Q.reduce((a,c)=>a+c,0),g=$('#grille');while(g.children.length>Math.min(n,24))g.lastChild.remove();while(g.children.length<Math.min(n,24)){const im=new Image();im.alt='';im.src=SP[g.children.length*5%6]||'img/pane.jpg';g.append(im)}$('#compte').textContent=n?n+' croquette'+(n>1?'s':'')+' dans la malle':'Le plateau est vide'};
document.querySelector('[data-pro]').addEventListener('click',()=>{$('input[value="pour mon restaurant"]').checked=true});
$('#f').onsubmit=e=>{e.preventDefault();const n=Q.reduce((a,c)=>a+c,0),r=$('#ret'),nm=$('#nom').value.trim(),m=$('#mail').value.trim();if(!n)return r.textContent='Ajoutez au moins une croquette.';if(!nm||!/^\S+@\S+\.\S+$/.test(m)||!$('#jour').value)return r.textContent='Il manque votre nom, un email valide ou le jour.';r.textContent=`Démonstration : ${nm}, ${n} croquettes ${document.querySelector('input[name=m]:checked').value}. Rien n'est envoyé.`};
/* horaires publiés par la maison */
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],H=['10h à 15h','fermé','10h à 18h','9h à 18h','10h à 18h','10h à 18h','9h à 19h'],jr=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})).getDay();
$('#hor').innerHTML=[1,2,3,4,5,6,0].map(i=>`<tr class="${i===jr?'auj':''}"><td>${J[i]}</td><td>${H[i]}</td></tr>`).join('');
const F=$('#file');let g=false,x=0;F.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){g=true;x=e.clientX}});addEventListener('pointermove',e=>{if(g){F.scrollLeft-=e.clientX-x;x=e.clientX}});addEventListener('pointerup',()=>g=false);
})();
