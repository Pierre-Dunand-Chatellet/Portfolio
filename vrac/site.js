(() => {
  'use strict';

  // Une seule logique pour les deux pages : la langue vient de <html lang>, les images du dossier du script.
  const EN = document.documentElement.lang === 'en', mot2 = (fr, en) => EN ? en : fr, RACINE = EN ? '../' : '';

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
        if (libelle) libelle.textContent = mot2('Télécharger pour ', 'Download for ') + noms[os];
      });
      document.querySelectorAll('.systemes').forEach(p => {
        const autres = [...p.querySelectorAll('a')].filter(a => a.dataset.os !== os);
        p.replaceChildren(mot2('Aussi pour ', 'Also for '));
        autres.forEach((a, i) => {
          a.removeAttribute('aria-current');
          if (i > 0) p.append(i === autres.length - 1 ? mot2(' et ', ' and ') : ', ');
          p.append(a);
        });
        p.append('.');
      });
    }
  }

  const note = document.getElementById('ailleurs');
  if (note && mobile) {
    note.querySelector('[data-texte]').textContent = mot2("Tu es sur téléphone : Vrac existe pour Windows, Linux et Mac, pas pour les téléphones. Envoie-toi le lien pour le télécharger depuis ton ordinateur.", "You are on a phone: Vrac runs on Windows, Linux and Mac, not on phones. Send yourself the link to download it from your computer.");
    const bouton = note.querySelector('[data-partage]');
    if (bouton) {
      bouton.hidden = false;
      bouton.addEventListener('click', async () => {
        const donnees = { title: 'Vrac', text: mot2('Vrac, tous tes jeux dans une seule fenêtre (Windows, Linux, Mac)', 'Vrac, all your games in one window (Windows, Linux, Mac)'), url: location.href.split('#')[0] };
        try {
          if (navigator.share) await navigator.share(donnees);
          else { await navigator.clipboard.writeText(donnees.url); bouton.textContent = mot2('Lien copié', 'Link copied'); }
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

  // Animations : le choix du visiteur passe avant le réglage du système.
  const $ = (s, d = document) => d.querySelector(s);
  const racine = document.documentElement;
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const anime = () => racine.classList.contains('anim');
  const inter = $('.inter');
  inter.setAttribute('aria-pressed', anime());
  const auChange = [];
  const regle = oui => {
    const seq = $('.seq'), passe = seq.getBoundingClientRect().bottom < 0, avant = seq.offsetHeight;
    racine.classList.toggle('anim', oui);
    if (passe) scrollBy(0, seq.offsetHeight - avant);
    inter.setAttribute('aria-pressed', oui);
    auChange.forEach(f => f());
  };
  let choisi = false;
  try { choisi = localStorage.getItem('anim') !== null; } catch {}
  inter.addEventListener('click', () => {
    choisi = true;
    try { localStorage.setItem('anim', anime() ? '0' : '1'); } catch {}
    regle(!anime());
  });
  reduit.addEventListener('change', () => { if (!choisi) regle(!reduit.matches); });

  const JEUX = [['lastlight', 'Last Light', '90 h'], ['orbital', 'Orbital', '72 h'], ['turbolap', 'Turbo Lap', '61 h'], ['nighttram', 'Night Tram', '55 h'], ['fernwood', 'Fernwood', '38 h'], ['ironmoor', 'Ironmoor', '35 h'],
    ['dunerider', 'Dune Rider', '31 h'], ['deepwell', 'Deepwell', '21 h'], ['blockparty', 'Block Party', '16 h'], ['snowline', 'Snowline', '11 h'], ['pixelorchard', 'Pixel Orchard', '7 h']];
  const ic = (d, plein) => `<svg viewBox="0 0 24 24" fill="${plein ? 'currentColor' : 'none'}" stroke="${plein ? 'none' : 'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // L'appli 2.4.1, disposition Classique.
  const CADRE = `<div class="fen-fond" aria-hidden="true"><img src="${RACINE}img/lastlight-hero.webp" alt=""></div>
<div class="fen-haut"><div class="fen-ic" aria-hidden="true"><span>${ic('<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', 1)}</span><span>${ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>')}</span><span>${ic('<circle cx="12" cy="12" r="3.2"/><path d="M10.3 3h3.4l.5 2.6 1.9 1.1 2.5-.9 1.7 3-2 1.7v2.1l2 1.7-1.7 3-2.5-.9-1.9 1.1-.5 2.6h-3.4l-.5-2.6-1.9-1.1-2.5.9-1.7-3 2-1.7v-2.1l-2-1.7 1.7-3 2.5.9 1.9-1.1z"/>')}</span></div><div class="ong" aria-hidden="true"><b class="oui">Steam<small>11</small></b><b>${mot2('Tout', 'All')}<small>11</small></b></div><label class="cherche">${ic('<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>')}<span class="cache">${mot2('Essaie la recherche de Vrac', 'Try the Vrac search')}</span><input type="text" placeholder="${mot2('Rechercher', 'Search')}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="18"></label>
<div class="amis" aria-hidden="true"><i style="--c:#7ccf7c"></i><i style="--c:#c3cc75"></i><i style="--c:#cc7596"></i><i style="--c:#75b0cc"></i>+4</div><div class="fen-bt" aria-hidden="true">${ic('<path d="M3 12h18"/>')}${ic('<rect x="4" y="4" width="16" height="16" rx="2"/>')}${ic('<path d="m4 4 16 16M20 4 4 20"/>')}</div></div>
<div class="vedette" aria-hidden="true"><p>${mot2('Dernier lancé', 'Last played')}</p><img src="${RACINE}img/lastlight-logo.webp" alt=""><small>${mot2('90 h de jeu', '90 h played')}</small><div><span>${ic('<path d="M7 4v16l13-8z"/>', 1)}${mot2('Jouer', 'Play')}</span><span>${ic('<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4l-5.5 2.9 1-6.2L3 9.7l6.2-.9z"/>')}${mot2('Favori', 'Favourite')}</span></div></div>
<p class="fen-titre"><span>${mot2('Installés', 'Installed')}</span><small></small></p><div class="grille"></div><div class="lancement"><img alt=""><p><small>${mot2('Lancement…', 'Starting…')}</small><span></span></p></div>`;
  const simple = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
  // Même règle que l'appli : le début d'un mot du nom.
  const trouve = (nom, q) => !q || (' ' + simple(nom.replace(/[-:_.]/g, ' '))).includes(' ' + simple(q));
  const petit = () => innerWidth <= 720;

  function fenetreAppli(el) {
    el.innerHTML = CADRE;
    const grille = $('.grille', el);
    const cartes = JEUX.map(([id, nom, info]) => {
      const c = document.createElement('div');
      c.className = 'carte';
      c.innerHTML = `<img src="${RACINE}img/${id}.webp" alt="" width="480" height="720"><b>${nom}</b><small>${info}</small>`;
      grille.append(c);
      return { c, id, nom };
    });
    return { el, grille, cartes, champ: $('input', el), nombre: $('.fen-titre small', el), mot: $('.fen-titre span', el) };
  }
  // Place de la i-ème pochette : [x, y], et sa largeur.
  const largeur = (g, cols) => { const n = petit() ? 3 : cols, e = g.clientWidth * .017; return { n, e, l: (g.clientWidth - e * (n - 1)) / n }; };
  const place = (m, i) => [(i % m.n) * (m.l + m.e), Math.floor(i / m.n) * m.l * 1.84];

  // 1. Ouverture : les pochettes en vrac se rangent au défilement.
  {
    const seq = $('.seq'), f = fenetreAppli($('.scene .fen')), titre = $('.titre'), mots = [...document.querySelectorAll('.mots p')], plein = $('.plein'), joue = $('.joue'), cherche = $('.cherche', f.el);
    const borne = v => Math.min(1, Math.max(0, v)), part = (p, a, b) => borne((p - a) / (b - a)), doux = t => 1 - (1 - t) ** 3, va = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t;
    // Angle d'or : les pochettes couvrent tout l'écran sans se regrouper, et toujours au même endroit.
    const pose = f.cartes.map((k, i) => { const a = i * 2.39996 + .6, r = .3 + .72 * Math.sqrt((i + .5) / f.cartes.length); return { x: Math.cos(a) * r * .62, y: Math.sin(a) * r * .62, r: ((i * 47) % 50) - 25, ry: ((i * 31) % 60) - 30, s: .95 + ((i * 7) % 6) * .17 }; });
    const trois = f.cartes.filter(k => trouve(k.nom, 'la'));
    let m, L, B, cour = 0, sx = 0, sy = 0, mx = 0, my = 0, tourne = false, vu = true;
    const mesure = () => { const a = f.grille.getBoundingClientRect(), s = $('.scene').getBoundingClientRect(); m = { ...largeur(f.grille, 7), H: f.grille.clientHeight, saut: f.el.clientHeight && f.grille.offsetTop - (petit() ? 156 / 620 : 140 / 1296) * f.el.clientWidth, gx: a.left - s.left, gy: a.top - s.top, w: s.width, h: s.height };
      // Les pochettes sont dessinées à leur plus grande taille puis réduites : agrandies, elles seraient floues.
      L = Math.max(m.l, m.w * (petit() ? .2 : .115));
      B = anime() ? L * 1.6 : m.l;
      f.grille.style.setProperty('--l', B + 'px');
    };
    const lis = () => borne(-seq.getBoundingClientRect().top / (seq.offsetHeight - innerHeight));

    function dessine(p, temps) {
      f.el.style.setProperty('--cadre', doux(part(p, .2, .36)));
      const t = part(p, .06, .2);
      titre.style.opacity = 1 - t;
      titre.style.transform = `scale(${1 + t * .5})`;
      titre.style.visibility = t === 1 ? 'hidden' : '';
      const q = p > .585 ? 'la' : p > .545 ? 'l' : '', R = va(part(p, .55, .64)), haut = R * m.saut;
      f.el.style.setProperty('--r', R);
      f.mot.textContent = q ? mot2('Résultats', 'Results') : mot2('Installés', 'Installed');
      if (f.champ.value !== q) f.champ.value = q;
      f.nombre.textContent = q ? trois.length : f.cartes.length;
      cherche.classList.toggle('actif', p > .52);
      const choix = p > .675 ? trois[1] : p > .6 ? trois[0] : null;
      const gagne = va(part(p, .585, .655)), sort = part(p, .55, .6);
      f.cartes.forEach((k, i) => {
        const o = pose[i], d = i / f.cartes.length * .09, u = va(part(p, .07 + d, .31 + d)), [x1, y1] = place(m, i);
        const x0 = m.w / 2 + o.x * m.w * 1.12 - m.gx - L * o.s / 2 + (sx * 18 + Math.sin(temps / 2600 + i) * 7) * o.s;
        const y0 = m.h / 2 + o.y * m.h * 1.2 - m.gy - L * o.s * .75 + (sy * 14 + Math.cos(temps / 3100 + i * 2) * 7) * o.s;
        let x = mix(x0, x1, u), y = mix(y0, y1, u) - Math.sin(u * Math.PI) * m.h * .05, s = mix(L * o.s, m.l, u) / B, op = y1 > m.H ? 1 - borne((u - .75) * 4) : 1;
        const j = trois.indexOf(k);
        if (j >= 0) { const [a, b] = place(m, j); x = mix(x, a, gagne); y = mix(y, b, gagne); op = Math.max(op, gagne); } else { op *= 1 - sort; s *= 1 - .12 * sort; }
        k.c.style.transform = `translate(${x}px,${y}px) perspective(900px) rotateY(${o.ry * (1 - u)}deg) rotate(${o.r * (1 - u)}deg) scale(${s})`;
        k.c.style.opacity = op;
        k.c.classList.toggle('choix', k === choix);
      });
      [[.36, .39, .48, .5], [.52, .54, .62, .64], [.66, .68, .71, .73]].forEach(([a, b, c, d], i) => { const e = part(p, a, b); mots[i].style.opacity = e * (1 - part(p, c, d)); mots[i].style.transform = `translateY(${(1 - e) * 20}px)`; });
      const z = va(part(p, .71, .86));
      plein.style.visibility = z > 0 ? 'visible' : '';
      if (z > 0) {
        const [a, b] = place(m, 1), X = m.gx + a, Y = m.gy + b - m.saut;
        plein.style.clipPath = `inset(${mix(Y, 0, z)}px ${mix(m.w - X - m.l, 0, z)}px ${mix(m.h - Y - m.l * 1.5, 0, z)}px ${mix(X, 0, z)}px round ${mix(10, 0, z)}px)`;
        plein.firstElementChild.style.transform = `scale(${mix(1.35, 1, z)})`;
      }
      const y = doux(part(p, .82, .94));
      joue.style.opacity = y;
      joue.style.visibility = y > .02 ? 'visible' : '';
      joue.style.transform = `translateY(${(1 - y) * 60}px)`;
    }
    const boucle = temps => {
      if (!anime() || !vu) { tourne = false; return; }
      const c = lis();
      cour += (c - cour) * .14;
      if (Math.abs(c - cour) < .0002) cour = c;
      sx += (mx - sx) * .06;
      sy += (my - sy) * .06;
      dessine(cour, temps);
      requestAnimationFrame(boucle);
    };
    const depart = () => {
      mesure();
      if (anime()) { if (!tourne) { tourne = true; cour = lis(); requestAnimationFrame(boucle); } return; }
      f.champ.value = '';
      f.mot.textContent = mot2('Installés', 'Installed');
      f.el.style.removeProperty('--r');
      f.nombre.textContent = f.cartes.length;
      cherche.classList.remove('actif');
      f.el.style.removeProperty('--cadre');
      [titre, plein, joue, plein.firstElementChild].forEach(e => e.removeAttribute('style'));
      f.cartes.forEach((k, i) => { const [x, y] = place(m, i); k.c.style.transform = `translate(${x}px,${y}px)`; k.c.style.opacity = 1; k.c.classList.remove('choix'); });
    };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    new IntersectionObserver(([e]) => { vu = e.isIntersecting; $('.haut').classList.toggle('pose', !vu); if (vu) depart(); }).observe(seq);
    new ResizeObserver(depart).observe(f.grille);
    auChange.push(depart);
    // « Télécharger » et « Passer l'animation » : le bloc de téléchargement n'existe à l'écran qu'à la fin de l'ouverture.
    document.querySelectorAll('a[href="#telecharger"]').forEach(a => a.addEventListener('click', e => {
      if (!anime()) return;
      e.preventDefault();
      scrollTo(0, seq.offsetTop + seq.offsetHeight - innerHeight);
      cour = 1;
      dessine(1, 0);
      $('.joue .bouton').focus({ preventScroll: true });
    }));
  }

  // 2. La fenêtre à essayer, et les couleurs de la page.
  {
    const f = fenetreAppli($('.essai')), lan = $('.lancement', f.el);
    let vis = f.cartes, sel = -1, retour;
    const choisit = i => { sel = i; f.cartes.forEach(k => k.c.classList.toggle('choix', k === vis[i])); };
    const range = () => {
      const m = largeur(f.grille, 6);
      f.el.style.setProperty('--r', f.champ.value ? 1 : 0);
      f.mot.textContent = f.champ.value ? mot2('Résultats', 'Results') : mot2('Installés', 'Installed');
      f.grille.style.setProperty('--l', m.l + 'px');
      f.cartes.forEach(k => {
        const i = vis.indexOf(k), s = k.c.style;
        s.setProperty('--o', i < 0 ? 0 : 1);
        s.setProperty('--e', i < 0 ? .9 : 1);
        if (i >= 0) { const [x, y] = place(m, i); s.setProperty('--x', x + 'px'); s.setProperty('--y', y + 'px'); }
      });
      f.nombre.textContent = vis.length;
    };
    const filtre = q => { f.champ.value = q; vis = f.cartes.filter(k => trouve(k.nom, q)); choisit(q && vis.length ? 0 : -1); range(); };
    const ferme = () => { clearTimeout(retour); lan.classList.remove('va'); };
    const lance = () => {
      const k = vis[sel];
      if (!k) return;
      const a = f.el.getBoundingClientRect(), b = $('img', k.c).getBoundingClientRect();
      $('img', lan).src = `${RACINE}img/${k.id}-hero.webp`;
      $('span', lan).textContent = k.nom;
      for (const [p, v] of [['--ch', b.top - a.top], ['--cd', a.right - b.right], ['--cb', a.bottom - b.bottom], ['--cg', b.left - a.left]]) lan.style.setProperty(p, Math.max(0, v) + 'px');
      ferme();
      lan.offsetWidth;
      lan.classList.add('va');
      // Comme dans l'appli : le jeu lancé devient celui qu'on voit en grand.
      const [, , h] = JEUX.find(x => x[0] === k.id), logo = $('.vedette img', f.el);
      $('.fen-fond img', f.el).src = `${RACINE}img/${k.id}-hero.webp`;
      logo.src = `${RACINE}img/${k.id}-logo.webp`;
      logo.classList.toggle('sombre', ['fernwood', 'snowline'].includes(k.id));
      $('.vedette small', f.el).textContent = h + mot2(' de jeu', ' played');
      retour = setTimeout(() => { ferme(); filtre(''); }, 3200);
    };
    f.champ.addEventListener('input', () => { ferme(); filtre(f.champ.value); });
    f.champ.addEventListener('keydown', e => {
      const pas = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (pas && vis.length && (f.champ.value || sel >= 0)) { e.preventDefault(); choisit(Math.max(0, Math.min(vis.length - 1, sel + pas))); }
      else if (e.key === 'Enter') lance();
      else if (e.key === 'Escape') { ferme(); filtre(''); }
    });
    f.cartes.forEach(k => k.c.addEventListener('click', () => { choisit(vis.indexOf(k)); lance(); }));
    lan.addEventListener('click', () => { ferme(); filtre(''); });
    new ResizeObserver(range).observe(f.grille);

    const past = $('.past');
    const COULEURS = { Violet: 'Purple', Rose: 'Pink', Rouge: 'Red', Orange: 'Orange', Ambre: 'Amber', 'Citron vert': 'Lime', Vert: 'Green', Turquoise: 'Turquoise', 'Bleu ciel': 'Sky blue', Bleu: 'Blue', Indigo: 'Indigo', Fuchsia: 'Fuchsia' };
    [['Violet', '#8b5cf6'], ['Rose', '#f43f5e'], ['Rouge', '#ef4444'], ['Orange', '#f97316'], ['Ambre', '#f59e0b'], ['Citron vert', '#84cc16'], ['Vert', '#22c55e'], ['Turquoise', '#14b8a6'], ['Bleu ciel', '#0ea5e9'], ['Bleu', '#3b82f6'], ['Indigo', '#6366f1'], ['Fuchsia', '#d946ef']].forEach(([nom, c]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.setProperty('--c', c);
      b.setAttribute('aria-label', EN ? COULEURS[nom] : nom);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        const r = b.getBoundingClientRect();
        racine.style.setProperty('--px', r.left + r.width / 2 + 'px');
        racine.style.setProperty('--py', r.top + r.height / 2 + 'px');
        const peint = () => { racine.style.setProperty('--accent', c); past.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
        if (document.startViewTransition && anime()) document.startViewTransition(peint); else peint();
      });
      past.append(b);
    });
  }

  // 3. À ta disposition : les cinq rangements de l'appli, avec les mêmes jeux.
  {
    const el = $('.ranger'), choix = $('.choix-d'), dit = $('.dit');
    const DISPO = EN ? [['Classic', 'The last game you played fills the window, the others sit just below.'], ['Fan', 'Your games in hand, like cards.'], ['Stage', 'Cases standing up, with their reflection on the floor.'], ['Collage', 'A wall of covers and large artwork.'], ['Library', 'The full list, and the chosen game in large.']] : [['Classique', 'Le dernier jeu lancé en grand, les autres juste en dessous.'], ['Éventail', 'Tes jeux en main, comme des cartes.'], ['Scène', 'Des boîtiers debout, avec leur reflet au sol.'], ['Collage', 'Un mur de pochettes et de grandes images.'], ['Bibliothèque', 'Toute la liste, et le jeu choisi en grand.']];
    const r = (x, y, w, h, p = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" ${p}/>`;
    const PICTOS = [
      r(2, 2, 42, 13) + [0, 1, 2, 3].map(k => r(2 + k * 11, 18, 9, 11)).join(''),
      [-44, -22, 0, 22, 44].map(a => r(18, 8, 10, 18, `transform="rotate(${a} 23 44)"`)).join(''),
      r(16, 5, 14, 22) + r(6, 8, 8, 16, 'opacity=".7"') + r(32, 8, 8, 16, 'opacity=".7"') + r(0, 10, 4, 12, 'opacity=".4"') + r(42, 10, 4, 12, 'opacity=".4"'),
      r(2, 2, 24, 15) + r(28, 2, 7, 12) + r(37, 2, 7, 12) + r(2, 19, 11, 10) + r(15, 19, 11, 10) + r(28, 16, 16, 13),
      [0, 1, 2, 3, 4].map(k => r(2, 2 + k * 5.4, 11, 3)).join('') + r(16, 2, 28, 15) + [0, 1, 2].map(k => r(16 + k * 10, 19, 8, 10)).join('')];
    const jeux = ['lastlight', 'fernwood', 'turbolap', 'orbital', 'ironmoor', 'nighttram', 'dunerider', 'deepwell', 'blockparty', 'snowline', 'pixelorchard'].map(id => { const [, nom, h] = JEUX.find(j => j[0] === id); return { id, nom, h }; });
    const N = jeux.length, sombre = id => ['fernwood', 'snowline'].includes(id);
    el.innerHTML = CADRE;
    $('.fen-haut', el).inert = true;
    $('.cherche', el).setAttribute('aria-hidden', 'true');
    $('.grille', el).remove();
    $('.fen-titre small', el).textContent = N;
    const tas = document.createElement('div'), liste = document.createElement('ol'), sous = document.createElement('div'), lan = $('.lancement', el);
    tas.className = 'tas'; tas.setAttribute('role', 'group'); tas.setAttribute('aria-label', mot2('Jeux de la fenêtre', 'Games in the window'));
    liste.className = 'liste'; liste.setAttribute('aria-hidden', 'true');
    sous.className = 'sous'; sous.setAttribute('aria-hidden', 'true');
    sous.innerHTML = `<div><b></b><small></small></div><span>${ic('<path d="M7 4v16l13-8z"/>', 1)}${mot2('Jouer', 'Play')}</span>`;
    el.append(liste, tas, sous);
    let d = 1, sel = 5, retour, tourne;
    jeux.forEach((j, i) => {
      j.el = document.createElement('button');
      j.el.type = 'button'; j.el.className = 'jeu'; j.el.setAttribute('aria-label', j.nom);
      j.el.innerHTML = `<span class="face"><img src="${RACINE}img/${j.id}.webp" alt="" width="480" height="720" loading="lazy"><i class="reflet"><img src="${RACINE}img/${j.id}.webp" alt="" loading="lazy"></i><img class="paysage" src="${RACINE}img/${j.id}-hero.webp" alt="" loading="lazy"><img class="nom-j" src="${RACINE}img/${j.id}-logo.webp" alt="" loading="lazy"></span>`;
      j.face = j.el.firstElementChild;
      if (sombre(j.id)) $('.nom-j', j.el).style.filter = 'brightness(0) invert(.95)';
      j.el.addEventListener('click', e => { if (i === sel) lance(); else choisit(i, e.detail > 0); });
      tas.append(j.el);
      j.li = document.createElement('li'); j.li.textContent = j.nom;
      j.li.addEventListener('click', () => { if (i === sel) lance(); else choisit(i, true); });
      liste.append(j.li);
    });
    // Pose de chaque pochette : centre x, y, taille w × h, rotation, bascule, plan.
    const pose = i => {
      const W = el.clientWidth, H = el.clientHeight, tel = petit(), u = W / (tel ? 620 : 1296), m = (tel ? 24 : 32) * u, k = i - sel;
      if (d === 0) {
        const n = tel ? 3 : 6, e = (tel ? 10 : 16) * u, l = (W - 2 * m - e * (n - 1)) / n, deb = Math.min(Math.max(0, sel - n + 2), N - n);
        return { x: m + l / 2 + (i - deb) * (l + e), y: (tel ? 630 : 592) * u + l * .75, w: l, h: l * 1.5, r: 0, ry: 0, z: 1 };
      }
      if (d === 1) {
        const pas = tel ? 7 : 5.4, R = (tel ? 1150 : 1280) * u, a = k * pas * Math.PI / 180, l = (tel ? 220 : 206) * u, oui = k === 0;
        return { x: W / 2 + Math.sin(a) * R, y: (tel ? 790 : 660) * u + R - Math.cos(a) * R + (oui ? -(tel ? 165 : 175) * u : 0), w: oui ? l * 1.1 : l, h: (oui ? l * 1.1 : l) * 1.5, r: k * pas, ry: 0, z: oui ? 60 : 30 + k };
      }
      if (d === 2) {
        const c = ((k + N + 5) % N) - 5, a = Math.abs(c), s = Math.sign(c), l = (tel ? 300 : 300) * u, w = a ? l * .84 : l;
        return { x: W / 2 + s * (a ? (tel ? 300 : 318) * u + (a - 1) * (tel ? 90 : 122) * u : 0), y: (tel ? 380 : 330) * u, w, h: w * 1.5, r: 0, ry: -s * 38, z: 50 - a };
      }
      if (d === 3) {
        // La choisie prend la grande place, les autres gardent leur ordre.
        const q = i === sel ? 0 : i < sel ? i + 1 : i, n = tel ? 3 : 6, e = (tel ? 10 : 13) * u, l = (W - 2 * m - e * (n - 1)) / n, y0 = (tel ? 156 : 146) * u;
        const [cx, cy, cw, ch] = (tel ? [[0, 0, 3, 1], [0, 1, 1, 1], [1, 1, 1, 1], [2, 1, 1, 1], [0, 2, 2, 1], [2, 2, 1, 1], [0, 3, 1, 1], [1, 3, 1, 1], [2, 3, 1, 1], [0, 4, 2, 1], [2, 4, 1, 1]]
          : [[0, 0, 3, 2], [3, 0, 1, 1], [4, 0, 1, 1], [3, 1, 2, 1], [5, 0, 1, 1], [5, 1, 1, 1], [0, 2, 1, 1], [1, 2, 1, 1], [2, 2, 1, 1], [3, 2, 2, 1], [5, 2, 1, 1]])[q];
        const w = cw * l + (cw - 1) * e, h = ch * l * 1.5 + (ch - 1) * e;
        return { x: m + cx * (l + e) + w / 2, y: y0 + cy * (l * 1.5 + e) + h / 2, w, h, r: 0, ry: 0, z: 1, gros: cw > 1 };
      }
      const rang = (tel ? 47 : 42) * u, c = (tel ? 34 : 28) * u;
      return { x: (tel ? 24 : 18) * u + c / 2 + 6 * u, y: (tel ? 400 : 140) * u + rang * (i + .5), w: c, h: c, r: 0, ry: 0, z: 1 };
    };
    const range = () => jeux.forEach((j, i) => {
      const p = pose(i), s = j.el.style;
      s.width = p.w + 'px'; s.height = p.h + 'px'; s.zIndex = p.z;
      s.transform = `translate(${p.x - p.w / 2}px,${p.y - p.h / 2}px) rotate(${p.r}deg)`;
      j.face.style.transform = `perspective(1100px) rotateY(${p.ry}deg)`;
      j.el.classList.toggle('gros', !!p.gros); j.el.classList.toggle('un', d === 3 && i === sel);
    });
    // Au clavier, rien ne bouge : la fenêtre passe directement à son nouvel état.
    const montre = souris => { el.classList.toggle('net', !souris); range(); if (!souris) { el.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('net'))); } };
    function choisit(i, souris) {
      const j = jeux[i], neuf = i !== sel; sel = i;
      jeux.forEach((x, k) => { x.el.classList.toggle('oui', k === i); x.li.classList.toggle('oui', k === i); x.el.tabIndex = k === i ? 0 : -1; if (k === i) x.el.setAttribute('aria-current', 'true'); else x.el.removeAttribute('aria-current'); });
      const fond = $('.fen-fond', el), img = document.createElement('img');
      if (neuf || !fond.dataset.pret) {
        img.alt = ''; img.src = `${RACINE}img/${j.id}-hero.webp`; fond.append(img); fond.dataset.pret = 1;
        clearTimeout(tourne); tourne = setTimeout(() => { while (fond.children.length > 1) fond.firstElementChild.remove(); }, 300);
        const logo = $('.vedette img', el); logo.src = `${RACINE}img/${j.id}-logo.webp`; logo.classList.toggle('sombre', sombre(j.id));
        $('.vedette small', el).textContent = j.h + mot2(' de jeu', ' played');
        $('b', sous).textContent = j.nom; $('small', sous).textContent = 'Steam · ' + j.h + mot2(' de jeu', ' played');
      }
      montre(souris);
    }
    const dispose = (n, souris) => {
      d = n; el.dataset.d = n;
      $('.fen-titre span', el).textContent = n === 4 ? mot2('Jeux', 'Games') : mot2('Installés', 'Installed');
      [...choix.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      dit.textContent = DISPO[n][1];
      el.classList.remove('change'); el.offsetWidth; el.classList.add('change');
      montre(souris);
    };
    function lance() {
      const a = el.getBoundingClientRect(), b = jeux[sel].el.getBoundingClientRect();
      $('img', lan).src = `${RACINE}img/${jeux[sel].id}-hero.webp`;
      $('span', lan).textContent = jeux[sel].nom;
      for (const [p, v] of [['--ch', b.top - a.top], ['--cd', a.right - b.right], ['--cb', a.bottom - b.bottom], ['--cg', b.left - a.left]]) lan.style.setProperty(p, Math.max(0, v) + 'px');
      clearTimeout(retour); lan.classList.remove('va'); lan.offsetWidth; lan.classList.add('va');
      retour = setTimeout(() => lan.classList.remove('va'), 2600);
    }
    lan.addEventListener('click', () => { clearTimeout(retour); lan.classList.remove('va'); });
    for (const b of [$('.vedette div span', el), $('span', sous)]) b.addEventListener('click', lance);
    tas.addEventListener('keydown', e => {
      const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!pas) return;
      e.preventDefault(); choisit((sel + pas + N) % N, false); jeux[sel].el.focus({ preventScroll: true });
    });
    let x0 = null;
    el.addEventListener('touchstart', e => { x0 = d < 3 ? e.touches[0].clientX : null; }, { passive: true });
    el.addEventListener('touchend', e => { if (x0 === null) return; const x = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(x) > 40) choisit((sel + (x < 0 ? 1 : -1) + N) % N, true); }, { passive: true });
    DISPO.forEach(([nom], i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 46 31" fill="currentColor" aria-hidden="true">${PICTOS[i]}</svg>${nom}`; b.addEventListener('click', e => dispose(i, e.detail > 0)); choix.append(b); });
    dispose(d, false); choisit(sel, false);
    new ResizeObserver(() => montre(false)).observe(el);
  }
})();
