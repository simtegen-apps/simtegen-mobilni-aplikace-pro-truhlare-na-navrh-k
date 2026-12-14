/* Kontakt a nahlášení obsahu (web/kontakt.html): z vyplněného formuláře
   sestaví e-mail na kontaktní adresu a otevře ho v poště oznamovatele.
   Nic neposílá na server a nic neukládá — data-manifest.json se nemění. */
(function () {
  const EMAIL = "support@simtegen.com"; // = kontakt_email v data-manifest.json
  const form = document.getElementById("oznameni");
  const f = SimteGen.formular(form);
  const hotovo = document.getElementById("hotovo");
  const text = document.getElementById("k-text");
  const kopie = document.getElementById("k-kopie");
  const kodovat = (s) => encodeURIComponent(s.replace(/\n/g, "\r\n"));

  // Neplatný formulář sem nedojde: zastaví ho SimteGen.formular.
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const pole = form.elements;
    text.value = SimteGen.t("kontakt.telo", {
      odkaz: pole.odkaz.value.trim(), duvod: pole.duvod.value.trim(),
      jmeno: pole.jmeno.value.trim(), email: pole.email.value.trim(),
      datum: SimteGen.datum(new Date(), { rok: true }),
    });
    document.getElementById("k-neotevrelo").textContent = SimteGen.t("kontakt.neotevrelo", { email: EMAIL });
    kopie.textContent = "";
    form.classList.add("skryte");
    hotovo.classList.remove("skryte");
    location.href = `mailto:${EMAIL}?subject=${kodovat(SimteGen.t("kontakt.predmet"))}&body=${kodovat(text.value)}`;
  });

  document.getElementById("k-kopirovat").addEventListener("click", () => {
    const oznac = () => { text.select(); kopie.textContent = SimteGen.t("kontakt.oznaceno"); };
    if (!navigator.clipboard) return oznac();
    navigator.clipboard.writeText(text.value)
      .then(() => { kopie.textContent = SimteGen.t("kontakt.zkopirovano"); }, oznac);
  });

  document.getElementById("k-nove").addEventListener("click", () => {
    form.reset();
    f.hotovo();
    hotovo.classList.add("skryte");
    form.classList.remove("skryte");
    form.elements.odkaz.focus();
  });
})();
