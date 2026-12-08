// ============================================================
// SENSOR LEWAT USB SERIAL (Web Serial, Chrome/Edge desktop, 115200 baud).
// Paling cepat buat tes alat sekarang: cocok dengan kode uji baca_dua_bno055.ino /
// baca_dua_mpu6050.ino di mode plotter ("paha:..,betis:..,lutut:..", 10x per detik).
//  - Kalau 2 detik belum ada data sudut, kirim 'p' biar firmware masuk mode plotter.
//  - Kalibrasi kirim 'c', tunggu baris ">> Kalibrasi selesai" (maks 5 detik).
// Catatan (lihat RENCANA_SENSOR.md): timeout 5 detik masih dianggap sukses, dan 'p' itu sakelar.
// ============================================================
import { createEmitter } from './base.js';
import { parseLine, makeSample } from './protocol.js';

export function createSerialSensor({ baudRate = 115200 } = {}) {
  const em = createEmitter();
  let port = null, reader = null, aktif = false, adaData = false, waitCal = null, timerP = null;

  async function send(text) {
    if (!port?.writable) return;
    const w = port.writable.getWriter();
    try { await w.write(new TextEncoder().encode(text)); } finally { w.releaseLock(); }
  }

  function handle(line) {
    const d = parseLine(line);
    if (!d) return;
    if (d.ev === 'kal-ok' && waitCal) { waitCal(); waitCal = null; }
    if (d.bat !== undefined) em.setStatus({ battery: d.bat });
    if (d.lutut !== undefined) adaData = true;
    if (d.lutut !== undefined || d.ev === 'nyeri') em.emitSample(makeSample(d));
  }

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
          lines.forEach(handle);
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
    kind: 'serial',
    label: 'USB Serial',
    ...em,
    supported: typeof navigator !== 'undefined' && 'serial' in navigator,
    async connect() {
      if (!('serial' in navigator)) throw new Error('Browser ini belum mendukung Web Serial. Pakai Chrome atau Edge di laptop.');
      port = await navigator.serial.requestPort();
      await port.open({ baudRate });
      aktif = true; adaData = false;
      em.setStatus({ connected: true, calibrated: false, battery: null, message: 'Tersambung (USB)' });
      loopBaca();
      timerP = setTimeout(() => { if (!adaData) send('p'); }, 2000);
    },
    async disconnect() {
      aktif = false; clearTimeout(timerP);
      try { await reader?.cancel(); } catch { /* sudah tertutup */ }
      try { await port?.close(); } catch { /* sudah tertutup */ }
      em.setStatus({ connected: false, message: 'Terputus' });
    },
    calibrate() {
      return new Promise((res) => {
        waitCal = () => { em.setStatus({ calibrated: true }); res({ ok: true }); };
        send('c');
        setTimeout(() => { if (waitCal) { waitCal(); waitCal = null; } }, 5000);
      });
    },
    setTarget() { /* sketch uji pakai target tetap; belum ada perintah target lewat serial */ },
  };
}
