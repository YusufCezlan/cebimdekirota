/* butce.js | Limit kartları, filtreleme, arama ve birikim hedefleri tablosu */

$(function () {
  // --- Genel durum ---
  function genelDurumuGoster() {
    const harcanan = turToplami('gider');
    const limit = topla(Object.values(veri.limitler));
    const yuzde = yuzdeBul(harcanan, limit);
    const asanlar = limitiAsanlar();

    $('#genel-harcanan').text(para(harcanan));
    $('#genel-limit').text('/ ' + para(limit));
    $('#genel-not').text(`${yuzdeYaz(yuzde)} kullanıldı, kalan ${para(limit - harcanan)}`);
    cubuguAyarla($('#genel-cubuk'), yuzde, limitDurumu(yuzde).cubuk);

    $('#limit-uyarisi').toggleClass('d-none', asanlar === '');
    $('#asan-kategoriler').text(asanlar);
  }

  // --- Kategori limit kartları ---
  function limitKarti(id) {
    const { ad, grup, ikon } = KATEGORILER[id];
    const harcanan = kategoriToplami(id);
    const yuzde = yuzdeBul(harcanan, veri.limitler[id]);
    const durum = limitDurumu(yuzde);

    return `<div class="col-md-6 col-xl-4 limit-karti" data-grup="${grup}" data-ad="${ad}">
      <article class="card card-soft card-hover h-100"><div class="card-body">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <span class="badge-cat cat-${id}"><i class="bi ${ikon}"></i> ${ad}</span>
          <span class="badge-delta ${durum.rozet}">${durum.yazi}</span>
        </div>
        <p class="stat-value mb-1">${para(harcanan)} <small class="fs-6 text-muted-2 fw-medium">/ ${para(veri.limitler[id])}</small></p>
        ${cubuk(yuzde, durum.cubuk + ' my-2')}
        <p class="stat-note mb-0">${yuzdeYaz(yuzde)} kullanıldı</p>
      </div></article>
    </div>`;
  }

  function kartlariGoster() {
    $('#limit-kartlari').html(kategoriIdleri('gider').map(limitKarti).join(''));
  }

  function limitleriGoster() {
    genelDurumuGoster();
    kartlariGoster();
    kartlariFiltrele();
  }

  // --- Kategori butonları ve arama (jQuery fadeIn, fadeOut) ---
  function kartlariFiltrele() {
    const grup = $('.filtre-butonu.active').data('grup');
    const aranan = $('#kart-arama').val().trim().toLocaleLowerCase('tr-TR');
    let bulunan = 0;

    $('.limit-karti').each(function () {
      const grupUygun = grup === 'tumu' || $(this).data('grup') === grup;
      const adUygun = $(this).data('ad').toLocaleLowerCase('tr-TR').includes(aranan);
      const goster = grupUygun && adUygun;

      if (goster) bulunan++;
      $(this).stop(true, true)[goster ? 'fadeIn' : 'fadeOut'](200);
    });

    $('#sonuc-yok').toggleClass('d-none', bulunan > 0);
  }

  $('.filtre-butonu').on('click', function () {
    $('.filtre-butonu').removeClass('active').attr('aria-pressed', 'false');
    $(this).addClass('active').attr('aria-pressed', 'true');
    kartlariFiltrele();
  });

  $('#kart-arama').on('input', kartlariFiltrele);

  // --- Limit belirleme formu (Modal) ---
  $('#limit-kategori')
    .append(kategoriIdleri('gider').map(id => `<option value="${id}">${KATEGORILER[id].ad}</option>`).join(''))
    .on('change', function () { $('#limit-tutar').val(veri.limitler[this.value]); });

  $('#limit-formu').on('submit', function (olay) {
    olay.preventDefault();
    const id = $('#limit-kategori').val();

    veri.limitler[id] = Number($('#limit-tutar').val());
    kaydet('limitler');
    limitleriGoster();

    bootstrap.Modal.getInstance('#limitModal').hide();
    this.reset();
    bildir(`${KATEGORILER[id].ad} limiti güncellendi.`);
  });

  // --- Birikim hedefleri tablosu: satırları oluştur ---
  $('#hedef-tablosu tbody').html(veri.hedefler.map((kayit, sira) => `
    <tr data-sira="${sira}">
      <th scope="row">${kayit.ad}</th>
      <td data-etiket="Hedef (₺)"><input type="number" class="form-control form-control-sm tutar-girdisi" data-alan="hedef" min="1" required
                 value="${kayit.hedef}" aria-label="${kayit.ad} hedef tutarı"></td>
      <td data-etiket="Biriken (₺)"><input type="number" class="form-control form-control-sm tutar-girdisi" data-alan="biriken" min="0" required
                 value="${kayit.biriken}" aria-label="${kayit.ad} biriken tutar"></td>
      <td class="amount kalan" data-etiket="Kalan"></td>
      <td class="cubuk-hucresi"><div class="meter"><span></span></div><small class="oran"></small></td>
    </tr>`).join(''));

  // --- Birikim hedefleri tablosu: kalan tutarı ve çubuğu hesapla ---
  function hedefSatiriniHesapla($satir, hedef, biriken) {
    const yuzde = yuzdeBul(biriken, hedef);
    const tamamMi = yuzde >= 100;

    $satir.find('.kalan').text(para(Math.max(hedef - biriken, 0)));
    $satir.find('.oran').text(yuzdeYaz(yuzde) + (tamamMi ? ' · Tamamlandı' : ''));
    cubuguAyarla($satir.find('.meter'), yuzde, tamamMi ? 'is-ok' : '');
  }

  function hedefleriHesapla() {
    const toplamHedef = topla(veri.hedefler.map(kayit => kayit.hedef));
    const toplamBiriken = topla(veri.hedefler.map(kayit => kayit.biriken));

    $('#hedef-tablosu tbody tr').each(function () {
      const { hedef, biriken } = veri.hedefler[$(this).data('sira')];
      hedefSatiriniHesapla($(this), hedef, biriken);
    });

    $('#toplam-hedef').text(para(toplamHedef));
    $('#toplam-biriken').text(para(toplamBiriken));
    hedefSatiriniHesapla($('#hedef-tablosu tfoot tr'), toplamHedef, toplamBiriken);
  }

  // --- Sayı değişince hedefleri yeniden hesapla ---
  $('#hedef-tablosu').on('input', 'input', function () {
    const gecerliMi = this.checkValidity();
    $(this).toggleClass('is-invalid', !gecerliMi);
    if (!gecerliMi) return;

    const sira = $(this).closest('tr').data('sira');
    veri.hedefler[sira][this.dataset.alan] = Number(this.value);
    kaydet('hedefler');
    hedefleriHesapla();
  });

  hedefleriHesapla();

  // --- Ay değiştikçe limitleri yenile ---
  aySeciciyiBaslat(limitleriGoster);
});
