// ============================================================
// DATA DUMMY GerakPulih
// Semua angka di sini contoh untuk demo (sesuai layar Stitch).
// Nanti bagian sesi & sudut diganti data asli dari alat (lihat src/sensor/).
// ============================================================

import { isoTgl, tambahHari, selisihHari } from '../lib/util.js';

export const FISIOTERAPIS = { nama: 'Dina', peran: 'Fisioterapis' };

// "Hari ini" = tanggal asli perangkat. Data dummy di bawah ditulis dengan anggapan hari ini
// 26 Nov 2026 (BASIS), lalu semua tanggalnya digeser sejauh selisih ke hari ini, jadi ceritanya
// tetap sama (grafik 14 hari terakhir, Pak Budi 3 hari tidak latihan, dst).
// Mau dikunci lagi ke tanggal storyboard: ganti jadi  export const DEMO_TODAY = BASIS;
const BASIS = '2026-11-26';
export const DEMO_TODAY = isoTgl(new Date());
const GESER = selisihHari(BASIS, DEMO_TODAY);
const tgl = (iso) => tambahHari(iso, GESER);

// Katalog latihan. metric = sudut yang dipakai untuk hitung repetisi.
export const LATIHAN = {
  heel_slide: {
    id: 'heel_slide', nama: 'Heel slide', icon: 'directions_walk',
    fokus: 'Fokus kelenturan lutut', deskripsi: 'Tekuk lutut sambil menggeser tumit',
    metric: 'lutut', targetBisaDiubah: true,
    keteranganTarget: 'Sudut tekuk lutut terbesar saat tumit ditarik.',
  },
  slr: {
    id: 'slr', nama: 'Straight leg raise', icon: 'accessibility',
    fokus: 'Kekuatan otot paha depan', deskripsi: 'Angkat kaki lurus',
    metric: 'paha', targetBisaDiubah: false, targetTetapLabel: 'Lutut lurus · 0° (tetap)',
  },
  sit_to_stand: {
    id: 'sit_to_stand', nama: 'Sit-to-stand', icon: 'airline_seat_recline_normal',
    fokus: 'Stabilitas berpindah posisi', deskripsi: 'Duduk ke berdiri dari kursi',
    metric: 'lutut', targetBisaDiubah: true,
    keteranganTarget: 'Sudut tekuk lutut saat duduk di kursi. Kursi lebih rendah = sudut lebih besar.',
  },
};

// Batas nilai stepper di Atur Program (dari desain).
export const BATAS = { set: [1, 5], repetisi: [1, 30], target: [0, 120], langkahTarget: 5 };

// 7 pasien di Daftar Pasien. telepon = nomor CONTOH (pola 0812-0000-00xx), bukan nomor asli. status dihitung ulang oleh src/logic/rules.js,
// field "alasan" di sini cuma cadangan kalau aturan belum menangkap apa-apa.
export const PASIEN = [
  { id: 'budi', tanggalOperasi: tgl('2026-11-16'), telepon: '0812-0000-0001', nama: 'Pak Budi', operasi: 'TKR', minggu: 2, usia: 61, sisi: 'kiri', latihanTerakhir: tgl('2026-11-22'), kepatuhanMinggu: 1, nyeriTerakhir: 4, sudutTrend: 'naik', sudutMaks: 64, target: 70 },
  { id: 'sari', tanggalOperasi: tgl('2026-10-26'), telepon: '0812-0000-0002', nama: 'Bu Sari', operasi: 'ACL', minggu: 5, usia: 34, sisi: 'kanan', latihanTerakhir: tgl('2026-11-25'), kepatuhanMinggu: 4, nyeriTerakhir: 6, nyeriSebelumnya: 3, sudutTrend: 'naik', sudutMaks: 104, target: 110 },
  { id: 'agus', tanggalOperasi: tgl('2026-11-09'), telepon: '0812-0000-0003', nama: 'Pak Agus', operasi: 'TKR', minggu: 3, usia: 58, sisi: 'kanan', latihanTerakhir: tgl('2026-11-25'), kepatuhanMinggu: 5, nyeriTerakhir: 3, sudutTrend: 'turun', sudutMaks: 78, target: 90 },
  { id: 'hendra', tanggalOperasi: tgl('2026-11-09'), telepon: '0812-0000-0004', nama: 'Pak Hendra', operasi: 'ACL', minggu: 3, usia: 52, sisi: 'kanan', latihanTerakhir: tgl('2026-11-25'), kepatuhanMinggu: 6, nyeriTerakhir: 2, sudutTrend: 'naik', sudutMaks: 36, target: 35, diagnosis: 'Pasca rekonstruksi ACL kanan' },
  { id: 'rina', tanggalOperasi: tgl('2026-10-19'), telepon: '0812-0000-0005', nama: 'Bu Rina', operasi: 'ACL', minggu: 6, usia: 29, sisi: 'kiri', latihanTerakhir: tgl('2026-11-25'), kepatuhanMinggu: 7, nyeriTerakhir: 1, sudutTrend: 'naik', sudutMaks: 112, target: 120 },
  { id: 'dwi', tanggalOperasi: tgl('2026-11-02'), telepon: '0812-0000-0006', nama: 'Pak Dwi', operasi: 'TKR', minggu: 4, usia: 66, sisi: 'kiri', latihanTerakhir: tgl('2026-11-24'), kepatuhanMinggu: 6, nyeriTerakhir: 2, sudutTrend: 'naik', sudutMaks: 88, target: 100 },
  { id: 'maya', tanggalOperasi: tgl('2026-10-05'), telepon: '0812-0000-0007', nama: 'Bu Maya', operasi: 'ACL', minggu: 8, usia: 41, sisi: 'kanan', latihanTerakhir: tgl('2026-11-25'), kepatuhanMinggu: 7, nyeriTerakhir: 0, sudutTrend: 'naik', sudutMaks: 118, target: 120 },
];

// Pasien yang dipakai di app pasien (demo satu orang).
export const PASIEN_APP_ID = 'hendra';

// Program awal Pak Hendra (sebelum fisioterapis menaikkan target).
// Target heel slide 35°: fase awal pasca operasi, kata dosen sekitar 30-40° (10 Des 2026).
export const PROGRAM_AWAL = {
  hendra: [
    { latihan: 'heel_slide', set: 3, repetisi: 10, target: 35 },
    { latihan: 'slr', set: 3, repetisi: 10, target: 0 },
    { latihan: 'sit_to_stand', set: 2, repetisi: 8, target: 90 },
  ],
};

// Sudut lutut maksimal per sesi Pak Hendra, 14 hari sebelum hari ini (grafik Detail Pasien).
export const RIWAYAT_SUDUT_HENDRA = [
  [tgl('2026-11-12'), 18], [tgl('2026-11-13'), 20], [tgl('2026-11-14'), 21], [tgl('2026-11-15'), 23],
  [tgl('2026-11-16'), 24], [tgl('2026-11-17'), 26], [tgl('2026-11-18'), 27], [tgl('2026-11-19'), 28],
  [tgl('2026-11-20'), 30], [tgl('2026-11-21'), 31], [tgl('2026-11-22'), 32], [tgl('2026-11-23'), 34],
  [tgl('2026-11-24'), 35], [tgl('2026-11-25'), 36],
].map(([tanggal, sudutMaks]) => ({ tanggal, sudutMaks }));

// Kepatuhan 14 hari sebelum hari ini (true = latihan).
export const KEPATUHAN_HENDRA = [
  true, true, true, true, false, true, true,
  true, true, true, false, true, true, true,
];

// Laporan nyeri lama (yang baru ditambah dari app pasien lewat store).
export const NYERI_HENDRA = [
  { tanggal: tgl('2026-11-25'), latihan: 'heel_slide', skala: 2 },
  { tanggal: tgl('2026-11-24'), latihan: 'sit_to_stand', skala: 3 },
  { tanggal: tgl('2026-11-22'), latihan: 'heel_slide', skala: 6 },
];
