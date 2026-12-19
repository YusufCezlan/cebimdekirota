/* ana-sayfa.js | Özet kutuları, son işlemler ve bütçe durumu tablosu */

$(function () {
  const gelir = turToplami('gelir');
  const gider = turToplami('gider');
  const net = gelir - gider;
  const ekim = GECMIS_AYLAR.at(-1);

  // --- Özet kutuları ---
  $('#ozet-bakiye').text(para(DEVREDEN_BAKIYE + net));
  $('#ozet-gelir').text(para(gelir));
  $('#ozet-gider').text(para(gider));
  $('#ozet-oran').text(yuzdeYaz(yuzdeBul(net, gelir)));
  $('#ozet-net').text(para(net));
  $('#fark-gelir').html(farkRozeti(gelir, ekim.gelir, true));
  $('#fark-gider').html(farkRozeti(gider, ekim.gider, false));

  // --- Son işlemler ve en çok harcananlar ---
  $('#son-islemler').html(siraliIslemler().slice(0, 5).map(islem => islemSatiri(islem)).join(''));
  $('#en-coklar').html(siraliKategoriler('gider').slice(0, 4).map(id => kategoriSatiri(id, gider)).join(''));

  // --- Bütçe durumu tablosu: satırları oluştur ---
  $('#butce-tablosu tbody').html(kategoriIdleri('gider').map(id => `
    <tr data-kategori="${id}">
      <td>${kategoriRozeti(id)}</td>
      <td data-etiket="Limit (₺)"><input type="number" class="form-control form-control-sm tutar-girdisi" min="1" value="${veri.limitler[id]}"
                 aria-label="${KATEGORILER[id].ad} limiti"></td>
      <td class="amount" data-etiket="Harcanan">${para(kategoriToplami(id))}</td>
      <td class="amount kalan" data-etiket="Kalan"></td>
      <td class="cubuk-hucresi"><div class="meter"><span></span></div><small class="oran"></small></td>
    </tr>`).join(''));

  // --- Bütçe durumu tablosu: kalan tutarı ve çubuğu hesapla ---
  function satiriHesapla($satir, limit, harcanan) {
    const yuzde = yuzdeBul(harcanan, limit);
    const durum = limitDurumu(yuzde);

    $satir.find('.kalan').text(para(limit - harcanan)).toggleClass('text-expense', harcanan > limit);
    $satir.find('.oran').text(`${yuzdeYaz(yuzde)} · ${durum.yazi}`);
    cubuguAyarla($satir.find('.meter'), yuzde, durum.cubuk);
  }

  function tabloyuHesapla() {
    const toplamLimit = topla(Object.values(veri.limitler));

    $('#butce-tablosu tbody tr').each(function () {
      const id = $(this).data('kategori');
      satiriHesapla($(this), veri.limitler[id], kategoriToplami(id));
    });

    $('#toplam-limit').text(para(toplamLimit));
    $('#toplam-harcanan').text(para(gider));
    satiriHesapla($('#butce-tablosu tfoot tr'), toplamLimit, gider);
  }

  // --- Limit değişince tabloyu yeniden hesapla ---
  $('#butce-tablosu').on('input', 'input', function () {
    const limit = Number(this.value);
    $(this).toggleClass('is-invalid', limit < 1);
    if (limit < 1) return;

    veri.limitler[$(this).closest('tr').data('kategori')] = limit;
    kaydet('limitler');
    tabloyuHesapla();
  });

  // --- Tabloyu gizle / göster (jQuery slideToggle) ---
  $('#tablo-gizle').on('click', function () {
    const acikMi = $(this).attr('aria-expanded') === 'true';
    $('#butce-tablosu-alani').slideToggle(300);
    $(this).attr('aria-expanded', !acikMi).text(acikMi ? 'Tabloyu göster' : 'Tabloyu gizle');
  });

  tabloyuHesapla();
});
