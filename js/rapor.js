/* rapor.js | Aylık rapor kutuları, grafikler ve karşılaştırma tabloları */

$(function () {
  const ekim = GECMIS_AYLAR.at(-1);
  const kasim = { ad: 'Kasım', gelir: turToplami('gelir'), gider: turToplami('gider') };
  const aylar = [...GECMIS_AYLAR, kasim];
  const net = kasim.gelir - kasim.gider;
  const tasarruf = yuzdeYaz(yuzdeBul(net, kasim.gelir));

  // --- Özet kutuları ---
  $('#rapor-gelir').text(para(kasim.gelir));
  $('#rapor-gider').text(para(kasim.gider));
  $('#rapor-net').text(para(net));
  $('#rapor-oran').text(tasarruf);
  $('#rapor-gelir-fark').html(farkRozeti(kasim.gelir, ekim.gelir, true));
  $('#rapor-gider-fark').html(farkRozeti(kasim.gider, ekim.gider, false));
  $('#rapor-net-fark').html(farkRozeti(net, ekim.gelir - ekim.gider, true));

  // --- Son 6 ay grafiği ---
  const enBuyuk = Math.max(...aylar.flatMap(ay => [ay.gelir, ay.gider]));

  $('#ay-grafigi').html(aylar.map(ay => `
    <div class="chart-group">
      <div class="chart-bar bar-income" style="--h:${yuzdeBul(ay.gelir, enBuyuk)}" title="${ay.ad} gelir: ${para(ay.gelir)}"></div>
      <div class="chart-bar bar-expense" style="--h:${yuzdeBul(ay.gider, enBuyuk)}" title="${ay.ad} gider: ${para(ay.gider)}"></div>
    </div>`).join(''));
  $('#ay-etiketleri').html(aylar.map(ay => `<span>${ay.ad.slice(0, 3)}</span>`).join(''));

  // --- Haftalık gider ---
  const haftalar = [0, 0, 0, 0];

  veri.islemler.forEach(islem => {
    if (KATEGORILER[islem.kategori].tur === 'gelir') return;
    const gun = Number(islem.tarih.slice(-2));
    const hafta = Math.min(Math.ceil(gun / 7), 4); // 29 ve 30. günler 4. haftaya eklenir
    haftalar[hafta - 1] += islem.tutar;
  });

  $('#haftalik-gider').html(haftalar.map((tutar, sira) => `
    <div class="chart-hbar">
      <span>${sira + 1}. hafta</span>
      ${cubuk(yuzdeBul(tutar, Math.max(...haftalar)), 'is-over')}
      <b>${para(tutar)}</b>
    </div>`).join(''));

  // --- Aylık karşılaştırma tablosu ---
  $('#ay-tablosu').html(aylar.map(ay => `
    <tr>
      <th scope="row">${ay.ad} 2026</th>
      <td class="amount amount-gelir">${para(ay.gelir)}</td>
      <td class="amount amount-gider">${para(ay.gider)}</td>
      <td class="amount">${para(ay.gelir - ay.gider)}</td>
    </tr>`).join(''));

  // --- Kategori değişimi tablosu ---
  function degisimSatiri(baslik, eski, yeni) {
    return `<tr>
      <td>${baslik}</td>
      <td class="amount">${para(eski)}</td>
      <td class="amount">${para(yeni)}</td>
      <td class="text-end">${farkRozeti(yeni, eski, false)}</td>
    </tr>`;
  }

  $('#degisim-tablosu').html(kategoriIdleri('gider')
    .map(id => degisimSatiri(kategoriRozeti(id), EKIM_GIDERLERI[id], kategoriToplami(id))).join(''));
  $('#degisim-toplam').html(degisimSatiri('Toplam', ekim.gider, kasim.gider));

  // --- Değerlendirme yazıları ---
  const asanlar = limitiAsanlar();
  $('#genel-durum').text(`Kasım ayında ${para(kasim.gelir)} gelir ve ${para(kasim.gider)} gider var. Tasarruf oranı ${tasarruf}.`);
  $('#dikkat').text(asanlar ? `Limiti aşan kategoriler: ${asanlar}.` : 'Bu ay limiti aşan kategori yok.');

  // --- Yazdır / PDF ---
  $('#yazdir').on('click', () => window.print());
});
