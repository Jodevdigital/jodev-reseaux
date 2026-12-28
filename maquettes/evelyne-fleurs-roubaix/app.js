(()=>{
const C=[
 {k:'rouge',n:'Rouge passion',t:'Des roses rouges serrées, emballées kraft. Le classique qui ne rate jamais.',f:'Amour, Saint-Valentin, une demande',bg:'#2a0710',ac:'#ff4a63'},
 {k:'rose',n:'Rose bonbon',t:'Gerberas, chrysanthème blanc, petites marguerites roses. Gai et généreux.',f:'Anniversaire, fête des mères',bg:'#2b0b1c',ac:'#ff86b6'},
 {k:'soleil',n:'Plein soleil',t:'Roses jaunes, tournesols, giroflées mauves. Un bouquet qui fait sourire.',f:'Merci, bonne fête, guérison',bg:'#271c05',ac:'#ffc93d'},
 {k:'blanc',n:'Blanc pur',t:'Callas et fleurs blanches. Sobre, élégant, lumineux.',f:'Naissance, mariage, hommage',bg:'#1c1e19',ac:'#f1ecdc'},
 {k:'orchidee',n:'Orchidée',t:'Orchidées cymbidium roses, callas et anthuriums blancs.',f:'Une occasion chic, une crémaillère',bg:'#24101f',ac:'#e59ccb'},
 {k:'seche',n:'Champêtre séché',t:'Pampa, blé, gypsophile et fleurs séchées. Il dure des mois.',f:'Déco de la maison, cadeau qui dure',bg:'#221a10',ac:'#e3c595'},
 {k:'givre',n:'Bleu givré',t:'Fleurs séchées teintées bleu glacier, chardons et rose bleue.',f:'Mariage d\'hiver, déco',bg:'#0e1c23',ac:'#a5d4e6'}
];
const $=s=>document.querySelector(s);
const list=$('#list'),pa=$('#pa'),pb=$('#pb'),sec=$('#couleurs'),fcol=$('#fcol');
$('#ptot').textContent=String(C.length).padStart(2,'0');
C.forEach((c,i)=>{
 const li=document.createElement('li');
 li.innerHTML=`<button role="tab" style="--sw:${c.ac}"><i></i><span>${c.n}</span></button>`;
 li.firstChild.onclick=()=>show(i);li.firstChild.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)show(i)};
 list.appendChild(li);
 const o=document.createElement('option');o.textContent=c.n;fcol.appendChild(o);
 const im=new Image();im.src=`img/c-${c.k}.webp`;
});
let cur=-1,front=pa,back=pb;
function show(i){
 if(i===cur)return;cur=i;const c=C[i];
 back.src=`img/c-${c.k}.webp`;back.alt='Bouquet '+c.n.toLowerCase()+' composé par Evelyne Fleurs';
 const go=()=>{back.classList.remove('off');front.classList.add('off');[front,back]=[back,front]};
 back.decode?back.decode().then(go,go):go();
 sec.style.setProperty('--bg',c.bg);sec.style.setProperty('--ac',c.ac);
 $('#cname').textContent=c.n;$('#ctxt').textContent=c.t;$('#cfor').textContent=c.f;
 $('#pnum').textContent=String(i+1).padStart(2,'0');
 [...list.querySelectorAll('button')].forEach((b,j)=>{b.setAttribute('aria-selected',j===i);if(j===i&&!matchMedia('(hover:hover)').matches)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});
 fcol.selectedIndex=i;
}
show(0);
list.addEventListener('keydown',e=>{if(/Arrow(Down|Right)/.test(e.key)){e.preventDefault();show((cur+1)%C.length);list.querySelectorAll('button')[cur].focus()}if(/Arrow(Up|Left)/.test(e.key)){e.preventDefault();show((cur-1+C.length)%C.length);list.querySelectorAll('button')[cur].focus()}});
document.querySelectorAll('[data-occ]').forEach(a=>a.addEventListener('click',()=>{const s=$('#focc');[...s.options].forEach((o,j)=>{if(o.text===a.dataset.occ)s.selectedIndex=j})}));
$('#cbtn').addEventListener('click',()=>{fcol.selectedIndex=cur});

/* leurs mots */
const Q=['«\u00a0Cher Père Noël, cette année je veux des fleurs sans avoir à les demander.\u00a0»','«\u00a0Cher Père Noël, j\'ai mis des fleurs sur ma liste. En haut de la liste.\u00a0»','«\u00a0Cher Père Noël, je préfère les bouquets aux bonnes résolutions.\u00a0»'];
let qi=0;const q=$('#quote');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{q.classList.add('fade');setTimeout(()=>{qi=(qi+1)%Q.length;q.textContent=Q[qi];q.classList.remove('fade')},450)},5200);

/* horaires (affiche de la boutique) */
const H={1:[9,18],2:[9,18],3:[9,18],4:[9,19],5:[9,19],6:[9,19],0:[9,17]};
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const now=new Date(),d=now.getDay(),h=now.getHours()+now.getMinutes()/60,[o,c]=H[d];
const open=h>=o&&h<c;
const st=$('#status');st.classList.toggle('on',open);
st.querySelector('span').textContent=open?`Ouvert, jusqu'à ${c}h`:(h<o?`Ouvre aujourd'hui à ${o}h`:`Fermé, ouvre demain à ${H[(d+1)%7][0]}h`);
$('#openline').textContent=open?`Ouvert en ce moment, jusqu'à ${c}h.`:`Fermé en ce moment.`;
$('#hours').innerHTML=[1,2,3,4,5,6,0].map(k=>`<tr${k===d?' class="today"':''}><th>${J[k]}</th><td>${H[k][0]}h – ${H[k][1]}h</td></tr>`).join('');

$('#form').addEventListener('submit',e=>{e.preventDefault();$('#ok').hidden=false});
})();
