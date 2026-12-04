// Formulaire de contact (#contact) : envoi à /api/contact, relayé vers EspoCRM.
(function () {
  "use strict";
  var form = document.getElementById("contactForm");
  if (!form) return;
  var status = form.querySelector(".cf-status");
  var button = form.querySelector("button[type=submit]");
  var startedAt = Date.now();
  var FALLBACK = ' Vous pouvez aussi écrire à <a href="mailto:contact@endorium.space">contact@endorium.space</a>.';

  function show(kind, html) {
    status.className = "cf-status" + (kind ? " cf-status--" + kind : "");
    status.innerHTML = html;
  }

  form.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });
  form.addEventListener("change", function (e) { e.target.removeAttribute("aria-invalid"); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    var bad = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (el) {
      return el.type === "checkbox" ? !el.checked : !el.value.trim() || (el.type === "email" && !el.checkValidity());
    });
    if (bad.length) {
      bad.forEach(function (el) { el.setAttribute("aria-invalid", "true"); });
      bad[0].focus();
      show("err", "Merci de compléter les champs marqués d'un astérisque.");
      return;
    }
    var d = new FormData(form);
    var body = {
      firstName: d.get("firstName"), lastName: d.get("lastName"), email: d.get("email"),
      phone: d.get("phone"), company: d.get("company"), need: d.get("need"),
      message: d.get("message"), website: d.get("website"),
      consent: form.elements.consent.checked, startedAt: startedAt,
    };
    button.disabled = true;
    show("", "Envoi en cours…");
    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(function (r) {
      if (r.ok) {
        form.reset();
        show("ok", "Merci, votre demande est bien arrivée. Nous revenons vers vous rapidement.");
        return;
      }
      button.disabled = false;
      if (r.status === 422) show("err", "Certains champs sont invalides : vérifiez l'adresse e-mail et le message.");
      else if (r.status === 429) show("err", "Trop d'envois depuis votre connexion, réessayez dans une heure." + FALLBACK);
      else show("err", "L'envoi n'a pas abouti." + FALLBACK);
    }).catch(function () {
      button.disabled = false;
      show("err", "L'envoi n'a pas abouti." + FALLBACK);
    });
  });
})();
