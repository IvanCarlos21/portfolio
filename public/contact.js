// Envoi du formulaire sans quitter la page. Sans JavaScript, le formulaire part normalement vers Formspree.
const form = document.getElementById('formulaire');
const etat = document.getElementById('etat');
const bouton = form.querySelector('button');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  bouton.disabled = true;
  etat.textContent = 'Envoi en cours…';
  try {
    const r = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    if (!r.ok) throw new Error(r.status);
    form.reset();
    etat.textContent = 'Message envoyé, merci. Je vous réponds dès que possible.';
  } catch {
    etat.textContent = `Le message n’est pas parti. Réessayez, ou écrivez-moi à ivan.tankeu@outlook.com.`;
  } finally {
    bouton.disabled = false;
  }
});
