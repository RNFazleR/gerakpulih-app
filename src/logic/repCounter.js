// ============================================================
// PENGHITUNG REPETISI dari aliran sudut lutut (histeresis, mirip firmware).
//   diam --(sudut > sudutMulai)--> gerak --(sudut < sudutKembali)--> diam + nilai repetisi
// Repetisi dihitung kalau: durasi >= durasiMinMs DAN puncak >= target - toleransi.
// Angka-angkanya di config.js (REP).
// ============================================================
import { REP } from './config.js';

/**
 * push(sudut, t) mengembalikan event atau null:
 *   {type:'mulai'}                         gerakan mulai
 *   {type:'target', puncak}                target tercapai (sekali per gerakan) -> LED oranye alat berkedip 3x
 *   {type:'rep', count, puncak, dur}       repetisi sah
 *   {type:'terlalu-cepat', puncak, dur}    tidak dihitung
 *   {type:'kurang-dalam', puncak, dur}     tidak dihitung
 */
export function createRepCounter({ target = 90 } = {}) {
  let fase = 'diam';
  let mulaiT = 0, puncak = 0, sudahCapai = false;
  let count = 0, maxSesi = 0, minSesi = Infinity;

  return {
    get count() { return count; },
    get maxSesi() { return maxSesi; },
    /** Sudut terkecil sepanjang sesi = kaki paling lurus (0° = lurus penuh, relatif ke posisi kalibrasi). */
    get minSesi() { return minSesi; },
    setTarget(t) { target = t; },
    /** Mulai set baru (maxSesi tetap). */
    reset() { count = 0; fase = 'diam'; puncak = 0; sudahCapai = false; },
    /** Tombol demo "+1 repetisi". */
    tambah() {
      count += 1;
      maxSesi = Math.max(maxSesi, target);
      return { type: 'rep', count, puncak: target, dur: 0, manual: true };
    },
    push(sudut, t = Date.now()) {
      if (sudut > maxSesi) maxSesi = sudut;
      if (sudut < minSesi) minSesi = sudut;
      if (fase === 'diam') {
        if (sudut > REP.sudutMulai) {
          fase = 'gerak'; mulaiT = t; puncak = sudut; sudahCapai = false;
          return { type: 'mulai' };
        }
        return null;
      }
      if (sudut > puncak) puncak = sudut;
      if (!sudahCapai && puncak >= target - REP.toleransiTarget) {
        sudahCapai = true;
        return { type: 'target', puncak };
      }
      if (sudut < REP.sudutKembali) {
        fase = 'diam';
        const dur = t - mulaiT;
        if (dur < REP.durasiMinMs) return { type: 'terlalu-cepat', puncak, dur };
        if (puncak < target - REP.toleransiTarget) return { type: 'kurang-dalam', puncak, dur };
        count += 1;
        return { type: 'rep', count, puncak, dur };
      }
      return null;
    },
  };
}
