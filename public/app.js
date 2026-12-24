const calme = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];

/* 1. Train de l'accueil : bouton d'arrêt */
{
  const circuit = $('.circuit');
  const pause = $('#pause');
  pause.hidden = calme.matches;
  calme.addEventListener('change', () => { pause.hidden = calme.matches; });
  pause.addEventListener('click', () => {
    pause.textContent = circuit.classList.toggle('arret') ? 'Relancer le train' : 'Arrêter le train';
  });
}

/* 2. Missions : une station à la fois (onglets accessibles) */
{
  const ligne = $('#ligne');
  const quai = $('.quai');
  const rame = $('.rame');
  const arrets = $$('a', ligne);
  const missions = arrets.map((a) => $(a.hash));
  const [precedent, suivant] = [$('#precedent'), $('#suivant')];
  let courant = -1;

  ligne.setAttribute('role', 'tablist');
  arrets.forEach((a, i) => {
    a.id = `onglet-${missions[i].id}`;
    a.setAttribute('role', 'tab');
    a.setAttribute('aria-controls', missions[i].id);
    missions[i].setAttribute('role', 'tabpanel');
    missions[i].setAttribute('aria-labelledby', a.id);
    missions[i].tabIndex = 0;
  });

  const placer = () => {
    const a = arrets[courant];
    rame.style.transform = `translateX(${a.offsetLeft}px)`;
    quai.scrollTo({ left: a.offsetLeft - (quai.clientWidth - a.offsetWidth) / 2, behavior: calme.matches ? 'auto' : 'smooth' });
  };

  const aller = (i) => {
    if (i === courant || !arrets[i]) return;
    $('.missions').style.setProperty('--sens', i > courant ? 1 : -1);
    courant = i;
    arrets.forEach((a, j) => {
      a.setAttribute('aria-selected', j === i);
      a.tabIndex = j === i ? 0 : -1;
      missions[j].classList.toggle('actif', j === i);
    });
    precedent.disabled = i === 0;
    suivant.disabled = i === arrets.length - 1;
    placer();
  };

  ligne.addEventListener('click', (e) => {
    const i = arrets.indexOf(e.target.closest('a'));
    if (i < 0) return;
    e.preventDefault();
    aller(i);
  });
  ligne.addEventListener('keydown', (e) => {
    const cible = { ArrowRight: courant + 1, ArrowLeft: courant - 1, Home: 0, End: arrets.length - 1 }[e.key];
    if (cible === undefined && e.key !== ' ') return;
    e.preventDefault();
    if (arrets[cible]) { aller(cible); arrets[cible].focus({ preventScroll: true }); }
  });
  precedent.addEventListener('click', () => { aller(courant - 1); if (precedent.disabled) suivant.focus(); });
  suivant.addEventListener('click', () => { aller(courant + 1); if (suivant.disabled) precedent.focus(); });

  const depuisAdresse = () => missions.findIndex((m) => `#${m.id}` === location.hash);
  addEventListener('hashchange', () => { if (depuisAdresse() >= 0) aller(depuisAdresse()); });
  $('.commandes').hidden = false;
  const depart = depuisAdresse();
  aller(depart >= 0 ? depart : arrets.length - 1);
  new ResizeObserver(placer).observe(quai);
}

/* 3. Compétences : correspondances entre outils et clients */
{
  const reseau = $('#reseau');
  const svg = $('.liens-reseau');
  const reponse = $('#reponse');
  const outils = $$('[data-chez]', reseau);
  const clients = $$('[data-client]', reseau);
  const liste = new Intl.ListFormat('fr', { type: 'conjunction' });
  const noms = (els) => liste.format(els.map((e) => e.textContent));
  let choix = null;

  const correspondances = (b) => (b.dataset.client
    ? outils.filter((o) => o.dataset.chez.split(' ').includes(b.dataset.client))
    : clients.filter((c) => b.dataset.chez.split(' ').includes(c.dataset.client)));

  const tracer = () => {
    svg.replaceChildren();
    if (!choix || getComputedStyle(svg).display === 'none') return;
    const r = reseau.getBoundingClientRect();
    correspondances(choix).forEach((autre, i) => {
      const [outil, client] = choix.dataset.client ? [autre, choix] : [choix, autre];
      const a = outil.getBoundingClientRect();
      const b = client.getBoundingClientRect();
      const [x1, y1] = [a.left + a.width / 2 - r.left, a.bottom - r.top];
      const [x2, y2] = [b.left - r.left, b.top + b.height / 2 - r.top];
      const m = x2 - 20;
      const y = y1 + 6; // la ligne passe sous la rangée, sans traverser les autres outils
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', `M${x1} ${y1}Q${x1} ${y} ${x1 + 8} ${y}H${Math.max(x1 + 8, m - 60)}C${m} ${y} ${m - 30} ${y2} ${x2} ${y2}`);
      p.setAttribute('pathLength', '1');
      p.style.animationDelay = `${Math.min(i * 60, 300)}ms`;
      svg.append(p);
    });
  };

  const choisir = (b) => {
    choix = b;
    const lies = correspondances(b);
    [...outils, ...clients].forEach((e) => {
      e.setAttribute('aria-pressed', e === b);
      e.classList.toggle('lie', lies.includes(e));
    });
    reponse.textContent = b.dataset.client
      ? `Chez ${b.textContent} : ${noms(lies)}.`
      : `${b.textContent} : utilisé chez ${noms(lies)}.`;
    reponse.hidden = false;
    tracer();
  };

  reseau.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) choisir(b);
  });

  // Un premier exemple se trace quand la section arrive à l'écran.
  const exemple = outils.find((o) => o.textContent === 'Terraform');
  new IntersectionObserver((entrees, obs) => {
    if (!entrees[0].isIntersecting) return;
    obs.disconnect();
    if (!choix) choisir(exemple);
  }, { threshold: 0.35 }).observe(reseau);
  new ResizeObserver(tracer).observe(reseau);
}
