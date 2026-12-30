(()=>{const $=s=>document.querySelector(s),cv=$('#c'),x=cv.getContext('2d'),tb=$('#table'),age=$('#age'),pre=$('#pre');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* squelette de chaque chiffre dans une boîte 640 x 1000, comme les biscuits découpés */
const G={0:['M320 95C130 95 95 330 95 500S130 905 320 905 545 670 545 500 510 95 320 95Z',640],1:['M110 285L300 105V905',400],2:['M95 330C95 60 545 40 545 330C545 540 105 740 105 895H560',650],3:['M110 235C180 40 530 60 530 290C530 430 420 480 310 480C430 480 560 560 560 700C560 960 170 970 85 755',650],4:['M430 905V105L85 665H590',660],5:['M520 105H165L130 460C330 350 560 450 560 660C560 940 200 970 85 790',650],6:['M480 130C250 170 95 420 95 650C95 990 555 990 555 660C555 380 190 380 120 560',650],7:['M80 110H550C400 330 285 600 250 905',630],8:['M320 480C60 440 80 95 320 95S580 440 320 480C20 530 40 905 320 905S620 530 320 480Z',650],9:['M530 440C460 620 95 620 95 350C95 10 555 10 555 350C555 600 400 850 170 890',650]};
const NS='http://www.w3.org/2000/svg',P={};
for(const k in G){const e=document.createElementNS(NS,'path');e.setAttribute('d',G[k][0]);const L=e.getTotalLength(),n=Math.round(L/93),z=/Z$/.test(G[k][0]),r=[],m=z?n:n+1;
for(let i=0;i<m;i++){const s=z?i/n*L:44+(L-88)*i/n,a=e.getPointAtLength(Math.max(0,s-2)),b=e.getPointAtLength(Math.min(L,s+2)),c=e.getPointAtLength(s),l=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/l,ny=(b.x-a.x)/l;
for(const q of[-1,1])r.push([c.x+nx*(q*62+6)*1,c.y+ny*(q*62+6)*1,(i+(q>0?1:0))%2])}
/* jamais deux pièces l'une sur l'autre dans les virages */
const o=[];r.forEach(p=>{if(!o.some(u=>Math.hypot(u[0]-p[0],u[1]-p[1])<74))o.push(p)});if(k==='1')o.push([345,120,0]);P[k]={d:new Path2D(G[k][0]),w:G[k][1],o}}
const hz=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const plan=t=>{const D=[...t];let X=0;const g=D.map(d=>{const r={d,x:X};X+=P[d].w+92;return r}),W=X-92,o=[];
/* choux d'abord, rosaces ensuite, dans l'ordre de lecture */
g.forEach(u=>P[u.d].o.forEach(p=>o.push({x:u.x+p[0],y:p[1],c:p[2]})));const ro=o.filter(p=>!p.c),ch=o.filter(p=>p.c);return{g,W,ro,ch}};
let im={},S=[],cur=null,old=null,tc=0,V=[0,0],box,dpr=1,lock=false,shown='',need=true;
const load=(k,u)=>new Promise(r=>{const i=new Image;i.onload=()=>{im[k]=i;r()};i.src='img/'+u});
const N=240;let om=[];
const size=()=>{dpr=Math.min(devicePixelRatio||1,2);V=[cv.clientWidth,cv.clientHeight];cv.width=V[0]*dpr;cv.height=V[1]*dpr;const h=$('h1').getBoundingClientRect(),c=cv.getBoundingClientRect(),t=h.bottom-c.top,m=V[0]<=800;box=m?[12,t+18,V[0]-24,V[1]-t-90]:[V[0]*.06,t+V[1]*.045,V[0]*.88,V[1]-t-V[1]*.07];need=true};
const fit=p=>{const k=Math.min(box[2]/(p.W+70),box[3]/1050);return[k,box[0]+(box[2]-p.W*k)/2,box[1]+(box[3]-1000*k)/2]};
const now=()=>performance.now();
const set=t=>{t=t.replace(/\D/g,'').slice(0,3);if(!t||t===shown)return;shown=t;const p=plan(t),a=fit(p);old=cur;cur=p;tc=now();
const mk=(L,c)=>{const have=S.filter(s=>s.c===c&&!s.out);L.forEach((q,i)=>{const X=a[1]+q.x*a[0],Y=a[2]+q.y*a[0];let s=have[i];if(!s){s={c,i,x:X,y:Y,k:0,id:c?16+i%8:(i*7)%16,r:(hz(i+c*50)-.5)*(c?1.2:.7),z:.95+hz(i+9)*.16};S.push(s);s.nw=true}else s.nw=false;s.fx=s.x;s.fy=s.y;s.fk=s.k;s.tx=X;s.ty=Y;s.tk=a[0];s.t=tc+(s.nw?260+i*(calm?0:16):hz(i)*180);s.d=s.nw?300:620});have.slice(L.length).forEach((s,i)=>{s.out=true;s.fx=s.x;s.fy=s.y;s.fk=s.k;s.tx=s.x;s.ty=s.y;s.tk=0;s.t=tc+hz(i)*160;s.d=240})};mk(p.ch,1);mk(p.ro,0);
$('#fa').textContent=t;age.style.width=t.length>2?'1.95em':'1.36em';need=true};
const eo=t=>1-Math.pow(1-t,3),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const board=(p,al)=>{if(al<=0||!p)return;const[k,ox,oy]=p.f||(p.f=fit(p));x.save();x.globalAlpha=al;x.translate(ox,oy);x.scale(k,k);x.lineCap='butt';x.lineJoin='round';
const st=(w,c,dx=0,dy=0)=>{x.strokeStyle=c;x.lineWidth=w;p.g.forEach(g=>{x.save();x.translate(g.x+dx,dy);x.stroke(P[g.d].d);x.restore()})};
x.save();x.shadowColor='rgba(12,10,12,.62)';x.shadowBlur=30*k*dpr;x.shadowOffsetX=9*k*dpr;x.shadowOffsetY=20*k*dpr;st(222,'#a77a2a');x.restore();st(222,x.or);st(202,'rgba(70,35,8,.38)',4,6);st(192,'#8a4c1f');st(176,'#a9662e',-2,-3);x.restore()};
const draw=t=>{const[w,h]=V;x.setTransform(dpr,0,0,dpr,0,0);const r=Math.max(w/1800,h/1350);x.drawImage(im.t,(w-1800*r)/2,(h-1350*r)/2,1800*r,1350*r);
const u=cl((t-tc)/420);if(old&&u<1)board(old,1-u);board(cur,old?u:1);
let mv=u<1;S=S.filter(s=>{const q=cl((t-s.t)/s.d);if(q<1)mv=true;const e=s.nw?eo(q):io(q);s.x=s.fx+(s.tx-s.fx)*e;s.y=s.fy+(s.ty-s.fy)*e;s.k=s.fk+(s.tk-s.fk)*e;s.h=s.nw||s.out?0:Math.sin(q*Math.PI)*cl(Math.hypot(s.tx-s.fx,s.ty-s.fy)/160);s.a=s.nw?-.9*(1-e):0;return!(s.out&&q>=1)});
for(const c of[1,0])for(const s of S){if(s.c!==c||s.k<.004)continue;const k=s.k*s.z*(1+s.h*.16)*(c?1.42:1.27),D=N*k;
x.save();x.translate(s.x+(5+s.h*24)*s.k,s.y+(11+s.h*46)*s.k);x.rotate(s.r+s.a);x.globalAlpha=.62-s.h*.3;x.drawImage(om[s.id],-D*.6,-D*.6,D*1.2,D*1.2);x.restore();
x.save();x.translate(s.x,s.y-s.h*20*s.k);x.rotate(s.r+s.a);x.drawImage(im.p,(s.id%8)*N,(s.id>>3)*N,N,N,-D/2,-D/2,D,D);x.restore()}return mv};
const cl=v=>Math.max(0,Math.min(1,v));
const E=['20','7','35','100'];
const step=()=>{if(lock)return;const L=tb.offsetHeight-innerHeight,p=cl(-tb.getBoundingClientRect().top/L),i=Math.min(3,Math.floor(p*4.2));if(E[i]!==shown){age.value=E[i];set(E[i]);$('.aide').classList.toggle('off',i>0)}};
const frame=t=>{requestAnimationFrame(frame);if(tb.getBoundingClientRect().bottom<0)return;if(need||frame.m){need=false;frame.m=draw(t)}};
Promise.all([load('t','table.webp'),load('p','pieces.webp'),load('o','or.webp'),document.fonts.ready]).then(()=>{x.or=x.createPattern(im.o,'repeat');
for(let i=0;i<24;i++){const c=document.createElement('canvas');c.width=c.height=144;const g=c.getContext('2d');g.filter='blur(5px)';g.drawImage(im.p,(i%8)*N,(i>>3)*N,N,N,12,12,120,120);g.filter='none';g.globalCompositeOperation='source-in';g.fillStyle='#1c0d06';g.fillRect(0,0,144,144);om[i]=c}
size();const k=tb.getBoundingClientRect().top;set('20');S.forEach(s=>{s.k=s.fk=s.tk;s.t=-1e4;s.nw=false});step();requestAnimationFrame(frame);addEventListener('scroll',step,{passive:true});let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(innerHeight-lh)<140)return;lw=innerWidth;lh=innerHeight;size();cur.f=null;const v=shown;shown='';old=null;S=[];set(v);S.forEach(s=>{s.k=s.tk;s.fk=s.tk;s.t=-1e4})})});
age.addEventListener('input',()=>{age.value=age.value.replace(/\D/g,'');lock=true;set(age.value)});age.addEventListener('focus',()=>age.select());age.addEventListener('blur',()=>{if(!age.value)age.value=shown});
pre.addEventListener('input',()=>{$('#fp').textContent=pre.value.trim()||'Camille'});[age,pre].forEach(i=>i.addEventListener('keydown',e=>e.key==='Enter'&&i.blur()));
$('#f').addEventListener('submit',e=>{e.preventDefault();const r=$('#ret'),m=$('#mail'),j=$('#jour');if(!j.value){r.textContent='Choisissez le jour de la fête.';j.focus();return}if(!/^\S+@\S+\.\S+$/.test(m.value)){r.textContent='Il manque une adresse email valable pour vous répondre.';m.focus();return}
r.textContent=`Gâteau « ${shown} » de ${$('#fp').textContent} pour le ${new Date(j.value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})} : la demande est prête. Ceci est une maquette, rien n’a été envoyé.`})})();
