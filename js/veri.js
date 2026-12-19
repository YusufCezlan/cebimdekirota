/* veri.js | Örnek veriler, tarayıcıda saklama ve hesaplama fonksiyonları */

// --- Kategoriler ---
const KATEGORILER = {
  kira:       { ad: 'Kira / Konut', tur: 'gider', grup: 'zorunlu', ikon: 'bi-house-door' },
  market:     { ad: 'Market',       tur: 'gider', grup: 'gunluk',  ikon: 'bi-basket' },
  ulasim:     { ad: 'Ulaşım',       tur: 'gider', grup: 'gunluk',  ikon: 'bi-bus-front' },
  fatura:     { ad: 'Fatura',       tur: 'gider', grup: 'zorunlu', ikon: 'bi-lightning-charge' },
  eglence:    { ad: 'Eğlence',      tur: 'gider', grup: 'keyfi',   ikon: 'bi-controller' },
  saglik:     { ad: 'Sağlık',       tur: 'gider', grup: 'zorunlu', ikon: 'bi-heart-pulse' },
  diger:      { ad: 'Diğer',        tur: 'gider', grup: 'keyfi',   ikon: 'bi-three-dots' },
  maas:       { ad: 'Maaş',         tur: 'gelir', ikon: 'bi-briefcase' },
  freelans:   { ad: 'Freelans',     tur: 'gelir', ikon: 'bi-laptop' },
  gelirdiger: { ad: 'Diğer gelir',  tur: 'gelir', ikon: 'bi-plus-circle' }
};

// --- Örnek veriler (Kasım 2026) ---
const ORNEK_ISLEMLER = [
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

const ORNEK_LIMITLER = { kira: 9000, market: 6000, ulasim: 2500, fatura: 3000, eglence: 1500, saglik: 1500, diger: 1500 };

const ORNEK_HEDEFLER = [
  { ad: 'Acil durum fonu', hedef: 60000, biriken: 27000 },
  { ad: 'Yeni bilgisayar', hedef: 35000, biriken: 31500 },
  { ad: 'Yaz tatili',      hedef: 20000, biriken: 5000 }
];

// --- Geçmiş aylar (rapor ve karşılaştırma için sabit) ---
const DEVREDEN_BAKIYE = 31450;

const GECMIS_AYLAR = [
  { ad: 'Haziran', gelir: 38000, gider: 24500 },
  { ad: 'Temmuz',  gelir: 38000, gider: 26800 },
  { ad: 'Ağustos', gelir: 41500, gider: 22900 },
  { ad: 'Eylül',   gelir: 39000, gider: 25300 },
  { ad: 'Ekim',    gelir: 44000, gider: 27300 }
];

const EKIM_GIDERLERI = { kira: 9000, market: 6100, ulasim: 2400, fatura: 3100, eglence: 3200, saglik: 1700, diger: 1800 };

// --- Tarayıcıda saklama (localStorage) ---
function oku(anahtar, ornek) {
  const kayit = localStorage.getItem(anahtar);
  return kayit ? JSON.parse(kayit) : ornek;
}

const veri = {
  islemler: oku('islemler', ORNEK_ISLEMLER),
  limitler: oku('limitler', ORNEK_LIMITLER),
  hedefler: oku('hedefler', ORNEK_HEDEFLER)
};

function kaydet(anahtar) {
  localStorage.setItem(anahtar, JSON.stringify(veri[anahtar]));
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

function kategoriToplami(id) {
  return topla(veri.islemler.filter(islem => islem.kategori === id).map(islem => islem.tutar));
}

function turToplami(tur) {
  return topla(kategoriIdleri(tur).map(kategoriToplami));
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
