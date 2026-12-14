// State satu sesi latihan yang sedang berjalan (hidup selama halaman app pasien terbuka).
import { createRepCounter } from '../logic/repCounter.js';
import { sensor } from '../sensor/index.js';
import { fmtJam } from '../lib/util.js';

let sesi = null;

/** item = baris program, misal { latihan:'heel_slide', set:3, repetisi:10, target:100 } */
export function mulaiSesi(item) {
  sensor.setTarget(item.target);
  sesi = {
    latihan: item.latihan,
    setTotal: item.set,
    repetisi: item.repetisi,
    target: item.target,
    setKe: 1,
    repPerSet: [],
    counter: createRepCounter({ target: item.target }),
    mulai: fmtJam(),
    dijeda: false,
    istirahat: false,     // jeda antar set
    nyeri: null,          // { skala, waktu }
    dihentikan: false,    // berhenti karena nyeri tinggi / diakhiri pasien
    terlaluCepat: 0,      // gerakan yang tidak dihitung karena terlalu cepat
    kurangDalam: 0,       // gerakan yang tidak dihitung karena belum sampai target
    selesai: false,
    tersimpan: null,      // record sesi setelah disimpan ke store
  };
  return sesi;
}

export const getSesi = () => sesi;
export const sesiAktif = () => !!sesi && !sesi.selesai;
export const hapusSesi = () => { sesi = null; };

/** Total repetisi sah sampai sekarang (set selesai + set berjalan). */
export function totalRepetisi(s = sesi) {
  if (!s) return 0;
  const lalu = s.repPerSet.reduce((a, b) => a + b, 0);
  return lalu + (s.repPerSet.length < s.setKe ? s.counter.count : 0);
}

/** Tutup set berjalan. Mengembalikan true kalau itu set terakhir. */
export function tutupSet(s = sesi) {
  if (s.repPerSet.length < s.setKe) s.repPerSet.push(s.counter.count);
  return s.setKe >= s.setTotal;
}

export function lanjutSetBerikutnya(s = sesi) {
  s.setKe += 1;
  s.istirahat = false;
  s.counter.reset();
}

export function akhiriSesi({ dihentikan = false } = {}) {
  if (!sesi) return;
  tutupSet(sesi);
  sesi.selesai = true;
  sesi.dihentikan = dihentikan;
  sesi.selesaiJam = fmtJam();
}
