// Mode clair par défaut ; le choix du visiteur est mémorisé dans son navigateur.
const racine = document.documentElement;
racine.classList.add('js');
const lire = () => { try { return localStorage.getItem('theme'); } catch { return null; } };

const appliquer = (theme) => {
  racine.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0f1824' : '#ffffff';
};
appliquer(lire() === 'dark' ? 'dark' : 'light');

document.addEventListener('DOMContentLoaded', () => {
  const bouton = document.getElementById('theme');
  const nommer = () => {
    const nom = racine.dataset.theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre';
    bouton.setAttribute('aria-label', nom);
    bouton.title = nom;
  };
  nommer();
  bouton.hidden = false;
  bouton.addEventListener('click', () => {
    const theme = racine.dataset.theme === 'dark' ? 'light' : 'dark';
    appliquer(theme);
    nommer();
    try { localStorage.setItem('theme', theme); } catch { /* navigation privée : choix non mémorisé */ }
  });
});
