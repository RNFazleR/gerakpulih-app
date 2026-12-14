// ============================================================
// ANGKA-ANGKA YANG GAMPANG DIUBAH TIM
// (semua masih usulan; cocokkan dengan PRD / dosen / fisioterapis)
// ============================================================

// Hitung repetisi (mirip firmware: histeresis REP_TARGET_DEG / REP_RETURN_DEG)
export const REP = {
  sudutKembali: 10,      // repetisi selesai kalau lutut balik di bawah sudut ini (= BATAS_LURUS di firmware)
  sudutMulai: 15,        // gerakan dianggap mulai setelah lewat sudut ini (harus di bawah target terkecil, 30°)
  toleransiTarget: 3,    // dianggap capai target kalau puncak >= target - toleransi
  durasiMinMs: 1500,     // lebih cepat dari ini = "terlalu cepat", tidak dihitung
  skalaGauge: 130,       // gauge & bar riwayat pakai skala 0-130 derajat (dari desain)
};

// Pita skala nyeri NRS 0-10 di layar Lapor Nyeri.
// "ringan" dan "tinggi" teksnya dari desain Stitch. "sedang" belum ada di desain (usulan, cek ke dosen).
export const NYERI = [
  { max: 3, level: 'ringan', judul: 'Respons Normal', teks: 'Nyeri ringan. Boleh lanjut kalau terasa nyaman.', bolehLanjut: true },
  { max: 6, level: 'sedang', judul: 'Istirahat dulu', teks: 'Nyeri sedang. Istirahat sebentar, lanjut kalau sudah reda.', bolehLanjut: true },
  { max: 10, level: 'tinggi', judul: 'Sebaiknya berhenti dulu.', teks: 'Fisioterapismu akan diberi tahu.', protokol: 'Luruskan kaki perlahan dan istirahat. Kompres dingin 15 menit kalau perlu.', bolehLanjut: false },
];
export const pitaNyeri = (skala) => NYERI.find((p) => skala <= p.max);

// Aturan status di dashboard ("saran sistem" = aturan sederhana, tanpa AI)
export const STATUS = {
  nyeriHubungi: 7,            // ada laporan nyeri >= ini -> Perlu dihubungi (walau lebih rendah dari laporan sebelumnya)
  hariNyeriTinggi: 3,         // ... kalau laporannya dalam 3 hari terakhir (hari ini, kemarin, lusa kemarin)
  hariTanpaLatihanMaks: 3,   // >= ini -> Perlu dihubungi
  nyeriPerhatian: 5,          // nyeri terakhir >= ini dan naik -> Perhatian
  kepatuhanMinSiapNaik: 5,    // dari 7 hari
  nyeriMaksSiapNaik: 3,
};

// Cek kewajaran sudut lutut dari alat. Nilai di luar ini kemungkinan alat bergeser / kalibrasi salah:
// ditandai "perlu dicek" dan TIDAK dipakai untuk status, saran, dan kenaikan total.
export const DATA_SUDUT = {
  min: 0,                     // derajat
  max: 150,                   // tekukan lutut di atas ini tidak masuk akal untuk pasien pasca operasi
  loncatanMaks: 25,           // naik/turun lebih dari ini dibanding sesi wajar sebelumnya = mencurigakan
};
