/* rapor.js | Aylık rapor kutuları, karşılaştırma tabloları ve grafikler */

$(function () {
  // Bir ayın gelir, gider ve net toplamı
  function ayOzeti(ay) {
    const gelir = turToplami('gelir', ay);
    const gider = turToplami('gider', ay);
    return { ay: ay, gelir: gelir, gider: gider, net: gelir - gider };
  }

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

  // --- Aylık karşılaştırma tablosu ---
  function ayTablosunuGoster(aylar) {
    $('#ay-tablosu').html(aylar.map(kayit => `
      <tr class="${kayit.ay === veri.ay ? 'secili-satir' : ''}">
        <th scope="row">${ayYaz(kayit.ay)}</th>
        <td class="amount amount-gelir">${para(kayit.gelir)}</td>
        <td class="amount amount-gider">${para(kayit.gider)}</td>
        <td class="amount">${para(kayit.net)}</td>
      </tr>`).join(''));
  }

  // --- Kategori değişimi tablosu ---
  function degisimSatiri(baslik, eski, yeni) {
    return `<tr>
      <td>${baslik}</td>
      <td class="amount">${para(eski)}</td>
      <td class="amount">${para(yeni)}</td>
      <td class="text-end">${farkRozeti(yeni, eski, false)}</td>
    </tr>`;
  }

  function degisimTablosunuGoster(secili, onceki) {
    $('#degisim-tablosu').html(kategoriIdleri('gider')
      .map(id => degisimSatiri(kategoriRozeti(id), kategoriToplami(id, onceki.ay), kategoriToplami(id))).join(''));
    $('#degisim-toplam').html(degisimSatiri('Toplam', onceki.gider, secili.gider));
  }

  // --- Son 6 ay grafiği ---
  function ayGrafiginiGoster(aylar) {
    const enBuyuk = Math.max(...aylar.flatMap(kayit => [kayit.gelir, kayit.gider]));

    $('#ay-grafigi').html(aylar.map(kayit => `
      <div class="chart-group">
        <div class="chart-bar bar-income" style="--h:${yuzdeBul(kayit.gelir, enBuyuk)}" title="${ayYaz(kayit.ay)} gelir: ${para(kayit.gelir)}"></div>
        <div class="chart-bar bar-expense" style="--h:${yuzdeBul(kayit.gider, enBuyuk)}" title="${ayYaz(kayit.ay)} gider: ${para(kayit.gider)}"></div>
      </div>`).join(''));
    $('#ay-etiketleri').html(aylar.map(kayit => `<span>${ayYaz(kayit.ay, 'short')}</span>`).join(''));
  }

  // --- Haftalık gider ---
  function haftalikGideriGoster() {
    const haftalar = [0, 0, 0, 0];

    ayinIslemleri().forEach(islem => {
      if (KATEGORILER[islem.kategori].tur === 'gelir') return;
      const gun = Number(islem.tarih.slice(8));
      const hafta = Math.min(Math.ceil(gun / 7), 4); // 29, 30 ve 31. günler 4. haftaya eklenir
      haftalar[hafta - 1] += islem.tutar;
    });

    $('#haftalik-gider').html(haftalar.map((tutar, sira) => `
      <div class="chart-hbar">
        <span>${sira + 1}. hafta</span>
        ${cubuk(yuzdeBul(tutar, Math.max(...haftalar)), 'is-over')}
        <b>${para(tutar)}</b>
      </div>`).join(''));
  }

  // --- Değerlendirme yazıları ---
  function degerlendirmeyiYaz(secili) {
    const asanlar = limitiAsanlar();
    const oran = yuzdeYaz(yuzdeBul(secili.net, secili.gelir));

    $('#genel-durum').text(`${ayYaz(secili.ay)} ayında ${para(secili.gelir)} gelir ve ${para(secili.gider)} gider var. Tasarruf oranı ${oran}.`);
    $('#dikkat').text(asanlar ? `Limiti aşan kategoriler: ${asanlar}.` : 'Bu ay limiti aşan kategori yok.');
  }

  // --- Ay değiştikçe sayfayı yenile ---
  aySeciciyiBaslat(() => {
    const aylar = [-5, -4, -3, -2, -1, 0].map(fark => ayOzeti(ayKaydir(veri.ay, fark)));
    const secili = aylar[5];
    const onceki = aylar[4];

    ozetiGoster(secili, onceki);
    ayTablosunuGoster(aylar);
    degisimTablosunuGoster(secili, onceki);
    ayGrafiginiGoster(aylar);
    haftalikGideriGoster();
    degerlendirmeyiYaz(secili);
  });
});
