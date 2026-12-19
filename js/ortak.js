/* ortak.js | Tüm sayfalarda kullanılan yardımcı fonksiyonlar */

// --- Yazı biçimleri ---
function para(sayi) {
  return sayi.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
}

function yuzdeYaz(sayi) {
  return '%' + sayi.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
}

function tarihYaz(tarih) {
  return tarih.split('-').reverse().join('.');
}

// Kullanıcının yazdığı metni HTML içine güvenle koymak için
function guvenli(metin) {
  return metin.replace(/[&<>"']/g, karakter => `&#${karakter.charCodeAt(0)};`);
}

// --- İlerleme çubuğu ---
// Yeni çubuk oluşturur
function cubuk(yuzde, sinif = '') {
  return `<div class="meter ${sinif}" style="--value:${yuzde}" role="img" aria-label="${yuzdeYaz(yuzde)}"><span></span></div>`;
}

// Sayfadaki çubuğun uzunluğunu ve rengini değiştirir
function cubuguAyarla($cubuk, yuzde, sinif) {
  $cubuk
    .removeClass('is-ok is-warn is-over')
    .addClass(sinif)
    .css('--value', yuzde)
    .attr({ role: 'img', 'aria-label': yuzdeYaz(yuzde) });
}

// --- Rozetler ---
function kategoriRozeti(id) {
  return `<span class="badge-cat cat-${id}">${KATEGORILER[id].ad}</span>`;
}

// Önceki aya göre değişim. artisIyi: gelirde true, giderde false
function farkRozeti(yeni, eski, artisIyi) {
  const fark = yuzdeBul(yeni - eski, eski);
  if (eski === 0 && yeni !== 0) return '<span class="badge-delta is-neutral">Yeni</span>';
  if (fark === 0) return '<span class="badge-delta is-neutral">Değişmedi</span>';

  const sinif = (fark > 0) === artisIyi ? 'is-good' : 'is-bad';
  return `<span class="badge-delta ${sinif}">${yuzdeYaz(Math.abs(fark))} ${fark > 0 ? 'yüksek' : 'düşük'}</span>`;
}

// --- İşlem satırı ---
function islemSatiri(islem, silButonu = false) {
  const { ad, tur } = KATEGORILER[islem.kategori];
  const gelirMi = tur === 'gelir';
  const aciklama = guvenli(islem.aciklama || ad);
  const tekrar = islem.seri ? ' <i class="bi bi-arrow-repeat text-muted-2" role="img" aria-label="Her ay tekrarlanıyor" title="Her ay tekrarlanıyor"></i>' : '';
  const not = islem.not ? `<small class="d-block text-muted-2">${guvenli(islem.not)}</small>` : '';
  const silHucresi = `<td class="text-end">
      <button type="button" class="btn btn-sm btn-outline-secondary sil-butonu" data-id="${islem.id}"
              aria-label="${aciklama} işlemini sil"><i class="bi bi-trash3"></i></button>
    </td>`;

  return `<tr>
    <td><time datetime="${islem.tarih}">${tarihYaz(islem.tarih)}</time></td>
    <td>${aciklama}${tekrar}${not}</td>
    <td>${kategoriRozeti(islem.kategori)}</td>
    <td><span class="badge-tur is-${tur}">${gelirMi ? 'Gelir' : 'Gider'}</span></td>
    <td class="amount amount-${tur}">${gelirMi ? '+' : '-'}${para(islem.tutar)}</td>
    ${silButonu ? silHucresi : ''}
  </tr>`;
}

// Kayıt olmayan ayda tabloda gösterilen satır
function bosSatir(sutunSayisi) {
  return `<tr><td colspan="${sutunSayisi}" class="text-center text-muted-2 py-4">${ayYaz(veri.ay)} için kayıt yok.</td></tr>`;
}

// Seçili ayın işlemleri, yeniden eskiye sıralı
function siraliIslemler() {
  return ayinIslemleri().sort((a, b) => b.tarih.localeCompare(a.tarih));
}

// --- Kategori listesi ---
// Tutarı büyük olan kategori önce gelir
function siraliKategoriler(tur) {
  return kategoriIdleri(tur).sort((a, b) => kategoriToplami(b) - kategoriToplami(a));
}

// Kategorinin adı, tutarı ve toplam içindeki payı
function kategoriSatiri(id, toplam) {
  const tutar = kategoriToplami(id);
  const pay = yuzdeBul(tutar, toplam);

  return `<li class="cat-row cat-${id}">
    <span class="cat-name"><span class="dot"></span><i class="bi ${KATEGORILER[id].ikon}" aria-hidden="true"></i>${KATEGORILER[id].ad}</span>
    <span class="cat-value">${para(tutar)} <small>${yuzdeYaz(pay)}</small></span>
    ${cubuk(pay)}
  </li>`;
}

// --- Ay seçici ---
let sayfayiYenile; // Ay değişince çalışacak, her sayfanın kendi fonksiyonu

// İlk kayıttan son kayda kadarki aylar ve ilerideki 12 ay
function secilebilirAylar() {
  const aylar = [veri.ay, new Date().toLocaleDateString('sv-SE').slice(0, 7), ...veri.islemler.map(islem => islem.tarih.slice(0, 7))].sort();
  const sonAy = ayKaydir(aylar.at(-1), 12);
  const liste = [];
  for (let ay = aylar[0]; ay <= sonAy; ay = ayKaydir(ay, 1)) liste.push(ay);
  return liste;
}

function ayiDegistir(ay) {
  veri.ay = ay;
  localStorage.setItem('ay', ay);

  $('#ay-listesi').html(secilebilirAylar().map(secenek => `<option value="${secenek}">${ayYaz(secenek)}</option>`).join('')).val(ay);
  $('.ay-adi').text(ayYaz(ay));
  $('.onceki-ay-adi').text(ayYaz(ayKaydir(ay, -1)));
  sayfayiYenile();
}

function aySeciciyiBaslat(yenile) {
  sayfayiYenile = yenile;

  $('#ay-secici').html(`
    <button type="button" class="btn" id="onceki-ay" aria-label="Önceki ay"><i class="bi bi-chevron-left"></i></button>
    <select class="form-select" id="ay-listesi" aria-label="Gösterilen ay"></select>
    <button type="button" class="btn" id="sonraki-ay" aria-label="Sonraki ay"><i class="bi bi-chevron-right"></i></button>`);

  $('#onceki-ay').on('click', () => ayiDegistir(ayKaydir(veri.ay, -1)));
  $('#sonraki-ay').on('click', () => ayiDegistir(ayKaydir(veri.ay, 1)));
  $('#ay-listesi').on('change', function () { ayiDegistir(this.value); });
  ayiDegistir(veri.ay);
}

// --- Bildirim (Bootstrap Toast) ---
function bildir(mesaj, renk = 'success') {
  const $toast = $(`<div class="toast text-bg-${renk} border-0" role="status" aria-live="polite">
    <div class="d-flex">
      <div class="toast-body"></div>
      <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Kapat"></button>
    </div>
  </div>`);

  $toast.find('.toast-body').text(mesaj);
  $toast.on('hidden.bs.toast', () => $toast.remove());
  $('#bildirimler').append($toast);
  new bootstrap.Toast($toast[0]).show();
}

// --- Yukarı çık butonu (jQuery fadeIn, fadeOut, animate) ---
$(function () {
  const $buton = $('#yukari-cik');

  $(window).on('scroll', function () {
    const asagidaMi = $(this).scrollTop() > 400;
    $buton.stop(true, true)[asagidaMi ? 'fadeIn' : 'fadeOut'](200);
  });

  $buton.on('click', () => $('html').animate({ scrollTop: 0 }, 400));
});
