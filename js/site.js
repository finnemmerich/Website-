/* Finn Emmerich – kleine Funktionen: Hell/Dunkel, Datum, Bildansicht */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---------- Hell / Dunkel ---------- */
  var toggle = document.querySelector(".theme-toggle");

  function isDark() { return root.getAttribute("data-theme") === "dark"; }

  function labelToggle() {
    if (!toggle) return;
    toggle.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
    toggle.setAttribute("title", isDark() ? "Light mode" : "Dark mode");
  }

  function setTheme(mode) {
    if (mode === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    try { localStorage.setItem("theme", mode); } catch (e) { /* Speicher nicht verfügbar */ }
    labelToggle();
  }

  if (toggle) {
    labelToggle();
    toggle.addEventListener("click", function () { setTheme(isDark() ? "light" : "dark"); });
  }

  /* ---------- Datum oben ---------- */
  var now = new Date();
  function two(n) { return (n < 10 ? "0" : "") + n; }
  var today = document.querySelector("[data-today]");
  if (today) {
    var weekday = now.toLocaleDateString("en-GB", { weekday: "short" });
    today.textContent = weekday + " " + two(now.getDate()) + "." + two(now.getMonth() + 1) + "." + now.getFullYear();
    today.setAttribute("datetime", now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate()));
  }
  var years = document.querySelectorAll("[data-year]");
  for (var y = 0; y < years.length; y++) years[y].textContent = now.getFullYear();

  /* ---------- Höhe der Kopfzeile merken (für Abstände) ---------- */
  var header = document.querySelector(".site-header");
  function headerHeight() { if (header) root.style.setProperty("--hh", header.offsetHeight + "px"); }
  headerHeight();
  window.addEventListener("resize", headerHeight);

  /* ---------- Bildansicht (Klick auf ein Bild) ---------- */
  var images = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox] .ph img"));
  if (!images.length) return;

  var box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML =
    '<div class="lb-stage"><img alt=""></div>' +
    '<div class="lb-bar">' +
      '<span class="lb-cap"></span>' +
      '<span class="lb-ctrl">' +
        '<button type="button" class="lb-prev" aria-label="Previous image">&larr;</button>' +
        '<span class="lb-count"></span>' +
        '<button type="button" class="lb-next" aria-label="Next image">&rarr;</button>' +
        '<button type="button" class="lb-close">close</button>' +
      '</span>' +
    '</div>';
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
    big.src = src.currentSrc || src.src;
    big.alt = src.alt || "";
    var fig = src.closest(".ph");
    var c = fig ? fig.querySelector(".cap") : null;
    cap.innerHTML = c ? c.innerHTML : "";
    count.textContent = (current + 1) + " / " + images.length;
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.classList.add("open");
    root.classList.add("lb-lock");
    box.querySelector(".lb-close").focus();
  }

  function close() {
    box.classList.remove("open");
    root.classList.remove("lb-lock");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  images.forEach(function (img, i) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.addEventListener("click", function () { open(i); });
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
    });
  });

  box.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  box.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  box.querySelector(".lb-close").addEventListener("click", close);

  /* Klick links/rechts auf das Bild blättert, Klick daneben schließt */
  stage.addEventListener("click", function (e) {
    if (e.target === big) {
      var r = big.getBoundingClientRect();
      show(e.clientX < r.left + r.width / 2 ? current - 1 : current + 1);
    } else {
      close();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });

  /* Wischen am Handy */
  var startX = null;
  box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(dx < 0 ? current + 1 : current - 1);
    startX = null;
  });
})();
