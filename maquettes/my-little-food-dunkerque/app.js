(()=>{const $=(s,r=document)=>r.querySelector(s),IW=3072,IH=4096;
/* arrêts de la caméra : point visé dans la photo, largeur utile, côté de la pastille */
const V={fest:[[620,1640,1050,1,'Verrines','Concombre et crème ciboulette. Avocat, crabe, écrevisse.'],[1560,1720,1000,0,'Toasts','Fromage et confit de framboise.'],[1080,2420,1000,1,'Wraps','Jambon cheddar, saumon ou poulet curry.'],[1800,3020,1150,0,'Macarons salés','Chèvre framboise, roquefort poire, saumon ou foie gras figues.'],[2050,2160,1250,0,'Navettes','Jambon, fromage et salami. Thon. Crabe saumon. Foie gras figues.']],
brunch:[[2150,1650,1450,0,'Les bagels','Garnis, coupés, prêts à prendre en main.'],[640,2260,1350,1,'Le sucré','Viennoiseries, macarons, salade de fruits.'],[960,2900,1350,1,'Et à boire','Le jus d\'orange, à côté du fromage blanc aux fraises.']]};
const mb=()=>innerWidth<900,E=t=>t<0?0:t>1?1:t*t*t*(t*(6*t-15)+10);
document.querySelectorAll('.film').forEach(f=>{const im=$('.monde',f),pa=$('.past',f),it=$('.intro',f),S=V[f.dataset.im],n=S.length;let s=0,der=-1,cur=-1,W=0,H=0;
const vue=i=>{const m=mb();if(i<0||i>=n){/* la boîte entière */if(i<0){const k=m?Math.max(W/IW*1.0,H*.62/IH):H*1.06/IH;return m?[W/2-IW*k/2,-H*.02,k]:[W-IW*k,-H*.03,k]}const k=Math.max(W/IW,H/IH);return[(W-IW*k)/2,(H-IH*k)*.55,k]}
 const[x,y,r,c]=S[i],k=(m?W*1.02:H*1.02)/r,fx=m?W/2:c?W*.36:W*.66,fy=m?H*.36:H/2;let X=fx-x*k,Y=fy-y*k;const kk=Math.max(k,W/IW,H/IH);if(kk!==k){X=fx-x*kk;Y=fy-y*kk}return[Math.min(0,Math.max(W-IW*kk,X)),Math.min(0,Math.max(H-IH*kk,Y)),kk]};
const pose=()=>{const t=s*(n+1)-1+0,i=Math.floor(t),u=t-i;/* pause sur chaque arrêt puis glisse */const g=E((u-.42)/.58),a=vue(i),b=vue(Math.min(i+1,n));
 /* zoom interpolé en logarithme autour du point fixe des deux vues */
 const k=a[2]*Math.pow(b[2]/a[2],g);let X,Y;if(Math.abs(a[2]-b[2])<1e-5*a[2]){X=a[0]+(b[0]-a[0])*g;Y=a[1]+(b[1]-a[1])*g}else{const q=(1/a[2]-1/k)/(1/a[2]-1/b[2]);const cx=(W/2-a[0])/a[2]+((W/2-b[0])/b[2]-(W/2-a[0])/a[2])*q,cy=(H/2-a[1])/a[2]+((H/2-b[1])/b[2]-(H/2-a[1])/a[2])*q;X=W/2-cx*k;Y=H/2-cy*k}
 im.style.transform=`translate3d(${X}px,${Y}px,0) scale(${k})`;
 const o=Math.max(0,1-Math.max(0,t+1-.18)/.22);it.style.opacity=o;it.style.visibility=o>0?'visible':'hidden';
 const j=Math.round(t+.08-.0),d=t-j,vis=j>=0&&j<n?Math.max(0,Math.min(1,Math.min((d+.24)/.16,(.5-d)/.12))):0;
 if(vis>0&&j!==cur){cur=j;pa.innerHTML=`<b>${S[j][4]}</b><span>${S[j][5]}</span>`;if(mb()){pa.style.left='50%';pa.style.right='auto'}else{pa.style.left=S[j][3]?'auto':'4vw';pa.style.right=S[j][3]?'4vw':'auto'}}
 pa.style.transform=(mb()?'translateX(-50%) ':'')+`scale(${E(vis)})`};
const mes=()=>{W=document.documentElement.clientWidth;H=$('.plan',f).clientHeight;cur=-1;der=-1};mes();addEventListener('resize',mes);
const b=()=>{const r=f.getBoundingClientRect(),m=f.offsetHeight-H,c=Math.max(0,Math.min(1,-r.top/m));s+=(c-s)*.16;if(Math.abs(c-s)<.0002)s=c;if(r.bottom>-50&&r.top<innerHeight+50&&s!==der){der=s;pose()}requestAnimationFrame(b)};b()});
/* leur carte */
const C={'À déguster froid':['Tomates caramélisées et sésame','Toast fromage et confit framboise','Toast saumon','Toast foie gras et figues','Mini-club jambon cheddar','Brochette mozzarella et charcuterie','Blini foie gras, figues et framboises'],'Wraps':['Jambon cheddar','Saumon','Poulet curry'],'Navettes':['Jambon, fromage, salami','Thon','Crabe, saumon','Foie gras, figues'],'Macarons':['Chèvre framboise','Roquefort poire','Saumon fromage frais','Foie gras figues'],'Verrines':['Concombre, crème ciboulette','Thon, pêche','Kiwi, saumon','Avocat, crabe, écrevisse','Pain d\'épices, oignons, chantilly foie gras','Duo de crevettes, ananas'],'À déguster chaud':['Tartelette tomate, mozza et pesto','Mini croque-monsieur','Mini croque saumon','Mini cheeseburger']};
$('#liste').innerHTML=Object.entries(C).map(([k,v])=>`<section><h3>${k}</h3>${v.map(x=>`<label><input type="checkbox" value="${x}"><span>${x}</span></label>`).join('')}</section>`).join('');
$('#n').oninput=e=>{$('#on').value=e.target.value};
$('#f').onsubmit=e=>{e.preventDefault();const r=$('#ret'),c=document.querySelectorAll('#liste input:checked').length,n=$('#nom').value.trim();if(!n||!/^\S+@\S+\.\S+$/.test($('#mail').value.trim())||!$('#jour').value)return r.textContent='Il manque votre nom, un email valide ou la date.';r.textContent=`Démonstration : ${n}, ${document.querySelector('input[name=q]:checked').value} pour ${$('#n').value} personnes, ${c} envie${c>1?'s':''} cochée${c>1?'s':''}. Rien n'est envoyé.`};
})();
