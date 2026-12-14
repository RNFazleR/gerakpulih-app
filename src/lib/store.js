// ============================================================
// STATE DEMO di localStorage, sinkron antar tab (app pasien <-> dashboard).
// Kalau Firebase diisi (src/data/firebaseConfig.js), state juga disinkronkan online
// antar perangkat (HP <-> laptop), lihat cloud.js. Tanpa itu: cuma di browser yang sama.
// ============================================================
import { DEMO_TODAY } from '../data/dummy.js';
import { cloudAktif } from './cloud.js';

const KEY = 'gerakpulih-demo-v1';
const listeners = new Set();

const kosong = () => ({
  program: {},            // { pasienId: [ {latihan, set, repetisi, target} ] } -> override program awal
  programSebelumnya: {},  // program sebelum disimpan terakhir (buat label "Diubah · sebelumnya 90°")
  programBaru: {},        // { pasienId: { waktu, perubahan: [...], dilihat } } -> banner di app pasien
  sesi: [],               // sesi yang diselesaikan di app pasien
  nyeri: [],              // laporan nyeri dari app pasien
  nyeriDilihat: {},       // { pasienId: id laporan nyeri tinggi terakhir yang sudah dibuka fisioterapis }
  riwayatProgram: {},     // { pasienId: [ {tanggal, waktu, oleh, perubahan, pesan} ] } semua perubahan program
  tindakLanjut: {},
  catatanKlinis: {},      // { pasienId: [ {id, tanggal, waktu, oleh, teks} ] } catatan bebas fisioterapis       // { pasienId: [ {id, tanggal, waktu, hasil, catatan, status, alasan, pemicu} ] } dari fisioterapis
});

function baca() {
  try { return { ...kosong(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return kosong(); }
}

let state = baca();
const emit = () => listeners.forEach((fn) => fn(state));

export const getState = () => state;

export function update(fn) {
  const draft = structuredClone(state);
  fn(draft);
  state = draft;
  localStorage.setItem(KEY, JSON.stringify(state));
  emit();
  kirim(fn);
}

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function resetDemo() {
  localStorage.removeItem(KEY);
  state = kosong();
  emit();
  kirim(null);   // null = kosongkan juga data online
}

// ---------- sinkron online (adapter dari cloud.js, atau palsu untuk tes) ----------
let adapter = null, menunggu = false, jalan = false;
const antre = [];                       // perubahan lokal yang belum terkirim
const terapkan = (s, fn) => { if (!fn) return kosong(); fn(s); return s; };
let sinkron = { status: 'mati', pesan: '' };  // mati | menyambung | aktif | offline | gagal

export const getSinkron = () => sinkron;
function setStatus(status, pesan = '') { sinkron = { status, pesan }; emit(); }

function kirim(fn) {
  if (!adapter && !menunggu) return;
  antre.push(fn);
  proses();
}

async function proses() {
  if (jalan || !adapter) return;
  jalan = true;
  while (antre.length) {
    try {
      await adapter.transaksi((remote) => terapkan(structuredClone({ ...kosong(), ...remote }), antre[0]));
      antre.shift();
    } catch (err) {
      console.warn('Sinkron gagal, dicoba lagi 5 detik:', err);
      await new Promise((r) => setTimeout(r, adapter.jedaUlang ?? 5000));
    }
  }
  jalan = false;
}

/** Data terbaru dari server. Perubahan lokal yang belum terkirim ditumpuk di atasnya. */
export function terimaRemote(remote) {
  let s = { ...kosong(), ...remote };
  for (const fn of antre) s = terapkan(structuredClone(s), fn);
  state = s;
  localStorage.setItem(KEY, JSON.stringify(state));
  emit();
}

export function pasangSinkron(a) { adapter = a; menunggu = false; proses(); }

if (cloudAktif()) {
  menunggu = true;
  setStatus('menyambung');
  import('./cloud.js')
    .then((m) => m.mulaiCloud({ kosong, terimaRemote, pasangSinkron, setStatus }))
    .catch((err) => { console.warn('Firebase tidak bisa dimuat:', err); menunggu = false; setStatus('gagal', err.message); });
}

// Tab lain mengubah data -> muat ulang dan kabari layar.
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) { state = baca(); emit(); }
});

// "Hari ini" versi demo (lihat DEMO_TODAY di dummy.js).
export const hariIni = () => DEMO_TODAY;
