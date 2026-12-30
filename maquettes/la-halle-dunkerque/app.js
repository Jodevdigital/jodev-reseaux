(()=>{
const $=s=>document.querySelector(s),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,barre=$('.barre');

/* 1. La marée : l'eau est calculée par-dessus les vraies photos de l'étal */
const cv=$('#eau'),sec=$('#maree'),fl=$('#flotte'),bacs=[...document.querySelectorAll('#bacs li')];
const src=['homards','oeil','langoustines','bars'].map(n=>{const i=new Image();i.src=`img/t-${n}.webp`;return i});
const gl=cv.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true});
const compo=document.createElement('canvas'),cc=compo.getContext('2d');
let W,H,L=0,Lc=0,gouttes=[],vu=true,u={},tex;
function composer(){const mob=innerWidth<=820,c=mob?2:4,l=mob?2:1,k=Math.min(2,devicePixelRatio||1);
  compo.width=Math.min(2560,W*k);compo.height=compo.width*H/W;const w=compo.width/c,h=compo.height/l,b=Math.max(8,compo.width/170);
  cc.fillStyle='#f4f7f7';cc.fillRect(0,0,compo.width,compo.height);
  src.forEach((im,i)=>{if(!im.naturalWidth)return;const x=(i%c)*w+b/2,y=Math.floor(i/c)*h+b/2,ww=w-b,hh=h-b,e=Math.max(ww/im.naturalWidth,hh/im.naturalHeight),sw=ww/e,sh=hh/e;
    cc.save();cc.beginPath();cc.roundRect?cc.roundRect(x,y,ww,hh,b*1.6):cc.rect(x,y,ww,hh);cc.clip();cc.drawImage(im,(im.naturalWidth-sw)*[.5,.42,.5,.5][i],(im.naturalHeight-sh)*[.5,.4,.5,.75][i],sw,sh,x,y,ww,hh);
    cc.shadowColor='rgba(0,20,30,.55)';cc.shadowBlur=b*2;cc.lineWidth=b;cc.strokeStyle='#e4eaea';cc.beginPath();cc.roundRect?cc.roundRect(x-b/2,y-b/2,ww+b,hh+b,b*2):cc.rect(x-b/2,y-b/2,ww+b,hh+b);cc.stroke();cc.restore()});
  if(gl){gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,compo)}}
const FS=`precision highp float;uniform sampler2D T;uniform vec2 R;uniform float t,L;uniform vec4 G[8];varying vec2 v;
float ht(vec2 p){float h=0.;vec2 q=p+.10*vec2(sin(p.y*3.1+t*.7),cos(p.x*2.7-t*.6));
 h+=.30*sin(dot(q,vec2(5.1,2.3))+t*1.1);h+=.24*sin(dot(q,vec2(-3.7,6.2))+t*1.4);h+=.16*sin(dot(q,vec2(9.3,-7.1))-t*1.9);h+=.11*sin(dot(q,vec2(13.,11.))+t*2.3);h+=.07*sin(dot(q,vec2(-21.,17.))+t*3.1);
 for(int i=0;i<8;i++){float a=t-G[i].z;if(a>0.&&a<3.5){float d=distance(p,G[i].xy),r=a*.42;h+=G[i].w*exp(-pow((d-r)*10.,2.))*sin((d-r)*40.)*.55*exp(-a*1.3);}}
 return h;}
float caus(vec2 p){vec2 q=mod(p*5.,6.2831)-250.,i=q;float c=1.;for(int n=0;n<4;n++){float s=t*.55*(1.-(3.5/float(n+1)));i=q+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(q.x/(sin(i.x+s)/.005),q.y/(cos(i.y+s)/.005)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
void main(){vec2 a=vec2(R.x/R.y,1.),p=v*a;
 float bord=L+.011*sin(p.x*4.3+t*1.05)+.007*sin(p.x*9.7-t*1.6)+.004*sin(p.x*23.+t*2.4);
 float d=v.y-bord;vec3 sec=texture2D(T,v).rgb;
 if(d<0.){float w=exp(d*9.);sec=mix(sec,sec*sec*1.12,w*.55);sec+=w*w*.10*smoothstep(.55,.9,dot(sec,vec3(.33)));gl_FragColor=vec4(sec,1.);return;}
 float e=.004,h=ht(p);vec2 n=vec2(ht(p+vec2(e,0.))-h,ht(p+vec2(0.,e))-h)/e;
 float prof=clamp(d*1.5,0.,1.),men=exp(-d*95.);
 vec2 o=n*.0052*(.35+prof)+vec2(0.,-men*.02);
 vec3 c;c.r=texture2D(T,v+o/a*1.025).r;c.g=texture2D(T,v+o/a).g;c.b=texture2D(T,v+o/a*.975).b;
 c*=mix(vec3(.86,.97,.98),vec3(.30,.60,.70),prof);
 c+=caus(p+n*.01)*vec3(.55,.8,.8)*(.34-.16*prof);
 c=mix(c,vec3(.012,.115,.175),.12+.46*prof);
 vec3 N=normalize(vec3(-n*.16,1.));float s=pow(max(dot(N,normalize(vec3(-.32,-.42,.85))),0.),70.);c+=s*vec3(.55,.68,.72)*.55;
 c+=men*vec3(.38,.48,.5)*(.55+.45*sin(p.x*31.+t));c*=1.-.35*exp(-abs(d-.006)*400.);
 gl_FragColor=vec4(c,1.);}`;
if(gl){const pr=gl.createProgram(),sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));gl.attachShader(pr,x)};
  sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}');sh(gl.FRAGMENT_SHADER,FS);gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  for(const n of ['R','t','L','G'])u[n]=gl.getUniformLocation(pr,n)}
function taille(){const w=cv.clientWidth,h=cv.clientHeight;if(w===W&&Math.abs(h-H)<90)return;W=w;H=h;const k=Math.min(1.5,devicePixelRatio||1);if(gl){cv.width=W*k;cv.height=H*k;gl.viewport(0,0,cv.width,cv.height)}composer()}
addEventListener('resize',taille);taille();src.forEach(i=>i.decode().then(composer).catch(()=>{}));
const debut=performance.now(),tps=()=>(performance.now()-debut)/1000+20;
const goutte=(x,y,f)=>{gouttes.unshift([x/H,y/H,tps(),f]);gouttes.length=Math.min(8,gouttes.length)};
let dx=0,dy=0;sec.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(Math.hypot(x-dx,y-dy)>70){dx=x;dy=y;goutte(x,y,.55)}});
sec.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect();goutte(e.clientX-b.left,e.clientY-b.top,1)});
let prochaine=22;
new IntersectionObserver(e=>vu=e[0].isIntersecting).observe(sec);
const maj=()=>{const p=Math.max(0,Math.min(1,(scrollY-sec.offsetTop)/(sec.offsetHeight-innerHeight)));L=-.06+Math.min(1,p*1.18)*1.16;barre.classList.toggle('fond',L>.0)};
addEventListener('scroll',maj,{passive:true});maj();Lc=L;
(function image(){if(vu&&gl){const t=tps();Lc+=(L-Lc)*(calme?1:.13);
   if(t>prochaine&&!calme){goutte(Math.random()*W,(Math.max(0,Lc)+Math.random()*(1-Math.max(0,Lc)))*H,.7);prochaine=t+1.6+Math.random()*2}
   const mob=innerWidth<=820,fh=fl.offsetHeight/H,y0=(1-fh)*.46;
   fl.style.transform=`translateY(${Math.max(y0,Lc+.04)*H}px)`;fl.style.opacity=Math.max(0,Math.min(1,1-(Lc+.04-y0)*3.2));
   bacs.forEach((b,i)=>b.classList.toggle('vu',Lc>(mob&&i<2?.56:1.0)));
   gl.uniform2f(u.R,W,H);gl.uniform1f(u.t,calme?20:t);gl.uniform1f(u.L,Lc);const g=new Float32Array(32);gouttes.forEach((d,i)=>g.set(d,i*4));gl.uniform4fv(u.G,g);gl.drawArrays(gl.TRIANGLES,0,3)}
  requestAnimationFrame(image)})();

/* 2. Les caisses : deux rangées sans fin, à faire glisser */
const E=[['homard','Homard',420,330],['bar','Bar',470,250],['saintjacques','Coquille Saint-Jacques',300,330],['maquereau','Maquereaux',430,250],['barbet','Rouget barbet',330,250],['huitres','Huîtres',300,330],['plie','Plie',420,250],['langoustine','Langoustines',450,330],['hareng','Harengs',340,250],['saumon','Saumon',290,330],['saintpierre','Saint-pierre',390,250],['queues','Queues de langoustine',340,330],['raie','Raie',330,250],['noix','Noix de Saint-Jacques',300,250]];
const q=$('#quai'),mob=innerWidth<=820,ech=mob?.74:1,rang=[[],[]],lar=[0,0],tr=mob?16:22;
E.forEach((d,i)=>{const r=i%2,f=document.createElement('figure');f.className='caisse';const w=d[2]*ech,h=(r?230:290)*ech;f.style.width=w+'px';
  f.innerHTML=`<img src="img/e-${d[0]}.webp" alt="${d[1]}, étal de La Halle" loading="lazy" draggable="false" style="height:${h}px"><figcaption>${d[1]}</figcaption>`;q.append(f);rang[r].push({f,x:lar[r],w,r:((i*37)%5-2)*.35});lar[r]+=w+tr});
let pos=0,vit=0,tire=false,px=0,qv=false,t0=performance.now();
new IntersectionObserver(e=>qv=e[0].isIntersecting,{rootMargin:'100px'}).observe(q);
q.addEventListener('pointerdown',e=>{tire=true;px=e.clientX;vit=0;q.setPointerCapture(e.pointerId)});
q.addEventListener('pointermove',e=>{if(tire){const d=e.clientX-px;px=e.clientX;pos-=d;vit=vit*.6-d*60*.4}});
const lache=()=>tire=false;q.addEventListener('pointerup',lache);q.addEventListener('pointercancel',lache);
q.addEventListener('keydown',e=>{if(e.key==='ArrowRight')vit=900;if(e.key==='ArrowLeft')vit=-900});
(function glisse(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;if(qv){if(!tire){pos+=vit*dt;vit+=((calme?0:26)-vit)*Math.min(1,dt*2.4)}
  rang.forEach((R,r)=>{const T=lar[r],y=r?(mob?300:366):0;for(const c of R){const x=(((c.x-pos*(r?1.18:1)+(r?120:0)+500)%T)+T)%T-500;c.f.style.transform=`translate3d(${x}px,${y}px,0) rotate(${c.r}deg)`}})}
  requestAnimationFrame(glisse)})(t0);

/* 3. Le plateau se compte tout seul */
const C=[['huîtres fines de claires n° 3',6],['demi',1,'x'],['langoustines',2],['crevettes bouquet',8],['bulots',100,'g'],['crevettes grises',50,'g'],['pinces de crabe',1],['gambas royales',1],['citron',.5]];
let n=4,aff=[];
function compte(){const ty=$('[name=t]:checked').value;$('#np').textContent=n;$('#lp').textContent=n>1?'parts':'part';
  const li=C.map(([nom,q1,un])=>{let v=n*q1,lab=nom;if(un==='x'){v=n/2;lab=v>1?ty+'s':ty}if(v<=1)lab=lab.replace('pinces','pince').replace('gambas royales','gambas royale');if(nom==='citron'&&v>1)lab='citrons';
    if(un==='g')return[v>=1000?(v/1000).toLocaleString('fr-FR')+' kg':v+' g','de '+lab];const e=Math.floor(v);return[(e||'')+(v%1?'½':''),lab]});
  $('#compte').innerHTML=li.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('');
  if(aff.length&&!calme)[...$('#compte').children].forEach((el,i)=>{if(aff[i]!==li[i][0])el.firstChild.animate([{transform:'translateY(9px)',opacity:.2},{transform:'none',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.8,.2,1)'})});aff=li.map(x=>x[0])}
$('#moins').onclick=()=>{n=Math.max(1,n-1);compte()};$('#plus').onclick=()=>{n=Math.min(20,n+1);compte()};document.querySelectorAll('[name=t]').forEach(r=>r.type==='radio'&&(r.onchange=compte));compte();
$('#cmd').onsubmit=e=>{e.preventDefault();$('#ok').textContent='Merci, votre plateau est noté. Sur le vrai site, la demande arriverait à la poissonnerie (ici, rien n\'est envoyé).'};

/* 4. Jour en cours, seulement pendant la semaine affichée */
const j=new Date().toLocaleDateString('fr-CA',{timeZone:'Europe/Paris'});if(j>='2026-12-28'&&j<='2027-01-03'){const k=Math.round((Date.parse(j)-Date.parse('2026-12-28'))/864e5);$('#h').children[k]?.classList.add('auj')}
})();
