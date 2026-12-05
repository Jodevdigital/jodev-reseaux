(function () {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("jd-intro")) return;
    sessionStorage.setItem("jd-intro", "1");
  } catch (e) { return; }
  var h = document.documentElement;
  h.classList.add("intro", "intro-d");
  setTimeout(function () { h.classList.add("intro-out"); }, 1050);
  setTimeout(function () { h.classList.remove("intro", "intro-out"); }, 2000);
})();
