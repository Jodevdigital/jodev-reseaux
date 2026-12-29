(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const top=$('#top');const dm=document.querySelector('.demo');const setDh=()=>document.documentElement.style.setProperty('--dh',dm.offsetHeight+'px');setDh();addEventListener('resize',setDh);
const film=$('#film'),frs=$$('.fr'),caps=$$('.cap'),fill=$('#railFill'),txt=$('#railTxt'),hint=$('#hint'),panel=$('#panel');
const N=frs.length;let cur=0,tgt=0;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function measure(){const r=film.getBoundingClientRect();const total=film.offsetHeight-innerHeight;const p=clamp(-r.top/total,0,1);tgt=p*(N-1+1.2)}
function render(){
  cur+=(tgt-cur)*0.12;if(Math.abs(tgt-cur)<.0005)cur=tgt;
  const p=Math.min(cur,N-1);
  frs.forEach((f,i)=>{
    const d=p-i;
    let o=i===0?1:ease(clamp((p-(i-1)-0.35)/0.65,0,1));
    const k=clamp((d+1)/2,0,1);
    f.style.opacity=o;f.style.transform=`scale(${1.14-0.14*k}) translateY(${(0.5-k)*3}%)`;
  });
  caps.forEach((c,i)=>{const d=Math.abs(p-i);const o=clamp(1-d*2.2,0,1);c.style.opacity=o;c.style.transform=`translateY(${(p-i)*-40}px)`});
  const step=Math.round(clamp(p,0,N-1));
  fill.style.width=(clamp(cur/(N-1),0,1)*100)+'%';
  txt.textContent=String(step+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');
  hint.style.opacity=cur>.15?0:.75;
  const q=clamp((cur-(N-1)-0.45)/0.75,0,1);panel.style.transform=`translateY(${(1-ease(q))*100}%)`;
  top.classList.toggle('solid',scrollY>film.offsetTop+film.offsetHeight-innerHeight*1.05||scrollY<0);
  requestAnimationFrame(render);
}
addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure);measure();cur=tgt;render();

/* bûches */
const imgs=$$('#fStage img'),dots=$('#fDots');let bi=0,timer;
imgs.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Photo '+(i+1));b.onclick=()=>{show(i);restart()};dots.appendChild(b)});
function show(i){imgs[bi].classList.remove('on');dots.children[bi].classList.remove('on');bi=i;imgs[bi].classList.add('on');dots.children[bi].classList.add('on')}
function restart(){clearInterval(timer);timer=setInterval(()=>show((bi+1)%imgs.length),3800)}
show(0);restart();

/* actualité des fêtes (selon la date) */
const now=new Date(),y=now.getFullYear(),m=now.getMonth(),d=now.getDate(),h=now.getHours()+now.getMinutes()/60;
const news=$('#news');
if(m===11&&(d<29||(d===29&&h<19))){news.innerHTML='<b>Saint-Sylvestre</b><span>Commandes de bûches et de pains surprises jusqu\'au 29 décembre à 19h. Le 31, la boutique ferme à 16h.</span>';news.hidden=false}
else if(m===11&&d<=31){news.innerHTML='<b>Fêtes</b><span>Le 31 décembre, fermeture à 16h. Fermé le 1er janvier. Belles fêtes de fin d\'année&nbsp;!</span>';news.hidden=false}

/* ouvert / fermé (Seclin) */
const st=$('#stSeclin');
function seclin(){
  const n=new Date(),wd=n.getDay(),t=n.getHours()+n.getMinutes()/60,mo=n.getMonth(),da=n.getDate();
  let o=6.25,c=19;
  if(wd===1)c=0;if(wd===0)c=12.5;
  if(mo===11&&da===31)c=16;if(mo===0&&da===1)c=0;if(mo===11&&da===25)c=0;
  const open=c>0&&t>=o&&t<c;
  st.classList.toggle('open',open);st.classList.toggle('closed',!open);
  const fmt=v=>{const hh=Math.floor(v),mm=Math.round((v-hh)*60);return hh+'h'+(mm?String(mm).padStart(2,'0'):'')};
  st.querySelector('span').textContent=open?'Ouvert jusqu\'à '+fmt(c):(c>0&&t<o?'Ouvre à 6h15':'Fermé pour le moment');
  const rows=$$('.hrs tr');rows.forEach(r=>r.classList.remove('today'));
  (wd===1?rows[2]:wd===0?rows[1]:rows[0]).classList.add('today');
}
seclin();setInterval(seclin,60000);

/* bon de commande (démonstration) */
const f=$('#bon'),ok=$('#ok');
const dd=f.querySelector('[name=d]');const tm=new Date(Date.now()+864e5);dd.min=tm.toISOString().slice(0,10);
f.addEventListener('submit',e=>{e.preventDefault();if(f.site.value)return;
  if(!f.checkValidity()){ok.textContent='Merci de remplir tous les champs.';return}
  ok.textContent='Démonstration : sur le vrai site, votre demande ('+f.p.value+', '+f.n.value+' parts, boutique de '+f.b.value+') serait envoyée à la boulangerie.';});
})();
