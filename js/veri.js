/* veri.js | Örnek veriler, tarayıcıda saklama ve hesaplama fonksiyonları */

// --- Kategoriler (gun: örnek geçmiş kayıtlarının ayın kaçında olduğu) ---
const KATEGORILER = {
  kira:       { ad: 'Kira / Konut', tur: 'gider', grup: 'zorunlu', ikon: 'bi-house-door',       gun: '05' },
  market:     { ad: 'Market',       tur: 'gider', grup: 'gunluk',  ikon: 'bi-basket',           gun: '12' },
  ulasim:     { ad: 'Ulaşım',       tur: 'gider', grup: 'gunluk',  ikon: 'bi-bus-front',        gun: '08' },
  fatura:     { ad: 'Fatura',       tur: 'gider', grup: 'zorunlu', ikon: 'bi-lightning-charge', gun: '15' },
  eglence:    { ad: 'Eğlence',      tur: 'gider', grup: 'keyfi',   ikon: 'bi-controller',       gun: '20' },
  saglik:     { ad: 'Sağlık',       tur: 'gider', grup: 'zorunlu', ikon: 'bi-heart-pulse',      gun: '18' },
  diger:      { ad: 'Diğer',        tur: 'gider', grup: 'keyfi',   ikon: 'bi-three-dots',       gun: '25' },
  maas:       { ad: 'Maaş',         tur: 'gelir', ikon: 'bi-briefcase',   gun: '01' },
  freelans:   { ad: 'Freelans',     tur: 'gelir', ikon: 'bi-laptop',      gun: '14' },
  gelirdiger: { ad: 'Diğer gelir',  tur: 'gelir', ikon: 'bi-plus-circle', gun: '10' }
};

// --- Örnek veriler: geçmiş aylar (her kategori için aylık tek kayıt) ---
const GECMIS_AYLAR = {
  '2026-06': { maas: 32000, freelans: 6000,  kira: 9000, market: 5600, ulasim: 2200, fatura: 2400, eglence: 2500, saglik: 1300, diger: 1500 },
  '2026-07': { maas: 32000, freelans: 6000,  kira: 9000, market: 5900, ulasim: 2600, fatura: 2300, eglence: 3600, saglik: 1400, diger: 2000 },
  '2026-08': { maas: 32000, freelans: 8000,  gelirdiger: 1500, kira: 9000, market: 5200, ulasim: 1900, fatura: 2300, eglence: 2100, saglik: 1100, diger: 1300 },
  '2026-09': { maas: 32000, freelans: 7000,  kira: 9000, market: 5800, ulasim: 2300, fatura: 2700, eglence: 2600, saglik: 1200, diger: 1700 },
  '2026-10': { maas: 32000, freelans: 10000, gelirdiger: 2000, kira: 9000, market: 6100, ulasim: 2400, fatura: 3100, eglence: 3200, saglik: 1700, diger: 1800 }
};

const GECMIS_ISLEMLER = Object.entries(GECMIS_AYLAR).flatMap(([ay, tutarlar]) =>
  Object.entries(tutarlar).map(([kategori, tutar]) => ({
    id: `${ay}-${kategori}`,
    tarih: `${ay}-${KATEGORILER[kategori].gun}`,
    kategori: kategori,
    tutar: tutar,
    aciklama: KATEGORILER[kategori].ad
  }))
);

// --- Örnek veriler: Kasım 2026 ---
const KASIM_ISLEMLERI = [
  { id: 1,  tarih: '2026-11-01', kategori: 'maas',       tutar: 32000, aciklama: 'Kasım maaşı' },
  { id: 2,  tarih: '2026-11-03', kategori: 'gelirdiger', tutar: 1500,  aciklama: 'İkinci el satış' },
  { id: 3,  tarih: '2026-11-04', kategori: 'market',     tutar: 2400,  aciklama: 'Aylık market alışverişi' },
  { id: 4,  tarih: '2026-11-05', kategori: 'kira',       tutar: 9000,  aciklama: 'Kasım kirası' },
  { id: 5,  tarih: '2026-11-07', kategori: 'ulasim',     tutar: 1200,  aciklama: 'Aylık ulaşım aboneliği' },
  { id: 6,  tarih: '2026-11-08', kategori: 'fatura',     tutar: 650,   aciklama: 'İnternet faturası' },
  { id: 7,  tarih: '2026-11-10', kategori: 'saglik',     tutar: 900,   aciklama: 'Eczane' },
  { id: 8,  tarih: '2026-11-12', kategori: 'fatura',     tutar: 850,   aciklama: 'Elektrik faturası' },
  { id: 9,  tarih: '2026-11-14', kategori: 'eglence',    tutar: 1200,  aciklama: 'Konser bileti' },
  { id: 10, tarih: '2026-11-15', kategori: 'freelans',   tutar: 6500,  aciklama: 'Web tasarım projesi' },
  { id: 11, tarih: '2026-11-16', kategori: 'ulasim',     tutar: 900,   aciklama: 'İstanbulkart yükleme' },
  { id: 12, tarih: '2026-11-17', kategori: 'market',     tutar: 1600,  aciklama: 'Haftalık market alışverişi' },
  { id: 13, tarih: '2026-11-20', kategori: 'fatura',     tutar: 1200,  aciklama: 'Doğal gaz faturası' },
  { id: 14, tarih: '2026-11-22', kategori: 'diger',      tutar: 1200,  aciklama: 'Doğum günü hediyesi' },
  { id: 15, tarih: '2026-11-25', kategori: 'market',     tutar: 1400,  aciklama: 'Haftalık market alışverişi' },
  { id: 16, tarih: '2026-11-27', kategori: 'eglence',    tutar: 600,   aciklama: 'Sinema bileti' }
];

// --- Örnek limitler ve birikim hedefleri ---
const ORNEK_LIMITLER = { kira: 9000, market: 6000, ulasim: 2500, fatura: 3000, eglence: 1500, saglik: 1500, diger: 1500 };

const ORNEK_HEDEFLER = [
  { ad: 'Acil durum fonu', hedef: 60000, biriken: 27000 },
  { ad: 'Yeni bilgisayar', hedef: 35000, biriken: 31500 },
  { ad: 'Yaz tatili',      hedef: 20000, biriken: 5000 }
];

// --- Tarayıcıda saklama (localStorage) ---
function oku(anahtar, ornek) {
  const kayit = localStorage.getItem(anahtar);
  return kayit ? JSON.parse(kayit) : ornek;
}

const veri = {
  islemler: oku('islemler', KASIM_ISLEMLERI),
  limitler: oku('limitler', ORNEK_LIMITLER),
  hedefler: oku('hedefler', ORNEK_HEDEFLER),
  ay: localStorage.getItem('ay') || '2026-11' // Ekranda gösterilen ay
};

function kaydet(anahtar) {
  localStorage.setItem(anahtar, JSON.stringify(veri[anahtar]));
}

// Geçmiş aylar yalnızca ilk açılışta eklenir, silinen kayıtlar geri gelmez
if (!localStorage.getItem('gecmisEklendi')) {
  veri.islemler = [...GECMIS_ISLEMLER, ...veri.islemler];
  kaydet('islemler');
  localStorage.setItem('gecmisEklendi', 'evet');
}

// --- Ay işlemleri (aylar "2026-11" biçimindedir) ---
// ayKaydir('2026-11', 2) sonucu '2027-01'
function ayKaydir(ay, fark) {
  const [yil, sira] = ay.split('-').map(Number);
  const tarih = new Date(yil, sira - 1 + fark, 1);
  return `${tarih.getFullYear()}-${String(tarih.getMonth() + 1).padStart(2, '0')}`;
}

// ayYaz('2026-11') sonucu 'Kasım 2026'
function ayYaz(ay, bicim = 'long') {
  const [yil, sira] = ay.split('-').map(Number);
  return new Date(yil, sira - 1, 1).toLocaleDateString('tr-TR', { month: bicim, year: 'numeric' });
}

// Aynı günü son aya kadar tekrarlar. Kısa aylarda ayın son günü kullanılır
function aylikTarihler(ilkTarih, sonAy) {
  const gun = Number(ilkTarih.slice(8));
  const tarihler = [];

  for (let ay = ilkTarih.slice(0, 7); ay <= sonAy; ay = ayKaydir(ay, 1)) {
    const [yil, sira] = ay.split('-').map(Number);
    const sonGun = new Date(yil, sira, 0).getDate();
    tarihler.push(`${ay}-${String(Math.min(gun, sonGun)).padStart(2, '0')}`);
  }
  return tarihler;
}

// --- Hesaplamalar ---
function topla(sayilar) {
  return sayilar.reduce((toplam, sayi) => toplam + sayi, 0);
}

function yuzdeBul(parca, butun) {
  return butun > 0 ? (parca / butun) * 100 : 0;
}

function kategoriIdleri(tur) {
  return Object.keys(KATEGORILER).filter(id => KATEGORILER[id].tur === tur);
}

function ayinIslemleri(ay = veri.ay) {
  return veri.islemler.filter(islem => islem.tarih.startsWith(ay));
}

function kategoriToplami(id, ay = veri.ay) {
  return topla(ayinIslemleri(ay).filter(islem => islem.kategori === id).map(islem => islem.tutar));
}

function turToplami(tur, ay = veri.ay) {
  return topla(kategoriIdleri(tur).map(id => kategoriToplami(id, ay)));
}

// Seçili ayın sonuna kadarki tüm gelirler eksi giderler
function aySonuBakiyesi() {
  return topla(veri.islemler
    .filter(islem => islem.tarih.slice(0, 7) <= veri.ay)
    .map(islem => KATEGORILER[islem.kategori].tur === 'gelir' ? islem.tutar : -islem.tutar));
}

// --- Limit kontrolü ---
// Limiti aşan kategorilerin adları: "Eğlence, Market"
function limitiAsanlar() {
  return kategoriIdleri('gider')
    .filter(id => kategoriToplami(id) > veri.limitler[id])
    .map(id => KATEGORILER[id].ad)
    .join(', ');
}

// Yüzdeye göre çubuk rengi, rozet rengi ve durum yazısı
function limitDurumu(yuzde) {
  if (yuzde > 100) return { cubuk: 'is-over', rozet: 'is-bad', yazi: 'Aşıldı' };
  if (yuzde === 100) return { cubuk: 'is-warn', rozet: 'is-warn', yazi: 'Limit doldu' };
  if (yuzde >= 90) return { cubuk: 'is-warn', rozet: 'is-warn', yazi: 'Yaklaşıyor' };
  return { cubuk: 'is-ok', rozet: 'is-good', yazi: 'Rahat' };
}
