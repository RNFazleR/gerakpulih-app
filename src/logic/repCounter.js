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
 *   {type:'target', puncak}                target tercapai (sekali per gerakan) -> alat bergetar
 *   {type:'rep', count, puncak, dur}       repetisi sah
 *   {type:'terlalu-cepat', puncak, dur}    tidak dihitung
 *   {type:'kurang-dalam', puncak, dur}     tidak dihitung
 */
export function createRepCounter({ target = 90, cfg = REP } = {}) {
  let fase = 'diam';
  let mulaiT = 0, puncak = 0, sudahCapai = false;
  let count = 0, maxSesi = 0;

  return {
    get count() { return count; },
    get fase() { return fase; },
    get puncak() { return puncak; },
    get maxSesi() { return maxSesi; },
    get target() { return target; },
    setTarget(t) { target = t; },
    /** Mulai set baru. maxSesi tetap kecuali diminta. */
    reset({ semua = false } = {}) {
      count = 0; fase = 'diam'; puncak = 0; sudahCapai = false;
      if (semua) maxSesi = 0;
    },
    /** Tombol demo "+1 repetisi". */
    tambah() {
      count += 1;
      maxSesi = Math.max(maxSesi, target);
      return { type: 'rep', count, puncak: target, dur: 0, manual: true };
    },
    push(sudut, t = Date.now()) {
      if (sudut > maxSesi) maxSesi = sudut;
      if (fase === 'diam') {
        if (sudut > cfg.sudutMulai) {
          fase = 'gerak'; mulaiT = t; puncak = sudut; sudahCapai = false;
          return { type: 'mulai' };
        }
        return null;
      }
      if (sudut > puncak) puncak = sudut;
      if (!sudahCapai && puncak >= target - cfg.toleransiTarget) {
        sudahCapai = true;
        return { type: 'target', puncak };
      }
      if (sudut < cfg.sudutKembali) {
        fase = 'diam';
        const dur = t - mulaiT;
        if (dur < cfg.durasiMinMs) return { type: 'terlalu-cepat', puncak, dur };
        if (puncak < target - cfg.toleransiTarget) return { type: 'kurang-dalam', puncak, dur };
        count += 1;
        return { type: 'rep', count, puncak, dur };
      }
      return null;
    },
  };
}
