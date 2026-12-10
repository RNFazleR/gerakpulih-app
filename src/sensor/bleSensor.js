// ============================================================
// SENSOR LEWAT BLUETOOTH LE. Dipakai di APK Android (plugin Capacitor) dan di Chrome
// (plugin yang sama memakai Web Bluetooth kalau bukan di APK).
// Firmware: firmware/gerakpulih_ble/gerakpulih_ble.ino (pola Nordic UART, nama "GerakPulih").
//   alat -> HP : a=42.5 | a=170.2;m=1 (mentah) | ev=kal-ok | ev=nyeri | ev=imu-gagal
//   HP -> alat : k (kalibrasi), t35 (target), diakhiri '\n'
// Baca baris, kirim target, dan kalibrasi ada di alat.js (sama dengan jalur USB).
// ============================================================
import { BleClient, textToDataView, dataViewToText } from '@capacitor-community/bluetooth-le';
import { createEmitter } from './base.js';
import { createAlat } from './alat.js';

export const BLE_CONFIG = {
  namePrefix: 'GerakPulih',
  serviceUuid: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',  // Nordic UART Service
  notifyUuid: '6e400003-b5a3-f393-e0a9-e50e24dcca9e',   // TX: alat -> HP
  writeUuid: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',    // RX: HP -> alat
};

/** client bisa diganti BLE palsu untuk tes. */
export function createBleSensor({ client = BleClient } = {}) {
  const em = createEmitter();
  const { serviceUuid: S, notifyUuid: TX, writeUuid: RX } = BLE_CONFIG;
  let deviceId = null, buf = '';

  async function send(text) {
    if (!deviceId) return;
    try { await client.write(deviceId, S, RX, textToDataView(`${text}\n`)); } catch { /* alat sedang putus */ }
  }
  const alat = createAlat(em, send);

  function onData(dv) {
    buf += dataViewToText(dv);
    const lines = buf.split(/\r?\n/);
    buf = lines.pop();
    lines.forEach(alat.handle);
  }

  async function sambung() {
    await client.connect(deviceId, () => em.setStatus({ connected: false, message: 'Sensor terputus' }));
    alat.reset(); buf = '';
    await client.startNotifications(deviceId, S, TX, onData);
    em.setStatus({ connected: true, calibrated: false, battery: null, message: 'Tersambung (Bluetooth)' });
  }

  return {
    ...em,
    async connect() {
      await client.initialize();
      const dev = await client.requestDevice({ namePrefix: BLE_CONFIG.namePrefix, optionalServices: [S] });
      deviceId = dev.deviceId;
      await sambung();
    },
    // Sambung ulang ke alat yang sama tanpa dialog pilih perangkat (dipakai sambung ulang otomatis).
    async reconnect() {
      if (!deviceId) throw new Error('Alat belum pernah dipilih.');
      await sambung();
    },
    async disconnect() {
      try { if (deviceId) await client.disconnect(deviceId); } catch { /* sudah putus */ }
      em.setStatus({ connected: false, message: 'Terputus' });
    },
    calibrate: alat.calibrate,
    setTarget: alat.setTarget,
  };
}
