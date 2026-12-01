(() => {
  'use strict';

  const ua = navigator.userAgent || '';
  const mobile = /Android|iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));
  const os = mobile ? 'mobile' : /Windows/i.test(ua) ? 'windows' : /Macintosh|Mac OS X/i.test(ua) ? 'macos' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : 'windows';
  const noms = { windows: 'Windows', linux: 'Linux', macos: 'macOS' };
  if (noms[os]) {
    document.querySelectorAll('[data-os="' + os + '"]').forEach(a => a.setAttribute('aria-current', 'true'));
    const lien = document.querySelector('.systemes a[data-os="' + os + '"]');
    if (lien) {
      document.querySelectorAll('[data-telechargement]').forEach(bouton => {
        bouton.href = lien.href;
        const libelle = bouton.querySelector('[data-libelle]');
        if (libelle) libelle.textContent = 'Télécharger pour ' + noms[os];
      });
      document.querySelectorAll('.systemes').forEach(p => {
        const autres = [...p.querySelectorAll('a')].filter(a => a.dataset.os !== os);
        p.replaceChildren('Aussi pour ');
        autres.forEach((a, i) => {
          a.removeAttribute('aria-current');
          if (i > 0) p.append(i === autres.length - 1 ? ' et ' : ', ');
          p.append(a);
        });
        p.append('.');
      });
    }
  }

  const note = document.getElementById('ailleurs');
  if (note && mobile) {
    note.querySelector('[data-texte]').textContent = "Tu es sur téléphone : Lanceur existe pour Windows, Linux et Mac, pas pour les téléphones. Envoie-toi le lien pour le télécharger depuis ton ordinateur.";
    const bouton = note.querySelector('[data-partage]');
    if (bouton) {
      bouton.hidden = false;
      bouton.addEventListener('click', async () => {
        const donnees = { title: 'Lanceur', text: 'Lanceur, tous tes jeux dans une seule fenêtre (Windows, Linux, Mac)', url: location.href.split('#')[0] };
        try {
          if (navigator.share) await navigator.share(donnees);
          else { await navigator.clipboard.writeText(donnees.url); bouton.textContent = 'Lien copié'; }
        } catch (e) {}
      });
    }
    note.hidden = false;
  }

  const fenetre = document.getElementById('agrandi');
  if (fenetre && typeof fenetre.showModal === 'function') {
    const cadre = fenetre.querySelector('.cadre');
    document.querySelectorAll('[data-zoom]').forEach(bouton => {
      bouton.addEventListener('click', () => {
        const petite = bouton.querySelector('img');
        const grande = document.createElement('img');
        grande.src = petite.currentSrc || petite.src;
        grande.alt = petite.alt;
        cadre.replaceChildren(grande);
        fenetre.showModal();
      });
    });
    fenetre.addEventListener('click', e => {
      if (e.target === fenetre || e.target.classList.contains('cadre')) fenetre.close();
    });
  } else {
    document.querySelectorAll('[data-zoom]').forEach(b => { b.style.cursor = 'default'; });
  }
})();
