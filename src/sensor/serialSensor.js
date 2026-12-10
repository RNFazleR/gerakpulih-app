// ============================================================
// SENSOR LEWAT USB SERIAL (Web Serial, Chrome/Edge desktop, 115200 baud).
// Cocok dengan firmware GerakPulih di YD-ESP32-23 (port UART / CH343), lihat protocol.js.
// Baca baris, kirim target, dan kalibrasi ada di alat.js (sama dengan jalur Bluetooth).
//  - Perintah ke alat selalu diakhiri '\n' (firmware pakai readStringUntil('\n');
//    tanpa '\n' loop firmware tertahan 1 detik).
//  - Kode uji lama (mode plotter): kalau 2 detik belum ada data sudut, kirim 'p'.
// ============================================================
import { createEmitter } from './base.js';
import { createAlat } from './alat.js';

export function createSerialSensor() {
  const em = createEmitter();
  let port = null, reader = null, aktif = false, timerP = null;

  async function send(text) {
    if (!port?.writable) return;
    const w = port.writable.getWriter();
    try { await w.write(new TextEncoder().encode(`${text}\n`)); } finally { w.releaseLock(); }
  }
  const alat = createAlat(em, send);

  async function loopBaca() {
    const dec = new TextDecoder();
    let buf = '';
    while (aktif && port?.readable) {
      reader = port.readable.getReader();
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split(/\r?\n/);
          buf = lines.pop();
          lines.forEach(alat.handle);
        }
      } catch {
        if (aktif) em.setStatus({ connected: false, message: 'Sensor terputus' });
        aktif = false;
      } finally {
        reader.releaseLock();
      }
    }
  }

  return {
    ...em,
    async connect() {
      if (!('serial' in navigator)) throw new Error('USB Serial cuma jalan di Chrome atau Edge di laptop. Di HP pakai Bluetooth.');
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      aktif = true; alat.reset();
      em.setStatus({ connected: true, calibrated: false, battery: null, message: 'Tersambung (USB)' });
      loopBaca();
      timerP = setTimeout(() => { if (!alat.adaData) send('p'); }, 2000);
    },
    async disconnect() {
      aktif = false; clearTimeout(timerP);
      try { await reader?.cancel(); } catch { /* sudah tertutup */ }
      try { await port?.close(); } catch { /* sudah tertutup */ }
      em.setStatus({ connected: false, message: 'Terputus' });
    },
    calibrate: alat.calibrate,
    setTarget: alat.setTarget,
  };
}
