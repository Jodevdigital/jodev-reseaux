// Chiens publiés par le salon sur sa page Facebook (prénoms et photos du salon)
const DOGS = [
  {n:"Guizmo",img:"guizmo"},{n:"Jules",img:"jules"},
  {n:"Lana et Lewis",img:"lana-et-lewis"},{n:"Loumi",img:"loumi"},
  {n:"Manolo",img:"manolo"},{n:"Milo",img:"milo"},{n:"Milou",img:"milou"},
  {n:"Nina",img:"nina"},{n:"Ozzy",img:"ozzy",soin:"Bain"},{n:"Pumba",img:"pumba"},
  {n:"Texas",img:"texas",soin:"Toilettage comportemental"},
  {n:"Urso",img:"urso",q:"« Merci à Tatie de s'être occupée d'Urso, c'est une dame qui adore son métier et ça se voit. »"}
];
const SLATES = [
  ["Patte de canard","0,45 €","la pièce · 3,5 € les 10"],["Donuts de morue","1 €","la pièce"],
  ["Patte de lapin poilue","1 €","la pièce"],["Sabot de veau","1 €","la pièce"],
  ["Queue d'agneau sans poil","1 €","la pièce · 1,5 € les 2"],["Sabot de bœuf","1,5 €","la pièce"],
  ["Rouleau de porc 12 cm","1,5 €","la pièce"],["Oreille de sanglier","2,5 €","avec ou sans poil"],
  ["Oreille de chevreuil","2,5 €","avec ou sans poil"],["Omoplate de porc","3 €","la pièce"],
  ["Peau de bœuf poilue","3,5 €","la pièce"],["Pied de sanglier","3,5 €","sans poil"]
];
const HOURS = {1:"9 h – 12 h 30 · 13 h 30 – 18 h",2:"9 h – 12 h 30 · 13 h 30 – 18 h",3:"9 h – 12 h 30 · 13 h 30 – 18 h",4:"9 h – 12 h 30 · 13 h 30 – 18 h",5:"9 h – 12 h 30 · 13 h 30 – 18 h",6:null,0:null};
const SLOTS = [[9,12.5],[13.5,18]];
const JOURS = ["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
const $ = s=>document.querySelector(s);
const norm = s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
let newDog = null, cur = "M";

function letterOf(n){ const c=norm(n.trim())[0]; return /[A-Z]/.test(c)?c:"#"; }
function all(){ return newDog ? [...DOGS,newDog] : DOGS; }

function tabs(){
  const has = new Set(all().map(d=>letterOf(d.n)));
  $("#tabs").innerHTML = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l=>`<button class="${has.has(l)?"has":""} ${l===cur?"on":""}" data-l="${l}" ${has.has(l)?"":"disabled"} aria-label="Lettre ${l}">${l}</button>`).join("");
  $("#tabs").querySelectorAll("button.has").forEach(b=>b.onclick=()=>show(b.dataset.l));
}
function fiche(d,i){
  const r = ((i*37)%5-2)*0.35;
  if(d.isNew) return `<article class="fiche new" style="--r:0deg"><div class="ph">Sa photo sera ajoutée après son passage au salon</div><dl><dt>Nom</dt><dd class="n">${esc(d.n)}</dd><dt>Race</dt><dd>${esc(d.race||"à préciser")}</dd><dt>Humeur</dt><dd>${esc(d.h)}</dd><dt>Statut</dt><dd>Rendez-vous à fixer</dd></dl></article>`;
  return `<article class="fiche" style="--r:${r}deg;--d:${i*0.06}s"><div class="ph"><img src="img/carnet/${d.img}.webp" alt="${d.n} sur la table du salon" decoding="async"></div><dl><dt>Nom</dt><dd class="n">${d.n}</dd><dt>Soin</dt><dd>${d.soin||"Toilettage"}</dd><dt>Salon</dt><dd>A tous Poils</dd></dl>${d.q?`<q>${d.q}</q>`:""}</article>`;
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function show(l,scroll=true){
  cur = l; tabs();
  const groups = {};
  all().forEach(d=>{(groups[letterOf(d.n)] ||= []).push(d)});
  let i=0;
  $("#fiches").innerHTML = Object.keys(groups).sort().map(L=>`<section class="grp ${L===l?"cur":""}" id="g-${L}"><h4>${L}</h4><div class="grp-cards">${groups[L].sort((a,b)=>a.n.localeCompare(b.n)).map(d=>fiche(d,i++)).join("")}</div></section>`).join("");
  $("#letter").textContent = l;
  const g=document.getElementById("g-"+l), page=$("#page");
  if(g&&scroll) page.scrollTo({top:g.offsetTop-16,behavior:"smooth"});
}
let lastL="";
$("#page").addEventListener("scroll",()=>{
  const page=$("#page"); let best=null;
  page.querySelectorAll(".grp").forEach(g=>{ if(g.offsetTop-page.scrollTop<120) best=g; });
  if(best){ const L=best.id.slice(2); if(L!==cur){ cur=L; $("#letter").textContent=L; document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.l===L)); page.querySelectorAll(".grp").forEach(g=>g.classList.toggle("cur",g===best)); } }
},{passive:true});

// fiche vivante depuis le formulaire
const form = $("#rdv");
function syncNew(){
  const n = $("#petname").value.trim();
  const h = form.querySelector('input[name="humeur"]:checked').value;
  if(!n){ newDog=null; tabs(); show(cur); return; }
  newDog = {n, isNew:true, race:form.race.value.trim(), h};
  show(letterOf(n));
}
let t; $("#petname").addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>{syncNew(); if(innerWidth<900) {} },250)});
form.race.addEventListener("input",()=>{ if(newDog) syncNew(); });
const NOTES = {"Serein":"","Un peu inquiet":"Noté : on prendra le temps qu'il faut pour qu'il se sente en confiance.","Très stressé":"Noté : c'est justement le rôle du toilettage comportemental. Tatie Stéf vous appellera pour en parler avant.","Première fois":"Noté : pour une première fois, on découvre le salon en douceur."};
form.querySelectorAll('input[name="humeur"]').forEach(r=>r.onchange=()=>{ $("#hnote").textContent=NOTES[r.value]; if(newDog) syncNew(); });

// jours ouvrés à venir
(function(){
  const sel=$("#jour"); const d=new Date(); let added=0;
  for(let i=1;added<10&&i<30;i++){ const x=new Date(d); x.setDate(d.getDate()+i); if(!HOURS[x.getDay()]) continue;
    const o=document.createElement("option"); o.textContent=x.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}); sel.appendChild(o); added++; }
})();

form.addEventListener("submit",e=>{
  e.preventDefault();
  if(!$("#petname").value.trim()){ $("#petname").focus(); return; }
  if(!form.email.checkValidity()){ form.email.focus(); return; }
  const ok=$("#ok"); ok.hidden=false;
  ok.textContent=`La fiche de ${$("#petname").value.trim()} est rangée à la lettre ${letterOf($("#petname").value)}. Tatie Stéf vous recontacte pour le ${form.jour.value}. (Démonstration : rien n'a été envoyé.)`;
  $("#carnet").scrollIntoView({behavior:"smooth"});
});

// statut + horaires
function status(){
  const d=new Date(), h=d.getHours()+d.getMinutes()/60, day=d.getDay();
  if(HOURS[day]){
    for(const [a,b] of SLOTS){ if(h>=a&&h<b) return [true,`Ouvert · jusqu'à ${b===12.5?"12 h 30":"18 h"}`]; }
    if(h<9) return [false,"Fermé · ouvre à 9 h"];
    if(h<13.5) return [false,"Pause · réouvre à 13 h 30"];
  }
  let n=1; while(!HOURS[(day+n)%7]) n++;
  return [false,`Fermé · ouvre ${n===1?"demain":JOURS[(day+n)%7].toLowerCase()} à 9 h`];
}
function paint(){const [o,t]=status();$("#status").classList.toggle("open",o);$("#status span").textContent=t}
paint(); setInterval(paint,60000);
const today=new Date().getDay();
$("#hours").innerHTML=[1,2,3,4,5,6,0].map(i=>`<tr class="${i===today?"today":""}"><td>${JOURS[i]}</td><td>${HOURS[i]||"Fermé"}</td></tr>`).join("");
$("#slates").innerHTML=SLATES.map(([n,p,s])=>`<li><b>${n}</b><span>${p}</span><small>${s}</small></li>`).join("");
show("G",false);
