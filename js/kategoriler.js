/* kategoriler.js | Halka grafikler, kategori listeleri ve kısa notlar */

$(function () {
  // --- Halka grafik ve kategori listesi ---
  function dagilimiGoster(tur) {
    const toplam = turToplami(tur);
    const idler = siraliKategoriler(tur);
    let baslangic = 0;

    // Her kategori halkada kendi yüzdesi kadar yer kaplar
    const dilimler = idler.map(id => {
      const bitis = baslangic + yuzdeBul(kategoriToplami(id), toplam);
      const dilim = `var(--cat-${id}) ${baslangic}% ${bitis}%`;
      baslangic = bitis;
      return dilim;
    });
    const renkler = toplam > 0 ? dilimler.join(', ') : 'var(--track) 0% 100%';

    $(`#${tur}-halka`).css('--donut', `conic-gradient(${renkler})`);
    $(`#${tur}-toplam`).text(para(toplam));
    $(`#${tur}-liste`).html(idler.map(id => kategoriSatiri(id, toplam)).join(''));
  }

  dagilimiGoster('gider');
  dagilimiGoster('gelir');

  // --- Tutara göre sıralama ---
  const giderler = siraliKategoriler('gider');
  const enYuksek = kategoriToplami(giderler[0]);

  $('#siralama').html(giderler.map(id => `
    <div class="chart-hbar cat-${id}">
      <span>${KATEGORILER[id].ad}</span>
      ${cubuk(yuzdeBul(kategoriToplami(id), enYuksek))}
      <b>${para(kategoriToplami(id))}</b>
    </div>`).join(''));

  // --- Kısa notlar ---
  const degisim = id => yuzdeBul(kategoriToplami(id) - EKIM_GIDERLERI[id], EKIM_GIDERLERI[id]);
  const enAzalan = [...giderler].sort((a, b) => degisim(a) - degisim(b))[0];

  $('#en-yuksek').text(KATEGORILER[giderler[0]].ad);
  $('#en-yuksek-pay').text(yuzdeYaz(yuzdeBul(enYuksek, turToplami('gider'))));
  $('#en-azalan').text(KATEGORILER[enAzalan].ad);
  $('#en-azalan-fark').html(farkRozeti(kategoriToplami(enAzalan), EKIM_GIDERLERI[enAzalan], false));
  $('#limit-asan').text(limitiAsanlar() || 'Yok');
});
