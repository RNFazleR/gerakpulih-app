// ============================================================
// PARSER BARIS DATA DARI FIRMWARE. Kalau format firmware berubah, cukup ubah di sini.
//
// Format 1 (Serial Plotter, kode uji baca_dua_bno055.ino / baca_dua_mpu6050.ino):
//     paha:-3.12,betis:-70.45,lutut:67.33
// Format 2 (ringkas, usulan untuk BLE):
//     a=67.3;r=6;b=80;ev=nyeri        a=sudut lutut, r=repetisi, b=baterai %, ev=kejadian
// Baris info firmware (diawali ">>"):
//     >> Kalibrasi selesai            -> ev 'kal-ok'
//     >> Format plotter ON / OFF      -> ev 'plotter-on' / 'plotter-off'
// ============================================================

const ALIAS = { a: 'lutut', knee: 'lutut', r: 'rep', b: 'bat', battery: 'bat' };

export function parseLine(raw) {
  const line = String(raw ?? '').trim();
  if (!line) return null;

  if (line.startsWith('>>')) {
    const t = line.slice(2).trim().toLowerCase();
    if (t.includes('kalibrasi selesai')) return { ev: 'kal-ok', info: line };
    if (t.includes('plotter on')) return { ev: 'plotter-on', info: line };
    if (t.includes('plotter off')) return { ev: 'plotter-off', info: line };
    return { info: line };
  }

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

export function makeSample(d) {
  return { t: Date.now(), lutut: d.lutut, paha: d.paha, betis: d.betis, rep: d.rep, ev: d.ev };
}
