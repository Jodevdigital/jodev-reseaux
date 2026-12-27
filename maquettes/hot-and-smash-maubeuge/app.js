// Carte retapée depuis la carte imprimée de Hot & Smash (photos Google Maps)
const CARTE = [
  {cat:"Smashs", menu:true, items:[
    ["S1",3,"2 steaks, cheddar, oignons, ketchup"],
    ["S2",4,"2 steaks, 2 cheddars, oignons, cornichon, sauce poivre"],
    ["S3",4.5,"3 steaks, 2 bacons grillés, 2 cheddars, oignons, cornichon, sauce barbecue"],
    ["S4",5,"3 steaks, 3 cheddars, oignons, cornichon, piment, sauce mayo/samouraï"],
    ["S5",6,"4 steaks, 2 bacons grillés, 4 cheddars, oignons, cornichon, sauce au choix"]]},
  {cat:"Burgers", menu:true, items:[
    ["B1",3,"Steak, cornichon, ketchup"],
    ["B2",4,"Tenders, salade, tomate, oignons, cornichon, cheddar, mayo/samouraï"],
    ["B3",4.5,"Poisson pané, salade, tomate, oignons, cornichon, cheddar, sauce fish"],
    ["B4",5,"2 steaks, œuf, lardons, salade, tomate, cornichon, galette de PDT, sauce samouraï, andalouse ou mayo"],
    ["B5",6,"3 steaks, 2 bacons grillés, cheddar, salade, tomate, cornichon, oignons, sauce cheddar, sauce au choix"]]},
  {cat:"Hot-dogs", menu:true, items:[
    ["H1",3,"Saucisse, oignons frits, ketchup, moutarde"],
    ["H2",4,"Saucisse, oignons frits, tomate, olives, sauce blanche"],
    ["H3",4.5,"Saucisse, bacon grillé, oignons frits, cornichon, sauce cheddar, ketchup"],
    ["H4",4.5,"Saucisse, bacon grillé, oignons frits, piment, cornichon, ketchup, moutarde"],
    ["H5",5.5,"Grand pain : saucisse, bacons grillés, oignons frits, tomate, cornichon, ketchup, moutarde"]]},
  {cat:"Crêpes salées", menu:true, items:[
    ["C1",3,"Crème fraîche, jambon de dinde, emmental"],
    ["C2",3.5,"Crème fraîche, lardon, œuf, emmental"],
    ["C3",4.5,"Crème fraîche, jambon de dinde, œuf, lardons, champignon, emmental"]]},
  {cat:"Corn dog", menu:true, items:[["CD",3,"Saucisse, oignons frits, sauce au choix"]]},
  {cat:"Petites faims", menu:true, items:[
    ["T4",5,"4 tenders avec sauces au choix"],
    ["N5",5,"5 nuggets avec sauces au choix"]]},
  {cat:"Frites", items:[["FP",1.5,""],["FM",2,""],["FG",2.5,""]]},
  {cat:"Menus enfants", items:[["E1",5,"Cheese burger, frites et boisson, ou tenders (x3), nuggets (x4) ou corn dog, avec frites et boisson"]]},
  {cat:"Crêpes sucrées", items:[["CS",2.5,"Chocolat ou confiture (fraise ou pêche), sucre glace"]]},
  {cat:"Brochette de fruits", items:[["BF",3,"Banane, fraise, kiwi, chocolat ou caramel, topping au choix (m&m's, Kinder Country, Kit Kat, Maltesers)"]]},
  {cat:"Boissons", items:[["BO",1.8,"Coca-Cola, Coca-Cola zéro, cherry, Fanta, Orangina, Hawaï, Perrier, Oasis, Schweppes agrumes, Ice Tea, Fuzetea, Red Bull"],
    ["BC",1.5,"Boisson chaude : expresso, café court, café long, cappuccino"]]}
];
const NAMES = {S:"Smash",B:"Burger",H:"Hot-dog",C:"Crêpe"};
const LABEL = {CD:"Corn dog",T4:"4 tenders",N5:"5 nuggets",FP:"Frites petite",FM:"Frites moyenne",FG:"Frites grande",E1:"Menu enfant",CS:"Crêpe sucrée",BF:"Brochette de fruits",BO:"Boisson fraîche",BC:"Boisson chaude"};
const SAUCES = ["Ketchup","Mayonnaise","Moutarde","Poivre","Samouraï","Fish","Blanche","Andalouse"];
const MENU_PLUS = 2.5, SAUCE = 0.5;
// Horaires Google : 0 = dimanche. [ouverture, fermeture] en heures (fermeture > 24 = après minuit)
const HOURS = [[18,24],[18,24],[18,24],[18,24],[18,24],[18,26],[18,26]];
const JOURS = ["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];

const eur=n=>n.toFixed(2).replace(".",",")+" €";
const $=s=>document.querySelector(s);
const index = {};
const order = new Map(); // code -> {qty, menu}
const sauces = new Map();

// --- carte
const wrap=document.createElement("div"); wrap.className="cats";
CARTE.forEach(c=>{
  const el=document.createElement("div"); el.className="cat";
  el.innerHTML=`<div class="cat-top">${c.menu?`<small>Menu<br>+ 2,50 €</small>`:""}<h3 class="cat-label">${c.cat}</h3></div>`;
  c.items.forEach(([code,price,desc])=>{
    const isNum=/^[SBHC]\d$/.test(code);
    const label=isNum?NAMES[code[0]]:LABEL[code];
    index[code]={code,price,desc,menu:!!c.menu,name:isNum?code+" "+label:label};
    const b=document.createElement("button"); b.className="item"; b.dataset.code=code;
    b.innerHTML=`<span class="code">${isNum?code:""}</span><span class="name">${isNum?label:label}</span><span class="price">${eur(price).replace(",00 "," ")}</span><span class="plus" aria-hidden="true">+</span><span class="desc">${desc}</span>`;
    b.setAttribute("aria-label",`Ajouter ${index[code].name}, ${eur(price)}`);
    b.onclick=()=>add(code,b);
    el.appendChild(b);
  });
  wrap.appendChild(el);
});
$("#carte").appendChild(wrap);

// --- sauces
SAUCES.forEach(s=>{const b=document.createElement("button");b.textContent=s;b.onclick=()=>{const n=(sauces.get(s)||0);if(n){sauces.delete(s);b.classList.remove("on")}else{sauces.set(s,1);b.classList.add("on")}render()};$("#sauces").appendChild(b)});

function add(code,btn){
  const o=order.get(code)||{qty:0,menu:false}; o.qty++; order.set(code,o);
  btn=btn||document.querySelector(`.item[data-code="${code}"]`);
  if(btn){btn.classList.remove("pop");void btn.offsetWidth;btn.classList.add("pop");setTimeout(()=>btn.classList.remove("pop"),250)}
  render(code);
}
function render(fresh){
  const ul=$("#lines");
  if(!order.size){ul.innerHTML=`<li class="t-empty">Le ticket est vide.<br>Touchez un plat à gauche.</li>`}
  else{
    ul.innerHTML="";
    order.forEach((o,code)=>{
      const it=index[code]; const li=document.createElement("li"); li.className="t-line";
      if(code!==fresh) li.style.animation="none";
      const unit=it.price+(o.menu?MENU_PLUS:0);
      li.innerHTML=`<span class="q"><button aria-label="Retirer">−</button><button aria-label="Ajouter">+</button></span><span class="n">${o.qty} × ${it.name}</span><span>${eur(unit*o.qty)}</span>`+(it.menu?`<label class="menu"><input type="checkbox" ${o.menu?"checked":""}> en menu (+2,50 €)</label>`:"");
      const [m,p]=li.querySelectorAll(".q button");
      m.onclick=()=>{o.qty--; if(!o.qty) order.delete(code); render()};
      p.onclick=()=>{o.qty++; render()};
      const cb=li.querySelector("input"); if(cb) cb.onchange=()=>{o.menu=cb.checked; render()};
      ul.appendChild(li);
    });
  }
  let total=0,count=0; order.forEach((o,c)=>{total+=(index[c].price+(o.menu?MENU_PLUS:0))*o.qty;count+=o.qty});
  total+=sauces.size*SAUCE;
  $("#total").textContent=eur(total); $("#count").textContent=count;
  $("#go").disabled=!count; $("#done").hidden=true; $("#ticket").classList.remove("cut");
  $("#mobcount").textContent=count+(count>1?" articles":" article"); $("#mobtotal").textContent=eur(total);
  $("#mobbar").hidden=!count;
}

// --- clavier : taper S3, H5, B1…
let buf="",bt;
addEventListener("keydown",e=>{
  if(e.target.closest("input,select,textarea")||e.metaKey||e.ctrlKey) return;
  const k=e.key.toUpperCase(); if(!/^[A-Z0-9]$/.test(k)) return;
  buf=(buf+k).slice(-2); clearTimeout(bt); bt=setTimeout(()=>buf="",1200);
  if(index[buf]){const b=document.querySelector(`.item[data-code="${buf}"]`);b.classList.add("hit");setTimeout(()=>b.classList.remove("hit"),500);add(buf,b);buf=""}
});

// --- horaires et statut
function now(){return new Date()}
function status(){
  const d=now(), day=d.getDay(), h=d.getHours()+d.getMinutes()/60;
  const prev=HOURS[(day+6)%7];
  if(prev[1]>24 && h<prev[1]-24) return {open:true,txt:`Ouvert · jusqu'à ${prev[1]-24} h`};
  const [o,c]=HOURS[day];
  if(h>=o && h<c) return {open:true,txt:`Ouvert · jusqu'à ${c>=24?(c===24?"minuit":(c-24)+" h"):c+" h"}`};
  if(h<o) return {open:false,txt:`Fermé · ouvre à ${o} h`};
  return {open:false,txt:`Fermé · ouvre demain à ${HOURS[(day+1)%7][0]} h`};
}
function paintStatus(){const s=status();const el=$("#status");el.classList.toggle("open",s.open);el.querySelector("span").textContent=s.txt}
paintStatus(); setInterval(paintStatus,60000);
const today=now().getDay();
$("#hours").innerHTML=[1,2,3,4,5,6,0].map(i=>`<tr class="${i===today?"today":""}"><td>${JOURS[i]}</td><td>18 h – ${HOURS[i][1]===24?"minuit":(HOURS[i][1]-24)+" h"}</td></tr>`).join("");

// --- créneaux de retrait (toutes les 10 min, pendant l'ouverture)
function slots(){
  const d=now(), sel=$("#slot"); sel.innerHTML="";
  const start=new Date(d); let open=status().open;
  if(!open){const [o]=HOURS[d.getDay()]; if(d.getHours()<o){start.setHours(o,0,0,0)} else {start.setDate(start.getDate()+1);start.setHours(HOURS[start.getDay()][0],0,0,0)}}
  else start.setMinutes(start.getMinutes()+20);
  start.setMinutes(Math.ceil(start.getMinutes()/10)*10,0,0);
  for(let i=0;i<12;i++){const t=new Date(start.getTime()+i*600000);const o=document.createElement("option");const dd=t.getDate()!==d.getDate()&&t.getHours()>=12?"demain ":"";o.textContent=dd+String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0");sel.appendChild(o)}
}
slots(); setInterval(slots,300000);
function stamp(){const d=now();$("#t-date").textContent=d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})+" · "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}
stamp(); setInterval(stamp,30000);

// --- envoi (démo)
$("#go").onclick=()=>{
  const n=String(100+Math.floor(Math.random()*900));
  const el=$("#done"); el.hidden=false;
  el.innerHTML=`Commande n°<big>${n}</big>à retirer à ${$("#slot").value} au 92 rue de la Liberté<br><small>(démonstration, rien n'a été envoyé)</small>`;
  $("#ticket").classList.add("cut");
  el.scrollIntoView({block:"nearest",behavior:"smooth"});
};

// --- mobile : ticket en tiroir
const caisse=$("#caisse");
const scrim=$("#scrim");
const sheet=v=>{caisse.classList.toggle("open",v);scrim.classList.toggle("on",v)};
$("#mobbar").onclick=()=>sheet(true);
scrim.onclick=()=>sheet(false);
document.querySelector(".printer").onclick=()=>sheet(false);
render();
