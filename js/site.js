/* Finn Emmerich – Hell/Dunkel, Datum, Kopfzeile am Handy, Bildansicht */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---------- Hell / Dunkel ---------- */
  var toggle = document.querySelector(".theme-toggle");
  function isDark() { return root.getAttribute("data-theme") === "dark"; }
  function labelToggle() {
    document.querySelectorAll(".theme-toggle").forEach(function (t) {
      t.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
      t.setAttribute("title", isDark() ? "Light mode" : "Dark mode");
    });
  }
  function switchTheme() {
    if (isDark()) root.removeAttribute("data-theme"); else root.setAttribute("data-theme", "dark");
    try { localStorage.setItem("theme", isDark() ? "dark" : "light"); } catch (e) { /* Speicher nicht verfügbar */ }
    labelToggle();
  }
  if (toggle) {
    labelToggle();
    toggle.addEventListener("click", switchTheme);
  }

  /* ---------- Overlay-Hilfen: Hintergrund sperren, Zurück-Geste schließt ---------- */
  function setInert(on) {
    document.querySelectorAll("body > header, body > main, body > footer").forEach(function (el) {
      if (on) el.setAttribute("inert", ""); else el.removeAttribute("inert");
    });
  }
  var openOverlay = null;   /* Funktion, die das offene Overlay schließt */
  var pushed = false;
  function overlayOpened(hideFn) {
    openOverlay = hideFn;
    root.classList.add("lb-lock");
    setInert(true);
    try { history.pushState({ overlay: 1 }, ""); pushed = true; } catch (e) { pushed = false; }
  }
  function overlayClosed() {
    openOverlay = null;
    root.classList.remove("lb-lock");
    setInert(false);
  }
  function requestClose() {
    if (pushed) { pushed = false; history.back(); }
    else if (openOverlay) openOverlay();
  }
  window.addEventListener("popstate", function () {
    if (openOverlay) { pushed = false; openOverlay(); }
  });

  /* ---------- Datum oben ---------- */
  var now = new Date();
  function two(n) { return (n < 10 ? "0" : "") + n; }
  var today = document.querySelector("[data-today]");
  if (today) {
    today.textContent = now.toLocaleDateString("en-GB", { weekday: "short" }) + " " +
      two(now.getDate()) + "." + two(now.getMonth() + 1) + "." + now.getFullYear();
    today.setAttribute("datetime", now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate()));
  }
  var years = document.querySelectorAll("[data-year]");
  for (var y = 0; y < years.length; y++) years[y].textContent = now.getFullYear();

  /* ---------- Kopfzeile: Höhe merken; am Handy beim Runterscrollen ausblenden ---------- */
  var header = document.querySelector(".site-header");
  function headerHeight() { if (header) root.style.setProperty("--hh", header.offsetHeight + "px"); }
  headerHeight();
  window.addEventListener("resize", headerHeight);

  var phone = window.matchMedia("(max-width: 1024px)");
  var lastY = window.scrollY;
  window.addEventListener("scroll", function () {
    if (!header) return;
    var yNow = window.scrollY;
    header.classList.toggle("is-compact", !phone.matches && yNow > 40);
    if (!phone.matches || yNow < header.offsetHeight) header.classList.remove("is-hidden");
    else if (yNow > lastY + 4) header.classList.add("is-hidden");
    else if (yNow < lastY - 4) header.classList.remove("is-hidden");
    lastY = yNow;
  }, { passive: true });

  /* ---------- Projekttext: nur stehen lassen, wenn er ganz auf den Bildschirm passt ---------- */
  var info = document.querySelector(".project-info");
  function stickCheck() {
    if (!info) return;
    info.classList.remove("no-stick");
    var free = window.innerHeight - (header ? header.offsetHeight : 0) - 48;
    info.classList.toggle("no-stick", info.offsetHeight > free);
  }
  stickCheck();
  window.addEventListener("resize", stickCheck);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(stickCheck);

  /* ---------- Bildansicht (Klick auf ein Bild) ---------- */
  var images = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox] .ph img"));
  if (!images.length) return;

  /* kleines Symbol, das am Handy zeigt: Bild lässt sich antippen */
  images.slice(0, 1).forEach(function (img) {
    var hint = document.createElement("span");
    hint.className = "zoom-hint";
    hint.setAttribute("aria-hidden", "true");
    hint.innerHTML = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
    img.parentNode.insertBefore(hint, img.nextSibling);
  });

  var box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML =
    '<div class="lb-stage"><img alt=""></div>' +
    '<div class="lb-bar"><span class="lb-cap"></span><span class="lb-ctrl">' +
    '<button type="button" class="lb-prev" aria-label="Previous image">&larr;</button>' +
    '<span class="lb-count"></span>' +
    '<button type="button" class="lb-next" aria-label="Next image">&rarr;</button>' +
    '<button type="button" class="lb-close" aria-label="Close">close</button></span></div>';
  document.body.appendChild(box);

  var stage = box.querySelector(".lb-stage");
  var big = stage.querySelector("img");
  var cap = box.querySelector(".lb-cap");
  var count = box.querySelector(".lb-count");
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + images.length) % images.length;
    var src = images[current];
    big.src = src.src;
    big.alt = src.alt || "";
    var c = src.closest(".ph").querySelector(".cap");
    cap.innerHTML = c ? c.innerHTML : "";
    count.textContent = (current + 1) + " / " + images.length;
  }
  function hideBox() {
    box.classList.remove("open");
    overlayClosed();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.classList.add("open");
    overlayOpened(hideBox);
    box.querySelector(".lb-close").focus();
  }
  var close = requestClose;

  images.forEach(function (img, i) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Open larger view: " + (img.alt || "photo"));
    img.addEventListener("click", function () { open(i); });
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
    });
  });
  box.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  box.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  box.querySelector(".lb-close").addEventListener("click", close);
  stage.addEventListener("click", function (e) {
    if (e.target === big) {
      var r = big.getBoundingClientRect();
      show(e.clientX < r.left + r.width / 2 ? current - 1 : current + 1);
    } else close();
  });
  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });
  var startX = null;
  box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(dx < 0 ? current + 1 : current - 1);
    startX = null;
  });
})();
