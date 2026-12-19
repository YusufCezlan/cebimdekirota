/* iletisim.js | İletişim formu doğrulaması */

$(function () {
  const $form = $('#iletisim-formu');

  // --- Doğrulama kuralları (hata yoksa boş metin döner) ---
  const kurallar = {
    ad: deger => deger.trim() ? '' : 'Ad soyad boş bırakılamaz.',

    eposta: deger => {
      if (!deger.trim()) return 'E-posta boş bırakılamaz.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(deger.trim()) ? '' : 'Geçerli bir e-posta yazın. Örnek: ad@mail.com';
    },

    telefon: deger => {
      const rakamlar = deger.replace(/\s/g, '');
      if (!rakamlar) return $('#donus-telefon').is(':checked') ? 'Telefonla dönüş için numara gerekli.' : '';
      return /^0\d{10}$/.test(rakamlar) ? '' : 'Telefonu 05XX XXX XX XX biçiminde yazın.';
    },

    konu: deger => deger ? '' : 'Bir konu seçin.',

    sifre: deger => deger.length >= 8 ? '' : 'Şifre en az 8 karakter olmalı.',

    'sifre-tekrar': deger => {
      if (!deger) return 'Şifreyi tekrar yazın.';
      return deger === $('#sifre').val() ? '' : 'Şifreler aynı değil.';
    },

    mesaj: deger => deger.trim().length >= 10 ? '' : 'Mesaj en az 10 karakter olmalı.',

    kvkk: () => $('#kvkk').is(':checked') ? '' : 'Devam etmek için onay vermelisiniz.'
  };

  // --- Tek alanı kontrol et, hatayı altında göster ---
  function alanGecerliMi(id) {
    const $alan = $('#' + id);
    const hata = kurallar[id]($alan.val() || '');

    $alan.toggleClass('is-invalid', hata !== '').attr('aria-invalid', hata !== '');
    $(`#${id}-hata`).text(hata);
    return hata === '';
  }

  // --- Hatalı alan düzeltilirken mesajı güncelle ---
  $form.on('input change', function () {
    $form.find('.is-invalid').each(function () { alanGecerliMi(this.id); });
  });

  // --- Mesaj karakter sayacı ---
  $('#mesaj').on('input', function () {
    $('#mesaj-sayac').text(`${this.value.length} / 1000`);
  });

  // --- Form gönderimi ---
  $form.on('submit', function (olay) {
    olay.preventDefault();
    const hataliAlanlar = Object.keys(kurallar).filter(id => !alanGecerliMi(id));

    if (hataliAlanlar.length > 0) {
      $('#' + hataliAlanlar[0]).trigger('focus');
      bildir(`${hataliAlanlar.length} alanı kontrol edin.`, 'danger');
      return;
    }

    $('#basari-ad').text($('#ad').val().trim());
    bootstrap.Modal.getOrCreateInstance('#basariModal').show();
    this.reset();
  });

  // --- Temizle: hata mesajlarını ve sayacı sıfırla ---
  $form.on('reset', function () {
    $form.find('.is-invalid').removeClass('is-invalid').removeAttr('aria-invalid');
    $('#mesaj-sayac').text('0 / 1000');
  });
});
