/* iletisim.js | İletişim formu doğrulaması (hata mesajları iletisim.html içinde) */

$(function () {
  const $form = $('#iletisim-formu');

  // --- Kurallar: alan doğruysa true döner ---
  const kurallar = {
    ad: deger => deger.trim() !== '',
    eposta: deger => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(deger.trim()),
    telefon: deger => deger === '' ? !$('#donus-telefon').is(':checked') : /^0\d{10}$/.test(deger.replace(/\s/g, '')),
    konu: deger => deger !== null,
    sifre: deger => deger.length >= 8,
    'sifre-tekrar': deger => deger !== '' && deger === $('#sifre').val(),
    mesaj: deger => deger.trim().length >= 10,
    kvkk: () => $('#kvkk').is(':checked')
  };

  // --- Alanı kontrol et, hatalıysa mesajını göster ---
  function gecerliMi(id) {
    const sonuc = kurallar[id]($(`#${id}`).val());
    $(`#${id}`).toggleClass('is-invalid', !sonuc);
    return sonuc;
  }

  // --- Hatalı alan düzeltilince mesajı kaldır ---
  $form.on('input change', () => {
    $form.find('.is-invalid').each(function () { gecerliMi(this.id); });
  });

  // --- Form gönderimi ---
  $form.on('submit', function (olay) {
    olay.preventDefault();
    const hatalilar = Object.keys(kurallar).filter(id => !gecerliMi(id));

    if (hatalilar.length > 0) {
      $(`#${hatalilar[0]}`).trigger('focus');
      bildir(`${hatalilar.length} alanı kontrol edin.`, 'danger');
      return;
    }

    $('#basari-ad').text($('#ad').val().trim());
    bootstrap.Modal.getOrCreateInstance('#basariModal').show();
    this.reset();
  });

  $form.on('reset', () => $form.find('.is-invalid').removeClass('is-invalid'));
});
