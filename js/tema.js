/* tema.js | Açık / koyu tema (açılışta renk sıçramasın diye <head> içinde yüklenir) */

// --- Temayı uygula ve sakla ---
function temayiUygula(tema) {
  document.documentElement.dataset.bsTheme = tema;
  localStorage.setItem('tema', tema);
}

temayiUygula(localStorage.getItem('tema') || 'light');

// --- Tema butonu (ikonu CSS değiştirir) ---
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('tema-butonu').addEventListener('click', () => {
    temayiUygula(localStorage.getItem('tema') === 'dark' ? 'light' : 'dark');
  });
});
