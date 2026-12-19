/* kategoriler.js | Gider ve gelir için halka grafik ve kategori listesi */

$(function () {
  function dagilimiGoster(tur) {
    const toplam = ayToplami(tur);
    let bitis = 0;

    // Her kategori halkada kendi yüzdesi kadar yer kaplar
    const dilimler = kategoriler(tur).map(id => {
      const baslangic = bitis;
      bitis += yuzdeBul(ayToplami(id), toplam);
      return `var(--cat-${id}) ${baslangic}% ${bitis}%`;
    });
    const renkler = toplam > 0 ? dilimler.join(', ') : 'var(--track) 0% 100%';

    $(`#${tur}-halka`).css('--donut', `conic-gradient(${renkler})`);
    $(`#${tur}-toplam`).text(para(toplam));
    $(`#${tur}-liste`).html(kategoriListesi(tur));
  }

  aySeciciyiBaslat(() => {
    dagilimiGoster('gider');
    dagilimiGoster('gelir');
  });
});
