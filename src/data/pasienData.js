// ============================================================
// DATA TURUNAN: gabungan data dummy (dummy.js) + hasil demo (store).
// Pak Hendra pakai data tetap dari desain; pasien lain digenerate (deterministik).
// Kalau nanti ada backend, cukup ganti isi fungsi-fungsi di file ini.
// ============================================================
import {
  PASIEN, PASIEN_APP_ID, PROGRAM_AWAL, LATIHAN, FISIOTERAPIS,
  RIWAYAT_SUDUT_HENDRA, KEPATUHAN_HENDRA, NYERI_HENDRA,
} from './dummy.js';
import { getState, update, hariIni } from '../lib/store.js';
import { tambahHari, isoTgl, fmtJam, clamp, selisihHari } from '../lib/util.js';
import { hitungStatus, HASIL_TINDAK_LANJUT } from '../logic/rules.js';
import { STATUS, DATA_SUDUT } from '../logic/config.js';

// ---------- angka acak yang selalu sama per pasien ----------
function acak(seedText) {
  let h = 1779033703;
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

// ---------- program ----------
function programDefault(p) {
  return [
    { latihan: 'heel_slide', set: 3, repetisi: 10, target: p.target },
    { latihan: 'slr', set: 3, repetisi: 10, target: 0 },
    { latihan: 'sit_to_stand', set: 2, repetisi: 8, target: 90 },
  ];
}

export const getPasienDasar = (id) => PASIEN.find((p) => p.id === id);

export function getProgram(id) {
  const s = getState();
  return s.program[id] ?? PROGRAM_AWAL[id] ?? programDefault(getPasienDasar(id));
}

export function getProgramSebelumnya(id) { return getState().programSebelumnya[id] ?? null; }

/** Bandingkan dua program -> daftar perubahan {latihan, field, dari, ke}. */
export function bandingkanProgram(lama, baru) {
  const out = [];
  for (const b of baru) {
    const l = lama.find((x) => x.latihan === b.latihan);
    if (!l) continue;
    for (const field of ['set', 'repetisi', 'target']) {
      if (l[field] !== b[field]) out.push({ latihan: b.latihan, field, dari: l[field], ke: b[field] });
    }
  }
  return out;
}

/**
 * Simpan program dari dashboard. Pasien di app dapat banner "Program baru" kalau ada perubahan
 * angka atau pesan dari fisioterapis (pesan boleh dikirim tanpa mengubah angka).
 */
export function simpanProgram(id, programBaru, pesan = '') {
  const lama = getProgram(id);
  const perubahan = bandingkanProgram(lama, programBaru);
  const waktu = new Date().toISOString();
  const teksPesan = pesan.trim();
  update((s) => {
    s.programSebelumnya[id] = lama;
    s.program[id] = programBaru;
    if (perubahan.length || teksPesan) {
      s.programBaru[id] = { waktu, tanggal: hariIni(), perubahan, pesan: teksPesan, dilihat: false };
      const rec = { tanggal: hariIni(), waktu: fmtJam(), oleh: FISIOTERAPIS.nama, perubahan, pesan: teksPesan };
      s.riwayatProgram = { ...(s.riwayatProgram || {}), [id]: [...(s.riwayatProgram?.[id] || []), rec] };
    }
  });
  return { perubahan, waktu };
}

export function tandaiBannerDilihat(id) {
  update((s) => { if (s.programBaru[id]) s.programBaru[id].dilihat = true; });
}

/** Teks perubahan untuk banner app pasien, misal "Target heel slide naik dari 90° ke 100°." */
export function teksPerubahan(perubahan) {
  return perubahan.map((c) => {
    const nama = LATIHAN[c.latihan].nama.toLowerCase();
    const arah = c.ke > c.dari ? 'naik' : 'turun';
    if (c.field === 'target') return `Target ${nama} ${arah} dari ${c.dari}° ke ${c.ke}°.`;
    if (c.field === 'set') return `Set ${nama} ${arah} dari ${c.dari} ke ${c.ke}.`;
    return `Repetisi ${nama} ${arah} dari ${c.dari} ke ${c.ke}.`;
  }).join(' ');
}

// ---------- sesi & nyeri dari app pasien ----------
export function simpanSesi(sesi) {
  const rec = { id: `s${Date.now()}`, pasien: PASIEN_APP_ID, tanggal: hariIni(), ...sesi };
  update((s) => { s.sesi.push(rec); });
  return rec;
}

export function simpanNyeri(laporan) {
  const rec = { id: `n${Date.now()}`, pasien: PASIEN_APP_ID, tanggal: hariIni(), waktu: fmtJam(), ...laporan };
  update((s) => { s.nyeri.push(rec); });
  return rec;
}

const sesiPasien = (id) => getState().sesi.filter((x) => x.pasien === id);
/** Sesi yang berhenti di tengah dan ada laporan nyeri di sesi itu. */
const berhentiKarenaNyeri = (s) => !!s.dihentikan && typeof s.nyeri === 'number';

// ---------- riwayat sudut maksimal (per latihan) ----------
function riwayatGenerate(p) {
  const r = acak(p.id);
  const hari = getKepatuhan(p.id).filter((k) => k.sesi > 0).map((k) => k.tanggal);
  const n = hari.length;
  const puncak = p.sudutTrend === 'turun' ? p.sudutMaks + 8 : p.sudutMaks;
  return hari.map((tanggal, i) => {
    let v;
    if (i === n - 1) v = p.sudutMaks;
    else v = puncak - 26 + (26 * i) / Math.max(1, n - 2) + (r() - 0.5) * 3;
    return { tanggal, sudutMaks: Math.round(v) };
  });
}

/**
 * Tandai titik yang tidak wajar (di luar rentang, atau loncat jauh dari sesi wajar sebelumnya).
 * Titik meragukan tetap dikembalikan (biar kelihatan di grafik) tapi dengan meragukan: true.
 */
export function tandaiMeragukan(list) {
  let wajarTerakhir = null;
  return list.map((x) => {
    const v = x.sudutMaks;
    const meragukan = v < DATA_SUDUT.min || v > DATA_SUDUT.max
      || (wajarTerakhir !== null && Math.abs(v - wajarTerakhir) > DATA_SUDUT.loncatanMaks);
    if (!meragukan) wajarTerakhir = v;
    return { ...x, meragukan };
  });
}

/**
 * Sudut maksimal per hari untuk SATU latihan (urut lama -> baru), default heel slide.
 * Sudut latihan lain tidak dicampur (sit-to-stand ~90° bukan tekukan heel slide).
 * Data dummy lama semuanya heel slide. Tiap titik punya meragukan: true/false.
 */
export function getRiwayatSudut(id, latihan = 'heel_slide') {
  if (id !== PASIEN_APP_ID) return tandaiMeragukan(latihan === 'heel_slide' ? denganLurus(riwayatGenerate(getPasienDasar(id)), getPasienDasar(id).minggu) : []);
  const list = latihan === 'heel_slide' ? denganLurus(RIWAYAT_SUDUT_HENDRA.map((x) => ({ ...x })), 3) : [];
  for (const s of sesiPasien(id)) {
    if (typeof s.sudutMaks !== 'number' || (s.latihan ?? 'heel_slide') !== latihan) continue;
    // Info sesi untuk tooltip grafik (C1): diambil dari sesi dengan sudut terbesar hari itu.
    const info = { sudutMaks: s.sudutMaks, sudutLurus: s.sudutLurus ?? null, repetisi: s.repetisi, repTarget: s.repTarget, nyeriSesi: s.nyeri, dihentikan: !!s.dihentikan, dariApp: true };
    const ada = list.find((x) => x.tanggal === s.tanggal);
    if (!ada) list.push({ tanggal: s.tanggal, ...info });
    else if (s.sudutMaks >= ada.sudutMaks) Object.assign(ada, info);
  }
  return tandaiMeragukan(list.sort((a, b) => (a.tanggal < b.tanggal ? -1 : 1)));
}

/**
 * Sudut lurus (ekstensi) CONTOH untuk data dummy: makin lama makin dekat 0°.
 * Sesi dari app memakai angka asli dari sensor (sudut terkecil sesi itu).
 */
function denganLurus(list, minggu) {
  const awal = clamp(14 - minggu * 1.5, 2, 10);
  return list.map((x, i) => ({ ...x, sudutLurus: Math.round(Math.max(1, awal - (i * (awal - 1)) / Math.max(1, list.length - 1) * 0.8)) }));
}

/**
 * Ekstensi lutut (D1): sudut paling lurus per hari, dari semua latihan. 0° = lurus penuh.
 * -> { terakhir:{tanggal,sudut}, awal:{tanggal,sudut}, terbaik } untuk 14 hari terakhir, atau null.
 */
export function getEkstensi(id) {
  const perHari = new Map();
  const catat = (tanggal, v) => { if (typeof v === 'number') perHari.set(tanggal, Math.min(perHari.get(tanggal) ?? Infinity, v)); };
  for (const x of getRiwayatSudut(id)) if (!x.meragukan) catat(x.tanggal, x.sudutLurus);
  for (const s of sesiPasien(id)) catat(s.tanggal, s.sudutLurus);
  const list = [...perHari].map(([tanggal, sudut]) => ({ tanggal, sudut })).sort((a, b) => (a.tanggal < b.tanggal ? -1 : 1)).slice(-14);
  if (!list.length) return null;
  return { terakhir: list.at(-1), awal: list[0], terbaik: Math.min(...list.map((x) => x.sudut)), jumlah: list.length };
}

/**
 * Rincian satu hari (D3). Sesi dari app lengkap; data dummy hanya ringkasan.
 * -> { tanggal, sesi:[record sesi app], ringkas:{sudutMaks, sudutLurus}|null, nyeri:[...] }
 */
export function getRincianHari(id, tanggal) {
  const sesi = sesiPasien(id).filter((s) => s.tanggal === tanggal);
  const titik = getRiwayatSudut(id).find((x) => x.tanggal === tanggal && !x.dariApp);
  const nyeri = getNyeriList(id).filter((n) => n.tanggal === tanggal);
  const kp = getKepatuhan(id).find((k) => k.tanggal === tanggal);
  return { tanggal, sesi, ringkas: titik ? { sudutMaks: titik.sudutMaks, sudutLurus: titik.sudutLurus, meragukan: titik.meragukan } : null, nyeri, adaLatihan: (kp?.sesi ?? 0) > 0 || sesi.length > 0 };
}

// ---------- catatan klinis fisioterapis (D5) ----------
export const getCatatanKlinis = (id) => (getState().catatanKlinis?.[id] ?? []).slice().reverse();
export function simpanCatatanKlinis(id, teks) {
  const t = teks.trim().slice(0, 500);
  if (!t) return null;
  const rec = { id: `c${Date.now()}`, tanggal: hariIni(), waktu: fmtJam(), oleh: FISIOTERAPIS.nama, teks: t };
  update((s) => { s.catatanKlinis = { ...(s.catatanKlinis || {}), [id]: [...(s.catatanKlinis?.[id] || []), rec] }; });
  return rec;
}

// ---------- kepatuhan (jumlah sesi per hari) ----------
function kepatuhanGenerate(p) {
  const r = acak(`${p.id}-k`);
  const akhir = tambahHari(hariIni(), -1);
  const hari = Array.from({ length: 14 }, (_, i) => tambahHari(akhir, i - 13));
  const pilih = (minggu, jumlah) => {
    const kandidat = minggu.filter((t) => t <= p.latihanTerakhir);
    const urut = [p.latihanTerakhir, ...kandidat.filter((t) => t !== p.latihanTerakhir).sort(() => r() - 0.5)];
    return new Set(urut.filter((t) => minggu.includes(t)).slice(0, jumlah));
  };
  const lama = pilih(hari.slice(0, 7), clamp(p.kepatuhanMinggu + 1, 0, 7));
  const baru = pilih(hari.slice(7), p.kepatuhanMinggu);
  return hari.map((tanggal) => ({ tanggal, sesi: lama.has(tanggal) || baru.has(tanggal) ? 1 : 0, dihentikan: 0 }));
}

/**
 * 14 hari terakhir: {tanggal, sesi, dihentikan}. dihentikan = jumlah sesi hari itu yang berhenti
 * karena nyeri (tetap dihitung sesi, tapi ditandai beda di kalender).
 * Hari yang punya sesi dari app pakai data app; hari lain pakai data dummy.
 * Kalau hari ini sudah latihan, jendelanya geser ke hari ini.
 */
export function getKepatuhan(id) {
  if (id !== PASIEN_APP_ID) return kepatuhanGenerate(getPasienDasar(id));
  const mulai = RIWAYAT_SUDUT_HENDRA[0].tanggal;
  const dariApp = (tanggal) => {
    const list = sesiPasien(id).filter((s) => s.tanggal === tanggal);
    return list.length ? { tanggal, sesi: list.length, dihentikan: list.filter(berhentiKarenaNyeri).length } : null;
  };
  const list = KEPATUHAN_HENDRA.map((ok, i) => {
    const tanggal = tambahHari(mulai, i);
    return dariApp(tanggal) ?? { tanggal, sesi: ok ? 1 : 0, dihentikan: 0 };
  });
  const hariIniApp = dariApp(hariIni());
  if (hariIniApp) list.push(hariIniApp);
  return list.slice(-14);
}

// ---------- laporan nyeri (terbaru dulu) ----------
export function getNyeriList(id) {
  if (id !== PASIEN_APP_ID) {
    const p = getPasienDasar(id);
    const hari = getKepatuhan(id).filter((k) => k.sesi).map((k) => k.tanggal).reverse();
    const skala = [p.nyeriTerakhir, p.nyeriSebelumnya ?? Math.max(0, p.nyeriTerakhir - 1), Math.max(0, p.nyeriTerakhir - 1)];
    const latihan = ['heel_slide', 'sit_to_stand', 'heel_slide'];
    return hari.slice(0, 3).map((tanggal, i) => ({ tanggal, latihan: latihan[i], skala: skala[i] }));
  }
  // Gabung laporan dari app + data lama, urut tanggal & jam (terbaru di atas).
  // Jam sama: yang dikirim belakangan di atas (dariApp sudah dibalik, sort-nya stabil).
  const dariApp = getState().nyeri.filter((n) => n.pasien === id).slice().reverse();
  const kunci = (n) => `${n.tanggal} ${n.waktu ?? ''}`;
  return [...dariApp, ...NYERI_HENDRA].sort((a, b) => kunci(b).localeCompare(kunci(a)));
}

const namaLatihan = (id) => (id && LATIHAN[id] ? LATIHAN[id].nama.toLowerCase() : null);
const masihBaru = (tanggal) => selisihHari(tanggal, hariIni()) < STATUS.hariNyeriTinggi;

/** Laporan nyeri tinggi terbaru dalam beberapa hari terakhir (atau null). */
export function getNyeriTinggi(id) {
  const n = getNyeriList(id).find((x) => x.skala >= STATUS.nyeriHubungi && masihBaru(x.tanggal));
  return n ? { ...n, namaLatihan: namaLatihan(n.latihan) } : null;
}

/** Laporan nyeri tinggi yang belum dibuka fisioterapis di Detail Pasien. */
export function adaNyeriBaru(id) {
  const n = getNyeriTinggi(id);
  return !!n?.id && getState().nyeriDilihat?.[id] !== n.id;
}

export function tandaiNyeriDilihat(id) {
  const n = getNyeriTinggi(id);
  if (!n?.id || getState().nyeriDilihat?.[id] === n.id) return;
  update((s) => { s.nyeriDilihat = { ...(s.nyeriDilihat || {}), [id]: n.id }; });
}

/** Sesi yang dihentikan karena nyeri dalam beberapa hari terakhir (atau null). */
function getSesiDihentikan(id) {
  const s = sesiPasien(id).filter((x) => berhentiKarenaNyeri(x) && masihBaru(x.tanggal)).at(-1);
  return s ? { tanggal: s.tanggal, nyeri: s.nyeri, namaLatihan: namaLatihan(s.latihan) } : null;
}

// ---------- daftar pasien untuk dashboard ----------
function lengkapi(p) {
  const out = { ...p };
  if (p.id === PASIEN_APP_ID) {
    const riw = getRiwayatSudut(p.id);
    const wajar = riw.filter((x) => !x.meragukan);
    const last = wajar.at(-1), prev = wajar.at(-2);
    const nyeri = getNyeriList(p.id);
    // Latihan terakhir = sesi apa pun (bukan cuma heel slide).
    out.latihanTerakhir = [riw.at(-1)?.tanggal, ...sesiPasien(p.id).map((x) => x.tanggal)].filter(Boolean).sort().at(-1);
    out.sudutMaks = last.sudutMaks;
    out.sudutMeragukan = !!riw.at(-1)?.meragukan;
    out.sesiDihentikan = getSesiDihentikan(p.id);
    out.sudutTrend = prev && last.sudutMaks < prev.sudutMaks ? 'turun' : 'naik';
    out.nyeriTerakhir = nyeri[0]?.skala ?? p.nyeriTerakhir;
    out.nyeriSebelumnya = nyeri[1]?.skala;
    out.kepatuhanMinggu = getKepatuhan(p.id).slice(-7).filter((k) => k.sesi > 0).length;
  }
  const heel = getProgram(p.id).find((x) => x.latihan === 'heel_slide');
  if (heel) out.target = heel.target;
  if (p.tanggalOperasi) out.minggu = Math.floor(selisihHari(p.tanggalOperasi, hariIni()) / 7) + 1;
  out.dataAlat = getDataAlat(p.id, out.latihanTerakhir);
  out.nyeriTinggi = getNyeriTinggi(p.id);
  out.nyeriBaru = adaNyeriBaru(p.id);
  const hasil = hitungStatus(out, hariIni());
  // Sudah ditindaklanjuti fisioterapis untuk pemicu yang sama -> keluar dari daftar merah/kuning.
  const tl = (getState().tindakLanjut?.[p.id] ?? []).filter((t) => HASIL_TINDAK_LANJUT[t.hasil]?.selesai).at(-1);
  if (tl && hasil.pemicu && tl.pemicu === hasil.pemicu && ['hubungi', 'perhatian'].includes(hasil.status)) {
    return { ...out, ...hasil, statusAsli: hasil.status, alasanAsli: hasil.alasan, status: 'ditangani', ditangani: tl };
  }
  return { ...out, ...hasil };
}

/**
 * Kapan data alat terakhir masuk (C5). Dari sesi app: tanggal + jam + sumber + kalibrasi.
 * Pasien dummy: cuma tanggal latihan terakhir.
 */
export function getDataAlat(id, latihanTerakhir) {
  const s = sesiPasien(id).at(-1);
  if (s && s.tanggal >= (latihanTerakhir ?? '')) {
    return { tanggal: s.tanggal, waktu: s.waktu ?? null, alat: s.alat ?? null, kalibrasi: typeof s.kalibrasi === 'boolean' ? s.kalibrasi : null };
  }
  return latihanTerakhir ? { tanggal: latihanTerakhir, waktu: null, alat: null, kalibrasi: null } : null;
}

/** Semua perubahan program yang disimpan dari dashboard, terbaru dulu (C6). */
export const getRiwayatProgram = (id) => (getState().riwayatProgram?.[id] ?? []).slice().reverse();

// ---------- tindak lanjut fisioterapis (B3/B4 review fisioterapis) ----------
/** Riwayat tindak lanjut, terbaru dulu. */
export const getTindakLanjut = (id) => (getState().tindakLanjut?.[id] ?? []).slice().reverse();

/** Catat hasil menghubungi pasien. hasil = kunci HASIL_TINDAK_LANJUT. */
export function simpanTindakLanjut(id, { hasil, catatan = '' }) {
  const p = getPasien(id);
  const rec = {
    id: `t${Date.now()}`, tanggal: hariIni(), waktu: fmtJam(), hasil, catatan: catatan.trim().slice(0, 300),
    status: p.statusAsli ?? p.status, alasan: p.alasanAsli ?? p.alasan, pemicu: p.pemicu,
  };
  update((s) => { s.tindakLanjut = { ...(s.tindakLanjut || {}), [id]: [...(s.tindakLanjut?.[id] || []), rec] }; });
  return rec;
}

export const getPasien = (id) => { const p = getPasienDasar(id); return p ? lengkapi(p) : null; };
export const getPasienList = () => PASIEN.map(lengkapi);

export { isoTgl };
