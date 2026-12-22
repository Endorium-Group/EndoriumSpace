// EndoriumSpace — interactions du site vitrine.
(function () {
  "use strict";

  // ── Thème clair/sombre (persisté) ──
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("ef-theme", next); } catch (e) {}
    });
  }

  // ── Menu mobile ──
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ── Onglets de déploiement ──
  var tabs = document.querySelectorAll(".deploy-tabs [role=tab]");
  var panels = document.querySelectorAll(".deploy-panel");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", "false"); });
      tab.setAttribute("aria-selected", "true");
      var name = tab.getAttribute("data-tab");
      panels.forEach(function (p) {
        p.hidden = p.getAttribute("data-panel") !== name;
      });
    });
  });

  // ── Boutons « copier » sur les blocs de code ──
  document.querySelectorAll(".code").forEach(function (block) {
    // Les blocs sont en white-space: pre : on retire l'indentation HTML autour du contenu.
    var first = block.firstChild, last = block.lastChild;
    if (first && first.nodeType === 3) first.nodeValue = first.nodeValue.replace(/^\s*\n/, "");
    if (last && last.nodeType === 3) last.nodeValue = last.nodeValue.replace(/\n\s*$/, "");
    var btn = document.createElement("button");
    btn.className = "copy";
    btn.type = "button";
    btn.setAttribute("aria-label", "Copier");
    btn.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
    btn.addEventListener("click", function () {
      var text = block.innerText.replace(/\n?Copier$/, "").trim();
      navigator.clipboard && navigator.clipboard.writeText(text).then(function () {
        btn.textContent = "✓";
        setTimeout(function () {
          btn.innerHTML =
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
        }, 1400);
      });
    });
    block.appendChild(btn);
  });

  // ── Révélation au défilement ──
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // ── Filtre des fonctionnalités par édition (CE / EE) ──
  // Les compteurs viennent des badges des cartes : rien n'est écrit en dur.
  var filter = document.getElementById("featureFilter");
  var featureGrid = document.getElementById("featureGrid");
  if (filter && featureGrid) {
    var cards = Array.prototype.slice.call(featureGrid.querySelectorAll(".card"));
    var editionOf = function (card) {
      return card.querySelector(".badge--ee") ? "ee" : card.querySelector(".badge--ce") ? "ce" : "";
    };
    var counts = { all: cards.length, ce: 0, ee: 0 };
    cards.forEach(function (c) { var e = editionOf(c); if (e) counts[e]++; });
    filter.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = counts[el.getAttribute("data-count")];
    });
    var buttons = filter.querySelectorAll("button[data-ed]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ed = btn.getAttribute("data-ed");
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        cards.forEach(function (c) { c.hidden = ed !== "all" && editionOf(c) !== ed; });
      });
    });
    filter.hidden = false;
  }

  // ── Onglet actif dans l'en-tête selon la section visible ──
  if ("IntersectionObserver" in window && navLinks) {
    var anchors = {};
    navLinks.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var target = document.getElementById(a.getAttribute("href").slice(1));
      if (target) anchors[target.id] = a;
    });
    var setActive = function (id) {
      Object.keys(anchors).forEach(function (k) {
        if (k === id) anchors[k].setAttribute("aria-current", "true");
        else anchors[k].removeAttribute("aria-current");
      });
    };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(anchors).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  // ── Année courante ──
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
