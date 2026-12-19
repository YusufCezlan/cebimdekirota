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

  // --- Tutara göre sıralama ---
  function siralamayiGoster() {
    const giderler = siraliKategoriler('gider');
    const enYuksek = kategoriToplami(giderler[0]);

    $('#siralama').html(giderler.map(id => `
      <div class="chart-hbar cat-${id}">
        <span>${KATEGORILER[id].ad}</span>
        ${cubuk(yuzdeBul(kategoriToplami(id), enYuksek))}
        <b>${para(kategoriToplami(id))}</b>
      </div>`).join(''));
  }

  // --- Kısa notlar ---
  function notlariGoster() {
    const oncekiAy = ayKaydir(veri.ay, -1);
    const enYuksek = siraliKategoriler('gider')[0];
    const pay = yuzdeBul(kategoriToplami(enYuksek), turToplami('gider'));

    // Geçen aya göre yüzde olarak en çok azalan kategori
    const degisim = id => yuzdeBul(kategoriToplami(id) - kategoriToplami(id, oncekiAy), kategoriToplami(id, oncekiAy));
    const enAzalan = kategoriIdleri('gider').sort((a, b) => degisim(a) - degisim(b))[0];
    const azalanVarMi = degisim(enAzalan) < 0;

    $('#en-yuksek').text(pay > 0 ? KATEGORILER[enYuksek].ad : 'Yok');
    $('#en-yuksek-pay').text(yuzdeYaz(pay));
    $('#en-azalan').text(azalanVarMi ? KATEGORILER[enAzalan].ad : 'Yok');
    $('#en-azalan-fark').html(azalanVarMi
      ? farkRozeti(kategoriToplami(enAzalan), kategoriToplami(enAzalan, oncekiAy), false)
      : 'azalan kategori yok');
    $('#limit-asan').text(limitiAsanlar() || 'Yok');
  }

  // --- Ay değiştikçe sayfayı yenile ---
  aySeciciyiBaslat(() => {
    dagilimiGoster('gider');
    dagilimiGoster('gelir');
    siralamayiGoster();
    notlariGoster();
  });
});
