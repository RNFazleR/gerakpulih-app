// ============================================================
// SENSOR LEWAT BLUETOOTH LE (Web Bluetooth, Chrome Android / desktop).
// >>> INI TITIK COLOK UTAMA UNTUK ALAT ASLI <<<
// Firmware belum punya BLE, jadi UUID di bawah masih CONTOH.
// Begitu tim firmware bikin service BLE di ESP32-S3, samakan UUID-nya di sini.
// Data notifikasi dibaca sebagai teks dan diparse oleh parseLine() (lihat protocol.js).
// ============================================================
import { createEmitter } from './base.js';
import { parseLine, makeSample } from './protocol.js';

export const BLE_CONFIG = {
  namePrefix: 'GerakPulih',
  serviceUuid: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',  // contoh: Nordic UART Service
  notifyUuid: '6e400003-b5a3-f393-e0a9-e50e24dcca9e',   // ESP32 -> app (TX)
  writeUuid: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',    // app -> ESP32 (RX): 'c', 'r', 't=100'
};

export function createBleSensor(cfg = BLE_CONFIG) {
  const em = createEmitter();
  let device, notifyChar, writeChar, waitCal = null;
  const dec = new TextDecoder();
  let buf = '';

  async function send(text) { if (writeChar) await writeChar.writeValue(new TextEncoder().encode(text)); }

  function onNotify(e) {
    buf += dec.decode(e.target.value);
    const lines = buf.split('\n');
    buf = lines.pop();
    // kalau firmware kirim tanpa newline, anggap satu notifikasi = satu paket
    if (!lines.length && buf.length) { lines.push(buf); buf = ''; }
    for (const line of lines) {
      const d = parseLine(line);
      if (!d) continue;
      if (d.bat !== undefined) em.setStatus({ battery: d.bat });
      if (d.ev === 'kal-ok' && waitCal) { waitCal(); waitCal = null; }
      if (d.lutut !== undefined || d.ev) em.emitSample(makeSample(d));
    }
  }

  async function sambungGatt() {
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(cfg.serviceUuid);
    notifyChar = await service.getCharacteristic(cfg.notifyUuid);
    writeChar = await service.getCharacteristic(cfg.writeUuid).catch(() => null);
    await notifyChar.startNotifications();
    notifyChar.removeEventListener('characteristicvaluechanged', onNotify);
    notifyChar.addEventListener('characteristicvaluechanged', onNotify);
    em.setStatus({ connected: true, message: 'Tersambung' });
  }

  return {
    kind: 'ble',
    label: 'Bluetooth (ESP32)',
    ...em,
    supported: 'bluetooth' in navigator,
    async connect() {
      if (!('bluetooth' in navigator)) throw new Error('Browser ini belum mendukung Web Bluetooth. Pakai Chrome (Android atau laptop).');
      device = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: cfg.namePrefix }], optionalServices: [cfg.serviceUuid] });
      device.addEventListener('gattserverdisconnected', () => em.setStatus({ connected: false, message: 'Sensor terputus' }));
      await sambungGatt();
    },
    // Sambung ulang ke alat yang sama tanpa dialog pilih perangkat (dipakai sambung ulang otomatis).
    async reconnect() {
      if (!device?.gatt) throw new Error('Alat belum pernah dipilih.');
      await sambungGatt();
    },
    disconnect() { device?.gatt?.disconnect(); em.setStatus({ connected: false, message: 'Terputus' }); },
    calibrate() {
      return new Promise((res) => {
        waitCal = () => { em.setStatus({ calibrated: true }); res({}); };
        send('c');
        setTimeout(() => { if (waitCal) { waitCal(); waitCal = null; } }, 5000);
      });
    },
    setTarget(t) { send(`t=${t}`); },   // usulan: firmware pakai target ini untuk getar/LED
  };
}
