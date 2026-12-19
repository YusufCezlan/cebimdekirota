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
  return JSON.parse(localStorage.getItem(anahtar)) || ornek;
}

function kaydet(anahtar) {
  localStorage.setItem(anahtar, JSON.stringify(veri[anahtar]));
}

const veri = {
  islemler: oku('islemler', [...GECMIS_ISLEMLER, ...KASIM_ISLEMLERI]),
  limitler: oku('limitler', ORNEK_LIMITLER),
  hedefler: oku('hedefler', ORNEK_HEDEFLER),
  ay: localStorage.getItem('ay') || '2026-11' // Ekranda gösterilen ay
};

// --- Ay işlemleri (aylar "2026-11" biçimindedir) ---
// ayKaydir('2026-11', 2) sonucu '2027-01'
function ayKaydir(ay, fark) {
  const [yil, sira] = ay.split('-').map(Number);
  const tarih = new Date(yil, sira - 1 + fark, 1);
  return `${tarih.getFullYear()}-${String(tarih.getMonth() + 1).padStart(2, '0')}`;
}

// ayYaz('2026-11') sonucu 'Kasım 2026'
function ayYaz(ay) {
  return new Date(`${ay}-01T00:00`).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
}

// --- Hesaplamalar ---
function topla(sayilar) {
  return sayilar.reduce((toplam, sayi) => toplam + sayi, 0);
}

function yuzdeBul(parca, butun) {
  return butun > 0 ? (parca / butun) * 100 : 0;
}

function kategoriler(tur) {
  return Object.keys(KATEGORILER).filter(id => KATEGORILER[id].tur === tur);
}

function ayinIslemleri(ay = veri.ay) {
  return veri.islemler.filter(islem => islem.tarih.startsWith(ay));
}

// Kategori veya tür toplamı: ayToplami('market'), ayToplami('gider')
function ayToplami(ad, ay = veri.ay) {
  return topla(ayinIslemleri(ay)
    .filter(islem => islem.kategori === ad || KATEGORILER[islem.kategori].tur === ad)
    .map(islem => islem.tutar));
}

// Yüzdeye göre çubuğun rengi ve durum yazısı
function limitDurumu(yuzde) {
  if (yuzde > 100) return { renk: 'is-over', yazi: 'Aşıldı' };
  if (yuzde >= 90) return { renk: 'is-warn', yazi: 'Sınırda' };
  return { renk: 'is-ok', yazi: 'Rahat' };
}
