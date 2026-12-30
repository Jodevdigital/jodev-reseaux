(()=>{const $=s=>document.querySelector(s),cv=$('#c'),x=cv.getContext('2d'),ta=$('#t'),sec=$('#msg'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* la plaque en pâte d'amande, vue en perspective sur la photo de 1800 x 1350 */
const Q=[[497,352],[1322,322],[1432,792],[492,858]],LW=1000,LH=600;
const H=(()=>{const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=Q,a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3,D=a*e-b*d,g=(c*e-b*f)/D,h=(a*f-c*d)/D;return(u,v)=>{const w=g*u+h*v+1;return[((x1-x0+g*x1)*u+(x3-x0+h*x3)*v+x0)/w,((y1-y0+g*y1)*u+(y3-y0+h*y3)*v+y0)/w]}})();
const N=(()=>{const t=[];let s=41;for(let i=0;i<512;i++){s=(s*16807)%2147483647;t.push(s/2147483647*2-1)}return v=>{const i=Math.floor(v),f=v-i,u=f*f*(3-2*f);return t[i&511]*(1-u)+t[(i+1)&511]*u}})();
const larg=m=>[...m].reduce((a,c)=>a+(TR[c]?TR[c][0]:330),0);
/* cherche le découpage en lignes qui permet d'écrire le plus gros possible */
const pose=t=>{const w=t.split(/\s+/).filter(Boolean);if(!w.length)return[];let best=null;const n=w.length;
for(let m=0;m<1<<Math.min(n-1,8);m++){const L=[[w[0]]];for(let i=1;i<n;i++)m>>(i-1)&1?L.push([w[i]]):L[L.length-1].push(w[i]);if(L.length>4)continue;const l=L.map(a=>a.join(' ')),W=Math.max(...l.map(larg)),k=Math.min(LW*.94/W,LH*.98/(l.length*880),.36),eq=l.reduce((a,b)=>a+Math.abs(W-larg(b)),0)/W/l.length,s=k*(1-eq*.12);if(!best||s>best.s)best={s,k,l}}
const{k,l}=best,ht=l.length*880*k,o=[];l.forEach((m,i)=>{const w=larg(m)*k,mx=l.length>2?(i%2?.62:.36):.5;let X=(LW-w)*mx,Y=(LH-ht)/2+(i+.78)*880*k,j=0;
for(const c of m){const g=TR[c];if(g)for(const s of g[1]){const p=[],sc=k*(1+N(j*7.3+i*31)*.05),dy=N(j*3.1+i*17)*16*k*2,an=N(j*5.7+i*11)*.05;for(let q=0;q<s.length;q+=2){const a=s[q],b=s[q+1];p.push([X+(a+b*an)*sc,Y-(b*sc)+dy])}o.push(trait(p,k))}X+=(g?g[0]:330)*k;j++}});return o};
/* polyligne -> cordon de chocolat : points réguliers, tremblé de la main, épaisseur qui varie */
const trait=(p,k)=>{const d=[];for(let i=0;i<p.length-1;i++){const p0=p[i-1]||p[i],a=p[i],b=p[i+1],p3=p[i+2]||b,L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/4)),tu=(u,v,w)=>{const c=((v[0]-u[0])*(w[0]-v[0])+(v[1]-u[1])*(w[1]-v[1]))/((Math.hypot(v[0]-u[0],v[1]-u[1])||1)*(Math.hypot(w[0]-v[0],w[1]-v[1])||1));return c>.35?.5:0};
const ta=tu(p0,a,b),tb=tu(a,b,p3);for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t,q=[];for(const z of[0,1]){const m0=(b[z]-p0[z])*ta,m1=(p3[z]-a[z])*tb;q.push((2*t3-3*t2+1)*a[z]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[z]+(t3-t2)*m1)}d.push(q)}}d.push(p[p.length-1]);
const e=d[0][0]*.37+d[0][1]*.21,ep=Math.min(14,5.5+k*38);return d.map((q,i)=>{const r=Math.min(i,d.length-1-i),v=ep*(1+N(e+i*.19)*.17+(r<4?.2*(1-r/4):0)),h=H((q[0]+N(e+i*.11)*1.6)/LW,(q[1]+N(e+90+i*.13)*1.6)/LH);return[h[0],h[1],v*(.86+h[1]/3400),N(e+i*.09+40)]})};
let main=false,K=1,S=[],old=[],t0=0,tot=0,shown='',run=false;
const size=()=>{const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth;cv.width=w*d;cv.height=w*.75*d;K=cv.width/1800;draw()};
const ligne=(s,n,w,c,dx,dy,f)=>{x.strokeStyle=c;if(s.length===1||n<2){x.fillStyle=c;x.beginPath();x.arc(s[0][0]+dx,s[0][1]+dy,s[0][2]*w/2*1.1,0,7);x.fill();return}for(let i=0;i<n-1;i++){if(f&&!f(s[i]))continue;x.lineWidth=s[i][2]*w;x.beginPath();x.moveTo(s[i][0]+dx,s[i][1]+dy);x.lineTo(s[i+1][0]+dx,s[i+1][1]+dy);x.stroke()}};
const encre=(L,n,al)=>{x.globalAlpha=al;x.lineCap=x.lineJoin='round';const R=[];for(const s of L){if(n<=0)break;R.push([s,Math.min(n,s.length)]);n-=s.length}
R.forEach(([s,m])=>ligne(s,m,1.5,'rgba(74,32,8,.10)',3,5));R.forEach(([s,m])=>ligne(s,m,1.22,'rgba(58,22,6,.22)',2,3.5));R.forEach(([s,m])=>ligne(s,m,1,'#3b1a0d',0,0));R.forEach(([s,m])=>ligne(s,m,.8,'#170805',.8,1.1));R.forEach(([s,m])=>ligne(s,m,.17,'rgba(236,196,160,.62)',-2.6,-3.2,p=>p[3]>.12));x.globalAlpha=1};
const draw=()=>{x.setTransform(K,0,0,K,0,0);x.clearRect(0,0,1800,1350);const t=performance.now()-t0,D=calm?1:Math.min(2300,500+tot*1.5),a=old.length?Math.max(0,1-t/260):0,u=Math.max(0,Math.min(1,(t-(old.length?200:0))/D));if(a>0)encre(old,1e9,a);if(u>0)encre(S,Math.ceil(u*tot),1);return u<1};
const boucle=()=>{if(draw())requestAnimationFrame(boucle);else run=false};
const ecrire=(m,net)=>{m=m.replace(/’/g,"'").replace(/œ/g,'oe').replace(/Œ/g,'Oe').replace(/æ/g,'ae').trim();if(m===shown)return;const suite=m.startsWith(shown);shown=m;old=net||suite?[]:S;S=pose(m);tot=S.reduce((a,s)=>a+s.length,0);t0=performance.now()-(net||suite?1e6:0);if(main||!m)$('#fm').textContent=m||'rien';if(!run){run=true;requestAnimationFrame(boucle)}};
/* au défilement, la pâtissière change de message ; dès qu'on écrit, c'est le visiteur qui décide */
const M=[ta.defaultValue,'Bonne fête Mamie','Félicitations Inès et Tom','Merci maîtresse !'];ta.value=M[0];
const pas=()=>{if(main)return;const p=-sec.getBoundingClientRect().top/(sec.offsetHeight-innerHeight),i=Math.max(0,Math.min(3,Math.floor(p*4.1)));if(ta.value!==M[i]){ta.value=M[i];ecrire(M[i])}};
ta.addEventListener('focus',()=>{main=true});ta.addEventListener('input',()=>{if(/\n/.test(ta.value))ta.value=ta.value.replace(/\n/g,' ');ecrire(ta.value,true)});ta.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ta.blur()}});
ecrire(M[0],true);size();addEventListener('scroll',pas,{passive:true});pas();let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||cv.width!==Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2))){lw=innerWidth;size()}});
$('#f').addEventListener('submit',e=>{e.preventDefault();const r=$('#ret'),m=$('#mail'),j=$('#jour');if(!j.value){r.textContent='Choisissez le jour de la fête.';j.focus();return}if(!/^\S+@\S+\.\S+$/.test(m.value)){r.textContent='Il manque une adresse email valable pour vous répondre.';m.focus();return}
r.textContent=`Gâteau « ${$('#fm').textContent} » pour le ${new Date(j.value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})} : la demande est prête. Ceci est une maquette, rien n’a été envoyé.`})})();
