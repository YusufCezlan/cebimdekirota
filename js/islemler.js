/* islemler.js | İşlem ekleme, aylık tekrar, silme ve toplamların hesaplanması */

$(function () {
  const TEKRAR_SINIRI = 60; // En fazla 60 ay (5 yıl) ileriye tekrar
  const $form = $('#islem-formu');
  const silModal = new bootstrap.Modal('#silModal');
  let silinecek = null;

  // --- Listeyi ve toplamları göster ---
  function listeyiGoster() {
    const gelir = turToplami('gelir');
    const gider = turToplami('gider');
    const oran = yuzdeBul(gider, gelir);
    const islemler = siraliIslemler();

    $('#islem-listesi').html(islemler.map(islem => islemSatiri(islem, true)).join('') || bosSatir(6));
    $('#kayit-sayisi').text(`${islemler.length} kayıt`);
    $('#toplam-gelir').text((gelir ? '+' : '') + para(gelir));
    $('#toplam-gider').text((gider ? '-' : '') + para(gider));
    $('#toplam-net').text(para(gelir - gider));

    $('#harcama-notu').text(gelir > 0 ? `Gelirin ${yuzdeYaz(oran)} kadarı harcandı` : 'Bu ay için gelir kaydı yok');
    cubuguAyarla($('#harcama-cubugu'), oran, limitDurumu(oran).cubuk);
  }

  // --- Türe göre kategori seçenekleri ---
  function kategorileriDoldur() {
    const tur = $('input[name="tur"]:checked').val();
    const secenekler = kategoriIdleri(tur).map(id => `<option value="${id}">${KATEGORILER[id].ad}</option>`);
    $('#kategori').html('<option value="" selected disabled>Kategori seç</option>' + secenekler.join(''));
  }

  $('input[name="tur"]').on('change', kategorileriDoldur);

  // --- Aylık tekrar: "hangi aya kadar" seçenekleri ---
  function tekrarAylariniDoldur() {
    const tarih = $('#tarih').val();
    if (!tarih) return;

    const ilkAy = tarih.slice(0, 7);
    const oncekiSecim = $('#tekrar-son').val();
    const aylar = Array.from({ length: TEKRAR_SINIRI }, (_, sira) => ayKaydir(ilkAy, sira + 1));

    $('#tekrar-son')
      .html(aylar.map(ay => `<option value="${ay}">${ayYaz(ay)}</option>`).join(''))
      .val(aylar.includes(oncekiSecim) ? oncekiSecim : aylar[10]); // Başlangıçta toplam 12 ay
    tekrarOzetiniYaz();
  }

  function tekrarOzetiniYaz() {
    const tarih = $('#tarih').val();
    const sonAy = $('#tekrar-son').val();
    const gun = Number(tarih.slice(8));
    const adet = aylikTarihler(tarih, sonAy).length;
    const kisaAyNotu = gun > 28 ? ' Kısa aylarda ayın son günü kullanılır.' : '';

    $('#tekrar-ozet').text(`Her ayın ${gun}. günü, ${ayYaz(sonAy)} dahil ${adet} kayıt eklenir.${kisaAyNotu}`);
  }

  $('#tarih').on('change', tekrarAylariniDoldur);
  $('#tekrar-son').on('change', tekrarOzetiniYaz);

  // --- Tekrar ve not alanlarını aç / kapat (jQuery slideDown, slideUp, slideToggle) ---
  $('#tekrar').on('change', function () {
    $('#tekrar-alani').stop(true, true)[this.checked ? 'slideDown' : 'slideUp'](250);
  });

  $('#not-butonu').on('click', function () {
    const acikMi = $(this).attr('aria-expanded') === 'true';
    $('#not-alani').slideToggle(250);
    $(this).attr('aria-expanded', !acikMi);
  });

  // --- Yeni işlem ekle ---
  $form.on('submit', function (olay) {
    olay.preventDefault();
    const tarih = $('#tarih').val();
    const kategori = $('#kategori').val();
    const tekrarMi = $('#tekrar').is(':checked');
    const tarihler = tekrarMi ? aylikTarihler(tarih, $('#tekrar-son').val()) : [tarih];
    const kimlik = Date.now();

    tarihler.forEach((gun, sira) => veri.islemler.push({
      id: kimlik + sira,
      seri: tekrarMi ? kimlik : null, // Birlikte eklenen kayıtların ortak numarası
      tarih: gun,
      kategori: kategori,
      tutar: Number($('#tutar').val()),
      aciklama: $('#aciklama').val().trim(),
      not: $('#not').val().trim()
    }));

    kaydet('islemler');
    ayiDegistir(tarih.slice(0, 7)); // Eklenen kaydın ayını göster
    this.reset();
    bildir(tekrarMi ? `${tarihler.length} ay için kayıt eklendi.` : `İşlem ${ayYaz(veri.ay)} ayına kaydedildi.`);
    limitiKontrolEt(kategori);
  });

  // --- Form temizlenince seçimleri başa al ---
  $form.on('reset', () => setTimeout(() => { // Form sıfırlandıktan sonra çalışır
    kategorileriDoldur();
    $('#tekrar-son').empty(); // Süre yeniden 12 ay olsun
    tekrarAylariniDoldur();
    $('#tekrar-alani').stop(true, true).slideUp(250);
  }));

  // --- Gider limite yaklaştıysa uyar ---
  function limitiKontrolEt(id) {
    if (KATEGORILER[id].tur === 'gelir') return;
    const yuzde = yuzdeBul(kategoriToplami(id), veri.limitler[id]);
    if (yuzde >= 90) bildir(`${KATEGORILER[id].ad}: limitin ${yuzdeYaz(yuzde)} kadarı kullanıldı.`, 'warning');
  }

  // --- Silme penceresi ---
  $('#islem-listesi').on('click', '.sil-butonu', function () {
    const id = String($(this).data('id'));
    silinecek = veri.islemler.find(islem => String(islem.id) === id);
    $('#sil-seri, #sil-seri-notu').toggleClass('d-none', !silinecek.seri);
    silModal.show();
  });

  function sil(silinsinMi, mesaj) {
    silModal.hide();
    veri.islemler = veri.islemler.filter(islem => !silinsinMi(islem));
    kaydet('islemler');
    $(`.sil-butonu[data-id="${silinecek.id}"]`).closest('tr').fadeOut(300, () => ayiDegistir(veri.ay));
    bildir(mesaj, 'danger');
  }

  $('#sil-onayla').on('click', () => sil(islem => islem.id === silinecek.id, 'İşlem silindi.'));

  $('#sil-seri').on('click', () => sil(
    islem => islem.seri === silinecek.seri && islem.tarih >= silinecek.tarih,
    'Bu kayıt ve sonraki tekrarları silindi.'
  ));

  // --- Başlangıç: bugünün tarihi ve seçili ay ---
  $('#tarih').prop('defaultValue', new Date().toLocaleDateString('sv-SE')); // YYYY-AA-GG biçimi
  kategorileriDoldur();
  tekrarAylariniDoldur();
  aySeciciyiBaslat(listeyiGoster);
});
