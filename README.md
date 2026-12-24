# Portfolio d'Ivan Tankeu

Site statique en HTML et CSS, sans build ni dépendance, déployé sur Vercel.

- `public/` : le site (seul dossier publié)
- `public/app.js` : train de l’accueil, parcours des missions, correspondances outils et clients
- `vercel.json` : dossier de sortie, en-têtes de sécurité et cache

Un push sur une branche crée une preview Vercel ; un push sur `main` met à jour la production.

## Formulaire de contact

Les messages passent par Formspree (`action` du formulaire dans `public/index.html`).

## Thème

Mode clair par défaut ; le bouton de l’en-tête passe en mode sombre et le choix est mémorisé (`public/theme.js`).

## Ajouter un projet personnel

Dans `public/index.html`, à l'emplacement du commentaire « Projets personnels » :

```html
<section id="projets" class="teinte" aria-labelledby="t-projets">
  <div class="wrap">
    <h2 id="t-projets">Projets personnels</h2>
    <article class="mission">
      <h3>Nom du projet</h3>
      <p>Contexte : le problème de départ.</p>
      <p>Résultat : ce qui fonctionne, avec un chiffre si possible.</p>
      <p class="outils"><span>Technologies :</span> Terraform, GitLab CI</p>
      <p><a href="https://github.com/IvanCarlos21/nom-du-projet">Voir le code</a></p>
    </article>
  </div>
</section>
```

Ajouter aussi le lien `#projets` dans la navigation.
