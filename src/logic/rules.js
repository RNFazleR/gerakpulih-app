// ============================================================
// ATURAN STATUS PASIEN DI DASHBOARD (berbasis aturan, tanpa AI).
// Angka ambang ada di config.js (STATUS). Keputusan tetap di fisioterapis.
// ============================================================
import { STATUS } from './config.js';
import { selisihHari, fmtTgl } from '../lib/util.js';

export const STATUS_INFO = {
  hubungi: { label: 'Perlu dihubungi', warna: 'red', urut: 0, grup: 'perhatian' },
  perhatian: { label: 'Perhatian', warna: 'amber', urut: 1, grup: 'perhatian' },
  siap: { label: 'Siap naik program', warna: 'blue', urut: 2, grup: 'siap' },
  ditangani: { label: 'Sudah ditangani', warna: 'neutral', urut: 3, grup: 'ditangani' },
  sesuai: { label: 'Sesuai program', warna: 'green', urut: 4, grup: 'sesuai' },
};

/**
 * Hasil tindak lanjut yang dicatat fisioterapis. selesai: true = status merah/kuning jadi
 * "Sudah ditangani" sampai ada pemicu baru (laporan nyeri baru, sesi baru, dst).
 */
export const HASIL_TINDAK_LANJUT = {
  aman: { label: 'Sudah dihubungi, kondisi aman', selesai: true },
  disesuaikan: { label: 'Sudah dihubungi, program akan disesuaikan', selesai: true },
  'tidak-angkat': { label: 'Belum tersambung (tidak diangkat)', selesai: false },
};

/** Hari penuh tanpa latihan sebelum hari ini (latihan 22 Nov, hari ini 26 Nov -> 3 hari). */
export const hariTanpaLatihan = (latihanTerakhir, hariIni) => Math.max(0, selisihHari(latihanTerakhir, hariIni) - 1);

/** "hari ini" / "kemarin" / "12 Des" */
export const kapan = (tanggal, hariIni) => {
  const d = selisihHari(tanggal, hariIni);
  return d === 0 ? 'hari ini' : d === 1 ? 'kemarin' : fmtTgl(tanggal);
};

/**
 * p: { latihanTerakhir, kepatuhanMinggu, nyeriTerakhir, nyeriSebelumnya?, nyeriTinggi?, sesiDihentikan?,
 *      sudutTrend, sudutMaks, target, sudutMeragukan? }
 * -> { status, alasan, pemicu }
 * pemicu = kunci tetap untuk kejadian yang memicu status (tidak ikut berubah saat "hari ini" jadi
 * "kemarin"), dipakai untuk mencocokkan catatan tindak lanjut fisioterapis.
 */
export function hitungStatus(p, hariIni) {
  // Keselamatan dulu: nyeri tinggi tetap tanda bahaya walaupun lebih rendah dari laporan sebelumnya.
  if (p.nyeriTinggi) {
    const n = p.nyeriTinggi;
    return { status: 'hubungi', alasan: `Nyeri tinggi ${n.skala}/10 ${kapan(n.tanggal, hariIni)}`, pemicu: `nyeri-tinggi:${n.id ?? `${n.tanggal} ${n.waktu ?? ''}`}` };
  }
  const tanpa = hariTanpaLatihan(p.latihanTerakhir, hariIni);
  if (tanpa >= STATUS.hariTanpaLatihanMaks) {
    return { status: 'hubungi', alasan: `${tanpa} hari tidak latihan`, pemicu: `absen:${p.latihanTerakhir}` };
  }
  if (p.nyeriTerakhir >= STATUS.nyeriPerhatian && p.nyeriSebelumnya !== undefined && p.nyeriTerakhir > p.nyeriSebelumnya) {
    return { status: 'perhatian', alasan: `Nyeri naik (${p.nyeriTerakhir}/10)`, pemicu: `nyeri-naik:${p.nyeriSebelumnya}>${p.nyeriTerakhir}:${p.latihanTerakhir}` };
  }
  if (p.sesiDihentikan) {
    return { status: 'perhatian', alasan: `Sesi dihentikan karena nyeri ${kapan(p.sesiDihentikan.tanggal, hariIni)}`, pemicu: `henti:${p.sesiDihentikan.tanggal}` };
  }
  if (p.sudutMeragukan) {
    return { status: 'perhatian', alasan: 'Data sudut perlu dicek', pemicu: `ragu:${p.latihanTerakhir}` };
  }
  if (p.sudutTrend === 'turun') {
    return { status: 'perhatian', alasan: 'Sudut maks turun', pemicu: `turun:${p.sudutMaks}:${p.latihanTerakhir}` };
  }
  if (p.sudutMaks >= p.target && p.kepatuhanMinggu >= STATUS.kepatuhanMinSiapNaik && p.nyeriTerakhir <= STATUS.nyeriMaksSiapNaik) {
    const kata = p.sudutMaks > p.target ? 'lewat' : 'capai';
    return { status: 'siap', alasan: `Sudut maks ${p.sudutMaks}°, ${kata} target ${p.target}°`, pemicu: `siap:${p.sudutMaks}:${p.target}` };
  }
  return { status: 'sesuai', alasan: '', pemicu: null };
}

/** Urutkan dari yang paling perlu perhatian (urutan asli dipertahankan di grup yang sama). */
export const urutkanPasien = (list) => list
  .map((p, i) => ({ p, i }))
  .sort((a, b) => STATUS_INFO[a.p.status].urut - STATUS_INFO[b.p.status].urut || a.i - b.i)
  .map((x) => x.p);

/** Kalimat "Saran sistem" di Detail Pasien. riwayat boleh berisi titik meragukan; yang dipakai hanya yang wajar. */
export function saranSistem(p, riwayat, kepatuhan, hariIni) {
  const ragu = riwayat.filter((r) => r.meragukan);
  const teksRagu = ragu.length
    ? ` Catatan: ${ragu.map((r) => `${r.sudutMaks}° (${fmtTgl(r.tanggal)})`).join(', ')} tidak wajar dan tidak dipakai; cek pemasangan atau kalibrasi alat.`
    : '';
  return saranUtama(p, riwayat.filter((r) => !r.meragukan), kepatuhan, hariIni) + teksRagu;
}

function saranUtama(p, riwayat, kepatuhan, hariIni) {
  const awal = riwayat[0]?.sudutMaks, akhir = riwayat.at(-1)?.sudutMaks;
  const hariLatihan = kepatuhan.filter((k) => k.sesi > 0).length;
  if (p.status === 'ditangani') {
    const t = p.ditangani;
    return `${p.alasanAsli}: sudah ditangani ${t.tanggal === hariIni ? '' : `${kapan(t.tanggal, hariIni)} `}pukul ${t.waktu}, ${HASIL_TINDAK_LANJUT[t.hasil].label.toLowerCase()}${t.catatan ? ` ("${t.catatan}")` : ''}. Sistem akan menandai lagi kalau ada data baru yang perlu perhatian.`;
  }
  if (p.nyeriTinggi) {
    const n = p.nyeriTinggi;
    const konteks = [n.waktu && `pukul ${n.waktu}`, n.namaLatihan ? `saat ${n.namaLatihan}` : 'di luar sesi'].filter(Boolean).join(' ');
    return `Pasien melaporkan nyeri ${n.skala}/10 ${kapan(n.tanggal, hariIni)} ${konteks}. Pertimbangkan menghubungi pasien secepatnya dan meninjau intensitas latihan sebelum sesi berikutnya.`;
  }
  if (p.status === 'perhatian' && p.sesiDihentikan) {
    return `Sesi ${p.sesiDihentikan.namaLatihan} ${kapan(p.sesiDihentikan.tanggal, hariIni)} dihentikan karena nyeri ${p.sesiDihentikan.nyeri}/10. Pertimbangkan menanyakan kondisi pasien.`;
  }
  if (p.status === 'perhatian' && p.sudutMeragukan) {
    return `Sudut terakhir dari alat tidak wajar, jadi status dihitung dari sesi sebelumnya (${akhir ?? '-'}°). Pertimbangkan meminta pasien memasang ulang dan mengkalibrasi alat.`;
  }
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
