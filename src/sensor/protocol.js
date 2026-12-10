// ============================================================
// PARSER BARIS DATA DARI FIRMWARE. Kalau format firmware berubah, cukup ubah di sini.
//
// Format 1 (firmware GerakPulih di YD-ESP32-23, 2x per detik):
//     Lutut:   42.0 deg | Target:  40 | Maks:  50 | Rep: 3/10 | Kec:    12 deg/s | latihan
//     Selama status "kalibrasi"/"belum kalibrasi" sudutnya masih mentah -> ditandai mentah.
// Format 2 (Serial Plotter, kode uji lama):
//     paha:-3.12,betis:-70.45,lutut:67.33
// Format 3 (ringkas, dipakai jalur BLE, firmware/gerakpulih_ble):
//     a=67.3;r=6;b=80;ev=nyeri        a=sudut lutut, r=repetisi, b=baterai %, ev=kejadian
//     a=170.2;m=1                     m=1: sudut mentah, alat sedang kalibrasi
//     ev=kal-ok | ev=nyeri | ev=imu-gagal
// Baris khusus firmware:
//     ">> Kalibrasi selesai..."  -> ev 'kal-ok'
//     ">> NYERI ke-1 ..."        -> ev 'nyeri' (tombol nyeri di alat)
//     "=== GerakPulih ..."       -> ev 'boot' (alat baru nyala / di-reset)
//     "IMU ...: TIDAK TERDETEKSI" -> ev 'imu-gagal', imu: ['betis', ...]
// ============================================================

const ALIAS = { a: 'lutut', r: 'rep', b: 'bat', m: 'mentah' };

export function parseLine(raw) {
  const line = String(raw ?? '').trim();
  if (!line) return null;
  const lower = line.toLowerCase();
  if (line.startsWith('>>')) {
    if (lower.includes('kalibrasi selesai')) return { ev: 'kal-ok' };
    if (lower.includes('nyeri ke-')) return { ev: 'nyeri' };
    return null;
  }
  if (line.startsWith('===')) return { ev: 'boot' };
  if (lower.includes('tidak terdeteksi')) {
    const imu = line.split('|').filter((s) => /tidak terdeteksi/i.test(s))
      .map((s) => s.match(/IMU\s+(\w+)/i)?.[1]?.toLowerCase()).filter(Boolean);
    return { ev: 'imu-gagal', imu };
  }

  const out = {};
  for (const part of line.split(/[,;|]/)) {
    const m = part.match(/^\s*([A-Za-z_]+)\s*[:=]\s*(.+?)\s*$/);
    if (!m) {
      if (/kalibrasi/i.test(part)) out.mentah = true;
      continue;
    }
    const key = ALIAS[m[1].toLowerCase()] ?? m[1].toLowerCase();
    if (key === 'ev') { out.ev = m[2].toLowerCase(); continue; }
    const n = parseFloat(m[2]);
    if (Number.isFinite(n)) out[key] = n;
  }
  return Object.keys(out).length ? out : null;
}
