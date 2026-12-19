/* ortak.js | Tüm sayfalarda kullanılan yardımcı fonksiyonlar */

// --- Yazı biçimleri ---
function para(sayi) {
  return sayi.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
}

function yuzdeYaz(sayi) {
  return '%' + sayi.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
}

// Kullanıcının yazdığı metin HTML olarak çalışmasın
function guvenli(metin) {
  return $('<i>').text(metin).html();
}

// --- İlerleme çubuğu ---
function cubuk(yuzde, renk = '') {
  return `<div class="meter ${renk}" style="--value:${yuzde}" role="img" aria-label="${yuzdeYaz(yuzde)}"><span></span></div>`;
}

// --- Hesaplanan tablo satırı: kalan tutar, çubuk ve yüzde ---
function satiriHesapla($satir, hedef, tutar, renk, yazi) {
  const yuzde = yuzdeBul(tutar, hedef);
  $satir.find('.kalan').text(para(hedef - tutar));
  $satir.find('.ilerleme').html(`${cubuk(yuzde, renk)}<small>${yuzdeYaz(yuzde)} · ${yazi}</small>`);
}

// --- Rozetler ---
function kategoriRozeti(id) {
  return `<span class="badge-cat cat-${id}">${KATEGORILER[id].ad}</span>`;
}

// Önceki aya göre değişim. artisIyi: gelirde true, giderde false
function farkRozeti(yeni, eski, artisIyi) {
  if (yeni === eski) return '<span class="badge-delta is-neutral">Değişmedi</span>';
  if (eski === 0) return '<span class="badge-delta is-neutral">Yeni</span>';

  const artti = yeni > eski;
  const oran = yuzdeBul(Math.abs(yeni - eski), Math.abs(eski));
  return `<span class="badge-delta ${artti === artisIyi ? 'is-good' : 'is-bad'}">${yuzdeYaz(oran)} ${artti ? 'yüksek' : 'düşük'}</span>`;
}

// --- İşlem tablosu: seçili ayın kayıtları, yeniden eskiye ---
function islemSatirlari(adet, silButonu = '') {
  const islemler = ayinIslemleri().sort((a, b) => b.tarih.localeCompare(a.tarih)).slice(0, adet);
  if (islemler.length === 0) return '<tr><td colspan="6" class="text-center text-muted-2 py-4">Bu ay için kayıt yok.</td></tr>';

  return islemler.map(islem => {
    const { ad, tur } = KATEGORILER[islem.kategori];
    const tekrar = islem.seri ? ' <i class="bi bi-arrow-repeat" title="Her ay tekrarlanıyor"></i>' : '';

    return `<tr data-id="${islem.id}">
      <td>${islem.tarih.split('-').reverse().join('.')}</td>
      <td>${guvenli(islem.aciklama || ad)}${tekrar}</td>
      <td>${kategoriRozeti(islem.kategori)}</td>
      <td><span class="badge-tur is-${tur}">${tur === 'gelir' ? 'Gelir' : 'Gider'}</span></td>
      <td class="amount amount-${tur}">${tur === 'gelir' ? '+' : '-'}${para(islem.tutar)}</td>
      ${silButonu}
    </tr>`;
  }).join('');
}

// --- Kategori listesi: tutarı büyük olan önce gelir ---
function kategoriListesi(tur, adet) {
  return kategoriler(tur).sort((a, b) => ayToplami(b) - ayToplami(a)).slice(0, adet).map(id => {
    const pay = yuzdeBul(ayToplami(id), ayToplami(tur));

    return `<li class="cat-row cat-${id}">
      <span class="cat-name"><span class="dot"></span><i class="bi ${KATEGORILER[id].ikon}"></i>${KATEGORILER[id].ad}</span>
      <span class="cat-value">${para(ayToplami(id))} <small>${yuzdeYaz(pay)}</small></span>
      ${cubuk(pay)}
    </li>`;
  }).join('');
}

// --- Ay seçici ---
let sayfayiYenile; // Ay değişince çalışacak, her sayfanın kendi fonksiyonu

function ayiDegistir(ay) {
  veri.ay = ay;
  localStorage.setItem('ay', ay);

  // İlk kayıttan, son kaydın 12 ay sonrasına kadar tüm aylar
  const kayitAylari = [ay, ...veri.islemler.map(islem => islem.tarih.slice(0, 7))].sort();
  const sonAy = ayKaydir(kayitAylari.at(-1), 12);
  let secenekler = '';
  for (let secenek = kayitAylari[0]; secenek <= sonAy; secenek = ayKaydir(secenek, 1)) {
    secenekler += `<option value="${secenek}">${ayYaz(secenek)}</option>`;
  }

  $('#ay-listesi').html(secenekler).val(ay);
  $('.ay-adi').text(ayYaz(ay));
  $('.onceki-ay-adi').text(ayYaz(ayKaydir(ay, -1)));
  sayfayiYenile();
}

function aySeciciyiBaslat(yenile) {
  sayfayiYenile = yenile;
  $('#ay-listesi').on('change', function () { ayiDegistir(this.value); });
  $('.ay-butonu').on('click', function () { ayiDegistir(ayKaydir(veri.ay, $(this).data('fark'))); });
  ayiDegistir(veri.ay);
}

// --- Bildirim (Bootstrap Toast) ---
function bildir(mesaj, renk = 'success') {
  const $toast = $(`<div class="toast text-bg-${renk} border-0" role="status"><div class="toast-body">${mesaj}</div></div>`);
  $('#bildirimler').html($toast);
  new bootstrap.Toast($toast[0]).show();
}

// --- Yukarı çık butonu (jQuery fadeIn, fadeOut, animate) ---
$(window).on('scroll', () => {
  if ($(window).scrollTop() > 400) $('#yukari-cik').fadeIn(200);
  else $('#yukari-cik').fadeOut(200);
});

$('#yukari-cik').on('click', () => $('html').animate({ scrollTop: 0 }, 400));
