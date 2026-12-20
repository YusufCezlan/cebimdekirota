/* islemler.js | İşlem ekleme, aylık tekrar, silme ve toplamlar */

$(function () {
  const silModal = new bootstrap.Modal('#silModal');
  const silButonu = `<td class="text-end"><button type="button" class="btn btn-sm btn-outline-secondary sil-butonu"
    aria-label="İşlemi sil"><i class="bi bi-trash3"></i></button></td>`;
  let silinecek;

  // --- Listeyi ve toplamları göster ---
  function listeyiGoster() {
    const gelir = ayToplami('gelir');
    const gider = ayToplami('gider');
    const oran = yuzdeBul(gider, gelir);

    $('#islem-listesi').html(islemSatirlari(undefined, silButonu));
    $('#kayit-sayisi').text(`${ayinIslemleri().length} kayıt`);
    $('#toplam-gelir').text(para(gelir));
    $('#toplam-gider').text(para(gider));
    $('#toplam-net').text(para(gelir - gider));
    $('#harcama-notu').text(gelir > 0 ? `Gelirin ${yuzdeYaz(oran)} kadarı harcandı` : 'Bu ay için gelir kaydı yok');
    $('#harcama-cubugu').html(cubuk(oran, limitDurumu(oran).renk));
  }

  // --- Türe göre kategori seçenekleri ---
  function kategorileriDoldur() {
    const tur = $('input[name="tur"]:checked').val();
    const secenekler = kategoriler(tur).map(id => `<option value="${id}">${KATEGORILER[id].ad}</option>`);
    $('#kategori').html('<option value="" selected disabled>Kategori seçin</option>' + secenekler.join(''));
  }

  $('input[name="tur"]').on('change', kategorileriDoldur);

  // --- Aylık tekrar: "hangi aya kadar" listesi (60 ay) ---
  function tekrarAylariniDoldur() {
    const tarih = $('#tarih').val();
    const secilen = $('#tekrar-son').val();
    if (!tarih) return;

    let secenekler = '';
    for (let i = 1; i <= 60; i++) {
      const ay = ayKaydir(tarih.slice(0, 7), i);
      secenekler += `<option value="${ay}">${ayYaz(ay)}</option>`;
    }
    $('#tekrar-son').html(secenekler).val(secilen); // Tarih değişince seçim korunur
    if (!$('#tekrar-son').val()) $('#tekrar-son').prop('selectedIndex', 10); // Başlangıçta toplam 12 ay
  }

  $('#tarih').on('change', tekrarAylariniDoldur);
  $('#tekrar').on('change', () => $('#tekrar-alani').slideToggle(250));

  // Aynı günü son aya kadar tekrarlar. Kısa aylarda ayın son günü kullanılır
  function aylikTarihler(ilkTarih, sonAy) {
    const gun = Number(ilkTarih.slice(8));
    const tarihler = [];

    for (let ay = ilkTarih.slice(0, 7); ay <= sonAy; ay = ayKaydir(ay, 1)) {
      const [yil, sira] = ay.split('-');
      const sonGun = new Date(yil, sira, 0).getDate();
      tarihler.push(`${ay}-${String(Math.min(gun, sonGun)).padStart(2, '0')}`);
    }
    return tarihler;
  }

  // --- Yeni işlem ekle ---
  $('#islem-formu').on('submit', function (olay) {
    olay.preventDefault();
    const tarih = $('#tarih').val();
    const tekrarMi = $('#tekrar').is(':checked');
    const tarihler = tekrarMi ? aylikTarihler(tarih, $('#tekrar-son').val()) : [tarih];
    const kimlik = Date.now();

    tarihler.forEach((gun, sira) => veri.islemler.push({
      id: kimlik + sira,
      seri: tekrarMi ? kimlik : null, // Birlikte eklenen kayıtların ortak numarası
      tarih: gun,
      kategori: $('#kategori').val(),
      tutar: Number($('#tutar').val()),
      aciklama: $('#aciklama').val().trim()
    }));

    kaydet('islemler');
    ayiDegistir(tarih.slice(0, 7)); // Eklenen kaydın ayını göster
    bildir(`${tarihler.length} kayıt eklendi.`);
    this.reset();
  });

  // --- Form temizlenince seçenekleri başa al ---
  $('#islem-formu').on('reset', () => setTimeout(() => { // Tarayıcı formu sıfırladıktan sonra çalışır
    $('#tekrar-alani').slideUp(250);
    $('#tekrar-son').empty();
    kategorileriDoldur();
    tekrarAylariniDoldur();
  }));

  // --- Silme ---
  $('#islem-listesi').on('click', '.sil-butonu', function () {
    const id = $(this).closest('tr').attr('data-id');
    silinecek = veri.islemler.find(islem => String(islem.id) === id);
    $('.seri-secenegi').toggleClass('d-none', !silinecek.seri);
    silModal.show();
  });

  function sil(kalanlar) {
    veri.islemler = kalanlar;
    kaydet('islemler');
    silModal.hide();
    $(`tr[data-id="${silinecek.id}"]`).fadeOut(300, () => ayiDegistir(veri.ay));
    bildir('Kayıt silindi.', 'danger');
  }

  $('#sil-onayla').on('click', () => sil(veri.islemler.filter(islem => islem !== silinecek)));

  // Aynı serideki bu kayıt ve sonrakiler silinir, öncekiler kalır
  $('#sil-seri').on('click', () => sil(veri.islemler.filter(islem =>
    islem.seri !== silinecek.seri || islem.tarih < silinecek.tarih)));

  // --- Başlangıç ---
  $('#tarih').prop('defaultValue', new Date().toLocaleDateString('sv-SE')); // Bugün, YYYY-AA-GG biçimi
  kategorileriDoldur();
  tekrarAylariniDoldur();
  aySeciciyiBaslat(listeyiGoster);
});
