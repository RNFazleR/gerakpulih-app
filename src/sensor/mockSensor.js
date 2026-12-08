// ============================================================
// SENSOR SIMULASI 20 Hz untuk demo tanpa alat.
// Gerakan heel slide: naik ke puncak, tahan, turun, istirahat, ulang.
// Skenario bisa diganti dari panel Demo di app pasien.
// ============================================================
import { createEmitter } from './base.js';

export const SKENARIO = [
  { id: 'normal', label: 'Normal' },
  { id: 'cepat', label: 'Terlalu cepat' },
  { id: 'dangkal', label: 'Kurang dalam' },
  { id: 'manual', label: 'Geser manual' },
];

const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;

export function createMockSensor({ hz = 20 } = {}) {
  const em = createEmitter();
  let timer = null, t0 = 0, skenario = 'normal', target = 90, manual = 0;

  function sudutPada(ms) {
    if (skenario === 'manual') return manual;
    const puncak = skenario === 'dangkal' ? Math.max(38, target - 22) : target + 3;
    const [naik, tahan, turun, rehat] = skenario === 'cepat' ? [450, 100, 400, 900] : [2400, 500, 2000, 1200];
    const x = ms % (naik + tahan + turun + rehat);
    let v = 0;
    if (x < naik) v = ease(x / naik) * puncak;
    else if (x < naik + tahan) v = puncak;
    else if (x < naik + tahan + turun) v = (1 - ease((x - naik - tahan) / turun)) * puncak;
    return v + 2 + Math.sin(ms / 170) * 0.4;
  }

  function tick() {
    const now = Date.now();
    em.emitSample({ t: now, lutut: Math.round(sudutPada(now - t0) * 10) / 10 });
  }

  return {
    kind: 'mock',
    label: 'Simulasi',
    supported: true,
    ...em,
    async connect() {
      clearInterval(timer);
      t0 = Date.now();
      timer = setInterval(tick, 1000 / hz);
      em.setStatus({ connected: true, battery: 80, message: 'Tersambung (simulasi)' });
    },
    disconnect() {
      clearInterval(timer); timer = null;
      em.setStatus({ connected: false, message: 'Terputus' });
    },
    calibrate() {
      return new Promise((res) => setTimeout(() => { em.setStatus({ calibrated: true }); res({ ok: true }); }, 3000));
    },
    setTarget(t) { target = t; },
    // --- khusus demo ---
    get skenario() { return skenario; },
    setSkenario(id) { skenario = id; t0 = Date.now(); },
    setManual(v) { manual = v; },
    /** Seolah pasien mengetuk alat 2x (tombol nyeri di alat). */
    tekanNyeri() { em.emitSample({ t: Date.now(), ev: 'nyeri' }); },
    /** Seolah alat mati / keluar jangkauan. */
    putus() { clearInterval(timer); timer = null; em.setStatus({ connected: false, message: 'Sensor terputus' }); },
  };
}
