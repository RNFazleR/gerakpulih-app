// ============================================================
// PARSER BARIS DATA DARI FIRMWARE. Kalau format firmware berubah, cukup ubah di sini.
//
// Format 1 (Serial Plotter, kode uji baca_dua_bno055.ino / baca_dua_mpu6050.ino):
//     paha:-3.12,betis:-70.45,lutut:67.33
// Format 2 (ringkas, usulan untuk BLE):
//     a=67.3;r=6;b=80;ev=nyeri        a=sudut lutut, r=repetisi, b=baterai %, ev=kejadian
// Baris info firmware (diawali ">>"): cuma ">> Kalibrasi selesai" yang dipakai -> ev 'kal-ok'.
// ============================================================

const ALIAS = { a: 'lutut', r: 'rep', b: 'bat' };

export function parseLine(raw) {
  const line = String(raw ?? '').trim();
  if (!line) return null;
  if (line.startsWith('>>')) return line.toLowerCase().includes('kalibrasi selesai') ? { ev: 'kal-ok' } : null;

  const out = {};
  for (const part of line.split(/[,;]/)) {
    const m = part.match(/^\s*([A-Za-z_]+)\s*[:=]\s*(.+?)\s*$/);
    if (!m) continue;
    const key = ALIAS[m[1].toLowerCase()] ?? m[1].toLowerCase();
    if (key === 'ev') { out.ev = m[2].toLowerCase(); continue; }
    const n = parseFloat(m[2]);
    if (Number.isFinite(n)) out[key] = n;
  }
  return Object.keys(out).length ? out : null;
}
