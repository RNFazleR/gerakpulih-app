// ============================================================
// ATURAN STATUS PASIEN DI DASHBOARD (berbasis aturan, tanpa AI).
// Angka ambang ada di config.js (STATUS). Keputusan tetap di fisioterapis.
// ============================================================
import { STATUS } from './config.js';
import { selisihHari } from '../lib/util.js';

export const STATUS_INFO = {
  hubungi: { label: 'Perlu dihubungi', warna: 'red', urut: 0, grup: 'perhatian' },
  perhatian: { label: 'Perhatian', warna: 'amber', urut: 1, grup: 'perhatian' },
  siap: { label: 'Siap naik program', warna: 'blue', urut: 2, grup: 'siap' },
  sesuai: { label: 'Sesuai program', warna: 'green', urut: 3, grup: 'sesuai' },
};

/** Hari penuh tanpa latihan sebelum hari ini (latihan 22 Nov, hari ini 26 Nov -> 3 hari). */
export const hariTanpaLatihan = (latihanTerakhir, hariIni) => Math.max(0, selisihHari(latihanTerakhir, hariIni) - 1);

/**
 * p: { latihanTerakhir, kepatuhanMinggu, nyeriTerakhir, nyeriSebelumnya?, sudutTrend, sudutMaks, target }
 * -> { status, alasan }
 */
export function hitungStatus(p, hariIni) {
  const tanpa = hariTanpaLatihan(p.latihanTerakhir, hariIni);
  if (tanpa >= STATUS.hariTanpaLatihanMaks) {
    return { status: 'hubungi', alasan: `${tanpa} hari tidak latihan` };
  }
  if (p.nyeriTerakhir >= STATUS.nyeriPerhatian && p.nyeriSebelumnya !== undefined && p.nyeriTerakhir > p.nyeriSebelumnya) {
    return { status: 'perhatian', alasan: `Nyeri naik (${p.nyeriTerakhir}/10)` };
  }
  if (p.sudutTrend === 'turun') {
    return { status: 'perhatian', alasan: 'Sudut maks turun' };
  }
  if (p.sudutMaks >= p.target && p.kepatuhanMinggu >= STATUS.kepatuhanMinSiapNaik && p.nyeriTerakhir <= STATUS.nyeriMaksSiapNaik) {
    const kata = p.sudutMaks > p.target ? 'lewat' : 'capai';
    return { status: 'siap', alasan: `Sudut maks ${p.sudutMaks}°, ${kata} target ${p.target}°` };
  }
  return { status: 'sesuai', alasan: p.alasan || 'Tidak ada' };
}

/** Urutkan dari yang paling perlu perhatian (urutan asli dipertahankan di grup yang sama). */
export const urutkanPasien = (list) => list
  .map((p, i) => ({ p, i }))
  .sort((a, b) => STATUS_INFO[a.p.status].urut - STATUS_INFO[b.p.status].urut || a.i - b.i)
  .map((x) => x.p);

/** Kalimat "Saran sistem" di Detail Pasien. */
export function saranSistem(p, riwayat, kepatuhan) {
  const awal = riwayat[0]?.sudutMaks, akhir = riwayat.at(-1)?.sudutMaks;
  const hariLatihan = kepatuhan.filter((k) => k.sesi > 0).length;
  switch (p.status) {
    case 'siap':
      return `Sudut maks naik dari ${awal}° ke ${akhir}° dalam ${kepatuhan.length} hari, sudah ${akhir > p.target ? 'lewat' : 'capai'} target ${p.target}°. Nyeri terakhir ${p.nyeriTerakhir}/10, kepatuhan ${hariLatihan} dari ${kepatuhan.length} hari. Pertimbangkan menaikkan target.`;
    case 'hubungi':
      return `${p.alasan}. Kepatuhan minggu ini ${p.kepatuhanMinggu}/7. Pertimbangkan menghubungi pasien untuk menanyakan kendalanya.`;
    case 'perhatian':
      if (p.alasan.startsWith('Nyeri')) return `Nyeri naik dari ${p.nyeriSebelumnya}/10 ke ${p.nyeriTerakhir}/10. Pertimbangkan meninjau intensitas latihan atau menghubungi pasien.`;
      return `Sudut maks terakhir ${akhir}°, turun dari sesi sebelumnya. Pertimbangkan mengecek teknik latihan atau pemasangan alat.`;
    default:
      return `Perkembangan sesuai program. Sudut maks ${akhir}° dari target ${p.target}°, kepatuhan ${hariLatihan} dari ${kepatuhan.length} hari. Belum ada tindakan yang disarankan.`;
  }
}
