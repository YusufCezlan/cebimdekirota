/* rapor.js | Aylık rapor kutuları, karşılaştırma tabloları ve grafik */

$(function () {
  // --- Özet kutuları ---
  function ozetiGoster(secili, onceki) {
    $('#rapor-gelir').text(para(secili.gelir));
    $('#rapor-gider').text(para(secili.gider));
    $('#rapor-net').text(para(secili.net));
    $('#rapor-oran').text(yuzdeYaz(yuzdeBul(secili.net, secili.gelir)));
    $('#rapor-gelir-fark').html(farkRozeti(secili.gelir, onceki.gelir, true));
    $('#rapor-gider-fark').html(farkRozeti(secili.gider, onceki.gider, false));
    $('#rapor-net-fark').html(farkRozeti(secili.net, onceki.net, true));
  }

  // --- Son 6 ay: tablo ve sütun grafik ---
  function aylariGoster(aylar) {
    const enBuyuk = Math.max(...aylar.map(kayit => Math.max(kayit.gelir, kayit.gider)));

    $('#ay-tablosu').html(aylar.map(kayit => `
      <tr class="${kayit.ay === veri.ay ? 'secili-satir' : ''}">
        <th scope="row">${ayYaz(kayit.ay)}</th>
        <td class="amount amount-gelir">${para(kayit.gelir)}</td>
        <td class="amount amount-gider">${para(kayit.gider)}</td>
        <td class="amount">${para(kayit.net)}</td>
      </tr>`).join(''));

    $('#ay-grafigi').html(aylar.map(kayit => `
      <div class="chart-group">
        <div class="chart-bar bar-income" style="--h:${yuzdeBul(kayit.gelir, enBuyuk)}"></div>
        <div class="chart-bar bar-expense" style="--h:${yuzdeBul(kayit.gider, enBuyuk)}"></div>
      </div>`).join(''));

    $('#ay-etiketleri').html(aylar.map(kayit => `<span>${ayYaz(kayit.ay).split(' ')[0]}</span>`).join(''));
  }

  // --- Kategori değişimi tablosu ---
  function degisimSatiri(baslik, ad) {
    const eski = ayToplami(ad, ayKaydir(veri.ay, -1));
    const yeni = ayToplami(ad);

    return `<tr>
      <td>${baslik}</td>
      <td class="amount">${para(eski)}</td>
      <td class="amount">${para(yeni)}</td>
      <td class="text-end">${farkRozeti(yeni, eski, false)}</td>
    </tr>`;
  }

  // --- Ay değiştikçe sayfayı yenile ---
  aySeciciyiBaslat(() => {
    const aylar = [-5, -4, -3, -2, -1, 0].map(fark => {
      const ay = ayKaydir(veri.ay, fark);
      const gelir = ayToplami('gelir', ay);
      const gider = ayToplami('gider', ay);
      return { ay: ay, gelir: gelir, gider: gider, net: gelir - gider };
    });

    ozetiGoster(aylar[5], aylar[4]);
    aylariGoster(aylar);
    $('#degisim-tablosu').html(kategoriler('gider').map(id => degisimSatiri(kategoriRozeti(id), id)).join(''));
    $('#degisim-toplam').html(degisimSatiri('Toplam', 'gider'));
  });
});
