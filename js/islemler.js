/* islemler.js | İşlem ekleme, silme ve toplamların hesaplanması */

$(function () {
  const $form = $('#islem-formu');
  const silModal = new bootstrap.Modal('#silModal');
  let silinecekId = null;

  // --- Listeyi ve toplamları göster ---
  function listeyiGoster() {
    const gelir = turToplami('gelir');
    const gider = turToplami('gider');
    const oran = yuzdeBul(gider, gelir);
    const satirlar = siraliIslemler().map(islem => islemSatiri(islem, true)).join('');

    $('#islem-listesi').html(satirlar || '<tr><td colspan="6" class="text-center py-4">Henüz işlem yok.</td></tr>');
    $('#kayit-sayisi').text(`${veri.islemler.length} kayıt`);
    $('#toplam-gelir').text('+' + para(gelir));
    $('#toplam-gider').text('-' + para(gider));
    $('#toplam-net').text(para(gelir - gider));

    $('#harcama-orani').text(yuzdeYaz(oran));
    cubuguAyarla($('#harcama-cubugu'), oran, limitDurumu(oran).cubuk);
  }

  // --- Türe göre kategori seçenekleri ---
  function kategorileriDoldur() {
    const tur = $('input[name="tur"]:checked').val();
    const secenekler = kategoriIdleri(tur).map(id => `<option value="${id}">${KATEGORILER[id].ad}</option>`);
    $('#kategori').html('<option value="" selected disabled>Kategori seç</option>' + secenekler.join(''));
  }

  $('input[name="tur"]').on('change', kategorileriDoldur);
  $form.on('reset', () => setTimeout(kategorileriDoldur)); // Form sıfırlandıktan sonra çalışır

  // --- Not alanını aç / kapat (jQuery slideToggle) ---
  $('#not-butonu').on('click', function () {
    const acikMi = $(this).attr('aria-expanded') === 'true';
    $('#not-alani').slideToggle(250);
    $(this).attr('aria-expanded', !acikMi);
  });

  // --- Yeni işlem ekle ---
  $form.on('submit', function (olay) {
    olay.preventDefault();
    const kategori = $('#kategori').val();

    veri.islemler.push({
      id: Date.now(),
      tarih: $('#tarih').val(),
      kategori: kategori,
      tutar: Number($('#tutar').val()),
      aciklama: $('#aciklama').val().trim(),
      not: $('#not').val().trim()
    });

    kaydet('islemler');
    listeyiGoster();
    this.reset();
    bildir('İşlem kaydedildi.');
    limitiKontrolEt(kategori);
  });

  // --- Gider limite yaklaştıysa uyar ---
  function limitiKontrolEt(id) {
    if (KATEGORILER[id].tur === 'gelir') return;
    const yuzde = yuzdeBul(kategoriToplami(id), veri.limitler[id]);
    if (yuzde >= 90) bildir(`${KATEGORILER[id].ad}: limitin ${yuzdeYaz(yuzde)} kadarı kullanıldı.`, 'warning');
  }

  // --- İşlem sil ---
  $('#islem-listesi').on('click', '.sil-butonu', function () {
    silinecekId = $(this).data('id');
    silModal.show();
  });

  $('#sil-onayla').on('click', function () {
    silModal.hide();
    veri.islemler = veri.islemler.filter(islem => islem.id !== silinecekId);
    kaydet('islemler');
    $(`.sil-butonu[data-id="${silinecekId}"]`).closest('tr').fadeOut(300, listeyiGoster);
    bildir('İşlem silindi.', 'danger');
  });

  kategorileriDoldur();
  listeyiGoster();
});
