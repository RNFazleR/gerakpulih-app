// ============================================================
// SENSOR LEWAT USB SERIAL (Web Serial, Chrome/Edge desktop, 115200 baud).
// Cocok dengan firmware GerakPulih di YD-ESP32-23 (port UART / CH343), lihat protocol.js.
//  - Perintah ke alat selalu diakhiri '\n' (firmware pakai readStringUntil('\n');
//    tanpa '\n' loop firmware tertahan 1 detik).
//  - Kalibrasi kirim 'k', tunggu baris ">> Kalibrasi selesai" (maks 5 detik).
//  - Target program dikirim sebagai 't<derajat>' begitu data pertama masuk dan tiap alat
//    di-reset, supaya LED/buzzer alat ikut target pasien (batas aman = target + 10).
//  - Kode uji lama (mode plotter): kalau 2 detik belum ada data sudut, kirim 'p'.
// Catatan (lihat RENCANA_SENSOR.md): timeout 5 detik masih dianggap sukses.
// ============================================================
import { createEmitter } from './base.js';
import { parseLine } from './protocol.js';

export function createSerialSensor() {
  const em = createEmitter();
  let port = null, reader = null, aktif = false, adaData = false, waitCal = null, timerP = null;
  let target = null, targetTerkirim = false;

  async function send(text) {
    if (!port?.writable) return;
    const w = port.writable.getWriter();
    try { await w.write(new TextEncoder().encode(`${text}\n`)); } finally { w.releaseLock(); }
  }

  function kirimTarget() {
    // firmware cuma menerima target 20-120 derajat
    if (target == null || target < 20 || target > 120) return;
    targetTerkirim = true;
    send(`t${Math.round(target)}`);
  }

  function handle(line) {
    const d = parseLine(line);
    if (!d) return;
    if (d.ev === 'boot') { targetTerkirim = false; em.setStatus({ calibrated: false, message: 'Alat baru menyala' }); return; }
    if (d.ev === 'imu-gagal') {
      const nama = d.imu.length ? ` ${d.imu.join(' & ')}` : '';
      em.setStatus({ message: `IMU${nama} tidak terdeteksi, cek kabel` });
      return;
    }
    if (d.ev === 'kal-ok') {
      em.setStatus({ calibrated: true });
      if (waitCal) { waitCal(); waitCal = null; }
    }
    if (d.bat !== undefined) em.setStatus({ battery: d.bat });
    if (d.lutut !== undefined) {
      adaData = true;
      if (!targetTerkirim) kirimTarget();
      if (d.mentah) return;   // sudut belum dikalibrasi, jangan tampilkan
    }
    if (d.lutut !== undefined || d.ev === 'nyeri') em.emitSample({ t: Date.now(), ...d });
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
    ...em,
    async connect() {
      if (!('serial' in navigator)) throw new Error('Browser ini belum mendukung Web Serial. Pakai Chrome atau Edge di laptop.');
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      aktif = true; adaData = false; targetTerkirim = false;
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
        send('k');
        setTimeout(() => { if (waitCal) { waitCal(); waitCal = null; } }, 5000);
      });
    },
    setTarget(t) {
      target = t;
      if (adaData) kirimTarget();
    },
  };
}
