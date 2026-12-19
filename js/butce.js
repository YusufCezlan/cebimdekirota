/* butce.js | Limit kartları, filtreleme, arama ve birikim hedefleri tablosu */

$(function () {
  // --- Toplam bütçe ve limit uyarısı ---
  function genelDurumuGoster() {
    const harcanan = ayToplami('gider');
    const limit = topla(Object.values(veri.limitler));
    const yuzde = yuzdeBul(harcanan, limit);
    const asanlar = kategoriler('gider').filter(id => ayToplami(id) > veri.limitler[id]);

    $('#genel-harcanan').text(para(harcanan));
    $('#genel-limit').text(`/ ${para(limit)}`);
    $('#genel-cubuk').html(cubuk(yuzde, limitDurumu(yuzde).renk));
    $('#genel-not').text(`${yuzdeYaz(yuzde)} kullanıldı, kalan ${para(limit - harcanan)}`);
    $('#limit-uyarisi').toggleClass('d-none', asanlar.length === 0);
    $('#asan-kategoriler').text(asanlar.map(id => KATEGORILER[id].ad).join(', '));
  }

  // --- Kategori limit kartları ---
  function limitKarti(id) {
    const harcanan = ayToplami(id);
    const yuzde = yuzdeBul(harcanan, veri.limitler[id]);
    const durum = limitDurumu(yuzde);

    return `<div class="col-md-6 col-xl-4 limit-karti" data-grup="${KATEGORILER[id].grup}">
      <article class="card card-soft card-hover h-100"><div class="card-body">
        <h3 class="h6 mb-3">${kategoriRozeti(id)}</h3>
        <p class="stat-value mb-1">${para(harcanan)} <small class="fs-6 text-muted-2 fw-medium">/ ${para(veri.limitler[id])}</small></p>
        ${cubuk(yuzde, `${durum.renk} my-2`)}
        <p class="stat-note mb-0">${yuzdeYaz(yuzde)} · ${durum.yazi}</p>
      </div></article>
    </div>`;
  }

  // --- Kategori butonları ve canlı arama (jQuery hide, fadeIn) ---
  function kartlariFiltrele() {
    const grup = $('.filtre-butonu.active').data('grup');
    const aranan = $('#kart-arama').val().trim().toLocaleLowerCase('tr-TR');

    const $uygunlar = $('.limit-karti').stop(true, true).hide().filter(function () {
      const ad = $(this).find('h3').text().toLocaleLowerCase('tr-TR');
      return (grup === 'tumu' || grup === this.dataset.grup) && ad.includes(aranan);
    });

    $uygunlar.fadeIn(250);
    $('#sonuc-yok').toggleClass('d-none', $uygunlar.length > 0);
  }

  $('.filtre-butonu').on('click', function () {
    $('.filtre-butonu').removeClass('active');
    $(this).addClass('active');
    kartlariFiltrele();
  });

  $('#kart-arama').on('input', kartlariFiltrele);

  // --- Birikim hedefleri tablosu: satırları oluştur ---
  $('#hedef-tablosu tbody').html(veri.hedefler.map((kayit, sira) => `
    <tr data-sira="${sira}">
      <th scope="row">${kayit.ad}</th>
      <td data-etiket="Hedef (₺)"><input type="number" class="form-control form-control-sm tutar-girdisi" data-alan="hedef" min="1" required
          value="${kayit.hedef}" aria-label="${kayit.ad} hedef tutarı"></td>
      <td data-etiket="Biriken (₺)"><input type="number" class="form-control form-control-sm tutar-girdisi" data-alan="biriken" min="0" required
          value="${kayit.biriken}" aria-label="${kayit.ad} biriken tutar"></td>
      <td class="amount kalan" data-etiket="Kalan"></td>
      <td class="ilerleme"></td>
    </tr>`).join(''));

  // --- Birikim hedefleri tablosu: kalan tutarı ve çubuğu hesapla ---
  function hedefleriHesapla() {
    const toplamHedef = topla(veri.hedefler.map(kayit => kayit.hedef));
    const toplamBiriken = topla(veri.hedefler.map(kayit => kayit.biriken));

    $('#hedef-tablosu tbody tr').each(function () {
      const { hedef, biriken } = veri.hedefler[this.dataset.sira];
      satiriHesapla($(this), hedef, biriken, 'is-ok', 'birikti');
    });
    $('#toplam-hedef').text(para(toplamHedef));
    $('#toplam-biriken').text(para(toplamBiriken));
    satiriHesapla($('#hedef-tablosu tfoot tr'), toplamHedef, toplamBiriken, 'is-ok', 'birikti');
  }

  // --- Sayı değişince hedefleri yeniden hesapla ---
  $('#hedef-tablosu').on('input', 'input', function () {
    $(this).toggleClass('is-invalid', !this.checkValidity());
    if (!this.checkValidity()) return;

    const sira = $(this).closest('tr').data('sira');
    veri.hedefler[sira][this.dataset.alan] = Number(this.value);
    kaydet('hedefler');
    hedefleriHesapla();
  });

  hedefleriHesapla();

  // --- Ay değiştikçe limitleri yenile ---
  aySeciciyiBaslat(() => {
    genelDurumuGoster();
    $('#limit-kartlari').html(kategoriler('gider').map(limitKarti).join(''));
    kartlariFiltrele();
  });
});
