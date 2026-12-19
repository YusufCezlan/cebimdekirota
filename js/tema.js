/* tema.js | Açık / koyu tema geçişi (açılışta renk sıçramasın diye <head> içinde yüklenir) */

// --- Kayıtlı temayı uygula ---
document.documentElement.dataset.bsTheme = localStorage.getItem('tema') || 'light';

// --- Tema butonu ---
document.addEventListener('DOMContentLoaded', () => {
  const buton = document.getElementById('tema-butonu');
  const ikon = buton.querySelector('i');

  function ikonuGuncelle() {
    const koyuMu = document.documentElement.dataset.bsTheme === 'dark';
    ikon.className = koyuMu ? 'bi bi-sun' : 'bi bi-moon-stars';
    buton.setAttribute('aria-label', koyuMu ? 'Açık temaya geç' : 'Koyu temaya geç');
  }

  buton.addEventListener('click', () => {
    const yeniTema = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.bsTheme = yeniTema;
    localStorage.setItem('tema', yeniTema);
    ikonuGuncelle();
  });

  ikonuGuncelle();
});
