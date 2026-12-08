// ============================================================
// STATE DEMO di localStorage, sinkron antar tab (app pasien <-> dashboard).
// Belum ada backend: "terkirim ke fisioterapis" = disimpan di browser yang sama.
// ============================================================
import { DEMO_TODAY } from '../data/dummy.js';

const KEY = 'gerakpulih-demo-v1';
const listeners = new Set();

const kosong = () => ({
  program: {},            // { pasienId: [ {latihan, set, repetisi, target} ] } -> override program awal
  programSebelumnya: {},  // program sebelum disimpan terakhir (buat label "Diubah · sebelumnya 90°")
  programBaru: {},        // { pasienId: { waktu, perubahan: [...], dilihat } } -> banner di app pasien
  sesi: [],               // sesi yang diselesaikan di app pasien
  nyeri: [],              // laporan nyeri dari app pasien
});

const ls = () => (typeof localStorage !== 'undefined' ? localStorage : null);

function baca() {
  try { return { ...kosong(), ...JSON.parse(ls()?.getItem(KEY) || '{}') }; } catch { return kosong(); }
}

let state = baca();
const emit = () => listeners.forEach((fn) => fn(state));

export const getState = () => state;

export function update(fn) {
  const draft = structuredClone(state);
  fn(draft);
  state = draft;
  ls()?.setItem(KEY, JSON.stringify(state));
  emit();
}

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function resetDemo() {
  ls()?.removeItem(KEY);
  state = kosong();
  emit();
}

// Tab lain mengubah data -> muat ulang dan kabari layar.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === null) { state = baca(); emit(); }
  });
}

// "Hari ini" versi demo (lihat DEMO_TODAY di dummy.js).
export const hariIni = () => DEMO_TODAY;
