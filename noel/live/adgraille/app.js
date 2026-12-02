// À remplacer par les vrais contacts du restaurant
const WHATSAPP = "33780264950";   // format international sans + ni espaces
const PHONE = "07 80 26 49 50";
const SNAPCHAT = "adrien_poulain";

const MEATS = ["Steack", "Merguez", "Poulet", "Kefta", "Cordon bleu", "Nuggets"];
const CHEESES = ["Mozzarella", "Gruyère", "Maroilles", "Gouda", "Cheddar", "Sauce fromagère"];
const EXTRAS = ["Olives", "Citron", "Oignons crispy", "Bacon", "Lardons"];
const SAUCES = ["Ketchup", "Mayo", "Burger", "Andalouse", "Samouraï", "Algérienne", "Barbecue", "Autre (selon dispo)"];   // 1 offerte par plat, puis +0,50 €
const TOPPING = 1;     // fromage ou supplément
const SAUCE_EXTRA = 0.5; // chaque sauce après la première

const MENU = [
  { id: "kapsalon", title: "Kapsa<span>lons</span>", img: "img/kapsalon.jpg", alt: "Kapsalon", desc: "<strong>Notre spécialité.</strong> Une barquette de frites fraîches dorées, ta viande grillée par-dessus, recouverte de fromage fondu et gratiné, puis de crudités croquantes et de sauce.", items: [
    { name: "Kapsalon Simple", price: 10, meat: true },
    { name: "Kapsalon Double", price: 12, meat: true, meats: 2, note: "2 viandes au choix" },
    { name: "Kapsalon Royal", price: 14, meat: true, meats: 3, note: "3 viandes au choix" } ] },
  { id: "sandwich", title: "Sandwichs <span>chauds</span>", img: "img/sandwich.jpg", alt: "Sandwich chaud grillé", desc: "Pain grillé croustillant, garni de ta viande au choix, salade, tomate, oignon rouge et sauce qui coule. Avec ou sans frites.", items: [
    { name: "Sandwich seul", price: 8, meat: true },
    { name: "Sandwich + frites", price: 10, meat: true } ] },
  { id: "burger", title: "Bur<span>gers</span>", img: "img/burger.jpg", alt: "Burger", desc: "Pain moelleux au sésame, viande au choix, fromage fondu, salade, tomate et oignon rouge. Le Royal, en version encore plus généreuse.", items: [
    { name: "Burger Simple", price: 10, meat: true },
    { name: "Burger Royal", price: 13, meat: true } ] },
  { id: "frites", title: "Frites <span>fraîches</span>", img: "img/frites.jpg", alt: "Frites fraîches", desc: "Coupées et cuites à la commande : croustillantes dehors, fondantes dedans. Une sauce offerte.", items: [
    { name: "Frites seules", price: 3, meat: false } ] },
];

const eur = n => n.toFixed(2).replace(".", ",") + " €";
const priceTag = n => (Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")) + "€";

const chips = (name, list, type, checkedFirst) =>
  `<div class="chips">${list.map((v, i) => `<label><input type="${type}" name="${name}" value="${v}"${checkedFirst && i === 0 ? " checked" : ""}><span>${v}</span></label>`).join("")}</div>`;

let uid = 0;
document.getElementById("menu").innerHTML = MENU.map(cat => `
  <div class="cat" id="cat-${cat.id}">
    <div class="cat-img"><img src="${cat.img}" alt="${cat.alt}" loading="lazy"><h3>${cat.title}</h3></div>
    <div class="items"><p class="cat-desc">${cat.desc}</p>${cat.items.map(it => {
      const k = "it" + (uid++);
      it.key = k;
      return `<div class="item" data-key="${k}">
        <div class="item-row">
          <div class="item-name"><b>${it.name}</b>${it.note ? `<small>${it.note}</small>` : ""}</div>
          <div class="price">${priceTag(it.price)}</div>
          <button class="add" type="button" aria-expanded="false" aria-controls="${k}-opts" aria-label="Composer ${it.name}">+</button>
        </div>
        <form class="opts" id="${k}-opts" hidden>
          ${it.meat ? Array.from({ length: it.meats || 1 }, (_, n) => `<fieldset><legend>${it.meats > 1 ? "Viande " + (n + 1) : "Viande"}</legend>${chips(k + "-meat" + n, MEATS, "radio", true)}</fieldset>`).join("") : ""}
          ${it.extras !== false ? `<fieldset><legend>Fromage +1 €</legend>${chips(k + "-cheese", CHEESES, "checkbox")}</fieldset>
          <fieldset><legend>Suppléments +1 €</legend>${chips(k + "-extra", EXTRAS, "checkbox")}</fieldset>` : ""}
          <fieldset><legend>Sauces · 1 offerte, puis +0,50 €</legend>${chips(k + "-sauce", SAUCES, "checkbox")}</fieldset>
          <div class="opts-foot"><span class="sum">${eur(it.price)}</span><button class="btn" type="submit">Ajouter au panier</button></div>
        </form>
      </div>`;
    }).join("")}</div>
  </div>`).join("");

const ITEMS = Object.fromEntries(MENU.flatMap(c => c.items).map(it => [it.key, it]));
const cart = [];

function readOpts(form, it) {
  const k = it.key;
  const meat = [...form.querySelectorAll(`input[name^="${k}-meat"]:checked`)].map(i => i.value).join(" + ");
  const adds = [...form.querySelectorAll(`input[name="${k}-cheese"]:checked, input[name="${k}-extra"]:checked`)].map(i => i.value);
  const sauces = [...form.querySelectorAll(`input[name="${k}-sauce"]:checked`)].map(i => i.value);
  return { name: it.name, meat, adds, sauces, price: it.price + adds.length * TOPPING + Math.max(0, sauces.length - 1) * SAUCE_EXTRA };
}

document.getElementById("menu").addEventListener("click", e => {
  const btn = e.target.closest(".add");
  if (!btn) return;
  const form = btn.closest(".item").querySelector(".opts");
  const open = form.hidden;
  form.hidden = !open;
  btn.setAttribute("aria-expanded", String(open));
  btn.textContent = open ? "×" : "+";
});
document.getElementById("menu").addEventListener("change", e => {
  const item = e.target.closest(".item");
  if (!item) return;
  const it = ITEMS[item.dataset.key];
  item.querySelector(".sum").textContent = eur(readOpts(item.querySelector(".opts"), it).price);
});
document.getElementById("menu").addEventListener("submit", e => {
  e.preventDefault();
  const item = e.target.closest(".item");
  const it = ITEMS[item.dataset.key];
  cart.push(readOpts(e.target, it));
  celebrate(it.name);
  e.target.reset();
  item.querySelector(".sum").textContent = eur(it.price);
  e.target.hidden = true;
  const b = item.querySelector(".add"); b.textContent = "+"; b.setAttribute("aria-expanded", "false");
  renderCart();
});

const line = c => `${c.name}${c.meat ? " (" + c.meat + ")" : ""}${c.adds.length ? " + " + c.adds.join(", ") : ""}${c.sauces.length ? ", sauce " + c.sauces.join(" + ") : ", sans sauce"}`;
const waLink = text => `https://wa.me/${WHATSAPP}${text ? "?text=" + encodeURIComponent(text) : ""}`;

let orderText = "";
function toast(text) {
  document.querySelector(".added")?.remove();
  const t = document.createElement("div"); t.className = "added"; t.setAttribute("role", "status");
  t.textContent = text; document.body.appendChild(t); setTimeout(() => t.remove(), 1700);
}

function celebrate(name) {
  const c = document.getElementById("cart");
  c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  document.querySelector(".added")?.remove();
  const t = document.createElement("div"); t.className = "added"; t.setAttribute("role", "status");
  t.textContent = "✓ " + name + " ajouté";
  document.body.appendChild(t); setTimeout(() => t.remove(), 1700);
}

function renderCart() {
  const total = cart.reduce((s, c) => s + c.price, 0);
  const list = document.getElementById("cart-list");
  list.innerHTML = cart.map((c, i) => `<li><span>${line(c)}</span><em>${eur(c.price)}</em><button class="rm" type="button" data-i="${i}" aria-label="Retirer">✕</button></li>`).join("");
  document.getElementById("cart-sum").textContent = cart.length ? `${cart.length} article${cart.length > 1 ? "s" : ""} · ${eur(total)}` : "Panier vide";
  document.getElementById("cart-hint").textContent = cart.length ? (list.hidden ? "Voir le détail" : "Masquer le détail") : "Appuie sur + pour ajouter un plat";
  if (!cart.length) { list.hidden = true; document.getElementById("cart-toggle").setAttribute("aria-expanded", "false"); }
  const send = document.getElementById("cart-send");
  send.setAttribute("aria-disabled", String(!cart.length));
  const msg = "Bonjour AdGraille, je voudrais commander :\n" + cart.map(c => `- ${line(c)} : ${eur(c.price)}`).join("\n") + `\nTotal : ${eur(total)}\nPaiement : espèces\n\nAdresse de livraison : `;
  send.href = cart.length ? waLink(msg) : "#";
  orderText = cart.length ? msg : "";
  const sms = document.getElementById("cart-sms"), snap = document.getElementById("cart-snap");
  [sms, snap].forEach(a => a?.setAttribute("aria-disabled", String(!cart.length)));
  if (sms) sms.href = cart.length ? `sms:+${WHATSAPP}?&body=${encodeURIComponent(msg)}` : "#";
  if (snap) snap.href = cart.length ? `https://www.snapchat.com/add/${SNAPCHAT}` : "#";
}
// Snapchat ne permet pas de pré-remplir un message : on copie la commande, le client la colle dans la conversation
document.getElementById("cart-snap")?.addEventListener("click", () => {
  if (!orderText) return;
  navigator.clipboard?.writeText(orderText).then(() => toast("✓ Commande copiée, colle-la dans Snap")).catch(() => {});
});

document.getElementById("cart-list").addEventListener("click", e => {
  const b = e.target.closest(".rm"); if (!b) return;
  cart.splice(Number(b.dataset.i), 1); renderCart();
});
document.getElementById("cart-toggle").addEventListener("click", () => {
  if (!cart.length) { document.getElementById("carte").scrollIntoView(); return; }
  const list = document.getElementById("cart-list");
  list.hidden = !list.hidden;
  document.getElementById("cart-toggle").setAttribute("aria-expanded", String(!list.hidden));
  renderCart();
});

document.querySelectorAll(".js-wa").forEach(a => a.href = waLink("Bonjour AdGraille, je voudrais passer commande."));
document.querySelectorAll(".js-tel").forEach(a => a.href = "tel:+" + WHATSAPP);
document.querySelectorAll(".js-snap").forEach(a => a.href = `https://www.snapchat.com/add/${SNAPCHAT}`);
document.getElementById("wa-num").textContent = PHONE;
document.getElementById("snap-id").textContent = SNAPCHAT;
document.querySelectorAll(".copy").forEach(b => b.addEventListener("click", () => {
  const el = document.getElementById(b.dataset.copy);
  const done = () => { b.textContent = "Copié"; setTimeout(() => b.textContent = "Copier", 1500); };
  navigator.clipboard?.writeText(el.textContent).then(done).catch(() => { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
}));
renderCart();

function openLegal(id) { const d = document.getElementById(id); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); } }
document.querySelectorAll(".js-legal").forEach(a => a.addEventListener("click", e => { e.preventDefault(); openLegal(a.getAttribute("href").slice(1)); }));
if (location.hash) openLegal(location.hash.slice(1));
