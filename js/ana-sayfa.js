/* ana-sayfa.js | Özet kutuları, bütçe durumu tablosu ve son işlemler */

$(function () {
  // --- Özet kutuları ---
  function ozetiGoster() {
    const gelir = ayToplami('gelir');
    const gider = ayToplami('gider');
    const oncekiAy = ayKaydir(veri.ay, -1);

    // Seçili ayın sonuna kadarki tüm gelirler eksi giderler
    const bakiye = topla(veri.islemler
      .filter(islem => islem.tarih.slice(0, 7) <= veri.ay)
      .map(islem => KATEGORILER[islem.kategori].tur === 'gelir' ? islem.tutar : -islem.tutar));

    $('#ozet-bakiye').text(para(bakiye));
    $('#ozet-gelir').text(para(gelir));
    $('#ozet-gider').text(para(gider));
    $('#ozet-net').text(para(gelir - gider));
    $('#ozet-oran').text(yuzdeYaz(yuzdeBul(gelir - gider, gelir)));
    $('#fark-gelir').html(farkRozeti(gelir, ayToplami('gelir', oncekiAy), true));
    $('#fark-gider').html(farkRozeti(gider, ayToplami('gider', oncekiAy), false));
  }

  // --- Bütçe durumu tablosu: satırları oluştur ---
  $('#butce-tablosu tbody').html(kategoriler('gider').map(id => `
    <tr data-id="${id}">
      <td>${kategoriRozeti(id)}</td>
      <td data-etiket="Limit (₺)"><input type="number" class="form-control form-control-sm tutar-girdisi" min="1" required
          value="${veri.limitler[id]}" aria-label="${KATEGORILER[id].ad} limiti"></td>
      <td class="amount harcanan" data-etiket="Harcanan"></td>
      <td class="amount kalan" data-etiket="Kalan"></td>
      <td class="ilerleme"></td>
    </tr>`).join(''));

  // --- Bütçe durumu tablosu: kalan tutarı ve çubuğu hesapla ---
  function satiriHesapla($satir, limit, harcanan) {
    const yuzde = yuzdeBul(harcanan, limit);
    const durum = limitDurumu(yuzde);

    $satir.find('.harcanan').text(para(harcanan));
    $satir.find('.kalan').text(para(limit - harcanan));
    $satir.find('.ilerleme').html(`${cubuk(yuzde, durum.renk)}<small>${yuzdeYaz(yuzde)} · ${durum.yazi}</small>`);
  }

  function tabloyuHesapla() {
    const toplamLimit = topla(Object.values(veri.limitler));

    $('#butce-tablosu tbody tr').each(function () {
      const id = this.dataset.id;
      satiriHesapla($(this), veri.limitler[id], ayToplami(id));
    });
    $('#toplam-limit').text(para(toplamLimit));
    satiriHesapla($('#butce-tablosu tfoot tr'), toplamLimit, ayToplami('gider'));
  }

  // --- Limit değişince tabloyu yeniden hesapla ---
  $('#butce-tablosu').on('input', 'input', function () {
    $(this).toggleClass('is-invalid', !this.checkValidity());
    if (!this.checkValidity()) return;

    veri.limitler[$(this).closest('tr').data('id')] = Number(this.value);
    kaydet('limitler');
    tabloyuHesapla();
  });

  // --- Ay değiştikçe sayfayı yenile ---
  aySeciciyiBaslat(() => {
    ozetiGoster();
    tabloyuHesapla();
    $('#son-islemler').html(islemSatirlari(5));
    $('#en-coklar').html(kategoriListesi('gider', 4));
  });
});
