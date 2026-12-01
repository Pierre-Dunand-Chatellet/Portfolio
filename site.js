document.documentElement.classList.add("js");

function vitrine() {
  const liste = document.querySelector("[data-onglets]");
  if (!liste) return;
  const onglets = [...liste.querySelectorAll("[role=tab]")];
  const scenes = onglets.map((o) => document.getElementById(o.getAttribute("aria-controls")));

  function choisir(i, focus) {
    onglets.forEach((o, j) => {
      const actif = i === j;
      o.setAttribute("aria-selected", String(actif));
      o.tabIndex = actif ? 0 : -1;
      scenes[j].hidden = !actif;
      scenes[j].classList.toggle("entre", actif);
    });
    if (focus) onglets[i].focus();
  }

  onglets.forEach((o, i) => {
    o.addEventListener("click", () => choisir(i, false));
    o.addEventListener("keydown", (e) => {
      const n = onglets.length;
      const cible = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (cible === undefined) return;
      e.preventDefault();
      choisir((cible + n) % n, true);
    });
  });
  choisir(0, false);
  scenes[0].classList.remove("entre");
}

function contact() {
  const form = document.querySelector("[data-contact]");
  const statut = document.querySelector("[data-statut]");
  if (!form || !statut || !window.fetch) return;

  const dire = (texte, etat) => {
    statut.textContent = texte;
    statut.dataset.etat = etat;
    statut.hidden = false;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bouton = form.querySelector("[type=submit]");
    bouton.disabled = true;
    dire("Envoi en cours…", "attente");
    try {
      const rep = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (rep.ok) {
        form.reset();
        dire("Message envoyé. Je vous réponds sous 48 h.", "ok");
      } else {
        dire("L'envoi a échoué. Vérifiez les champs et réessayez.", "erreur");
      }
    } catch {
      dire("Pas de connexion. Réessayez dans un instant.", "erreur");
    } finally {
      bouton.disabled = false;
    }
  });
}

vitrine();
contact();
