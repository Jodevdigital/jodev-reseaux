(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- horaires ---------- */
const H={0:[[720,870],[1140,1320]],1:[[720,840],[1140,1320]],2:[[720,840],[1140,1320]],3:[[720,840],[1140,1320]],4:[[720,840],[1140,1320]],5:[[720,870],[1140,1350]],6:[[720,870],[1140,1350]]};
function paris(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),m:+g('hour')%24*60+ +g('minute')}}
const fmt=m=>Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
function status(){const{d,m}=paris(),el=$('#status'),t=H[d],c=t.find(([a,b])=>m>=a&&m<b);
 if(c){el.textContent='Ouvert, jusqu’à '+fmt(c[1]);el.className='status is-open'}
 else{const n=t.find(([a])=>a>m);el.textContent=n?'Fermé, ouvre à '+fmt(n[0]):'Fermé, ouvre demain à 12h';el.className='status is-closed'}
 $$('#hours tr').forEach(r=>r.classList.toggle('is-today',+r.dataset.d===d))}
status();setInterval(status,60000);
/* ---------- header / barre mobile ---------- */
const hd=$('#hd'),mbar=$('#mbar'),resa=$('#resa');
addEventListener('scroll',()=>{hd.classList.toggle('is-solid',scrollY>innerHeight*.85);const r=resa.getBoundingClientRect();mbar.classList.toggle('on',scrollY>innerHeight*.9&&!(r.top<innerHeight&&r.bottom>0))},{passive:true});
/* ---------- visite 360 ---------- */
const scenes=[
 {src:'img/pano-terrasse',yaw:.905,pitch:-.03,spots:[{u:.957,v:.53,t:'Pousser la porte',go:1}]},
 {src:'img/pano-entree',yaw:.03,pitch:-.05,spots:[{u:.065,v:.5,t:'Vers la salle',go:2},{u:.685,v:.5,t:'Ressortir en terrasse',go:0}]},
 {src:'img/pano-salle',yaw:.97,pitch:-.06,spots:[{u:.08,v:.48,t:'Le bar',go:3}]},
 {src:'img/pano-bar',yaw:.02,pitch:-.05,spots:[{u:.6,v:.5,t:'Retour en salle',go:2}]}];
const cv=$('#pano'),visit=$('#visit'),spotsEl=$('#spots'),hint=$('#hint');
const gl=cv.getContext('webgl',{antialias:false,premultipliedAlpha:false});
if(!gl){$('#fallback').hidden=false;cv.remove();return initRest()}
const vs=`attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}`;
const fs=`precision highp float;varying vec2 q;uniform sampler2D A,B;uniform float mixv,yaw,pitch,fov,asp,yawB,zoomB;
const float PI=3.14159265;
vec3 dir(float y,float pt,float f){float t=tan(f*.5);vec3 d=normalize(vec3(q.x*t*asp,q.y*t,1.));float cp=cos(pt),sp=sin(pt);d=vec3(d.x,d.y*cp+d.z*sp,-d.y*sp+d.z*cp);float cy=cos(y),sy=sin(y);return vec3(d.x*cy+d.z*sy,d.y,-d.x*sy+d.z*cy);}
vec2 uv(vec3 d){float lon=atan(d.x,d.z);float lat=asin(clamp(d.y,-1.,1.));return vec2(fract(lon/(2.*PI)),.5-lat/PI);}
void main(){vec3 a=dir(yaw,pitch,fov);vec4 ca=texture2D(A,uv(a));
 vec3 b=dir(yawB,pitch,fov*zoomB);vec4 cb=texture2D(B,uv(b));
 gl_FragColor=vec4(mix(ca.rgb,cb.rgb,mixv),1.);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(pr,n);const u={A:U('A'),B:U('B'),mixv:U('mixv'),yaw:U('yaw'),pitch:U('pitch'),fov:U('fov'),asp:U('asp'),yawB:U('yawB'),zoomB:U('zoomB')};
gl.uniform1i(u.A,0);gl.uniform1i(u.B,1);
const maxT=gl.getParameter(gl.MAX_TEXTURE_SIZE);const small=maxT<3072;
const tex=scenes.map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([200,205,205]));return t});
const ready=scenes.map(()=>false);
function load(i,hi){return new Promise(res=>{const im=new Image();im.decoding='async';im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
 [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);ready[i]=true;need=true;res()};im.src=scenes[i].src+(hi&&!small?'':'-s')+'.webp'})}
let cur=0,nxt=-1,mixv=0,yaw=scenes[0].yaw*2*Math.PI,pitch=scenes[0].pitch-(innerHeight>innerWidth*1.2?.2:0),vy=0,vp=0,fov=1.25,need=true,drag=false,lastX=0,lastY=0,idle=0,interacted=false,yawB=0,zoomB=1;
load(0,false).then(()=>load(0,true)).then(()=>{for(let i=1;i<4;i++)load(i,false).then(()=>load(i,true))});
function resize(){const d=Math.min(devicePixelRatio||1,1.75);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;gl.viewport(0,0,cv.width,cv.height);fov=cv.clientWidth<700?1.45:1.2;need=true}
addEventListener('resize',resize);resize();
/* hotspots */
function mkSpots(){spotsEl.innerHTML='';scenes[cur].spots.forEach(s=>{const b=document.createElement('button');b.className='spot';b.type='button';b.textContent=s.t;b.addEventListener('click',e=>{e.stopPropagation();go(s.go)});b.addEventListener('pointerdown',e=>e.stopPropagation());s.el=b;spotsEl.appendChild(b)})}
function project(s){const lon=s.u*2*Math.PI,lat=(.5-s.v)*Math.PI;let d=[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)];
 const cy=Math.cos(-yaw),sy=Math.sin(-yaw);d=[d[0]*cy+d[2]*sy,d[1],-d[0]*sy+d[2]*cy];const cp=Math.cos(-pitch),sp=Math.sin(-pitch);d=[d[0],d[1]*cp+d[2]*sp,-d[1]*sp+d[2]*cp];
 if(d[2]<=.05)return null;const t=Math.tan(fov/2),asp=cv.clientWidth/cv.clientHeight;const x=d[0]/d[2]/(t*asp),y=d[1]/d[2]/t;if(Math.abs(x)>1.1||Math.abs(y)>1.1)return null;
 return[(x*.5+.5)*cv.clientWidth,(.5-y*.5)*cv.clientHeight]}
mkSpots();
function go(i){if(i===cur||nxt>=0)return;interacted=true;hint.style.opacity=0;nxt=i;mixv=0;yawB=scenes[i].yaw*2*Math.PI;zoomB=1.18;
 $$('#rooms button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===i));spotsEl.style.opacity=0;visit.classList.toggle('is-inside',i>0)}
$$('#rooms button').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.r)));
/* glisser */
cv.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;visit.classList.add('is-drag');interacted=true;hint.style.opacity=0;vy=vp=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const k=fov/cv.clientHeight;const dx=(e.clientX-lastX)*k,dy=(e.clientY-lastY)*k;vy=-dx;vp=dy;yaw-=dx;pitch=Math.max(-.55,Math.min(.6,pitch+dy));lastX=e.clientX;lastY=e.clientY;need=true});
const end=()=>{drag=false;visit.classList.remove('is-drag')};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
/* boucle */
let lt=performance.now();
function frame(t){const dt=Math.min(.05,(t-lt)/1000);lt=t;
 if(!drag){if(Math.abs(vy)>1e-4||Math.abs(vp)>1e-4){yaw-=vy;pitch=Math.max(-.55,Math.min(.6,pitch+vp));vy*=.92;vp*=.92;need=true}
  else if(!interacted&&!red&&ready[cur]){yaw+=dt*.035;need=true}}
 if(nxt>=0){mixv=Math.min(1,mixv+dt*1.25);const e=mixv*mixv*(3-2*mixv);zoomB=1.18-.18*e;need=true;
  if(mixv>=1){cur=nxt;nxt=-1;yaw=yawB;mixv=0;zoomB=1;mkSpots();spotsEl.style.opacity=1}}
 if(need&&visRect()){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[cur]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[nxt>=0?nxt:cur]);
  const e=nxt>=0?mixv*mixv*(3-2*mixv):0;
  gl.uniform1f(u.mixv,e);gl.uniform1f(u.yaw,yaw);gl.uniform1f(u.pitch,pitch);gl.uniform1f(u.fov,fov*(nxt>=0?1-.12*e:1));gl.uniform1f(u.asp,cv.clientWidth/cv.clientHeight);gl.uniform1f(u.yawB,yawB);gl.uniform1f(u.zoomB,zoomB);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);need=false;
  scenes[cur].spots.forEach(s=>{const p=project(s);if(!s.el)return;if(p){s.el.style.display='';s.el.style.left=p[0]+'px';s.el.style.top=p[1]+'px'}else s.el.style.display='none'})}
 requestAnimationFrame(frame)}
function visRect(){const r=visit.getBoundingClientRect();return r.bottom>0}
requestAnimationFrame(frame);
window.__pano={get yaw(){return yaw},set yaw(v){yaw=v;need=true},get pitch(){return pitch},set pitch(v){pitch=v;need=true},go,get cur(){return cur}};
initRest();
function initRest(){
 const strip=$('#strip');let sx=0,sl=0,dn=false;strip.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dn=true;sx=e.clientX;sl=strip.scrollLeft;strip.style.scrollSnapType='none'});
 addEventListener('pointermove',e=>{if(dn)strip.scrollLeft=sl-(e.clientX-sx)});addEventListener('pointerup',()=>{if(dn){dn=false;strip.style.scrollSnapType=''}});
 const dIn=$('#rDate'),nSel=$('#rN');for(let i=1;i<=12;i++)nSel.add(new Option(i+(i>1?' personnes':' personne'),i));nSel.value=2;
 const t=new Date();dIn.min=t.toISOString().slice(0,10);dIn.value=dIn.min;
 $('#resaForm').addEventListener('submit',e=>{e.preventDefault();const f=e.target,m=$('#rMsg');if(f.site.value)return;
  if(!f.nom.value.trim()||!f.contact.value.trim()){m.textContent='Indiquez votre nom et un moyen de vous joindre.';m.className='resa__msg err';return}
  const ds=new Date(dIn.value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  m.textContent=`Demande prête : ${nSel.value} couvert(s), ${ds}, ${f.svc.value}, ${f.ou.value==='terrasse'?'en terrasse':'en salle'}. (Démonstration, rien n’a été envoyé.)`;m.className='resa__msg ok'});
}
})();
