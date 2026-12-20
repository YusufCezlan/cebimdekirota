/* veri.js | Örnek senaryo, tarayıcıda saklama ve hesaplama fonksiyonları */

// --- Kategoriler (grup: Bütçe sayfasındaki filtre butonları için) ---
const KATEGORILER = {
  kira:       { ad: 'Kira / Konut', tur: 'gider', grup: 'zorunlu' },
  market:     { ad: 'Market',       tur: 'gider', grup: 'gunluk' },
  ulasim:     { ad: 'Ulaşım',       tur: 'gider', grup: 'gunluk' },
  fatura:     { ad: 'Fatura',       tur: 'gider', grup: 'zorunlu' },
  eglence:    { ad: 'Eğlence',      tur: 'gider', grup: 'keyfi' },
  saglik:     { ad: 'Sağlık',       tur: 'gider', grup: 'zorunlu' },
  diger:      { ad: 'Diğer',        tur: 'gider', grup: 'keyfi' },
  maas:       { ad: 'Maaş',         tur: 'gelir' },
  freelans:   { ad: 'Freelans',     tur: 'gelir' },
  gelirdiger: { ad: 'Diğer gelir',  tur: 'gelir' }
};

// --- İçinde bulunulan ay ("2026-12" biçimi). Site bu ayda ve boş açılır ---
const BU_AY = new Date().toLocaleDateString('sv-SE').slice(0, 7);

// --- Örnek senaryo: bir ayın kayıtları (gun: ayın kaçı) ---
// sabit: true olanlar her ay aynı tutardır (maaş, kira, abonelik). Diğerleri aydan aya biraz değişir
const ORNEK_AY = [
  { gun: 1,  kategori: 'maas',     tutar: 32000, aciklama: 'Maaş', sabit: true },
  { gun: 1,  kategori: 'kira',     tutar: 9000,  aciklama: 'Ev kirası', sabit: true },
  { gun: 2,  kategori: 'market',   tutar: 850,   aciklama: 'Market alışverişi' },
  { gun: 3,  kategori: 'ulasim',   tutar: 1200,  aciklama: 'Aylık ulaşım aboneliği', sabit: true },
  { gun: 5,  kategori: 'fatura',   tutar: 650,   aciklama: 'İnternet faturası', sabit: true },
  { gun: 6,  kategori: 'eglence',  tutar: 280,   aciklama: 'Dizi platformu aboneliği', sabit: true },
  { gun: 8,  kategori: 'market',   tutar: 1300,  aciklama: 'Haftalık market alışverişi' },
  { gun: 10, kategori: 'saglik',   tutar: 620,   aciklama: 'Eczane' },
  { gun: 12, kategori: 'fatura',   tutar: 800,   aciklama: 'Elektrik faturası' },
  { gun: 13, kategori: 'diger',    tutar: 450,   aciklama: 'Kırtasiye' },
  { gun: 14, kategori: 'eglence',  tutar: 450,   aciklama: 'Arkadaşlarla yemek' },
  { gun: 15, kategori: 'freelans', tutar: 6500,  aciklama: 'Web tasarım işi ödemesi' },
  { gun: 16, kategori: 'market',   tutar: 1200,  aciklama: 'Haftalık market alışverişi' },
  { gun: 18, kategori: 'ulasim',   tutar: 600,   aciklama: 'Taksi' },
  { gun: 20, kategori: 'fatura',   tutar: 900,   aciklama: 'Doğal gaz faturası' },
  { gun: 21, kategori: 'eglence',  tutar: 280,   aciklama: 'Sinema bileti' },
  { gun: 22, kategori: 'diger',    tutar: 800,   aciklama: 'Doğum günü hediyesi' },
  { gun: 23, kategori: 'market',   tutar: 1050,  aciklama: 'Haftalık market alışverişi' },
  { gun: 25, kategori: 'fatura',   tutar: 280,   aciklama: 'Su faturası' },
  { gun: 26, kategori: 'saglik',   tutar: 400,   aciklama: 'Diş kontrolü' },
  { gun: 27, kategori: 'eglence',  tutar: 370,   aciklama: 'Konser bileti' },
  { gun: 28, kategori: 'market',   tutar: 800,   aciklama: 'Market alışverişi' }
];

// Son 6 ayın harcama düzeyi, eskiden yeniye. 1 = normal ay, 1.15 = %15 fazla harcanan ay
// Sonuncusu içinde bulunulan aydır
const ORNEK_AY_CARPANLARI = [0.9, 1.1, 0.95, 1.05, 1.15, 1];

// Örnek senaryonun kayıtları. "ornek" işareti, kullanıcının kendi kayıtlarından ayırır
function ornekIslemler() {
  const bugun = new Date().getDate();
  const islemler = [];

  ORNEK_AY_CARPANLARI.forEach((carpan, sira) => {
    const ay = ayKaydir(BU_AY, sira - (ORNEK_AY_CARPANLARI.length - 1));

    ORNEK_AY.forEach((kayit, no) => {
      // İçinde bulunulan ayda henüz gelmemiş günlerin kaydı eklenmez
      if (ay === BU_AY && kayit.gun > bugun) return;

      islemler.push({
        id: `ornek-${ay}-${no}`,
        ornek: true,
        tarih: `${ay}-${String(kayit.gun).padStart(2, '0')}`,
        kategori: kayit.kategori,
        // Değişken tutarlar çarpanla çarpılır ve 10 liraya yuvarlanır
        tutar: kayit.sabit ? kayit.tutar : Math.round(kayit.tutar * carpan / 10) * 10,
        aciklama: kayit.aciklama
      });
    });
  });

  return islemler;
}

// --- Başlangıç aylık limitleri ---
const ORNEK_LIMITLER = { kira: 9000, market: 6000, ulasim: 2500, fatura: 3000, eglence: 1500, saglik: 1500, diger: 1500 };

// --- Tarayıcıda saklama (localStorage) ---
function oku(anahtar, ornek) {
  return JSON.parse(localStorage.getItem(anahtar)) || ornek;
}

function kaydet(anahtar) {
  localStorage.setItem(anahtar, JSON.stringify(veri[anahtar]));
}

const veri = {
  islemler: oku('islemler', []), // Kayıt yoksa boş başlar
  limitler: oku('limitler', ORNEK_LIMITLER),
  ay: localStorage.getItem('ay') || BU_AY // Ekranda gösterilen ay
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
