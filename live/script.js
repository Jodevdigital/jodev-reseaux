const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const hero = document.querySelector(".hero");
const floatingWhatsApp = document.querySelector(".floating-whatsapp");

const syncHeader = () => {
  if (header) {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  if (floatingWhatsApp && hero) {
    const threshold = Math.max(280, Math.min(hero.offsetHeight - 120, hero.offsetHeight * 0.55));
    const shouldShow = window.scrollY > threshold && !nav.classList.contains("is-open");
    floatingWhatsApp.style.opacity = shouldShow ? "1" : "0";
    floatingWhatsApp.style.pointerEvents = shouldShow ? "auto" : "none";
    floatingWhatsApp.style.transform = shouldShow ? "translateY(0)" : "translateY(18px)";
  }
};

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    syncHeader();
  });

  nav.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      syncHeader();
    }
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const reviewLang = document.documentElement.lang === "en" ? "en" : "fr";

const formatReviewTime = (date) => {
  const diffMs = Date.now() - date.getTime();

  if (Number.isNaN(diffMs)) return reviewLang === "en" ? "Google review" : "Avis Google";

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const month = 30 * day;
  const year = 365 * day;

  if (reviewLang === "en") {
    if (diffMs < minute) return "Just now";
    if (diffMs < hour) {
      const minutes = Math.floor(diffMs / minute);
      return `${minutes} min ago`;
    }
    if (diffMs < day) {
      const hours = Math.floor(diffMs / hour);
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }
    if (diffMs < month) {
      const days = Math.floor(diffMs / day);
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }
    if (diffMs < year) {
      const months = Math.floor(diffMs / month);
      return `${months} month${months > 1 ? "s" : ""} ago`;
    }
    const years = Math.floor(diffMs / year);
    return `${years} year${years > 1 ? "s" : ""} ago`;
  }

  if (diffMs < minute) return "À l’instant";
  if (diffMs < hour) {
    const minutes = Math.floor(diffMs / minute);
    return `Il y a ${minutes} min`;
  }
  if (diffMs < day) {
    const hours = Math.floor(diffMs / hour);
    return `Il y a ${hours} heure${hours > 1 ? "s" : ""}`;
  }
  if (diffMs < month) {
    const days = Math.floor(diffMs / day);
    return `Il y a ${days} jour${days > 1 ? "s" : ""}`;
  }
  if (diffMs < year) {
    const months = Math.floor(diffMs / month);
    return `Il y a ${months} mois`;
  }

  const years = Math.floor(diffMs / year);
  return `Il y a ${years} an${years > 1 ? "s" : ""}`;
};

const updateReviewTimes = () => {
  document.querySelectorAll(".review-time").forEach((element) => {
    const rawDate = element.getAttribute("data-review-date");
    const date = new Date(rawDate);
    element.textContent = `${formatReviewTime(date)} \u2022 Avis Google`;
  });
};

updateReviewTimes();
setInterval(updateReviewTimes, 60 * 1000);

// Feedback après envoi du formulaire de contact
(() => {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("contact");
  if (!status) return;

  const contactSection = document.querySelector("#contact");
  const formCard = document.querySelector(".contact-premium-card");
  if (!contactSection || !formCard) return;

  const isEnglish = document.documentElement.lang && document.documentElement.lang.startsWith("en");
  const message = document.createElement("div");
  message.className = "contact-status-message";

  if (status === "success") {
    message.textContent = isEnglish
      ? "Your request has been sent. JoDev Digital will get back to you quickly."
      : "Votre demande a bien été envoyée. JoDev Digital vous répond rapidement.";
  } else {
    message.classList.add("is-error");
    message.textContent = isEnglish
      ? "The request could not be sent. Please try again or contact us directly by WhatsApp."
      : "La demande n'a pas pu être envoyée. Réessayez ou contactez-nous directement par WhatsApp.";
  }

  formCard.prepend(message);
  contactSection.scrollIntoView({ behavior: "smooth", block: "start" });
})();

// Anti-bot du formulaire de contact : heure d'ouverture + preuve d'interaction humaine
(() => {
  const forms = document.querySelectorAll('form[action$="send-contact.php"]');
  if (!forms.length) return;
  const openedAt = Math.floor(Date.now() / 1000);

  forms.forEach((form) => {
    const addField = (name, value) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
      return input;
    };
    addField("form_ts", String(openedAt));
    const human = addField("human", "0");
    const markHuman = () => { human.value = "1"; };
    ["keydown", "pointerdown", "touchstart", "input"].forEach((type) =>
      form.addEventListener(type, markHuman, { once: true, passive: true })
    );
  });
})();

// Filet de sécurité images responsives : si une variante WebP est absente du
// serveur (404) ou corrompue, on retire les <source> pour que l'image retombe
// sur le JPEG de l'attribut src au lieu d'afficher une image cassée.
(() => {
  const pictures = document.querySelectorAll("picture");
  if (!pictures.length) return;

  const useFallback = (img) => {
    if (img.dataset.webpFallback === "1") return;
    const picture = img.closest("picture");
    const original = img.getAttribute("src");
    if (!picture || !original) return;
    img.dataset.webpFallback = "1";
    picture.querySelectorAll("source").forEach((source) => source.remove());
    img.removeAttribute("src");
    img.setAttribute("src", original);
  };

  pictures.forEach((picture) => {
    const img = picture.querySelector("img");
    if (!img) return;
    img.addEventListener("error", () => useFallback(img));
    if (img.complete && img.naturalWidth === 0) useFallback(img);
  });
})();
