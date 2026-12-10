// ============================================================
// PERILAKU BERSAMA ALAT GERAKPULIH (dipakai jalur USB serial dan Bluetooth).
//  - Baca baris dari firmware (lihat protocol.js) lalu teruskan ke layar.
//  - Target program dikirim sebagai 't<derajat>' begitu data pertama masuk dan tiap alat
//    di-reset, supaya LED/buzzer alat ikut target pasien (batas aman alat = target + 10).
//  - Kalibrasi kirim 'k', tunggu "kalibrasi selesai" (maks 5 detik).
// Catatan (lihat RENCANA_SENSOR.md): timeout 5 detik masih dianggap sukses.
// ============================================================
import { parseLine } from './protocol.js';

/** em = emitter (base.js), send(teks) = kirim satu perintah ke alat (tanpa '\n'). */
export function createAlat(em, send) {
  let target = null, targetTerkirim = false, adaData = false, waitCal = null;

  function kirimTarget() {
    // firmware cuma menerima target 20-120 derajat
    if (target == null || target < 20 || target > 120) return;
    targetTerkirim = true;
    send(`t${Math.round(target)}`);
  }

  return {
    get adaData() { return adaData; },
    /** Dipanggil tiap kali sambungan baru dibuka. */
    reset() { adaData = false; targetTerkirim = false; },

    handle(line) {
      const d = parseLine(line);
      if (!d) return;
      if (d.ev === 'boot') { targetTerkirim = false; em.setStatus({ calibrated: false, message: 'Alat baru menyala' }); return; }
      if (d.ev === 'imu-gagal') {
        const nama = d.imu?.length ? ` ${d.imu.join(' & ')}` : '';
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
