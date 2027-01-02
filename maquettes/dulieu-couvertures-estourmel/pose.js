// Chaque quadrilatère de tuiles.js suit le joint d'une vraie tuile de la photo. On les repose une à une, rang par rang.
(()=>{
const $=s=>document.querySelector(s),PW=2048,PH=1536,sec=$('.pose'),cv=$('#c'),cad=$('.cadre'),rg=$('#rg'),rt=$('#rt'),lev=$('#lev');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
const N=TUILES.length,RG=13,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),liss=x=>x*x*(3-2*x);
let hasard=7;const al=()=>(hasard=(hasard*16807)%2147483647)/2147483647;
// départ de chaque tuile : les rangs du bas, aux grandes tuiles, prennent plus de temps
const comp=Array(RG).fill(0);TUILES.forEach(t=>comp[t[0]]++);const poids=[...Array(RG)].map((_,r)=>1.55-.07*r),som=poids.reduce((a,b)=>a+b);let ac=0;const deb=poids.map(p=>{const d=ac;ac+=p/som;return d});const vu=Array(RG).fill(0);
const T=TUILES.map(t=>{const r=t[0],q=t.slice(1),k=vu[r]++/comp[r];const cx=(q[0]+q[2]+q[4]+q[6])/4,cy=(q[1]+q[3]+q[5]+q[7])/4;
 return{r,q,cx,cy,t:(Math.hypot(q[2]-q[0],q[3]-q[1])+Math.hypot(q[6]-q[0],q[7]-q[1]))/2,s:(deb[r]+k*poids[r]/som)*.9,a:(al()-.5)*1.1,dx:.5+al()*.9,l:0,vl:0,oter:false}});
const DUR=.075;
if(!gl){$('#repli').src='toit.webp';sec.style.height='auto';return form()}
$('#repli').style.opacity=0;
const VS='attribute vec2 p;attribute vec2 t;attribute vec2 k;uniform vec4 C;varying vec2 v;varying vec2 w;void main(){v=t;w=k;gl_Position=vec4((p*C.x+C.yz)*2.-1.,0,1);gl_Position.y=-( (p.y*C.w+C.z)*2.-1.);}';
const FS='precision mediump float;uniform sampler2D S;varying vec2 v;varying vec2 w;void main(){if(w.y<0.){gl_FragColor=vec4(0,0,0,w.x);return;}vec4 c=texture2D(S,v);gl_FragColor=vec4(c.rgb*w.y*w.x,w.x);}';
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
const B=gl.createBuffer(),D=new Float32Array((N*2+2)*6*6);gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);
['p','t','k'].forEach((n,i)=>{const l=gl.getAttribLocation(P,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,24,i*8)});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const uC=gl.getUniformLocation(P,'C');
const tex=i=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+a],gl[b]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);return t};
const ch=s=>new Promise((ok,ko)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=ko;i.src=s});
let L=1,H=1,tr,ph,vis=true,n=0,sale=true,cam=[1,0,0];
const taille=()=>{const r=cad.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);L=r.width;H=r.height;cv.width=L*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height);sale=true};
const quad=(c,uv,a,s)=>{for(const j of[0,1,2,0,2,3]){D[n++]=c[j*2];D[n++]=c[j*2+1];D[n++]=uv[j*2]/PW;D[n++]=uv[j*2+1]/PH;D[n++]=a;D[n++]=s}};
const plein=[0,PH,PW,PH,PW,0,0,0];
const flush=(tx)=>{if(!n)return;gl.bindTexture(gl.TEXTURE_2D,tx);gl.bufferSubData(gl.ARRAY_BUFFER,0,D.subarray(0,n));gl.drawArrays(gl.TRIANGLES,0,n/6);n=0};
// lift 1 = dans la main, 0 = posée
function bouge(t,l){const a=t.a*l,z=1+l*.42,c=Math.cos(a)*z,s=Math.sin(a)*z,ox=t.cx+t.t*l*t.dx,oy=t.cy-t.t*l*2.1,o=[];for(let j=0;j<4;j++){const x=t.q[j*2]-t.cx,y=t.q[j*2+1]-t.cy;o.push(ox+x*c-y*s,oy+x*s+y*c)}return o}
function ombre(t,l){const e=1.02+l*.12,ox=t.cx+t.t*l*.34,oy=t.cy+t.t*l*.3,o=[];for(let j=0;j<4;j++)o.push(ox+(t.q[j*2]-t.cx)*e,oy+(t.q[j*2+1]-t.cy)*e);return o}
const phrases=[[0,'On part de la gouttière, rang après rang.'],[4,'Les fenêtres de toit se contournent, sans laisser passer l’eau.'],[8,'Chaque tuile recouvre celle du dessous.'],[11,'Encore un rang, puis le faîtage.']];
let av=-1,cible=0;
function progres(){const r=sec.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))}
function image(){requestAnimationFrame(image);if(!vis||!tr)return;const k=calme?1:progres();cible=k;
 let agit=false;for(const t of T){const b=t.oter?1:0;t.vl+=(b-t.l)*.16;t.vl*=.72;t.l+=t.vl;if(Math.abs(t.vl)>.0005||Math.abs(b-t.l)>.002)agit=true;else t.l=b}
 if(Math.abs(k-av)<1e-5&&!agit&&!sale)return;av=k;sale=false;
 const p=cl((k-.03)/.8);                       // pose
 const fin=liss(cl((k-.83)/.05));
 // caméra : près de la gouttière au départ, toute la photo à la fin
 const e0=Math.min(L/PW,H/PH),e1=Math.max(e0*1.32,Math.max(L/PW,H/PH)*(L<700?1.02:1.0)),g=1-liss(cl((k-.52)/.36)),ec=e0+(e1-e0)*g;
 const fx=PW*(.5+(.44-.5)*g+ (1-g)*0)+PW*.1*g*liss(cl(k/.5)),fy=PH*(.5+(.62-.5)*g)-PH*.16*g*liss(cl(k/.5));
 const dx0=L>=700?L-PW*ec:(L-PW*ec)/2,dy0=(H-PH*ec)/2;let ox=L/2-fx*ec,oy=H/2-fy*ec;
 if(PW*ec>=L)ox=cl(ox,L-PW*ec,0);else ox=dx0;if(PH*ec>=H)oy=cl(oy,H-PH*ec,0);else oy=dy0;
 cam=[ec,ox,oy];gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform4f(uC,ec/L,ox/L,oy/H,ec/H);
 quad(plein,plein,1,1);flush(tr);
 const vol=[];let poses=0,rang=-1;
 for(const t of T){const v=cl((p-t.s)/DUR);if(v<=0)continue;rang=t.r;const l=1-(1-Math.pow(1-v,3));if(v>=1&&t.l<.004){quad(t.q,t.q,1,1);poses++}else vol.push([t,Math.max(l,t.l),cl(v*14)])}
 flush(ph);if(fin>0){quad(plein,plein,fin,1);flush(ph);if(T.some(t=>t.l>.004)){for(const t of T)if(t.l>.004)quad(t.q,t.q,1,1);flush(tr)}}
 for(const[t,l,a]of vol)for(const m of[1,.86,.72])quad(ombre({...t,q:t.q},l).map((c,i)=>{const o=i%2?t.cy+t.t*l*.3:t.cx+t.t*l*.34;return o+(c-o)*m}),t.q,.17*a*(1-l*.55),-1);flush(ph);
 for(const[t,l,a]of vol)quad(bouge(t,l),t.q,a,1+l*.1);flush(ph);
 const r1=p>=1?'Terminé':rang<0?'Tracé':`Rang ${rang+1} sur ${RG}`;if(rg.textContent!==r1)rg.textContent=r1;
 const s=p>=1?(calme||matchMedia('(hover:none)').matches?'Touchez':'Cliquez sur')+' une tuile : on en remplace aussi une seule.':rang<0?'Les repères sont pris, on peut poser.':phrases.filter(x=>x[0]<=rang).pop()[1];if(rt.textContent!==s)rt.textContent=s}
const dans=(q,x,y)=>{let d=false;for(let i=0,j=3;i<4;j=i++){const a=q[i*2],b=q[i*2+1],c=q[j*2],e=q[j*2+1];if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)d=!d}return d};
cv.addEventListener('click',ev=>{const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left-cam[1])/cam[0],y=(ev.clientY-r.top-cam[2])/cam[0];let t=T.find(t=>t.oter&&dans(bouge(t,t.l),x,y))||T.find(t=>dans(t.q,x,y)&&cl((cl((av-.03)/.8)-t.s)/DUR)>=1);if(!t)return;t.oter=!t.oter;const c=T.filter(t=>t.oter).length;lev.hidden=!c;lev.textContent=c?`${c} tuile${c>1?'s':''} soulevée${c>1?'s':''} sur la photo : nous l${c>1?'es':'a'} ajoutons à votre demande.`:'';if(c)choisir('Une réparation')});
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(sec);
addEventListener('scroll',()=>document.body.classList.toggle('passe',scrollY>sec.offsetHeight-innerHeight*.4),{passive:true});
new ResizeObserver(taille).observe(cad);
(async()=>{const a=await ch('trace.webp');taille();tr=tex(a);ph=tr;requestAnimationFrame(image);const b=await ch('toit.webp');ph=tex(b);sale=true})();
form();
function choisir(n){document.querySelectorAll('#ty button').forEach(b=>b.textContent===n&&b.setAttribute('aria-pressed','true'))}
function form(){const ty=$('#ty');['Une toiture neuve','Une réparation','Une fuite','La zinguerie','Un toit plat','Un démoussage'].forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed','false');b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');ty.append(b)});
$('#f').onsubmit=e=>{e.preventDefault();const n=$('#nom').value.trim(),m=$('#mail').value.trim(),r=$('#ret'),c=[...ty.querySelectorAll('[aria-pressed=true]')].map(b=>b.textContent.toLowerCase());if(!n||!/^\S+@\S+\.\S+$/.test(m)){r.textContent='Il manque votre nom ou un email valable.';(!n?$('#nom'):$('#mail')).focus();return}const q=T.filter(t=>t.oter).length;r.textContent=`Merci ${n}. Votre demande : ${c.length?c.join(', '):'à préciser'}${$('#com').value?', à '+$('#com').value.trim():''}${q?`, ${q} tuile${q>1?'s':''} à remplacer`:''}. Ceci est une démonstration : rien n’a été envoyé.`}}
})();
