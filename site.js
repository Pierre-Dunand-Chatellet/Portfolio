const racine = document.documentElement;
racine.classList.add("js");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) racine.classList.add("anime");

function accueil() {
  const plein = document.querySelector("[data-plein]");
  if (!plein) return;
  const liste = plein.querySelector("[role=tablist]");
  const rail = liste.parentElement;
  const onglets = [...liste.querySelectorAll("[role=tab]")];
  const scenes = onglets.map((o) => document.getElementById(o.getAttribute("aria-controls")));
  let actuel = -1;

  scenes.forEach((s) => {
    const nom = s.querySelector(".geant");
    nom.replaceChildren(...[...nom.textContent].map((lettre, n) => {
      const i = document.createElement("i");
      i.textContent = lettre;
      i.style.setProperty("--n", n);
      i.style.setProperty("--a", `${((n * 37) % 41) - 20}deg`);
      return i;
    }));
    s.addEventListener("animationend", (e) => {
      if (e.target === s && s === scenes[actuel]) ranger();
    });
  });

  const ranger = () => scenes.forEach((s, j) => { s.hidden = j !== actuel; });

  function choisir(i, { focus = false, jouer = true } = {}) {
    if (i === actuel) return;
    const avant = scenes[actuel];
    ranger(); // un changement rapide n'empile jamais plus de deux projets
    actuel = i;
    const scene = scenes[i];
    const r = onglets[i].getBoundingClientRect(), p = plein.getBoundingClientRect();
    scene.style.setProperty("--x", `${r.left + r.width / 2 - p.left}px`);
    scene.style.setProperty("--y", `${r.top + r.height / 2 - p.top}px`);
    onglets.forEach((o, j) => {
      o.setAttribute("aria-selected", String(j === i));
      o.tabIndex = j === i ? 0 : -1;
      scenes[j].classList.toggle("active", j === i);
      scenes[j].classList.toggle("entre", j === i && jouer);
      scenes[j].inert = j !== i;
    });
    scene.hidden = false;
    if (!jouer || !avant) ranger();
    document.body.style.setProperty("--pf", scene.style.getPropertyValue("--f"));
    document.body.style.setProperty("--pe", scene.style.getPropertyValue("--e"));
    barre.content = scene.style.getPropertyValue("--f").trim();
    rail.scrollTo({ left: onglets[i].offsetLeft - rail.clientWidth / 2 + r.width / 2, behavior: racine.classList.contains("anime") ? "smooth" : "auto" });
    if (focus) onglets[i].focus({ preventScroll: true });
  }

  const n = onglets.length;
  const barre = document.querySelector("meta[name=theme-color]");
  onglets.forEach((o, i) => {
    o.addEventListener("click", () => choisir(i));
    o.addEventListener("pointerenter", () => scenes[i].querySelectorAll("img").forEach((img) => { new Image().src = img.src; }), { once: true });
    o.addEventListener("keydown", (e) => {
      const cible = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (cible === undefined) return;
      e.preventDefault();
      choisir((cible + n) % n, { focus: true });
    });
  });

  let depart = null;
  plein.addEventListener("touchstart", (e) => {
    depart = e.touches.length === 1 && !rail.contains(e.target) ? e.touches[0] : null;
  }, { passive: true });
  plein.addEventListener("touchend", (e) => {
    if (!depart) return;
    const dx = e.changedTouches[0].clientX - depart.clientX, dy = e.changedTouches[0].clientY - depart.clientY;
    depart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) choisir((actuel + (dx < 0 ? 1 : -1) + n) % n);
  }, { passive: true });

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    plein.addEventListener("pointermove", (e) => {
      plein.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
      plein.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    });
  }

  const lancer = plein.querySelector("[data-lancer]");
  lancer.hidden = racine.classList.contains("anime");
  lancer.addEventListener("click", () => {
    racine.classList.add("anime");
    lancer.hidden = true;
    choisir((actuel + 1) % n, { focus: true });
  });

  plein.classList.add("pret");
  choisir(0, { jouer: racine.classList.contains("anime") });
}

function contact() {
  const form = document.querySelector("[data-contact]");
  const statut = document.querySelector("[data-statut]");
  if (!form || !statut || !window.fetch) return;

  const dire = (texte) => {
    statut.textContent = texte;
    statut.hidden = false;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bouton = form.querySelector("[type=submit]");
    bouton.disabled = true;
    dire("Envoi en cours…");
    try {
      const rep = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (rep.ok) {
        form.reset();
        dire("Message envoyé. Je vous réponds sous 48 h.");
      } else {
        dire("L’envoi a échoué. Vérifiez les champs et réessayez.");
      }
    } catch {
      dire("Pas de connexion. Réessayez dans un instant.");
    } finally {
      bouton.disabled = false;
    }
  });
}

accueil();
contact();
