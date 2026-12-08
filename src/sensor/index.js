// ============================================================
// HUB SENSOR: satu pintu untuk layar. Layar cukup pakai `sensor.onSample/onStatus`,
// sumber aslinya (simulasi / USB / Bluetooth) bisa ditukar tanpa ubah layar.
// Mau tambah sumber baru (misal WebSocket)? Buat wsSensor.js dengan bentuk yang sama
// (lihat base.js) lalu daftarkan di SUMBER.
// ============================================================
import { createEmitter } from './base.js';
import { createMockSensor } from './mockSensor.js';
import { createSerialSensor } from './serialSensor.js';
import { createBleSensor } from './bleSensor.js';

export const SUMBER = {
  mock: { label: 'Simulasi', buat: createMockSensor },
  serial: { label: 'USB Serial', buat: createSerialSensor },
  ble: { label: 'Bluetooth', buat: createBleSensor },
};

const COBA_ULANG_MS = 3000;
const COBA_ULANG_MAKS = 5;

function createHub() {
  const em = createEmitter();
  let src = null, kind = null, lepas = [], target = 90;
  let pernahTersambung = false, cobaUlang = 0, timerUlang = null;

  // Sambung ulang otomatis kalau alat (Bluetooth) putus sendiri.
  function jadwalUlang() {
    clearTimeout(timerUlang);
    if (!src?.reconnect || cobaUlang >= COBA_ULANG_MAKS) return;
    timerUlang = setTimeout(async () => {
      cobaUlang += 1;
      em.setStatus({ message: `Menyambung ulang (${cobaUlang}/${COBA_ULANG_MAKS})…` });
      try { await src.reconnect(); } catch { jadwalUlang(); }
    }, COBA_ULANG_MS);
  }

  async function pakai(k) {
    lepas.forEach((f) => f());
    clearTimeout(timerUlang);
    if (src) { try { await src.disconnect(); } catch { /* abaikan */ } }
    kind = k; pernahTersambung = false; cobaUlang = 0;
    src = SUMBER[k].buat();
    lepas = [
      src.onSample((s) => em.emitSample(s)),
      src.onStatus((st) => {
        em.setStatus({ ...st, kind: k });
        if (st.connected) { pernahTersambung = true; cobaUlang = 0; }
        else if (pernahTersambung) jadwalUlang();
      }),
    ];
    src.setTarget?.(target);
    await src.connect();
  }

  return {
    onSample: em.onSample,
    onStatus: em.onStatus,
    getStatus: em.getStatus,
    get kind() { return kind; },
    get sumber() { return src; },
    pakai,
    async sambungUlang() {
      if (!src) return;
      if (src.reconnect) await src.reconnect(); else await src.connect();
    },
    calibrate() { return src ? src.calibrate() : Promise.resolve({ ok: false }); },
    setTarget(t) { target = t; src?.setTarget?.(t); },
  };
}

export const sensor = createHub();
